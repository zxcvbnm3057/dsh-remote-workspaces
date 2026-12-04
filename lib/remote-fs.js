/**
 * Path-routed filesystem provider: local paths keep the local sandboxed
 * mechanics, while paths under a registered remote workspace execute over
 * SSH with POSIX primitives. Remote targets carry an opaque key containing
 * the workspace id and the remote path; display paths are the real remote
 * paths so tool output and follow-up absolute paths identify the server file.
 */

import { isAbsolute, posix, relative, resolve, sep } from 'node:path'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { FsError, FsTargetKey, FsVersion } from '@deepseek-ai/dsh-fs'
import { applyHunks } from '@deepseek-ai/dsh-fs-patch'
import { SandboxedFileSystem } from '@deepseek-ai/dsh-fs-sandbox'
import {
  decodeText, deleteRemoteFile, listRemoteDir, readRemoteBytes, readRemoteText, statRemote, writeRemoteBytes,
} from './fs-ops.js'
import { isUnder, normalizeRemote } from './paths.js'
import { runtime } from './runtime.js'
import { killScript, processToken, superviseArgv } from './remote-process.js'

const SSH = process.env.DSH_SSH_BINARY ?? '/usr/bin/ssh'
const TEXT_LIMIT = 64 * 1024 * 1024
const DEFAULT_DIFF_LIMIT = 10 * 1024 * 1024
const INOTIFY_SCRIPT = readFileSync(new URL('../scripts/inotify-watch.py', import.meta.url), 'utf8')
const INOTIFY_READY = new Map()

/**
 * Collapse CRLF to LF, matching the harness's canonical edit/diff basis.
 * @param {string} text
 */
function normalizeLineEndings(text) {
  return text.replaceAll('\r\n', '\n')
}

/** @param {string} text */
function detectLineEndings(text) {
  const sample = text.slice(0, 4096)
  const crlf = sample.split('\r\n').length - 1
  const lf = sample.split('\n').length - 1 - crlf
  return crlf > lf ? 'CRLF' : 'LF'
}

/**
 * @param {string} text
 * @param {'LF'|'CRLF'} style
 */
function restoreLineEndings(text, style) {
  return style === 'LF' ? text : normalizeLineEndings(text).split('\n').join('\r\n')
}

/**
 * Literal replacement with the harness's uniqueness defaults.
 * @param {string} content
 * @param {string} oldString
 * @param {string} newString
 * @param {boolean} replaceAll
 * @param {string} displayPath
 */
function applyLiteralEdit(content, oldString, newString, replaceAll, displayPath) {
  const oldNorm = normalizeLineEndings(oldString)
  if (oldNorm.length === 0) throw new FsError('old_string must be a non-empty string', 'FS_EDIT_NOT_FOUND')
  const newNorm = normalizeLineEndings(newString)
  const parts = content.split(oldNorm)
  const replacements = parts.length - 1
  if (replacements === 0) throw new FsError(`old_string was not found in "${displayPath}"`, 'FS_EDIT_NOT_FOUND')
  if (!replaceAll && replacements > 1) {
    throw new FsError(`old_string matched ${replacements} times in "${displayPath}"; provide a more specific old_string or set replace_all to true`, 'FS_AMBIGUOUS_EDIT')
  }
  return { content: parts.join(newNorm), replacements }
}

/**
 * Map a remote failure onto the harness filesystem error vocabulary.
 * @param {unknown} error
 * @param {string} displayPath
 * @returns {FsError}
 */
function fsErrorOf(error, displayPath) {
  if (error instanceof FsError) return error
  const message = error instanceof Error ? error.message : String(error)
  const code = /** @type {any} */ (error)?.code
  if (code === 'ENOENT') return new FsError(`cannot access "${displayPath}": not found`, 'FS_NOT_FOUND', { cause: error })
  if (code === 'FS_TOO_LARGE') return new FsError(message, 'FS_TOO_LARGE', { cause: error })
  if (code === 'FS_NOT_TEXT') return new FsError(message, 'FS_NOT_TEXT', { cause: error })
  if (/permission denied/iu.test(message)) return new FsError(`cannot access "${displayPath}": permission denied`, 'FS_PERMISSION_DENIED', { cause: error })
  if (/not a directory/iu.test(message)) return new FsError(`cannot access "${displayPath}": not a directory`, 'FS_NOT_DIRECTORY', { cause: error })
  return new FsError(`remote filesystem operation failed for "${displayPath}": ${message}`, 'FS_IO_ERROR', { cause: error })
}

