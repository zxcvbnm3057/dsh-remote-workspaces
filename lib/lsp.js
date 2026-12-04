/**
 * Remote LSP provider for the DSH `ctx.lsp` seam. A language server is spawned
 * in the same execution world as the workspace (local, SSH host, or Docker
 * container) and spoken to over Content-Length framed JSON-RPC. Files are read
 * through the path-routed ctx.fs, so DSH's semantic navigation never falls back
 * to local host processes for a remote workspace.
 */

import { pathToFileURL } from 'node:url'

const LSP_TIMEOUT = 25_000
const MAX_MESSAGE = 32 * 1024 * 1024
const MAX_DOCUMENT = 8 * 1024 * 1024

/** Default servers; each is only attempted when a query matches its extensions. */
export const DEFAULT_LSP_SERVERS = [
  { id: 'python', command: 'pylsp', args: [], extensions: { '.py': 'python', '.pyi': 'python' } },
  { id: 'python-ruff', command: 'ruff', args: ['server'], extensions: { '.py': 'python', '.pyi': 'python' } },
  { id: 'typescript', command: 'typescript-language-server', args: ['--stdio'], extensions: { '.ts': 'typescript', '.tsx': 'typescriptreact', '.js': 'javascript', '.jsx': 'javascriptreact' } },
  { id: 'go', command: 'gopls', args: ['serve'], extensions: { '.go': 'go' } },
  { id: 'bash', command: 'bash-language-server', args: ['start'], extensions: { '.sh': 'shellscript', '.bash': 'shellscript' } },
]

function lspError(message, code = 'LSP_UNAVAILABLE') {
  const error = new Error(message)
  error.name = 'LspError'
  error.code = code
  return error
}

/** Extract a path from a file: URI, leaving other URI schemes verbatim. */
function pathOf(uri) {
  try {
    return decodeURIComponent(new URL(uri).pathname)
  } catch {
    return uri
  }
}

/** Normalize LSP hover contents into one markdown/plain string. */
function hoverText(contents) {
  if (typeof contents === 'string') return { contents, kind: 'plaintext' }
  if (Array.isArray(contents)) {
    const text = contents.map(part => hoverText(part).contents).filter(Boolean).join('\n\n')
    return { contents: text, kind: 'markdown' }
  }
  if (contents && typeof contents === 'object') {
    const value = typeof contents.value === 'string' ? contents.value : ''
    const kind = contents.kind === 'plaintext' ? 'plaintext' : 'markdown'
    return { contents: value, kind }
  }
  return { contents: '', kind: 'plaintext' }
}

/** One JSON-RPC client over a subprocess's pipes. */
class LspClient {
  #ctx
  #root
  #config
  #handle
  #buffer = Buffer.alloc(0)
  #nextId = 1
  #pending = new Map()
  #stderr = ''
  #initialized
  #documents = new Map()
  #disposed = false

  constructor(ctx, root, config) {
    this.#ctx = ctx
    this.#root = root
    this.#config = config
  }

