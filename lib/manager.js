/**
 * Remote workspace manager: connection records, remote directory picking,
 * Docker environment creation, durable mappings, and the small self-test used
 * by the agent tool.
 */

import { randomUUID } from 'node:crypto'
import { mkdir, readdir, rm, stat } from 'node:fs/promises'
import { copyLocalToRemote, copyRemoteToLocal, removeLocalTree, removeRemoteTree } from './convert.js'
import { basename, join, posix } from 'node:path'
import { IMAGE_PRESETS, containerName as defaultContainerName, ensureContainer, probeContainerShell, removeContainer, setupDevTools, listContainers } from './docker.js'
import { listRemoteDir, mkdirRemote, statRemote } from './fs-ops.js'
import { normalizeRemote, shortHash } from './paths.js'
import { SshTransport, localRipgrepPath } from './ssh.js'
import { defaultStateDir, loadState, publicConnection, publicGitProvider, saveState, transportConnection } from './state.js'
import { runtime } from './runtime.js'
import { createCanonicalWorkspace, installWorkspaceEntityAdapters, installWorkspaceRegistryAdapters } from './workspace-adapters.js'

/** @typedef {'key'|'password'|'agent'} AuthType */

/**
 * @param {string} value
 * @param {string} field
 */
function nonEmpty(value, field) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${field} is required`)
  return value.trim()
}

/**
 * Validate one remote POSIX absolute path without accepting control bytes.
 * @param {string} value
 */
function remotePath(value) {
  const text = nonEmpty(value, 'remotePath')
  if (!text.startsWith('/') || text.includes('\0') || text.includes('\\')) {
    throw new Error('remotePath must be an absolute POSIX path without backslashes')
  }
  return normalizeRemote(text)
}

/**
 * A display title that identifies the remote target and, for Docker
 * workspaces, the opaque environment/container hash name.
 * @param {{ remotePath: string, docker?: { containerName?: string } | null, connection: any }} input
 */
function defaultTitle(input) {
  const base = basename(input.remotePath) || 'workspace'
  const suffix = input.docker?.containerName ?? input.connection.name ?? input.connection.host
  const title = `${base} · ${suffix}`
  return title.length <= 120 ? title : `${title.slice(0, 116)}…`
}

/**
 * @param {unknown} error
 * @returns {string}
 */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

/** Owns the remote connection table and workspace mappings. */
export class RemoteWorkspaceManager {
  /**
   * @param {{ ctx: any, config: any, logger?: any }} options
   */
  constructor(options) {
    this.ctx = options.ctx
    this.config = options.config
    this.logger = options.logger
    this.stateDir = options.config.stateDir ?? defaultStateDir()
    this.registry = runtime.registry
    this.transport = new SshTransport({ stateDir: this.stateDir, logger: options.logger })
    runtime.transport = this.transport
    runtime.manager = this
    /** @type {{ version: number, connections: any[], workspaces: any[] }} */
    this.state = { version: 1, connections: [], workspaces: [] }
    this.persistQueue = Promise.resolve()
    this.initialized = false
  }

  /**
   * Load persisted state, recreate mirror directories, and publish mappings
   * to the execution services.
   */
  async init() {
    await mkdir(join(this.stateDir, 'known_hosts'), { recursive: true, mode: 0o700 })
    this.state = await loadState(this.stateDir)
    await this.transport.ready()
    this.registry.replace(this.state.workspaces)
    this.transport.setConnections(this.state.connections.map(transportConnection))
    installWorkspaceEntityAdapters(this.ctx.workspaceRegistry.list()[0])
    installWorkspaceRegistryAdapters(this.ctx.workspaceRegistry)
    this.initialized = true
    return this
  }

  /** Run one state mutation serially and persist it. */
  async #mutate(mutator) {
    const operation = this.persistQueue.then(async () => {
      const result = await mutator()
      await saveState(this.stateDir, this.state)
      this.transport.setConnections(this.state.connections.map(transportConnection))
      this.registry.replace(this.state.workspaces)
      return result
    })
    this.persistQueue = operation.then(() => {}, () => {})
    return operation
  }

  /**
   * Every workspace the DSH registry knows, with the remote facts this plugin
   * can attach to it.
   */
  workspaceOptions() {
    const workspaces = this.ctx.get('workspaceRegistry')?.list?.() ?? []
    return workspaces.map(workspace => {
      let remote = undefined
      try { remote = runtime.registry.findRemote(normalizeRemote(workspace.path)) } catch { /* local */ }
      const record = remote !== undefined && !('ambiguous' in remote) ? remote.record : undefined
      return {
        workspaceId: workspace.id,
        title: workspace.title ?? workspace.path,
        path: workspace.path,
        remote: record !== undefined,
        connectionId: record?.connectionId,
        remotePath: record?.remotePath,
        docker: record?.docker?.containerName ?? null,
        sessionCount: workspace.sessionIds?.length ?? 0,
      }
    })
  }

  /**
   * Clone the ordinary Sessions attached to a source workspace into a target
   * workspace, rewriting their header cwd to the target path.
   * @param {string} sourceWorkspaceId
   * @param {string} targetWorkspaceId
   * @param {{ signal?: AbortSignal }} [options]
   */
  async cloneSessions(sourceWorkspaceId, targetWorkspaceId, options = {}) {
    const registry = this.ctx.get('workspaceRegistry')
    const persistence = this.ctx.get('sessionPersistence')
    const source = registry?.get?.(sourceWorkspaceId)
    const target = registry?.get?.(targetWorkspaceId)
    if (source === undefined || target === undefined || persistence === undefined) return 0
    let copied = 0
    for (const sessionId of source.sessionIds ?? []) {
      options.signal?.throwIfAborted()
      let handle
      let childHandle
      try {
        handle = await persistence.open(sessionId, 'read', { signal: options.signal })
        if (handle.header.origin === 'subagent' || handle.header.origin === 'side') continue
        const read = await handle.read(0, undefined, { signal: options.signal })
        const childId = `session-${randomUUID()}`
        // Clone the stored log instead of running a new Agent: the Session is
        // readable immediately, and resuming it later recomposes the Agent.
        childHandle = await persistence.create({
          version: handle.header.version,
          id: childId,
          createdAt: Date.now(),
          cwd: target.path,
          isSeeded: false,
          ...(handle.header.agentPreset === undefined ? {} : { agentPreset: handle.header.agentPreset }),
        }, { signal: options.signal })
        await childHandle.append(read.events, { signal: options.signal })
        await childHandle.flush({ signal: options.signal })
        await target.attachSession(childId)
        copied += 1
      } catch (error) {
        this.logger?.warn?.(`dsh-remote-workspaces: could not copy session ${sessionId}: ${messageOf(error)}`)
      } finally {
        await childHandle?.close().catch(() => {})
        await handle?.close().catch(() => {})
      }
    }
    return copied
  }

  /**
   * Convert one workspace between local and remote storage. Files are streamed
   * with tar; ordinary Sessions are cloned before an optional source deletion.
   * @param {any} request
   */
  async convertWorkspace(request) {
    const registry = this.ctx.get('workspaceRegistry')
    if (registry === undefined) throw new Error('workspace registry is unavailable')
    const source = registry.get(request.sourceWorkspaceId)
    if (source === undefined) throw new Error('source workspace not found')
    const remote = (() => { try { return runtime.registry.findRemote(normalizeRemote(source.path)) } catch { return undefined } })()
    const sourceRemote = remote !== undefined && !('ambiguous' in remote) ? remote.record : undefined
    const mode = request.mode === 'to-local' ? 'to-local' : 'to-remote'
    if (mode === 'to-remote' && sourceRemote !== undefined) throw new Error('source workspace is already remote')
    if (mode === 'to-local' && sourceRemote === undefined) throw new Error('source workspace is already local')
    const copySessions = request.copySessions !== false
    const deleteSource = request.deleteSource === true
    const deleteSourceFiles = request.deleteSourceFiles === true
    const targetPath = String(request.targetPath ?? '').trim()
    if (!targetPath.startsWith('/')) throw new Error('target path must be an absolute path')
    if (targetPath === source.path || targetPath.startsWith(`${source.path}/`) || source.path.startsWith(`${targetPath}/`)) {
      throw new Error('source and target directories must not contain each other')
    }
    let targetWorkspace
    let targetRecord
    let copied = 0
    if (mode === 'to-remote') {
      if (!request.connectionId) throw new Error('connectionId is required for a remote target')
      const created = await this.createWorkspace({
        connectionId: request.connectionId,
        remotePath: targetPath,
        title: request.title?.trim() || source.title,
        docker: request.docker?.enabled === true ? request.docker : undefined,
        createFolder: true,
        signal: request.signal,
      })
      targetRecord = this.record(created.workspaceId)
      targetWorkspace = registry.get(created.workspaceId)
      if (targetWorkspace === undefined) throw new Error('remote target workspace was not registered')
      const connection = this.connection(targetRecord.connectionId)
      await copyLocalToRemote(this.transport, transportConnection(connection), source.path, targetRecord.remotePath, targetRecord.docker, { signal: request.signal })
    } else {
      let existing
      try { existing = await stat(targetPath) } catch (error) { if (error?.code !== 'ENOENT') throw error }
      if (existing !== undefined) {
        if (!existing.isDirectory()) throw new Error('target path exists and is not a directory')
        if ((await readdir(targetPath)).length > 0) throw new Error('target directory is not empty')
      }
      await mkdir(targetPath, { recursive: true })
      targetWorkspace = await createCanonicalWorkspace(registry, targetPath, request.title?.trim() || source.title)
      targetRecord = sourceRemote
      if (sourceRemote !== undefined) {
        const connection = this.connection(sourceRemote.connectionId)
        await copyRemoteToLocal(this.transport, transportConnection(connection), sourceRemote.docker, sourceRemote.remotePath, targetPath, { signal: request.signal })
      }
    }
    if (copySessions) {
      copied = await this.cloneSessions(source.id, targetWorkspace.id, { signal: request.signal })
    }
    if (deleteSource) {
      if (deleteSourceFiles) {
        if (sourceRemote !== undefined) {
          const connection = this.connection(sourceRemote.connectionId)
          await removeRemoteTree(this.transport, transportConnection(connection), sourceRemote.docker, sourceRemote.remotePath, { signal: request.signal })
        } else {
          await removeLocalTree(source.path)
        }
      }
      if (sourceRemote !== undefined) {
        await this.removeWorkspace(source.id, { removeContainer: deleteSourceFiles })
      } else {
        await registry.delete(source.id).catch(() => {})
      }
    }
    return {
      sourceWorkspaceId: source.id,
      targetWorkspaceId: targetWorkspace.id,
      targetPath: targetWorkspace.path,
      mode,
      sessionsCopied: copied,
      sourceDeleted: deleteSource,
      sourceFilesDeleted: deleteSource && deleteSourceFiles,
    }
  }

  /**
   * Run one git command in the execution world that owns `cwd`.
   * @param {string} cwd
   * @param {readonly string[]} args
   * @param {{ signal?: AbortSignal }} [options]
   */
  async gitExec(cwd, args, options = {}) {
    if (typeof cwd !== 'string' || !cwd.startsWith('/')) throw new Error('workspace path must be absolute')
    const subprocess = this.ctx.get('subprocess')
    if (subprocess === undefined) throw new Error('subprocess service is unavailable')
    const handle = subprocess.spawn({
      argv: ['git', ...args],
      cwd,
      stdio: { stdin: 'ignore', stdout: { maxBytes: 4 * 1024 * 1024 }, stderr: { maxBytes: 1024 * 1024 } },
      graceMs: 5000,
      signal: options.signal,
    })
    const outcome = await handle.done
    return {
      code: outcome.exitCode ?? -1,
      stdout: handle.collected.stdout?.readFrom(0).text ?? '',
      stderr: handle.collected.stderr?.readFrom(0).text ?? '',
    }
  }

  /** @param {string} cwd */
  async gitInfo(cwd, options = {}) {
    const root = await this.gitExec(cwd, ['rev-parse', '--show-toplevel'], options)
    if (root.code !== 0) return { repo: false, path: cwd, error: root.stderr.trim() || 'not a git repository' }
    const repo = root.stdout.trim()
    const [branch, branches, status, graph, commits] = await Promise.all([
      this.gitExec(repo, ['rev-parse', '--abbrev-ref', 'HEAD'], options),
      this.gitExec(repo, ['for-each-ref', '--format=%(refname:short)\t%(objectname)\t%(upstream:short)\t%(upstream:track)', 'refs/heads', 'refs/remotes'], options),
      this.gitExec(repo, ['status', '--porcelain=v1'], options),
      this.gitExec(repo, ['log', '--all', '--graph', '--decorate=short', '--date=short', '--pretty=format:%h\t%an\t%ad\t%d\t%s', '-n', '160'], options),
      this.gitExec(repo, ['log', '--all', '--date=short', '--pretty=format:%H%x1f%P%x1f%an%x1f%ad%x1f%d%x1f%s', '-n', '160'], options),
    ])
    const current = branch.code === 0 ? branch.stdout.trim() : ''
    return {
      repo: true,
      path: cwd,
      root: repo,
      branch: current,
      branches: branches.stdout.trim().split('\n').filter(Boolean).map(line => {
        const [name, hash, upstream, track] = line.split('\t')
        return { name, hash: hash || '', upstream: upstream || '', track: track || '', current: name === current }
      }),
      status: status.stdout.trim(),
      graph: graph.stdout.trim(),
      commits: commits.stdout.trim().split('\n').filter(Boolean).map(line => {
        const [hash, parents, author, date, refs, subject] = line.split('\x1f')
        return { hash, parents: parents ? parents.split(' ').filter(Boolean) : [], author, date, refs: refs ?? '', subject }
      }),
    }
  }

  /**
   * @param {string} cwd
   * @param {string} hash
   */
  async gitCommit(cwd, hash) {
    if (!/^[0-9a-f]{4,64}$/iu.test(String(hash))) throw new Error('invalid commit hash')
    const root = await this.gitExec(cwd, ['rev-parse', '--show-toplevel'])
    if (root.code !== 0) throw new Error(root.stderr.trim() || 'not a Git repository')
    const repo = root.stdout.trim()
    const format = '%H%x1f%P%x1f%an%x1f%ae%x1f%cn%x1f%ce%x1f%cI%x1f%aI%x1f%B'
    const [show, names, stats] = await Promise.all([
      this.gitExec(repo, ['show', '-s', `--format=${format}`, hash]),
      this.gitExec(repo, ['diff-tree', '--root', '--no-commit-id', '--name-status', '-r', '-M', hash]),
      this.gitExec(repo, ['diff-tree', '--root', '--no-commit-id', '--numstat', '-r', '-M', hash]),
    ])
    if (show.code !== 0) throw new Error(show.stderr.trim() || `git show exited ${show.code}`)
    const [full, parents, author, email, committer, committerEmail, committedAt, authoredAt, message] = show.stdout.split('\x1f')
    const statuses = new Map()
    for (const line of names.stdout.split('\n')) {
      if (line.trim() === '') continue
      const parts = line.split('\t')
      const status = parts[0]?.slice(0, 1) ?? 'M'
      const file = parts.length > 2 ? parts.at(-1) : parts[1]
      if (file) statuses.set(file, status)
    }
    const changed = new Map()
    for (const line of stats.stdout.split('\n')) {
      if (line.trim() === '') continue
      const [additions, deletions, ...rest] = line.split('\t')
      const file = rest.join('\t')
      if (!file) continue
      changed.set(file, { additions: Number(additions) || 0, deletions: Number(deletions) || 0 })
    }
    const files = [...new Set([...statuses.keys(), ...changed.keys()])].map(file => ({
      path: file,
      status: statuses.get(file) ?? 'M',
      additions: changed.get(file)?.additions ?? 0,
      deletions: changed.get(file)?.deletions ?? 0,
    }))
    return {
      hash: full,
      parents: parents ? parents.split(' ').filter(Boolean) : [],
      author, email, committer, committerEmail, committedAt, authoredAt,
      message: message.trim(),
      files,
    }
  }

  /**
   * Return the two sides of one commit change for Monaco's diff editor.
   * @param {string} cwd
   * @param {string} hash
   * @param {string} file
   */
  async gitCommitDiff(cwd, hash, file) {
    if (!/^[0-9a-f]{4,64}$/iu.test(String(hash))) throw new Error('invalid commit hash')
    const clean = String(file ?? '').replace(/^\.\//u, '')
    if (clean === '' || clean.includes('\0')) throw new Error('invalid file path')
    const root = await this.gitExec(cwd, ['rev-parse', '--show-toplevel'])
    if (root.code !== 0) throw new Error(root.stderr.trim() || 'not a Git repository')
    const repo = root.stdout.trim()
    const before = await this.gitExec(repo, ['show', `${hash}^:${clean}`])
    const after = await this.gitExec(repo, ['show', `${hash}:${clean}`])
    const oldText = before.code === 0 ? before.stdout : ''
    const newText = after.code === 0 ? after.stdout : ''
    return { hash, file: clean, oldText, newText, binary: oldText.includes('\0') || newText.includes('\0') }
  }

  /** @param {string} cwd */
  async gitInit(cwd) {
    const result = await this.gitExec(cwd, ['init'])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git init exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd @param {string[]} files */
  async gitStage(cwd, files = []) {
    const args = ['add', '--', ...(files.length > 0 ? files : ['.'])]
    const result = await this.gitExec(cwd, args)
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git add exited ${result.code}`)
    return { ok: true }
  }

  /** @param {string} cwd @param {string[]} files */
  async gitUnstage(cwd, files = []) {
    const args = ['restore', '--staged', '--', ...(files.length > 0 ? files : ['.'])]
    const result = await this.gitExec(cwd, args)
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git restore exited ${result.code}`)
    return { ok: true }
  }

  /** @param {string} cwd @param {string} message */
  async gitCommitChanges(cwd, message) {
    const text = String(message ?? '').trim()
    if (text === '') throw new Error('commit message is required')
    const result = await this.gitExec(cwd, ['commit', '-m', text])
    if (result.code !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || `git commit exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /** @param {string} cwd */
  async gitRemotes(cwd) {
    const result = await this.gitExec(cwd, ['remote', '-v'])
    const remotes = []
    if (result.code === 0) {
      for (const line of result.stdout.split('\n')) {
        const match = line.trim().match(/^(\S+)\s+(.+?)\s+\((?:fetch|push)\)$/u)
        if (match !== null) remotes.push({ name: match[1], url: match[2] })
      }
    }
    if (remotes.length === 0) {
      const configured = await this.gitExec(cwd, ['config', '--get-regexp', '^remote\..*\.url$'])
      if (configured.code === 0) {
        for (const line of configured.stdout.split('\n')) {
          const match = line.match(/^remote\.(.+)\.url\s+(.+)$/u)
          if (match !== null) remotes.push({ name: match[1], url: match[2].trim() })
        }
      }
    }
    const seen = new Set()
    return remotes.filter(remote => { if (seen.has(remote.name)) return false; seen.add(remote.name); return true })
  }

  /** @param {string} cwd @param {string} name @param {string} url */
  async gitSetRemote(cwd, name, url) {
    const remote = String(name ?? '').trim()
    const target = String(url ?? '').trim()
    if (!/^[A-Za-z0-9._-]+$/u.test(remote) || target === '') throw new Error('invalid remote')
    const existing = await this.gitRemotes(cwd)
    const result = await this.gitExec(cwd, existing.some(entry => entry.name === remote) ? ['remote', 'set-url', remote, target] : ['remote', 'add', remote, target])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git remote exited ${result.code}`)
    return { ok: true }
  }

  /** @param {string} cwd @param {string} file @param {boolean} staged */
  async gitWorkingDiff(cwd, file, staged = false) {
    const root = await this.gitExec(cwd, ['rev-parse', '--show-toplevel'])
    if (root.code !== 0) throw new Error(root.stderr.trim() || 'not a Git repository')
    const repo = root.stdout.trim()
    const clean = String(file ?? '').replace(/^\.\//u, '')
    if (clean === '') throw new Error('invalid file path')
    const before = await this.gitExec(repo, ['show', `HEAD:${clean}`])
    const after = staged
      ? await this.gitExec(repo, ['show', `:${clean}`])
      : await this.readWorkspaceFile(`${repo.replace(/\/+$/u, '')}/${clean}`).catch(() => ({ text: '' }))
    const oldText = before.code === 0 ? before.stdout : ''
    const newText = typeof after.text === 'string' ? after.text : ''
    return { file: clean, oldText, newText, binary: oldText.includes('\0') || newText.includes('\0') }
  }

  /** @param {boolean} enabled */
  setGitInterception(enabled) {
    this.gitInterceptCommits = enabled === true
    return { enabled: this.gitInterceptCommits }
  }

  gitInterception() { return { enabled: this.gitInterceptCommits === true } }

  /** @param {string} cwd */
  async gitFetch(cwd) {
    const root = await this.gitExec(cwd, ['rev-parse', '--show-toplevel'])
    if (root.code !== 0) throw new Error(root.stderr.trim() || 'not a Git repository')
    const result = await this.gitExec(root.stdout.trim(), ['fetch', '--all', '--prune'], { timeoutMs: 120000 })
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git fetch exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /**
   * @param {string} cwd
   * @param {string} branch
   */
  async gitSwitch(cwd, branch) {
    if (!/^[A-Za-z0-9._/@+-]+$/u.test(branch) || branch.startsWith('-')) throw new Error('invalid branch name')
    const result = await this.gitExec(cwd, ['switch', branch])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git switch exited ${result.code}`)
    return { branch, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /**
   * Rebase the current branch onto another branch.
   * @param {string} cwd
   * @param {string} branch
   */
  async gitRebase(cwd, branch) {
    if (!/^[A-Za-z0-9._/@+-]+$/u.test(branch) || branch.startsWith('-')) throw new Error('invalid branch name')
    const result = await this.gitExec(cwd, ['rebase', branch])
    if (result.code !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || `git rebase exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /**
   * Merge one branch into the current branch.
   * @param {string} cwd
   * @param {string} branch
   */
  async gitMerge(cwd, branch) {
    if (!/^[A-Za-z0-9._/@+-]+$/u.test(branch) || branch.startsWith('-')) throw new Error('invalid branch name')
    const result = await this.gitExec(cwd, ['merge', '--no-edit', branch])
    if (result.code !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || `git merge exited ${result.code}`)
    return { ok: true, output: `${result.stdout}${result.stderr}`.trim() }
  }

  /**
   * @param {string} cwd
   * @param {string} name
   * @param {boolean} checkout
   */
  async gitCreateBranch(cwd, name, checkout = true) {
    if (!/^[A-Za-z0-9._/@+-]+$/u.test(name) || name.startsWith('-')) throw new Error('invalid branch name')
    const result = await this.gitExec(cwd, checkout ? ['switch', '-c', name] : ['branch', name])
    if (result.code !== 0) throw new Error(result.stderr.trim() || `git exited ${result.code}`)
    return { branch: name }
  }

  /** @param {string} path */
  async readWorkspaceFile(path, options = {}) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    const target = await fs.resolve(path, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    const text = await fs.readText(target, options.signal)
    return { path, text, version: info?.version }
  }

  /** @param {string} path @param {string} text @param {any} version */
  async writeWorkspaceFile(path, text, version, options = {}) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    const target = await fs.resolve(path, { signal: options.signal })
    const expected = version === undefined || version === null ? undefined : { kind: 'replaceIfVersion', version }
    let policy = this.ctx.sandboxPolicy?.resolve?.()
    try {
      const remote = runtime.registry.findRemote(normalizeRemote(path))
      if (remote !== undefined && !('ambiguous' in remote)) {
        policy = { ...(policy ?? { mode: 'workspace-write' }), mode: 'workspace-write', workspaceRoot: remote.record.remotePath }
      }
    } catch { /* local path */ }
    await fs.writeText(target, text, expected, options.signal, policy)
    return { ok: true }
  }

  /**
   * Search workspace content with ripgrep in the execution world that owns
   * `path`; remote cwd is routed to the uploaded remote rg binary.
   * @param {string} path
   * @param {string} query
   * @param {{ include?: string, exclude?: string, signal?: AbortSignal }} [options]
   */
  async replaceWorkspace(path, query, replacement, options = {}) {
    const search = await this.searchWorkspace(path, query, options)
    if (search.files.length === 0) return { changed: 0 }
    let pattern
    try {
      const escaped = String(query).replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
      const body = options.wholeWord === true ? `\\b${options.regex === true ? query : escaped}\\b` : (options.regex === true ? query : escaped)
      pattern = new RegExp(body, `g${options.caseSensitive === true ? '' : 'i'}u`)
    } catch (error) { throw new Error(`invalid regular expression: ${error instanceof Error ? error.message : String(error)}`) }
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    let changed = 0
    const excludedByFile = new Map()
    for (const entry of Array.isArray(options.excluded) ? options.excluded : []) {
      if (typeof entry?.path !== 'string') continue
      if (!excludedByFile.has(entry.path)) excludedByFile.set(entry.path, new Set())
      excludedByFile.get(entry.path).add(`${entry.line}:${entry.column}`)
    }
    const replacementOf = matched => {
      const literal = String(replacement)
      if (options.preserveCase !== true) return literal
      if (matched === matched.toUpperCase()) return literal.toUpperCase()
      if (matched === matched.toLowerCase()) return literal.toLowerCase()
      if (matched[0] === matched[0].toUpperCase()) return literal[0]?.toUpperCase() + literal.slice(1)
      return literal
    }
    for (const file of search.files) {
      const target = await fs.resolve(file.path)
      const info = await fs.stat(target)
      const text = await fs.readText(target)
      const excluded = excludedByFile.get(file.path)
      let next
      if (excluded === undefined || excluded.size === 0) {
        next = text.replace(pattern, (...args) => replacementOf(args[0]))
      } else {
        next = text.split('\n').map((line, index) => {
          const lineNumber = index + 1
          return line.replace(new RegExp(pattern.source, pattern.flags), (...args) => {
            const offset = Number(args[args.length - 2])
            const column = (Number.isFinite(offset) ? offset : 0) + 1
            return excluded.has(`${lineNumber}:${column}`) ? args[0] : replacementOf(args[0])
          })
        }).join('\n')
      }
      if (next === text) continue
      await fs.writeText(target, next, { kind: 'replaceIfVersion', version: info?.version }, undefined, this.policyFor(target.displayPath ?? target.path ?? file.path))
      changed += 1
    }
    return { changed }
  }

  async searchWorkspace(path, query, options = {}) {
    const term = String(query ?? '')
    if (term.trim() === '') return { query: term, files: [], truncated: false }
    const subprocess = this.ctx.get('subprocess')
    if (subprocess === undefined) throw new Error('subprocess service is unavailable')
    const args = ['rg', '--json', '--no-messages', '--max-count', '200', '--max-filesize', '2M', '--glob', '!.git/**']
    if (options.caseSensitive !== true) args.push('-i')
    if (options.wholeWord === true) args.push('-w')
    if (options.regex !== true) args.push('--fixed-strings')
    if (typeof options.include === 'string' && options.include.trim() !== '') {
      for (const glob of options.include.split(',').map(value => value.trim()).filter(Boolean)) args.push('--glob', glob)
    }
    if (typeof options.exclude === 'string' && options.exclude.trim() !== '') {
      for (const glob of options.exclude.split(',').map(value => value.trim()).filter(Boolean)) args.push('--glob', `!${glob}`)
    }
    args.push('--', term, '.')
    const handle = subprocess.spawn({
      argv: args,
      cwd: path,
      stdio: { stdin: 'ignore', stdout: { maxBytes: 8 * 1024 * 1024 }, stderr: { maxBytes: 512 * 1024 } },
      graceMs: 5000,
      signal: options.signal,
    })
    const outcome = await handle.done
    const stdout = handle.collected.stdout?.readFrom(0).text ?? ''
    if ((outcome.exitCode ?? 1) > 1) throw new Error(handle.collected.stderr?.readFrom(0).text?.trim() || `ripgrep exited ${outcome.exitCode}`)
    const groups = new Map()
    let count = 0
    let truncated = false
    for (const line of stdout.split('\n')) {
      if (!line.startsWith('{')) continue
      let record
      try { record = JSON.parse(line) } catch { continue }
      if (record.type !== 'match') continue
      if (count >= 500) { truncated = true; break }
      const relative = record.data?.path?.text
      if (typeof relative !== 'string') continue
      const filePath = relative.startsWith('/') ? relative : `${path.replace(/\/+$/u, '')}/${relative.replace(/^\.\//u, '')}`
      let group = groups.get(filePath)
      if (group === undefined) { group = []; groups.set(filePath, group) }
      const lineNumber = Number(record.data?.line_number ?? 0)
      const first = record.data?.submatches?.[0]
      group.push({
        line: lineNumber,
        column: Number(first?.start ?? 0) + 1,
        text: String(record.data?.lines?.text ?? '').replace(/\r?\n$/u, ''),
      })
      count += 1
    }
    return {
      query: term,
      files: [...groups.entries()].map(([file, matches]) => ({ path: file, matches })),
      truncated,
    }
  }

  /**
   * Move one regular file into a destination directory.
   * @param {string} source
   * @param {string} destinationDir
   */
  async moveWorkspaceFile(source, destinationDir) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    const from = await fs.resolve(source)
    const info = await fs.stat(from)
    if (info?.type !== 'file') throw new Error('only regular files can be moved')
    const name = String(source).split('/').at(-1)
    if (!name) throw new Error('invalid source path')
    const to = await fs.resolve(`${String(destinationDir).replace(/\/+$/u, '')}/${name}`)
    const outcome = await fs.moveFile(from, to, {}, undefined, this.policyFor(to.displayPath ?? to.path ?? destinationDir))
    return { source, destination: `${String(destinationDir).replace(/\/+$/u, '')}/${name}`, ...outcome }
  }

  /**
   * @param {string} directory
   * @param {string} name
   * @param {string} base64
   */
  async uploadWorkspaceFile(directory, name, base64) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    if (typeof name !== 'string' || name === '' || name.includes('/') || name === '.' || name === '..') throw new Error('invalid file name')
    const target = await fs.resolve(`${String(directory).replace(/\/+$/u, '')}/${name}`)
    const bytes = Buffer.from(String(base64 ?? ''), 'base64')
    const outcome = await fs.writeBytes(target, bytes, undefined, undefined, this.policyFor(target.displayPath ?? target.path ?? directory))
    return { path: `${String(directory).replace(/\/+$/u, '')}/${name}`, ...outcome }
  }

  /** @param {string} path */
  policyFor(path) {
    let policy = this.ctx.sandboxPolicy?.resolve?.()
    try {
      const remote = runtime.registry.findRemote(normalizeRemote(path))
      if (remote !== undefined && !('ambiguous' in remote)) {
        policy = { ...(policy ?? { mode: 'workspace-write' }), mode: 'workspace-write', workspaceRoot: remote.record.remotePath }
      }
    } catch { /* local path */ }
    return policy
  }

  /** @param {string} path @param {'file'|'directory'} type */
  async createWorkspaceEntry(path, type) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    if (type === 'directory') {
      const subprocess = this.ctx.get('subprocess')
      if (subprocess === undefined) throw new Error('subprocess service is unavailable')
      const handle = subprocess.spawn({ argv: ['mkdir', '-p', '--', path], cwd: path.slice(0, Math.max(1, path.lastIndexOf('/'))) || '/', stdio: { stdin: 'ignore', stdout: { maxBytes: 64 * 1024 }, stderr: { maxBytes: 64 * 1024 } }, graceMs: 5000 })
      const outcome = await handle.done
      if ((outcome.exitCode ?? 1) !== 0) throw new Error(handle.collected.stderr?.readFrom(0).text?.trim() || `mkdir exited ${outcome.exitCode}`)
      return { path, type }
    }
    const target = await fs.resolve(path)
    await fs.writeText(target, '', undefined, undefined, this.policyFor(target.displayPath ?? target.path ?? path))
    return { path, type: 'file' }
  }

  /** @param {string} path */
  async statWorkspaceFile(path, options = {}) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    const target = await fs.resolve(path, { signal: options.signal })
    const info = await fs.stat(target, options.signal)
    return { type: info?.type, size: info?.size, version: info?.version }
  }

  /** @param {string} path @param {AbortSignal} [signal] */
  async readWorkspaceBytes(path, signal) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    const target = await fs.resolve(path, { signal })
    return fs.readBytes(target, signal, 64 * 1024 * 1024)
  }

  /** @param {string} path */
  async listWorkspaceDir(path, options = {}) {
    const fs = this.ctx.get('fs')
    if (fs === undefined) throw new Error('filesystem service is unavailable')
    const target = await fs.resolve(path, { signal: options.signal })
    const entries = await fs.listDir(target, options.signal)
    return entries.map(entry => ({ name: entry.name, type: entry.type, path: `${path.replace(/\/+$/u, '')}/${entry.name}` }))
  }

  /** @param {string} id */
  connection(id) {
    const connection = this.state.connections.find(entry => entry.id === id)
    if (connection === undefined) throw new Error(`unknown remote connection ${JSON.stringify(id)}`)
    return connection
  }

  /** @param {string} workspaceId */
  record(workspaceId) {
    const record = this.state.workspaces.find(entry => entry.workspaceId === workspaceId)
    if (record === undefined) throw new Error(`unknown remote workspace ${JSON.stringify(workspaceId)}`)
    return record
  }

  /** @returns {any[]} */
  listConnections() {
    return this.state.connections.map(publicConnection)
  }

  /** @returns {any[]} */
  listWorkspaces() {
    return this.state.workspaces.map(record => ({
      workspaceId: record.workspaceId,
      connectionId: record.connectionId,
      remotePath: record.remotePath,
      title: record.title,
      rgPath: record.rgPath,
      docker: record.docker,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      environment: record.docker?.containerName ?? `ssh-${shortHash(`${record.connectionId}:${record.remotePath}`, 8)}`,
      connection: this.state.connections.filter(entry => entry.id === record.connectionId).map(publicConnection)[0],
    }))
  }

  /** Global Git provider credentials; the token stays host-side. */
  listGitProviders() {
    return this.state.gitProviders.map(publicGitProvider)
  }

  /** Host-only credential rows for the git subprocess helper. */
  gitCredentials() {
    return this.state.gitProviders
      .filter(provider => typeof provider.token === 'string' && provider.token !== '')
      .map(provider => ({ host: provider.host, username: provider.username, token: provider.token }))
  }

  /**
   * Create or update one Git provider. An omitted token keeps the saved one.
   * @param {any} input
   */
  async saveGitProvider(input) {
    const kind = ['github', 'gitlab', 'gitee', 'custom'].includes(input.kind) ? input.kind : 'custom'
    const defaults = { github: 'github.com', gitlab: 'gitlab.com', gitee: 'gitee.com' }
    let host = String(input.host ?? '').trim() || defaults[kind] || ''
    if (host.includes('://')) {
      try { host = new URL(host).hostname } catch { /* keep the user spelling for validation */ }
    }
    host = host.replace(/\/+$/u, '').toLowerCase()
    if (!/^[a-z0-9.-]+(?::\d+)?$/u.test(host)) throw new Error('host is required')
    const username = nonEmpty(input.username, 'username')
    if (/[\t\r\n\u0000\u001f]/u.test(username)) throw new Error('username cannot contain control separators')
    const existing = input.id ? this.state.gitProviders.find(provider => provider.id === input.id) : undefined
    if (this.state.gitProviders.some(provider => provider.host === host && provider.id !== existing?.id)) {
      throw new Error(`a Git credential for ${host} already exists`)
    }
    const token = input.token === undefined || input.token === '' ? existing?.token : String(input.token)
    if (typeof token !== 'string' || token === '') throw new Error('token is required')
    if (/[\t\r\n\u0000\u001f]/u.test(token)) throw new Error('token cannot contain control separators')
    const candidate = {
      id: existing?.id ?? randomUUID(),
      name: nonEmpty(input.name ?? username, 'name'),
      kind,
      host,
      username,
      token,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    this.state.gitProviders = [...this.state.gitProviders.filter(provider => provider.id !== candidate.id), candidate]
    await this.#mutate(async () => {})
    return publicGitProvider(candidate)
  }

  /** @param {string} id */
  async removeGitProvider(id) {
    await this.#mutate(async () => {
      this.state.gitProviders = this.state.gitProviders.filter(provider => provider.id !== id)
    })
  }

  /** Discovery data for the client dialog. */
  descriptors() {
    return {
      connections: this.listConnections(),
      workspaces: this.listWorkspaces(),
      gitProviders: this.listGitProviders(),
      images: this.config.imagePresets?.length ? this.config.imagePresets : IMAGE_PRESETS,
    }
  }

  /**
   * Create or update one SSH connection, verifying it before saving.
   * @param {any} input
   */
  async saveConnection(input) {
    const name = nonEmpty(input.name ?? input.host, 'name')
    const host = nonEmpty(input.host, 'host')
    const user = nonEmpty(input.user, 'user')
    const port = Number(input.port ?? 22)
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('port must be an integer between 1 and 65535')
    const authType = input.authType ?? (input.keyPath ? 'key' : 'password')
    if (!['key', 'password', 'agent'].includes(authType)) throw new Error('authType must be key, password, or agent')
    const existing = input.id ? this.connection(input.id) : undefined
    const auth = {
      type: authType,
      ...(authType === 'key' ? { keyPath: nonEmpty(input.keyPath ?? existing?.auth?.keyPath, 'keyPath') } : {}),
      ...(input.secret ? { secret: String(input.secret) } : existing?.auth?.secret ? { secret: existing.auth.secret } : {}),
    }
    const candidate = {
      id: existing?.id ?? randomUUID(),
      name,
      host,
      port,
      user,
      auth,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const probeTransport = new SshTransport({ stateDir: this.stateDir, logger: this.logger })
    probeTransport.setConnections([candidate])
    const probe = await probeTransport.probe(candidate)
    candidate.fingerprint = probe.fingerprint
    candidate.home = probe.home
    candidate.docker = probe.docker
    candidate.git = probe.git
    const removed = this.state.connections.filter(entry => entry.id !== candidate.id)
    this.state.connections = [...removed, candidate]
    await this.#mutate(async () => {})
    return publicConnection(candidate)
  }

  /** @param {string} id */
  async testConnection(id) {
    const connection = this.connection(id)
    const probe = await this.transport.probe(transportConnection(connection))
    await this.#mutate(async () => {
      connection.fingerprint = probe.fingerprint
      connection.home = probe.home
      connection.docker = probe.docker
      connection.git = probe.git
      connection.updatedAt = new Date().toISOString()
    })
    return { ...publicConnection(connection), latencyMs: probe.latencyMs, rg: probe.rg }
  }

  /** @param {string} id */
  async removeConnection(id) {
    await this.#mutate(async () => {
      this.state.connections = this.state.connections.filter(entry => entry.id !== id)
    })
  }

  /**
   * List one remote directory for the picker.
   * @param {string} connectionId
   * @param {string | undefined} path
   */
  async browse(connectionId, path) {
    const connection = this.connection(connectionId)
    const start = path?.trim() ? remotePath(path) : normalizeRemote(connection.home ?? '/')
    const info = await statRemote(this.transport, transportConnection(connection), start)
    if (info === undefined) throw new Error(`remote directory does not exist: ${start}`)
    if (info.type !== 'directory') throw new Error(`remote path is not a directory: ${start}`)
    const entries = await listRemoteDir(this.transport, transportConnection(connection), start)
    const crumbs = []
    let cursor = start
    for (;;) {
      crumbs.unshift({ name: cursor === '/' ? '/' : posix.basename(cursor), path: cursor })
      const parent = posix.dirname(cursor)
      if (parent === cursor) break
      cursor = parent
    }
    return {
      path: start,
      home: connection.home,
      crumbs,
      entries: entries
        .filter(entry => entry.type === 'directory')
        .map(entry => ({ name: entry.name, path: posix.join(start, entry.name), type: entry.type, hidden: entry.name.startsWith('.') })),
    }
  }

  /**
   * Create one child directory for the picker.
   * @param {string} connectionId
   * @param {string} parent
   * @param {string} name
   */
  async mkdir(connectionId, parent, name) {
    const connection = this.connection(connectionId)
    const clean = nonEmpty(name, 'name')
    if (clean === '.' || clean === '..' || clean.includes('/') || clean.includes('\0')) {
      throw new Error('directory name must be one path segment')
    }
    const target = posix.join(remotePath(parent), clean)
    await mkdirRemote(this.transport, transportConnection(connection), target)
    return target
  }

  /**
   * Register a DSH Workspace whose path is the remote directory. The stock
   * create() insists on a local stat; this uses the registry's internal
   * canonical creation step after the SSH probe has already proved the remote
   * directory is a directory.
   * @param {string} path
   * @param {string} title
   */
  async #createRemoteWorkspace(path, title) {
    const registry = this.ctx.workspaceRegistry
    const workspace = await createCanonicalWorkspace(registry, path, title)
    installWorkspaceEntityAdapters(workspace)
    return workspace
  }

  /**
   * Create a DSH workspace backed by a remote directory, optionally with a
   * Docker dev environment.
   * @param {any} request
   */
  async createWorkspace(request) {
    const connection = this.connection(request.connectionId)
    const target = remotePath(request.remotePath)
    const transportConnectionValue = transportConnection(connection)
    let stat = await statRemote(this.transport, transportConnectionValue, target)
    if (stat === undefined) {
      if (request.createFolder === false) throw new Error(`remote directory does not exist: ${target}`)
      await mkdirRemote(this.transport, transportConnectionValue, target)
      stat = await statRemote(this.transport, transportConnectionValue, target)
    }
    if (stat?.type !== 'directory') throw new Error(`remote path is not a directory: ${target}`)

    const dockerRequest = request.docker?.enabled === true ? request.docker : undefined
    const image = dockerRequest ? nonEmpty(dockerRequest.image, 'docker.image') : undefined
    const requestedName = dockerRequest?.containerName?.trim() || undefined
    const resolvedContainerName = dockerRequest
      ? (requestedName ?? defaultContainerName(connection.id, target))
      : undefined
    const explicitTitle = request.title?.trim()
    const title = explicitTitle || defaultTitle({
          remotePath: target,
          connection,
          docker: resolvedContainerName ? { containerName: resolvedContainerName } : null,
        })
    const workspace = await this.#createRemoteWorkspace(target, title)
    let created
    try {
      if (dockerRequest) {
        const container = await ensureContainer(this.transport, transportConnectionValue, {
          remotePath: target,
          image,
          workspaceId: workspace.id,
          name: resolvedContainerName,
          signal: request.signal,
        })
        const shell = await probeContainerShell(this.transport, transportConnectionValue, container.name)
        let setupLog
        if (dockerRequest.installTools !== false) {
          setupLog = await setupDevTools(this.transport, transportConnectionValue, container.name, { language: dockerRequest.language, signal: request.signal })
        }
        created = {
          ...container,
          shell,
          path: target,
          ...(setupLog === undefined ? {} : { setupLog }),
        }
      }
      const rgPath = posix.join(connection.home ?? `/home/${connection.user}`, '.dsh-remote', 'bin', 'rg')
      const rgReady = await this.transport.ensureRipgrep(transportConnectionValue, localRipgrepPath(), rgPath)
      const record = {
        workspaceId: workspace.id,
        connectionId: connection.id,
        remotePath: target,
        title,
        rgPath: rgReady ? rgPath : undefined,
        docker: created
          ? {
              enabled: true,
              containerName: created.name,
              containerId: created.id,
              image: created.image,
              imageId: created.imageId,
              shell: created.shell,
              reused: created.reused,
              setup: created.setupLog,
            }
          : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      this.state.workspaces = [...this.state.workspaces, record]
      await this.#mutate(async () => {})
      return {
        workspaceId: workspace.id,
        path: target,
        remotePath: target,
        title,
        connection: publicConnection(connection),
        container: record.docker,
      }
    } catch (error) {
      await this.ctx.workspaceRegistry.delete(workspace.id).catch(() => {})
      throw error
    }
  }

  /**
   * Remove the DSH registration and plugin mapping. The remote directory is
   * never deleted; the container is kept unless `removeContainer` is set.
   * @param {string} workspaceId
   * @param {{ removeContainer?: boolean }} [options]
   */
  async removeWorkspace(workspaceId, options = {}) {
    const record = this.record(workspaceId)
    await this.ctx.workspaceRegistry.delete(workspaceId).catch(() => {})
    if (options.removeContainer && record.docker?.containerName) {
      const connection = this.connection(record.connectionId)
      await removeContainer(this.transport, transportConnection(connection), record.docker.containerName).catch(error => {
        this.logger?.warn?.(`dsh-remote-workspaces: could not remove container: ${messageOf(error)}`)
      })
    }
    this.state.workspaces = this.state.workspaces.filter(entry => entry.workspaceId !== workspaceId)
    await this.#mutate(async () => {})
    return { removed: true }
  }

  /**
   * Run a small end-to-end check through the live ctx.fs and ctx.shell
   * services, so the agent tool exercises exactly the routed path a real
   * session uses.
   * @param {string} workspaceId
   * @param {{ signal?: AbortSignal }} [options]
   */
  async selftest(workspaceId, options = {}) {
    const record = this.record(workspaceId)
    const steps = []
    const add = (name, ok, detail) => steps.push({ name, ok: Boolean(ok), detail: detail === undefined ? undefined : String(detail).slice(0, 2000) })
    const probeFile = `.dsh-remote-selftest-${Date.now()}.txt`
    const fs = this.ctx.get('fs')
    const shell = this.ctx.get('shell')
    if (fs === undefined || shell === undefined) throw new Error('the routed filesystem and shell services are not active')
    const target = await fs.resolve(posix.join(record.remotePath, probeFile))
    const policy = { mode: 'workspace-write', workspaceRoot: record.remotePath }
    try {
      await fs.writeText(target, `remote workspace ${workspaceId}\n`, undefined, options.signal, policy)
      add('write', true, target.displayPath)
      const text = await fs.readText(target)
      add('read', text.includes(workspaceId), JSON.stringify(text))
      const info = await fs.stat(target)
      add('stat', info?.type === 'file', JSON.stringify(info))
      const listing = await fs.listDir(await fs.resolve(record.remotePath))
      add('list', listing.some(entry => entry.name === probeFile), `${listing.length} entries`)
      const spec = shell.resolve({
        command: 'printf "host:%s\\n" "$(hostname)"; printf "cwd:%s\\n" "$PWD"; python3 --version 2>/dev/null || true',
        workdir: record.remotePath,
        timeoutMs: 30_000,
        onExpiry: 'kill',
        stdoutMaxBytes: 64 * 1024,
        sandboxPolicy: policy,
      })
      const execution = await shell.execute(spec)
      const result = await execution.result()
      add('shell', result.exitCode === 0, `${result.stdout.text}${result.stderr.text}`)
      if (record.docker?.enabled) {
        add('docker', result.stdout.text.includes('host:') && record.docker.containerId !== undefined, record.docker.containerName)
      }
      const subprocess = this.ctx.get('subprocess')
      if (subprocess?.spawnTerminal !== undefined) {
        let terminal
        try {
          terminal = await subprocess.spawnTerminal({
            argv: ['/bin/bash', '-i'],
            cwd: record.remotePath,
            cols: 90,
            rows: 24,
            terminalType: 'xterm-256color',
            env: {},
            shellActivity: false,
            graceMs: 2000,
          })
          let output = ''
          terminal.output.on('data', chunk => { if (output.length < 8192) output += String(chunk) })
          await new Promise(resolve => setTimeout(resolve, 700))
          await terminal.write('echo TERM_SELFTEST_OK; pwd; exit\n')
          await Promise.race([
            terminal.done.catch(() => undefined),
            new Promise(resolve => setTimeout(resolve, 15_000)),
          ])
          await new Promise(resolve => setTimeout(resolve, 200))
          add('terminal', output.includes('TERM_SELFTEST_OK') && output.includes(record.remotePath), output.slice(-800))
        } catch (error) {
          add('terminal', false, messageOf(error))
        } finally {
          await terminal?.terminate().catch(() => {})
        }
      }
      await fs.deleteFile(target, undefined, options.signal, policy)
      add('delete', true)
    } catch (error) {
      add('error', false, messageOf(error))
    }
    return { workspaceId, remotePath: record.remotePath, steps }
  }

  /** @param {string} cwd */
  describeCwd(cwd) {
    if (typeof cwd !== 'string') return undefined
    try {
      const remote = this.registry.findRemote(normalizeRemote(cwd))
      if (remote !== undefined && !('ambiguous' in remote)) {
        const connection = this.state.connections.find(entry => entry.id === remote.record.connectionId)
        return { record: remote.record, connection, remotePath: normalizeRemote(cwd) }
      }
    } catch {
      // Not an absolute remote path.
    }
    return undefined
  }

  /**
   * Model-visible context for one session's working directory.
   * @param {string} cwd
   */
  promptFor(cwd) {
    const described = this.describeCwd(cwd)
    if (described === undefined) return ''
    const { record, connection } = described
    const target = record.docker
      ? `docker container ${record.docker.containerName} (image ${record.docker.image}, id ${(record.docker.imageId ?? '').replace(/^sha256:/u, '').slice(0, 12) || 'unknown'}) on ${connection?.user}@${connection?.host}`
      : `SSH host ${connection?.user}@${connection?.host}:${connection?.port}`
    return [
      `This session's workspace is remote: ${record.remotePath}.`,
      `Execution target: ${target}.`,
      `Every bash, file read/write/edit, grep, glob, background job, and terminal operation is executed on the remote machine${record.docker ? ' inside the container via docker exec' : ''}.`,
      'Use absolute or workspace-relative paths normally; do not assume the harness container can see these files.',
    ].join(' ')
  }

  /**
   * Describe one Session's execution target for client badges. Returns
   * undefined for a local Session or an unknown id.
   * @param {string} sessionId
   */
  describeSession(sessionId) {
    const sessions = this.ctx.get('sessions')
    const session = sessions?.get?.(sessionId)
    const cwd = session?.header?.cwd
    if (typeof cwd !== 'string') return undefined
    let described = this.describeCwd(cwd)
    if (described === undefined) {
      try {
        const remote = this.registry.findRemote(normalizeRemote(cwd))
        if (remote !== undefined && !('ambiguous' in remote)) {
          described = {
            record: remote.record,
            connection: this.state.connections.find(entry => entry.id === remote.record.connectionId),
            remotePath: normalizeRemote(cwd),
          }
        }
      } catch {
        described = undefined
      }
    }
    if (described === undefined) return undefined
    const record = described.record
    const connection = described.connection
    return {
      workspaceId: record.workspaceId,
      title: record.title,
      remotePath: described.remotePath,
      environment: record.docker?.containerName ?? `ssh-${shortHash(`${record.connectionId}:${record.remotePath}`, 8)}`,
      connection: connection === undefined ? undefined : {
        name: connection.name,
        host: connection.host,
        port: connection.port,
        user: connection.user,
      },
      docker: record.docker === null || record.docker === undefined ? null : {
        containerName: record.docker.containerName,
        containerId: record.docker.containerId,
        image: record.docker.image,
        imageId: record.docker.imageId,
        shell: record.docker.shell,
      },
    }
  }

  /** @param {string} connectionId */
  async containers(connectionId) {
    const connection = this.connection(connectionId)
    return listContainers(this.transport, transportConnection(connection))
  }
}