/** Remote-aware filesystem provider. */
export class RemoteFileSystem extends SandboxedFileSystem {
  /** @type {Map<string, Promise<unknown>>} */
  _locks = new Map()

  /**
   * @param {import('@deepseek-ai/cordis').Context} ctx
   * @param {any} config
   */
  constructor(ctx, config) {
    super(ctx, config)
  }

  /** Test hook: whether this target belongs to a remote mapping. */
  _remote(target) {
    return runtime.registry.resolveTargetKey(String(target.targetKey))
  }

  /**
   * @param {string} key
   * @param {() => Promise<any>} action
   */
  _withLock(key, action) {
    const previous = this._locks.get(key) ?? Promise.resolve()
    const next = previous.then(action, action)
    const settled = next.finally(() => {
      if (this._locks.get(key) === settled) this._locks.delete(key)
    })
    this._locks.set(key, settled)
    return next
  }

  /**
   * @param {any} record
   * @param {string} remotePath
   * @returns {any}
   */
  _target(record, remotePath) {
    return {
      targetKey: FsTargetKey(runtime.registry.targetKey(record, remotePath)),
      displayPath: remotePath,
    }
  }

  /**
   * Apply the same containment policy the sandboxed local provider applies,
   * but over the mirror path that owns this remote target.
   * @param {any} target
   * @param {any} sandboxPolicy
   */
  _assertWritable(target, sandboxPolicy) {
    const policy = sandboxPolicy ?? this.ctx.sandboxPolicy.resolve()
    if (policy.mode === 'danger-full-access') return
    if (policy.mode === 'read-only') {
      throw new FsError(`cannot write "${target.displayPath}": file access denied under read-only mode`, 'FS_SANDBOX_DENIED')
    }
    const local = this.processPath(target)
    const roots = [policy.workspaceRoot, ...(policy.additionalWritableRoots ?? [])]
      .filter(root => typeof root === 'string')
      .map(root => resolve(root))
    if (roots.some(root => isUnder(root, resolve(local)))) return
    throw new FsError(`cannot write "${target.displayPath}": file access denied under workspace-write mode`, 'FS_SANDBOX_DENIED')
  }

  /**
   * @param {any} target
   * @param {AbortSignal|undefined} signal
   * @param {boolean} follow
   */
  async _stat(target, signal, follow) {
    const remote = this._remote(target)
    if (remote === undefined) return undefined
    return statRemote(runtime.transport, runtime.manager.connection(remote.record.connectionId), remote.remotePath, { follow, signal })
  }

  /** @param {any} target */
  processPath(target) {
    const remote = this._remote(target)
    if (remote === undefined) return super.processPath(target)
    return remote.remotePath
  }

  /** @param {string} hostPath */
  processPathFromHostPath(hostPath) {
    return super.processPathFromHostPath(hostPath)
  }

  /** @param {any} target */
  fileUrl(target) {
    return pathToFileURL(this.processPath(target)).href
  }

  /**
   * @param {any} parent
   * @param {any} child
   */
  contains(parent, child) {
    const parentRemote = this._remote(parent)
    const childRemote = this._remote(child)
    if (parentRemote !== undefined || childRemote !== undefined) {
      if (parentRemote === undefined || childRemote === undefined) return false
      if (parentRemote.record.workspaceId !== childRemote.record.workspaceId) return false
      return isUnder(parentRemote.remotePath, childRemote.remotePath)
    }
    return super.contains(parent, child)
  }

  /**
   * @param {string} path
   * @param {{ cwd?: string, signal?: AbortSignal }} [opts]
   */
  async resolve(path, opts = {}) {
    opts.signal?.throwIfAborted()
    const base = opts.cwd ?? this.config.cwd
    const absolute = isAbsolute(path) ? resolve(path) : resolve(base, path)
    if (isAbsolute(absolute)) {
      let remote
      try {
        remote = runtime.registry.findRemote(normalizeRemote(absolute))
      } catch {
        remote = undefined
      }
      if (remote !== undefined) {
        if ('ambiguous' in remote) {
          throw new FsError(`remote path "${absolute}" matches more than one remote workspace`, 'FS_IO_ERROR')
        }
        return this._target(remote.record, normalizeRemote(absolute))
      }
    }
    return super.resolve(path, opts)
  }

