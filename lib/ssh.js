/**
 * OpenSSH transport for one or more remote connections.
 *
 * Everything the plugin does on a remote server goes through the system
 * `ssh`/`ssh-keyscan` clients. That keeps the user's normal SSH setup
 * (IdentityFile, agent, ProxyJump in ~/.ssh/config is intentionally not used
 * because the plugin passes explicit options), host-key policy, and password
 * prompt behaviour in one place, and it lets the shell seam reuse the harness
 * subprocess executor for deadlines, output caps, background jobs, and kill
 * semantics.
 */

import { spawn } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { shellQuote, shortHash } from './paths.js'

const SSH = process.env.DSH_SSH_BINARY ?? '/usr/bin/ssh'
const KEYSCAN = process.env.DSH_SSH_KEYSCAN ?? '/usr/bin/ssh-keyscan'

/** Raised for a failed or unavailable SSH operation. */
export class SshError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: string, cause?: unknown }} [options]
   */
  constructor(message, options = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause })
    this.name = 'SshError'
    this.code = options.code ?? 'REMOTE_SSH_FAILED'
  }
}

/**
 * @typedef {object} SshConnection
 * @property {string} id
 * @property {string} name
 * @property {string} host
 * @property {number} port
 * @property {string} user
 * @property {{ type: 'key'|'password'|'agent', keyPath?: string, secret?: string }} auth
 * @property {string} [fingerprint]
 */

/**
 * Decode the SHA256 fingerprint of one OpenSSH public-key blob.
 * @param {string} base64
 * @returns {string}
 */
function keyFingerprint(base64) {
  const blob = Buffer.from(base64, 'base64')
  return `SHA256:${createHash('sha256').update(blob).digest('base64').replace(/=+$/u, '')}`
}

/**
 * Collect one child process with a bounded stdout/stderr budget.
 * @param {string} command
 * @param {readonly string[]} args
 * @param {{ cwd?: string, env?: NodeJS.ProcessEnv, stdin?: Buffer|string, signal?: AbortSignal, timeoutMs?: number, maxStdout?: number, maxStderr?: number }} options
 * @returns {Promise<{ code: number|null, signal: NodeJS.Signals|null, stdout: Buffer, stderr: string, timedOut: boolean, aborted: boolean, truncated: boolean }>}
 */
export function collectProcess(command, args, options = {}) {
  const maxStdout = options.maxStdout ?? 16 * 1024 * 1024
  const maxStderr = options.maxStderr ?? 256 * 1024
  const timeoutMs = options.timeoutMs ?? 60_000
  return new Promise((resolvePromise, rejectPromise) => {
    let child
    try {
      child = spawn(command, args, {
        cwd: options.cwd,
        env: options.env,
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })
    } catch (error) {
      rejectPromise(error)
      return
    }
    /** @type {Buffer[]} */
    const stdoutChunks = []
    /** @type {Buffer[]} */
    const stderrChunks = []
    let stdoutBytes = 0
    let stderrBytes = 0
    let truncated = false
    let timedOut = false
    let aborted = false
    let settled = false
    const timer = setTimeout(() => {
      timedOut = true
      child.kill('SIGKILL')
    }, timeoutMs)
    timer.unref?.()
    const onAbort = () => {
      aborted = true
      child.kill('SIGKILL')
    }
    if (options.signal?.aborted) onAbort()
    else options.signal?.addEventListener('abort', onAbort, { once: true })
    child.stdout.on('data', chunk => {
      if (stdoutBytes >= maxStdout) {
        truncated = true
        return
      }
      const room = maxStdout - stdoutBytes
      const part = chunk.length > room ? chunk.subarray(0, room) : chunk
      stdoutChunks.push(part)
      stdoutBytes += part.length
      if (part.length < chunk.length) truncated = true
    })
    child.stderr.on('data', chunk => {
      if (stderrBytes >= maxStderr) return
      const room = maxStderr - stderrBytes
      const part = chunk.length > room ? chunk.subarray(0, room) : chunk
      stderrChunks.push(part)
      stderrBytes += part.length
    })
    child.on('error', error => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      options.signal?.removeEventListener('abort', onAbort)
      rejectPromise(error)
    })
    child.on('close', (code, signal) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      options.signal?.removeEventListener('abort', onAbort)
      resolvePromise({
        code,
        signal,
        stdout: Buffer.concat(stdoutChunks),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        timedOut,
        aborted,
        truncated,
      })
    })
    if (options.stdin !== undefined) child.stdin.end(options.stdin)
    else child.stdin.end()
  })
}

/**
 * One remote host connection, resolving SSH options, known-hosts files, and
 * askpass handling for each invocation.
 */