  get root() { return this.#root }
  get config() { return this.#config }

  async start(signal) {
    if (this.#handle !== undefined) return
    const spec = {
      argv: [this.#config.command, ...(this.#config.args ?? [])],
      cwd: this.#root,
      stdio: { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' },
      graceMs: 2_000,
      signal,
    }
    this.#handle = this.#ctx.subprocess.spawn(spec)
    this.#handle.stdout.setEncoding('utf8')
    this.#handle.stdout.on('data', chunk => this.#onData(chunk))
    this.#handle.stderr.setEncoding('utf8')
    this.#handle.stderr.on('data', chunk => {
      this.#stderr = (this.#stderr + chunk).slice(-32_000)
    })
    this.#handle.done.then(() => this.#failAll(lspError(`${this.#config.command} exited${this.#stderr ? `: ${this.#stderr.trim()}` : ''}`, 'LSP_SERVER_EXITED')), () => {
      this.#failAll(lspError(`${this.#config.command} failed to start${this.#stderr ? `: ${this.#stderr.trim()}` : ''}`, 'LSP_SPAWN_FAILED'))
    })
    this.#initialized = this.#request('initialize', {
      processId: null,
      clientInfo: { name: 'dsh-remote-workspaces' },
      rootUri: pathToFileURL(this.#root).href,
      workspaceFolders: [{ uri: pathToFileURL(this.#root).href, name: this.#root.split('/').pop() ?? 'workspace' }],
      capabilities: {
        workspace: { workspaceFolders: true },
        textDocument: {
          definition: { linkSupport: true },
          references: {},
          implementation: { linkSupport: true },
          hover: { contentFormat: ['markdown', 'plaintext'] },
          synchronization: { didSave: true, dynamicRegistration: false },
        },
      },
    }, signal)
    await this.#initialized
    this.#notify('initialized', {})
  }

  #onData(chunk) {
    this.#buffer = Buffer.concat([this.#buffer, Buffer.from(chunk, 'utf8')])
    for (;;) {
      const headerEnd = this.#buffer.indexOf('\r\n\r\n')
      if (headerEnd < 0) {
        if (this.#buffer.length > 64 * 1024) this.#failAll(lspError('LSP header exceeded the framing limit', 'LSP_PROTOCOL_ERROR'))
        return
      }
      const header = this.#buffer.subarray(0, headerEnd).toString('utf8')
      const match = /(?:^|\r\n)Content-Length:\s*(\d+)/iu.exec(header)
      if (match === null) {
        this.#buffer = this.#buffer.subarray(headerEnd + 4)
        continue
      }
      const length = Number(match[1])
      if (!Number.isSafeInteger(length) || length < 0 || length > MAX_MESSAGE) {
        this.#failAll(lspError('LSP message exceeds the framing limit', 'LSP_MESSAGE_TOO_LARGE'))
        return
      }
      const start = headerEnd + 4
      if (this.#buffer.length < start + length) return
      const body = this.#buffer.subarray(start, start + length).toString('utf8')
      this.#buffer = this.#buffer.subarray(start + length)
      let message
      try { message = JSON.parse(body) } catch { this.#failAll(lspError('LSP returned malformed JSON', 'LSP_PROTOCOL_ERROR')); return }
      this.#onMessage(message)
    }
  }

  #onMessage(message) {
    if (message.id !== undefined && this.#pending.has(message.id)) {
      const pending = this.#pending.get(message.id)
      this.#pending.delete(message.id)
      if (message.error) pending.reject(lspError(message.error.message ?? 'LSP server error', 'LSP_SERVER_ERROR'))
      else pending.resolve(message.result)
      return
    }
    if (message.method === 'window/showMessage' || message.method === 'window/logMessage') return
    if (message.id !== undefined && message.method !== undefined) {
      // Server-initiated request: answer conservatively instead of leaving it hanging.
      this.#send({ jsonrpc: '2.0', id: message.id, result: null })
    }
  }

  #send(payload) {
    const body = JSON.stringify({ jsonrpc: '2.0', ...payload })
    this.#handle?.stdin?.write(`Content-Length: ${Buffer.byteLength(body, 'utf8')}\r\n\r\n${body}`)
  }

  #notify(method, params) {
    this.#send({ method, params })
  }

  #request(method, params, signal) {
    if (this.#disposed) return Promise.reject(lspError('LSP client disposed', 'LSP_DISPOSED'))
    const id = this.#nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#pending.delete(id)
        reject(lspError(`LSP ${method} timed out`, 'LSP_TIMEOUT'))
      }, LSP_TIMEOUT)
      const abort = () => {
        clearTimeout(timer)
        this.#pending.delete(id)
        this.#notify('$/cancelRequest', { id })
        reject(new DOMException('LSP query aborted', 'AbortError'))
      }
      signal?.addEventListener('abort', abort, { once: true })
      this.#pending.set(id, {
        resolve: value => { clearTimeout(timer); signal?.removeEventListener('abort', abort); resolve(value) },
        reject: error => { clearTimeout(timer); signal?.removeEventListener('abort', abort); reject(error) },
      })
      try { this.#send({ id, method, params }) } catch (error) { this.#pending.delete(id); clearTimeout(timer); reject(error) }
    })
  }

  #failAll(error) {
    for (const pending of this.#pending.values()) pending.reject(error)
    this.#pending.clear()
  }

  async #document(filePath, languageId, signal) {
    const resolved = await this.#ctx.fs.resolve(filePath, { cwd: this.#root, signal })
    const text = await this.#ctx.fs.readText(resolved, signal)
    if (Buffer.byteLength(text, 'utf8') > MAX_DOCUMENT) throw lspError('source file exceeds the LSP document limit', 'LSP_FILE_TOO_LARGE')
    const uri = pathToFileURL(filePath).href
    const prior = this.#documents.get(uri)
    if (prior === undefined) {
      this.#documents.set(uri, { version: 1, text })
      this.#notify('textDocument/didOpen', { textDocument: { uri, languageId, version: 1, text } })
    } else if (prior.text !== text) {
      prior.version += 1
      prior.text = text
      this.#notify('textDocument/didChange', {
        textDocument: { uri, version: prior.version },
        contentChanges: [{ text }],
      })
    }
    return uri
  }

  async query(request, signal) {
    await this.start(signal)
    const uri = await this.#document(request.filePath, request.languageId, signal)
    const method = request.operation === 'goToDefinition' ? 'textDocument/definition'
      : request.operation === 'findReferences' ? 'textDocument/references'
        : request.operation === 'goToImplementation' ? 'textDocument/implementation'
          : 'textDocument/hover'
    const params = request.operation === 'findReferences'
      ? { textDocument: { uri }, position: request.position, context: { includeDeclaration: true } }
      : { textDocument: { uri }, position: request.position }
    const result = await this.#request(method, params, signal)
    if (request.operation === 'hover') {
      const hover = result === null || result === undefined ? null : hoverText(result.contents)
      return {
        kind: 'hover',
        hover: hover === null || hover.contents === '' ? null : { contents: hover.contents, ...(result.range === undefined ? {} : { range: result.range }) },
      }
    }
    const entries = result === null || result === undefined ? [] : Array.isArray(result) ? result : [result]
    const locations = []
    for (const entry of entries) {
      if (entry === null || typeof entry !== 'object') continue
      if (typeof entry.uri === 'string' && entry.range !== undefined) locations.push({ uri: entry.uri, range: entry.range })
      else if (typeof entry.targetUri === 'string') locations.push({ uri: entry.targetUri, range: entry.targetSelectionRange ?? entry.targetRange })
    }
    return { kind: 'locations', locations, resolvedWorkspaceUri: pathToFileURL(this.#root).href }
  }

  dispose() {
    if (this.#disposed) return
    this.#disposed = true
    this.#failAll(lspError('LSP client disposed', 'LSP_DISPOSED'))
    try { this.#notify('shutdown', {}) ; this.#notify('exit', {}) } catch { /* transport already gone */ }
    this.#handle?.terminate()
  }
}

/** LSP provider that keeps one server instance per workspace root and server. */
export class RemoteLspProvider {
  #ctx
  #servers
  #extensions
  #clients = new Map()

  constructor(ctx, servers = DEFAULT_LSP_SERVERS) {
    this.#ctx = ctx
    this.#servers = servers
    const extensions = {}
    for (const server of servers) {
      for (const [extension, language] of Object.entries(server.extensions ?? {})) {
        if (extensions[extension] === undefined) extensions[extension] = language
      }
    }
    this.#extensions = extensions
    this.id = 'remote-workspaces'
    this.extensionToLanguage = extensions
  }

  #candidates(filePath) {
    const extension = filePath.slice(filePath.lastIndexOf('.')).toLowerCase()
    return this.#servers.filter(server => server.extensions?.[extension] !== undefined)
  }

  async #client(root, server, signal) {
    const key = `${root}\0${server.id}`
    let client = this.#clients.get(key)
    if (client === undefined) {
      client = new LspClient(this.#ctx, root, server)
      this.#clients.set(key, client)
    }
    try {
      await client.start(signal)
      return client
    } catch (error) {
      client.dispose()
      this.#clients.delete(key)
      throw error
    }
  }

  async query(request, signal) {
    const candidates = this.#candidates(request.filePath)
    if (candidates.length === 0) throw lspError(`no language server is configured for ${request.filePath}`, 'LSP_UNAVAILABLE')
    let lastError
    for (const server of candidates) {
      try {
        const client = await this.#client(request.workspaceRoot, server, signal)
        return await client.query({ ...request, filePath: request.filePath.startsWith('/') ? request.filePath : `${request.workspaceRoot}/${request.filePath}` }, signal)
      } catch (error) {
        lastError = error
        if (error?.name === 'AbortError') throw error
      }
    }
    throw lastError ?? lspError('no language server could answer the query', 'LSP_UNAVAILABLE')
  }

  dispose() {
    for (const client of this.#clients.values()) client.dispose()
    this.#clients.clear()
  }
}

export { pathOf }