  /** @param {any} target @param {AbortSignal} [signal] */
  async stat(target, signal) {
    const remote = this._remote(target)
    if (remote === undefined) return super.stat(target, signal)
    if (signal?.aborted) throw new FsError('stat aborted', 'FS_ABORTED')
    try {
      const info = await this._stat(target, signal, true)
      if (info === undefined) return undefined
      return {
        version: FsVersion(info.version),
        type: info.type === 'directory' ? 'directory' : info.type === 'file' ? 'file' : 'other',
        size: info.size,
      }
    } catch (error) {
      if (/** @type {any} */ (error)?.code === 'ENOENT') return undefined
      throw fsErrorOf(error, target.displayPath)
    }
  }

  /** @param {string} path @param {{ cwd?: string }} [opts] @param {AbortSignal} [signal] */
  async lstat(path, opts, signal) {
    const resolved = await this.resolve(path, opts)
    const remote = this._remote(resolved)
    if (remote === undefined) return super.lstat(path, opts, signal)
    if (signal?.aborted) throw new FsError('lstat aborted', 'FS_ABORTED')
    try {
      const info = await this._stat(resolved, signal, false)
      if (info === undefined) return undefined
      return { version: FsVersion(info.version), type: info.type, size: info.size }
    } catch (error) {
      throw fsErrorOf(error, resolved.displayPath)
    }
  }

  /** @param {any} target @param {AbortSignal} [signal] */
  async readText(target, signal) {
    const remote = this._remote(target)
    if (remote === undefined) return super.readText(target, signal)
    try {
      return await readRemoteText(runtime.transport, runtime.manager.connection(remote.record.connectionId), remote.remotePath, {
        signal,
        maxBytes: TEXT_LIMIT,
      })
    } catch (error) {
      throw fsErrorOf(error, target.displayPath)
    }
  }

  /** @param {any} target @param {AbortSignal} [signal] */
  async streamText(target, signal) {
    const remote = this._remote(target)
    if (remote === undefined) return super.streamText(target, signal)
    async function* chunks() {
      yield await this.readText(target, signal)
    }
    return chunks.call(this)
  }

  /** @param {any} target @param {AbortSignal|undefined} signal @param {number} maxBytes */
  async readBytes(target, signal, maxBytes) {
    const remote = this._remote(target)
    if (remote === undefined) return super.readBytes(target, signal, maxBytes)
    try {
      return await readRemoteBytes(runtime.transport, runtime.manager.connection(remote.record.connectionId), remote.remotePath, {
        signal,
        maxBytes,
      })
    } catch (error) {
      throw fsErrorOf(error, target.displayPath)
    }
  }

  /** @param {any} target @param {{ offset: number, length: number }} range @param {AbortSignal} [signal] */
  async readByteRange(target, range, signal) {
    const remote = this._remote(target)
    if (remote === undefined) return super.readByteRange(target, range, signal)
    try {
      return await readRemoteBytes(runtime.transport, runtime.manager.connection(remote.record.connectionId), remote.remotePath, {
        signal,
        offset: range.offset,
        length: range.length,
        maxBytes: Math.max(range.length, 1),
      })
    } catch (error) {
      throw fsErrorOf(error, target.displayPath)
    }
  }

  /** @param {any} target @param {AbortSignal} [signal] */
  async listDir(target, signal) {
    const remote = this._remote(target)
    if (remote === undefined) return super.listDir(target, signal)
    try {
      const entries = await listRemoteDir(runtime.transport, runtime.manager.connection(remote.record.connectionId), remote.remotePath, { signal })
      return entries.map(entry => ({
        name: entry.name,
        type: entry.type,
        target: this._target(remote.record, normalizeRemote(`${remote.remotePath}/${entry.name}`)),
        version: FsVersion(entry.version),
        size: entry.size,
      }))
    } catch (error) {
      throw fsErrorOf(error, target.displayPath)
    }
  }