export class SshTransport {
  /** @param {{ stateDir: string, logger?: any }} options */
  constructor(options) {
    this.stateDir = options.stateDir
    this.logger = options.logger
    // Control sockets and the askpass helper live under /tmp: the harness
    // sandbox grants /tmp writability in workspace-write mode, while the
    // durable state directory may sit outside the writable roots.
    this.runtimeDir = join(tmpdir(), 'dsh-remote-workspaces-run', shortHash(this.stateDir, 8))
    /** @type {Map<string, SshConnection>} */
    this.connections = new Map()
    this.askpassPath = join(this.runtimeDir, 'askpass.sh')
    this.askpassReady = this.ensureAskpass().catch(() => {})
  }

  /** Install or replace the connection table. @param {SshConnection[]} connections */
  setConnections(connections) {
    this.connections = new Map(connections.map(connection => [connection.id, connection]))
  }

  /** @param {string} id */
  connection(id) {
    const connection = this.connections.get(id)
    if (connection === undefined) throw new SshError(`unknown remote connection ${JSON.stringify(id)}`, { code: 'REMOTE_UNKNOWN_CONNECTION' })
    return connection
  }

  /** @param {SshConnection} connection */
  knownHostsPath(connection) {
    return join(this.stateDir, 'known_hosts', `${connection.id}.known_hosts`)
  }

  /** @param {SshConnection} connection */
  controlPath(connection) {
    return join(this.runtimeDir, `${shortHash(`${connection.user}@${connection.host}:${connection.port}`, 16)}.sock`)
  }

  async ensureAskpass() {
    await mkdir(this.runtimeDir, { recursive: true, mode: 0o700 })
    await writeFile(this.askpassPath, '#!/bin/sh\nprintf \'%s\\n\' "$DSH_REMOTE_SECRET"\n', { mode: 0o700 })
    await chmod(this.askpassPath, 0o700)
    return this.askpassPath
  }

  /** Wait until the askpass helper exists (connections with a secret need it). */
  async ready() {
    await this.askpassReady
  }

  /**
   * Read the host keys with ssh-keyscan and persist them for strict checking.
   * @param {SshConnection} connection
   * @returns {Promise<{ fingerprint: string, keys: string[] }>}
   */
  async learnHostKey(connection) {
    const result = await collectProcess(KEYSCAN, ['-T', '8', '-p', String(connection.port), connection.host], {
      timeoutMs: 20_000,
      maxStdout: 256 * 1024,
      maxStderr: 64 * 1024,
    })
    if (result.code !== 0 || result.stdout.length === 0) {
      throw new SshError(`cannot read the SSH host key of ${connection.host}:${connection.port}: ${result.stderr.trim() || `ssh-keyscan exited ${result.code}`}`, { code: 'REMOTE_HOST_KEY_UNREACHABLE' })
    }
    const lines = result.stdout.toString('utf8').split('\n').map(line => line.trim()).filter(Boolean)
    const usable = lines.filter(line => !line.startsWith('#'))
    if (usable.length === 0) throw new SshError(`no host key offered by ${connection.host}:${connection.port}`, { code: 'REMOTE_HOST_KEY_UNREACHABLE' })
    const knownHosts = this.knownHostsPath(connection)
    await mkdir(dirname(knownHosts), { recursive: true })
    await writeFile(knownHosts, `${usable.join('\n')}\n`, { mode: 0o600 })
    const preferred = usable.find(line => line.includes('ssh-ed25519'))
      ?? usable.find(line => line.includes('ecdsa-sha2-'))
      ?? usable[0]
    const pieces = preferred.split(/\s+/u)
    const fingerprint = keyFingerprint(pieces.at(-1) ?? '')
    return { fingerprint, keys: usable }
  }

  /**
   * Build the shared option list for one connection.
   * @param {SshConnection} connection
   * @param {{ tty?: boolean, interactive?: boolean }} [options]
   * @returns {string[]}
   */
  baseArgs(connection, options = {}) {
    const knownHosts = this.knownHostsPath(connection)
    const controlPath = this.controlPath(connection)
    try {
      mkdirSync(dirname(controlPath), { recursive: true, mode: 0o700 })
    } catch {
      // A read-only state area only costs connection multiplexing.
    }
    const args = [
      '-p', String(connection.port),
      '-o', 'StrictHostKeyChecking=yes',
      '-o', `UserKnownHostsFile=${knownHosts}`,
      '-o', 'GlobalKnownHostsFile=/dev/null',
      '-o', 'ConnectTimeout=12',
      '-o', 'ServerAliveInterval=30',
      '-o', 'ServerAliveCountMax=3',
      '-o', 'ControlMaster=auto',
      '-o', `ControlPath=${controlPath}`,
      '-o', 'ControlPersist=300',
      '-o', 'ForwardAgent=no',
      '-o', 'LogLevel=ERROR',
    ]
    if (options.interactive === true) args.push('-o', 'BatchMode=no')
    const auth = connection.auth ?? { type: 'agent' }
    if (auth.type === 'key') {
      if (!auth.keyPath) throw new SshError('the SSH key path is empty', { code: 'REMOTE_AUTH_INVALID' })
      args.push('-i', auth.keyPath, '-o', 'IdentitiesOnly=yes', '-o', 'PreferredAuthentications=publickey')
      if (!auth.secret) args.push('-o', 'BatchMode=yes')
    } else if (auth.type === 'password') {
      args.push('-o', 'PubkeyAuthentication=no', '-o', 'PreferredAuthentications=password', '-o', 'NumberOfPasswordPrompts=1')
      if (!auth.secret) args.push('-o', 'BatchMode=yes')
    } else {
      args.push('-o', 'PreferredAuthentications=publickey')
      if (!auth.secret) args.push('-o', 'BatchMode=yes')
    }
    args.push(`${connection.user}@${connection.host}`)
    return args
  }

  /**
   * Environment shared by every SSH invocation.
   * @param {SshConnection} connection
   */
  childEnvironment(connection) {
    const env = { ...process.env }
    const secret = connection.auth?.secret
    if (secret) {
      env.SSH_ASKPASS = this.askpassPath
      env.SSH_ASKPASS_REQUIRE = 'force'
      env.DISPLAY = env.DISPLAY || ':0'
      env.DSH_REMOTE_SECRET = secret
    } else {
      delete env.DSH_REMOTE_SECRET
    }
    return env
  }

  /**
   * Run one bash script on the remote host.
   * @param {SshConnection} connection
   * @param {string} script
   * @param {{ signal?: AbortSignal, timeoutMs?: number, stdin?: Buffer|string, maxStdout?: number, maxStderr?: number, interactive?: boolean }} [options]
   */
  async run(connection, script, options = {}) {
    if (options.signal?.aborted) throw new SshError('remote operation aborted', { code: 'REMOTE_ABORTED' })
    const args = this.baseArgs(connection, { interactive: options.interactive })
    args.push('--', `bash -lc ${shellQuote(script)}`)
    const result = await collectProcess(SSH, args, {
      env: this.childEnvironment(connection),
      timeoutMs: options.timeoutMs ?? 60_000,
      signal: options.signal,
      stdin: options.stdin,
      maxStdout: options.maxStdout,
      maxStderr: options.maxStderr,
    })
    if (result.aborted) throw new SshError('remote operation aborted', { code: 'REMOTE_ABORTED' })
    if (result.timedOut) throw new SshError(`remote operation timed out after ${options.timeoutMs ?? 60_000} ms`, { code: 'REMOTE_TIMEOUT' })
    if (result.truncated) throw new SshError('remote output exceeded the configured limit', { code: 'REMOTE_OUTPUT_TOO_LARGE' })
    return result
  }

  /**
   * Run one script and throw on a nonzero exit.
   * @param {SshConnection} connection
   * @param {string} script
   * @param {Parameters<SshTransport['run']>[2] & { what?: string }} [options]
   */
  async runChecked(connection, script, options = {}) {
    const result = await this.run(connection, script, options)
    if (result.code !== 0) {
      throw new SshError(`${options.what ?? 'remote command'} failed (exit ${result.code}): ${result.stderr.trim() || result.stdout.toString('utf8').trim() || 'no output'}`, {
        code: 'REMOTE_COMMAND_FAILED',
      })
    }
    return result
  }

  /**
   * Upload one local file to a remote path through the remote's stdin.
   * @param {SshConnection} connection
   * @param {string} remotePath
   * @param {Buffer} data
   * @param {{ signal?: AbortSignal, timeoutMs?: number }} [options]
   */
  async upload(connection, remotePath, data, options = {}) {
    const script = [
      'set -e',
      `target=${shellQuote(remotePath)}`,
      'mkdir -p -- "$(dirname -- "$target")"',
      'tmp="${target}.dsh-upload-$$"',
      'trap \'rm -f -- "$tmp"\' EXIT',
      'cat > "$tmp"',
      'chmod 700 -- "$tmp"',
      'mv -f -- "$tmp" "$target"',
      'trap - EXIT',
      'printf \'%s\' "$(wc -c < "$target")"',
    ].join('\n')
    return this.runChecked(connection, script, {
      stdin: data,
      signal: options.signal,
      timeoutMs: options.timeoutMs ?? 180_000,
      maxStdout: 4096,
      what: 'upload',
    })
  }