  /**
   * Watch one remote path through a dedicated SSH event channel. A tiny
   * uploaded Python 3 watcher uses Linux inotify (not stat polling); when the
   * target lacks Python the watcher falls back to the bounded version poll.
   * @param {any} target
   * @param {(error?: Error) => void} changed
   * @param {AbortSignal} [signal]
   */
  async watch(target, changed, signal) {
    const remote = this._remote(target)
    if (remote === undefined) return super.watch(target, changed, signal)
    signal.throwIfAborted()
    const connection = runtime.manager.connection(remote.record.connectionId)
    let stopped = false
    let timer
    let child
    let stopRemote
    let last
    let announcedError = false
    let debounce
    const stop = () => {
      stopped = true
      if (timer !== undefined) clearTimeout(timer)
      if (debounce !== undefined) clearTimeout(debounce)
      if (child !== undefined) {
        try { child.kill('SIGTERM') } catch { /* already gone */ }
        child = undefined
      }
      stopRemote?.()
    }
    const onAbort = () => stop()
    signal.addEventListener('abort', onAbort, { once: true })

    const poll = async () => {
      if (stopped) return
      try {
        const info = await this.stat(target, signal)
        const version = info?.version
        if (version !== last) {
          last = version
          changed()
        }
      } catch (error) {
        if (!announcedError) {
          announcedError = true
          changed(error instanceof Error ? error : new Error(String(error)))
        }
      }
      if (!stopped) timer = setTimeout(poll, 1500)
    }
    const startPolling = async () => {
      try {
        const initial = await this.stat(target, signal)
        last = initial?.version
      } catch {
        last = undefined
      }
      if (!stopped) timer = setTimeout(poll, 1500)
    }

    try {
      const info = await this.stat(target, signal)
      if (info === undefined) {
        await startPolling()
        return () => { stop(); signal.removeEventListener('abort', onAbort) }
      }
      const recursive = info.type === 'directory' ? ' recursive' : ''
      const container = remote.record.docker
      const cacheKey = `${connection.id}:${container?.containerName ?? 'host'}`
      let scriptPath = INOTIFY_READY.get(cacheKey)
      if (scriptPath === undefined) {
        if (container === undefined) {
          const home = connection.home ?? `/home/${connection.user}`
          scriptPath = posix.join(home, '.dsh-remote', 'bin', 'dsh-inotify-watch.py')
          await runtime.transport.upload(connection, scriptPath, Buffer.from(INOTIFY_SCRIPT), { timeoutMs: 30_000 })
        } else {
          scriptPath = '/tmp/dsh-inotify-watch.py'
          await runtime.transport.run(connection,
            `docker exec -i ${shellQuote(container.containerName)} sh -c ${shellQuote(`umask 077; cat > ${shellQuote(scriptPath)}`)}`,
            { stdin: Buffer.from(INOTIFY_SCRIPT), timeoutMs: 30_000 })
        }
        INOTIFY_READY.set(cacheKey, scriptPath)
      }
      const token = processToken()
      const remoteScript = superviseArgv(['python3', scriptPath, remote.remotePath, ...(recursive ? ['recursive'] : [])], token)
      const script = container === undefined
        ? remoteScript
        : `exec docker exec -i -w ${shellQuote(remote.remotePath)} ${shellQuote(container.containerName)} sh -c ${shellQuote(remoteScript)}`
      stopRemote = () => {
        const killed = killScript(token)
        const command = container === undefined
          ? killed
          : `docker exec ${shellQuote(container.containerName)} sh -c ${shellQuote(killed)}`
        runtime.transport.run(connection, command, { timeoutMs: 15_000 }).catch(() => {})
      }
      child = spawn(SSH, ['-T', ...runtime.transport.baseArgs(connection, { interactive: false }), '--', script], {
        cwd: undefined,
        env: runtime.transport.childEnvironment(connection),
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      child.stdout.setEncoding('utf8')
      child.stdout.on('data', () => {
        if (stopped) return
        if (debounce !== undefined) clearTimeout(debounce)
        debounce = setTimeout(() => { if (!stopped) changed() }, 120)
      })
      child.stderr.setEncoding('utf8')
      child.stderr.on('data', text => {
        if (!stopped && text.trim() !== '') {
          this.ctx.logger?.warn?.(`remote-workspaces: inotify watch unavailable for ${remote.remotePath}: ${text.trim()}`)
        }
      })
      child.on('error', () => { if (!stopped) { stopRemote(); void startPolling() } })
      child.on('exit', () => { child = undefined; if (!stopped) { stopRemote(); void startPolling() } })
    } catch {
      await startPolling()
    }
    return () => {
      stop()
      signal.removeEventListener('abort', onAbort)
    }
  }

  /** @param {any} target @param {string} content @param {any} expected @param {AbortSignal} [signal] @param {any} sandboxPolicy */
  async writeText(target, content, expected, signal, sandboxPolicy) {
    const remote = this._remote(target)
    if (remote === undefined) return super.writeText(target, content, expected, signal, sandboxPolicy)
    this._assertWritable(target, sandboxPolicy)
    return this._withLock(String(target.targetKey), async () => {
      signal?.throwIfAborted()
      const connection = runtime.manager.connection(remote.record.connectionId)
      try {
        const existing = await statRemote(runtime.transport, connection, remote.remotePath, { signal })
        if (existing !== undefined && existing.type !== 'file') {
          throw new FsError(`cannot write "${target.displayPath}": not a regular file`, 'FS_NOT_REGULAR_FILE')
        }
        if (expected?.kind === 'replaceIfVersion') {
          if (existing === undefined) throw new FsError(`cannot write "${target.displayPath}": file no longer exists`, 'FS_STALE_VERSION')
          if (existing.version !== expected.version) throw new FsError(`cannot write "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        } else if (expected?.kind === 'createIfAbsent' && existing !== undefined) {
          throw new FsError(`cannot overwrite existing "${target.displayPath}" without reading it first`, 'FS_NOT_OBSERVED')
        }
        const limit = this.config.diffBasisMaxBytes ?? DEFAULT_DIFF_LIMIT
        let before = null
        if (existing !== undefined && Buffer.byteLength(content, 'utf8') < limit) {
          try {
            before = normalizeLineEndings(await readRemoteText(runtime.transport, connection, remote.remotePath, { signal, maxBytes: limit }))
          } catch {
            before = null
          }
        }
        const after = await writeRemoteBytes(runtime.transport, connection, remote.remotePath, Buffer.from(content, 'utf8'), {
          signal,
          mode: existing?.mode,
        })
        return {
          operation: existing === undefined ? 'create' : 'update',
          version: FsVersion(after.version),
          before,
          after: normalizeLineEndings(content),
        }
      } catch (error) {
        throw fsErrorOf(error, target.displayPath)
      }
    })
  }

  /** @param {any} target @param {Uint8Array} data @param {any} expected @param {AbortSignal} [signal] @param {any} sandboxPolicy */
  async writeBytes(target, data, expected, signal, sandboxPolicy) {
    const remote = this._remote(target)
    if (remote === undefined) return super.writeBytes(target, data, expected, signal, sandboxPolicy)
    this._assertWritable(target, sandboxPolicy)
    return this._withLock(String(target.targetKey), async () => {
      const connection = runtime.manager.connection(remote.record.connectionId)
      try {
        const existing = await statRemote(runtime.transport, connection, remote.remotePath, { signal })
        if (existing !== undefined && existing.type !== 'file') {
          throw new FsError(`cannot write "${target.displayPath}": not a regular file`, 'FS_NOT_REGULAR_FILE')
        }
        if (expected?.kind === 'replaceIfVersion') {
          if (existing === undefined) throw new FsError(`cannot write "${target.displayPath}": file no longer exists`, 'FS_STALE_VERSION')
          if (existing.version !== expected.version) throw new FsError(`cannot write "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        } else if (expected?.kind === 'createIfAbsent' && existing !== undefined) {
          throw new FsError(`cannot overwrite existing "${target.displayPath}" without reading it first`, 'FS_NOT_OBSERVED')
        }
        const after = await writeRemoteBytes(runtime.transport, connection, remote.remotePath, data, { signal, mode: existing?.mode })
        return { operation: existing === undefined ? 'create' : 'update', version: FsVersion(after.version) }
      } catch (error) {
        throw fsErrorOf(error, target.displayPath)
      }
    })
  }

  /** @param {any} target @param {any} edit @param {any} expected @param {AbortSignal} [signal] @param {any} sandboxPolicy */
  async editText(target, edit, expected, signal, sandboxPolicy) {
    const remote = this._remote(target)
    if (remote === undefined) return super.editText(target, edit, expected, signal, sandboxPolicy)
    this._assertWritable(target, sandboxPolicy)
    return this._withLock(String(target.targetKey), async () => {
      const connection = runtime.manager.connection(remote.record.connectionId)
      try {
        const existing = await statRemote(runtime.transport, connection, remote.remotePath, { signal })
        if (existing === undefined) throw new FsError(`cannot edit "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        if (existing.type !== 'file') throw new FsError(`cannot edit "${target.displayPath}": not a regular file`, 'FS_NOT_REGULAR_FILE')
        if (expected !== undefined && existing.version !== expected.version) {
          throw new FsError(`cannot edit "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        }
        const raw = await readRemoteText(runtime.transport, connection, remote.remotePath, { signal, maxBytes: TEXT_LIMIT })
        const lineEndings = detectLineEndings(raw)
        const before = normalizeLineEndings(raw)
        const edited = applyLiteralEdit(before, edit.oldString, edit.newString, edit.replaceAll, target.displayPath)
        const stored = restoreLineEndings(edited.content, lineEndings)
        const after = await writeRemoteBytes(runtime.transport, connection, remote.remotePath, Buffer.from(stored, 'utf8'), { signal, mode: existing.mode })
        return { version: FsVersion(after.version), before, after: edited.content }
      } catch (error) {
        throw fsErrorOf(error, target.displayPath)
      }
    })
  }

  /** @param {any} target @param {any} hunks @param {any} expected @param {AbortSignal} [signal] @param {any} sandboxPolicy */
  async patchText(target, hunks, expected, signal, sandboxPolicy) {
    const remote = this._remote(target)
    if (remote === undefined) return super.patchText(target, hunks, expected, signal, sandboxPolicy)
    this._assertWritable(target, sandboxPolicy)
    return this._withLock(String(target.targetKey), async () => {
      const connection = runtime.manager.connection(remote.record.connectionId)
      try {
        const existing = await statRemote(runtime.transport, connection, remote.remotePath, { signal })
        if (existing === undefined) throw new FsError(`cannot patch "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        if (existing.type !== 'file') throw new FsError(`cannot patch "${target.displayPath}": not a regular file`, 'FS_NOT_REGULAR_FILE')
        if (expected !== undefined && existing.version !== expected.version) {
          throw new FsError(`cannot patch "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        }
        const raw = await readRemoteText(runtime.transport, connection, remote.remotePath, { signal, maxBytes: TEXT_LIMIT })
        const lineEndings = detectLineEndings(raw)
        const before = normalizeLineEndings(raw)
        const applied = applyHunks(before, hunks)
        if (!applied.ok) {
          throw new FsError(`cannot patch "${target.displayPath}": hunk at patch line ${applied.failure.hunkLineNumber} (${applied.failure.stage}) does not match`, 'FS_PATCH_MISMATCH')
        }
        const stored = restoreLineEndings(applied.after, lineEndings)
        const after = await writeRemoteBytes(runtime.transport, connection, remote.remotePath, Buffer.from(stored, 'utf8'), { signal, mode: existing.mode })
        return { version: FsVersion(after.version), before, after: applied.after }
      } catch (error) {
        throw fsErrorOf(error, target.displayPath)
      }
    })
  }

  /** @param {any} target @param {any} expected @param {AbortSignal} [signal] @param {any} sandboxPolicy */
  async deleteFile(target, expected, signal, sandboxPolicy) {
    const remote = this._remote(target)
    if (remote === undefined) return super.deleteFile(target, expected, signal, sandboxPolicy)
    this._assertWritable(target, sandboxPolicy)
    return this._withLock(String(target.targetKey), async () => {
      const connection = runtime.manager.connection(remote.record.connectionId)
      try {
        const existing = await statRemote(runtime.transport, connection, remote.remotePath, { signal })
        if (existing === undefined) throw new FsError(`cannot delete "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        if (existing.type !== 'file') throw new FsError(`cannot delete "${target.displayPath}": not a regular file`, 'FS_NOT_REGULAR_FILE')
        if (expected !== undefined && existing.version !== expected.version) {
          throw new FsError(`cannot delete "${target.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        }
        let before = null
        try {
          before = normalizeLineEndings(await readRemoteText(runtime.transport, connection, remote.remotePath, {
            signal,
            maxBytes: this.config.diffBasisMaxBytes ?? DEFAULT_DIFF_LIMIT,
          }))
        } catch {
          before = null
        }
        await deleteRemoteFile(runtime.transport, connection, remote.remotePath, { signal })
        return { before }
      } catch (error) {
        throw fsErrorOf(error, target.displayPath)
      }
    })
  }

  /** @param {any} source @param {any} destination @param {any} options @param {AbortSignal} [signal] @param {any} sandboxPolicy */
  async moveFile(source, destination, options, signal, sandboxPolicy) {
    const sourceRemote = this._remote(source)
    const destinationRemote = this._remote(destination)
    if (sourceRemote === undefined && destinationRemote === undefined) {
      return super.moveFile(source, destination, options, signal, sandboxPolicy)
    }
    if (sourceRemote === undefined || destinationRemote === undefined) {
      throw new FsError(`cannot move "${source.displayPath}" to "${destination.displayPath}": both paths must belong to the same execution world`, 'FS_IO_ERROR')
    }
    if (sourceRemote.record.workspaceId !== destinationRemote.record.workspaceId) {
      throw new FsError('cannot move files between different remote workspaces', 'FS_IO_ERROR')
    }
    this._assertWritable(source, sandboxPolicy)
    this._assertWritable(destination, sandboxPolicy)
    const connection = runtime.manager.connection(sourceRemote.record.connectionId)
    const lockKey = `${source.targetKey}|${destination.targetKey}`
    return this._withLock(lockKey, async () => {
      try {
        const sourceInfo = await statRemote(runtime.transport, connection, sourceRemote.remotePath, { signal })
        if (sourceInfo === undefined) throw new FsError(`cannot move "${source.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        if (sourceInfo.type !== 'file') throw new FsError(`cannot move "${source.displayPath}": not a regular file`, 'FS_NOT_REGULAR_FILE')
        if (options.expectedSource !== undefined && sourceInfo.version !== options.expectedSource.version) {
          throw new FsError(`cannot move "${source.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
        }
        const raw = await readRemoteText(runtime.transport, connection, sourceRemote.remotePath, { signal, maxBytes: TEXT_LIMIT })
        const lineEndings = detectLineEndings(raw)
        const sourceBefore = normalizeLineEndings(raw)
        let movedContent = sourceBefore
        if (options.hunks !== undefined && options.hunks.length > 0) {
          const applied = applyHunks(sourceBefore, options.hunks)
          if (!applied.ok) {
            throw new FsError(`cannot patch "${source.displayPath}": hunk at patch line ${applied.failure.hunkLineNumber} (${applied.failure.stage}) does not match`, 'FS_PATCH_MISMATCH')
          }
          movedContent = applied.after
        }
        const destinationExisting = await statRemote(runtime.transport, connection, destinationRemote.remotePath, { signal })
        if (options.expectedDestination?.kind === 'replaceIfVersion') {
          if (destinationExisting === undefined) throw new FsError(`cannot write "${destination.displayPath}": file no longer exists`, 'FS_STALE_VERSION')
          if (destinationExisting.version !== options.expectedDestination.version) {
            throw new FsError(`cannot write "${destination.displayPath}": file changed since it was read`, 'FS_STALE_VERSION')
          }
        } else if (options.expectedDestination?.kind === 'createIfAbsent' && destinationExisting !== undefined) {
          throw new FsError(`cannot overwrite existing "${destination.displayPath}" without reading it first`, 'FS_NOT_OBSERVED')
        }
        const destinationWrite = await writeRemoteBytes(runtime.transport, connection, destinationRemote.remotePath, Buffer.from(restoreLineEndings(movedContent, lineEndings), 'utf8'), { signal })
        let sourceDeleted = true
        try {
          await deleteRemoteFile(runtime.transport, connection, sourceRemote.remotePath, { signal })
        } catch (error) {
          sourceDeleted = false
          return {
            sourceBefore,
            destination: {
              operation: destinationExisting === undefined ? 'create' : 'update',
              version: FsVersion(destinationWrite.version),
              before: destinationExisting === undefined ? null : null,
              after: normalizeLineEndings(restoreLineEndings(movedContent, lineEndings)),
            },
            sourceDeleted,
            sourceFailure: { code: 'FS_IO_ERROR', message: error instanceof Error ? error.message : String(error) },
          }
        }
        return {
          sourceBefore,
          destination: {
            operation: destinationExisting === undefined ? 'create' : 'update',
            version: FsVersion(destinationWrite.version),
            before: null,
            after: normalizeLineEndings(movedContent),
          },
          sourceDeleted,
        }
      } catch (error) {
        throw fsErrorOf(error, source.displayPath)
      }
    })
  }
}

export default RemoteFileSystem