  /**
   * Read one remote file into a Buffer.
   * @param {SshConnection} connection
   * @param {string} remotePath
   * @param {{ signal?: AbortSignal, maxBytes?: number }} [options]
   */
  async download(connection, remotePath, options = {}) {
    const maxBytes = options.maxBytes ?? 64 * 1024 * 1024
    const result = await this.run(connection, `cat -- ${shellQuote(remotePath)}`, {
      signal: options.signal,
      timeoutMs: 120_000,
      maxStdout: maxBytes,
      maxStderr: 64 * 1024,
    })
    if (result.code !== 0) {
      throw new SshError(`cannot read ${remotePath}: ${result.stderr.trim() || `exit ${result.code}`}`, { code: 'REMOTE_COMMAND_FAILED' })
    }
    return result.stdout
  }

  /**
   * Probe reachability, host-key fingerprint, docker availability, and HOME.
   * @param {SshConnection} connection
   * @param {{ signal?: AbortSignal }} [options]
   */
  async probe(connection, options = {}) {
    await this.ready()
    const learned = await this.learnHostKey(connection)
    const script = [
      'printf "ok\\n"',
      'printf "home:%s\\n" "$HOME"',
      'printf "shell:%s\\n" "$SHELL"',
      'if command -v docker >/dev/null 2>&1; then',
      '  printf "docker:%s\\n" "$(docker version --format \'{{.Server.Version}}\' 2>/dev/null || echo unavailable)"',
      'else',
      '  printf "docker:absent\\n"',
      'fi',
      'if command -v git >/dev/null 2>&1; then printf "git:yes\\n"; else printf "git:no\\n"; fi',
      'if command -v rg >/dev/null 2>&1; then printf "rg:yes\\n"; else printf "rg:no\\n"; fi',
    ].join('\n')
    const started = Date.now()
    const result = await this.run(connection, script, { signal: options.signal, timeoutMs: 30_000, maxStdout: 64 * 1024 })
    if (result.code !== 0) {
      throw new SshError(`SSH login to ${connection.user}@${connection.host}:${connection.port} failed: ${result.stderr.trim() || `exit ${result.code}`}`, { code: 'REMOTE_LOGIN_FAILED' })
    }
    const facts = Object.fromEntries(result.stdout.toString('utf8').split('\n').map(line => {
      const index = line.indexOf(':')
      return index === -1 ? [line, ''] : [line.slice(0, index), line.slice(index + 1)]
    }).filter(([key]) => key))
    return {
      fingerprint: learned.fingerprint,
      latencyMs: Date.now() - started,
      home: facts.home || '/home/' + connection.user,
      docker: facts.docker && facts.docker !== 'absent' && facts.docker !== 'unavailable' ? facts.docker : undefined,
      git: facts.git === 'yes',
      rg: facts.rg === 'yes',
    }
  }

  /**
   * Ensure the bundled Linux ripgrep binary is available at the remote path.
   * @param {SshConnection} connection
   * @param {string} localBinary
   * @param {string} remotePath
   */
  async ensureRipgrep(connection, localBinary, remotePath) {
    try {
      const check = await this.run(connection, `[ -x ${shellQuote(remotePath)} ] && ${shellQuote(remotePath)} --version | head -n 1`, { timeoutMs: 20_000, maxStdout: 4096 })
      if (check.code === 0) return true
    } catch (error) {
      if (error instanceof SshError && error.code === 'REMOTE_ABORTED') throw error
    }
    try {
      const data = await readFile(localBinary)
      await this.upload(connection, remotePath, data, { timeoutMs: 300_000 })
      return true
    } catch (error) {
      this.logger?.warn?.(`dsh-remote-workspaces: could not install rg on ${connection.host}: ${String(error)}`)
      return false
    }
  }
}

/**
 * Build the local SSH command string for one remote command. Used by the
 * shell and terminal seams, which must hand a single argv/command to the
 * harness subprocess executor.
 * @param {string[]} args - arguments already ending with `user@host`
 * @param {string[]} sshOptions
 * @param {string} remoteCommand
 * @returns {string}
 */
export function sshCommandLine(sshOptions, args, remoteCommand) {
  return [SSH, ...sshOptions, ...args, '--', shellQuote(remoteCommand)]
    .map(part => shellQuote(part))
    .join(' ')
}

/** Path of the local ripgrep binary shipped with this harness, when present. */
export function localRipgrepPath() {
  return process.env.DSH_RIPGREP_BINARY
    ?? '/usr/local/lib/node_modules/@deepseek-ai/dsh/node_modules/@vscode/ripgrep-linux-x64/bin/rg'
}

/** Random stable-enough token for a temporary mirror directory. */
export function mirrorToken() {
  return randomBytes(8).toString('hex')
}
