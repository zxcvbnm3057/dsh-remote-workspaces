/**
 * Remote filesystem primitives built on POSIX tools available on a Linux SSH
 * host (GNU coreutils/find/base64). These helpers stay independent of the
 * harness Service class so they can be tested directly against a server.
 */

import { shellQuote } from '../core/paths.js'

const STAT_FORMAT = '%f\t%s\t%Y\t%y'

/** @param {number} mode */
function typeOfMode(mode) {
  const kind = mode & 0o170000
  if (kind === 0o040000) return 'directory'
  if (kind === 0o100000) return 'file'
  if (kind === 0o120000) return 'symlink'
  return 'other'
}

/**
 * @typedef {object} RemoteStat
 * @property {'file'|'directory'|'symlink'|'other'} type
 * @property {number} size
 * @property {string} version
 * @property {number} mode
 * @property {string} rawMode
 */

/**
 * Stat one remote path, following symlinks unless `follow` is false.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ follow?: boolean, signal?: AbortSignal }} [options]
 * @returns {Promise<RemoteStat | undefined>}
 */
export async function statRemote(transport, connection, remotePath, options = {}) {
  const follow = options.follow !== false
  const flag = follow ? '-L' : ''
  const script = [
    'p=' + shellQuote(remotePath),
    'if [ ! -e "$p" ] && [ ! -L "$p" ]; then printf "ABSENT\\n"; exit 0; fi',
    `LC_ALL=C stat ${flag} -c ${shellQuote(STAT_FORMAT)} -- "$p" || exit 4`,
  ].join('\n')
  const result = await transport.run(connection, script, { signal: options.signal, timeoutMs: 30_000, maxStdout: 64 * 1024 })
  if (result.code === 4) {
    throw new Error(`cannot stat ${remotePath}: ${result.stderr.trim() || 'stat failed'}`)
  }
  if (result.code !== 0) throw new Error(`cannot stat ${remotePath}: ${result.stderr.trim() || `exit ${result.code}`}`)
  const line = result.stdout.toString('utf8').trim()
  if (line === 'ABSENT') return undefined
  const [rawMode, sizeText, mtime, human] = line.split('\t')
  const mode = Number.parseInt(rawMode, 16)
  const size = Number.parseInt(sizeText, 10)
  return {
    type: typeOfMode(mode),
    size: Number.isFinite(size) ? size : 0,
    mode,
    rawMode,
    version: `${sizeText}:${mtime}:${human ?? ''}`,
  }
}

/**
 * Read bytes from a remote file, either the whole file or a byte window.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ signal?: AbortSignal, offset?: number, length?: number, maxBytes?: number }} [options]
 * @returns {Promise<Buffer>}
 */
export async function readRemoteBytes(transport, connection, remotePath, options = {}) {
  const maxBytes = options.maxBytes ?? 64 * 1024 * 1024
  const p = shellQuote(remotePath)
  let script
  if (options.offset !== undefined || options.length !== undefined) {
    const offset = Math.max(0, Math.trunc(options.offset ?? 0))
    const length = Math.max(0, Math.trunc(options.length ?? maxBytes))
    script = `LC_ALL=C dd if=${p} iflag=skip_bytes,count_bytes skip=${offset} count=${length} status=none 2>/dev/null | base64 -w0`
  } else {
    script = `size=$(LC_ALL=C stat -L -c %s -- ${p} 2>/dev/null || echo failure)\n[ "$size" = failure ] && exit 4\n[ "$size" -gt ${maxBytes} ] && exit 5\nbase64 -w0 -- ${p}`
  }
  const result = await transport.run(connection, script, {
    signal: options.signal,
    timeoutMs: 120_000,
    maxStdout: Math.ceil(Math.min(maxBytes, 96 * 1024 * 1024) * 1.4) + 4096,
    maxStderr: 64 * 1024,
  })
  if (result.code === 4) throw Object.assign(new Error(`cannot read ${remotePath}: not found`), { code: 'ENOENT' })
  if (result.code === 5) throw Object.assign(new Error(`cannot read ${remotePath}: file exceeds ${maxBytes} bytes`), { code: 'FS_TOO_LARGE' })
  if (result.code !== 0) throw new Error(`cannot read ${remotePath}: ${result.stderr.trim() || `exit ${result.code}`}`)
  return Buffer.from(result.stdout.toString('ascii'), 'base64')
}

/**
 * Read one remote file as UTF-8 text, rejecting binary content.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ signal?: AbortSignal, maxBytes?: number }} [options]
 * @returns {Promise<string>}
 */
export async function readRemoteText(transport, connection, remotePath, options = {}) {
  const bytes = await readRemoteBytes(transport, connection, remotePath, options)
  return decodeText(bytes, `"${remotePath}"`)
}

/**
 * Decode stored bytes as UTF-8 text, rejecting NUL-containing content.
 * @param {Buffer|Uint8Array} bytes
 * @param {string} label
 * @returns {string}
 */
export function decodeText(bytes, label) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes)
  if (buffer.includes(0)) throw Object.assign(new Error(`cannot read ${label}: binary file`), { code: 'FS_NOT_TEXT' })
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    throw Object.assign(new Error(`cannot read ${label}: invalid UTF-8`), { code: 'FS_NOT_TEXT' })
  }
}

/**
 * List one remote directory's direct children.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<Array<{ name: string, type: 'file'|'directory'|'other', size: number, version: string }>>}
 */
export async function listRemoteDir(transport, connection, remotePath, options = {}) {
  const script = [
    `LC_ALL=C find ${shellQuote(remotePath)} -mindepth 1 -maxdepth 1 -printf '%f\\0%y\\0%Y\\0%s\\0%T@\\0' 2>/dev/null`,
  ].join('\n')
  const result = await transport.run(connection, script, { signal: options.signal, timeoutMs: 60_000, maxStdout: 16 * 1024 * 1024 })
  if (result.code !== 0) throw new Error(`cannot list ${remotePath}: ${result.stderr.trim() || `exit ${result.code}`}`)
  const fields = result.stdout.toString('utf8').split('\0')
  const entries = []
  for (let index = 0; index + 4 < fields.length; index += 5) {
    const name = fields[index]
    if (!name) continue
    const own = fields[index + 1]
    const target = fields[index + 2]
    const size = Number.parseInt(fields[index + 3], 10)
    const mtime = fields[index + 4]
    const type = own === 'd' || target === 'd' ? 'directory' : target === 'f' || own === 'f' ? 'file' : 'other'
    entries.push({ name, type, size: Number.isFinite(size) ? size : 0, version: `${size}:${mtime}` })
  }
  entries.sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0))
  return entries
}

/**
 * Atomically write bytes to one remote path, preserving the existing mode.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {Buffer|Uint8Array} data
 * @param {{ signal?: AbortSignal, mode?: number }} [options]
 * @returns {Promise<RemoteStat>}
 */
export async function writeRemoteBytes(transport, connection, remotePath, data, options = {}) {
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data)
  const mode = options.mode === undefined ? '' : (options.mode & 0o7777).toString(8)
  const script = [
    'set -e',
    'p=' + shellQuote(remotePath),
    'tmp=$(mktemp -- "${p}.dshXXXXXX" 2>/dev/null) || exit 6',
    'trap \'rm -f -- "$tmp"\' EXIT',
    'base64 -d > "$tmp"',
    mode ? `chmod ${mode} -- "$tmp"` : 'chmod 644 -- "$tmp"',
    'mv -f -- "$tmp" "$p"',
    'trap - EXIT',
    `LC_ALL=C stat -L -c ${shellQuote(STAT_FORMAT)} -- "$p"`,
  ].join('\n')
  const result = await transport.run(connection, script, {
    signal: options.signal,
    stdin: buffer.toString('base64'),
    timeoutMs: 180_000,
    maxStdout: 64 * 1024,
    maxStderr: 64 * 1024,
  })
  if (result.code !== 0) {
    const detail = result.stderr.trim() || `exit ${result.code}`
    throw new Error(`cannot write ${remotePath}: ${detail}`)
  }
  const [rawMode, sizeText, mtime, human] = result.stdout.toString('utf8').trim().split('\t')
  const parsedMode = Number.parseInt(rawMode, 16)
  return {
    type: typeOfMode(parsedMode),
    size: Number.parseInt(sizeText, 10),
    mode: parsedMode,
    rawMode,
    version: `${sizeText}:${mtime}:${human ?? ''}`,
  }
}

/**
 * Remove one remote regular file.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function deleteRemoteFile(transport, connection, remotePath, options = {}) {
  const result = await transport.run(connection, `rm -f -- ${shellQuote(remotePath)}`, { signal: options.signal, timeoutMs: 30_000 })
  if (result.code !== 0) throw new Error(`cannot delete ${remotePath}: ${result.stderr.trim() || `exit ${result.code}`}`)
}

/**
 * Create one remote directory (and missing parents).
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function mkdirRemote(transport, connection, remotePath, options = {}) {
  const result = await transport.run(connection, `mkdir -p -- ${shellQuote(remotePath)}`, { signal: options.signal, timeoutMs: 30_000 })
  if (result.code !== 0) throw new Error(`cannot create ${remotePath}: ${result.stderr.trim() || `exit ${result.code}`}`)
}

/**
 * Test one remote path's existence and type.
 * @param {import('./ssh.js').SshTransport} transport
 * @param {any} connection
 * @param {string} remotePath
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function existsRemote(transport, connection, remotePath, options = {}) {
  const result = await transport.run(connection, `[ -e ${shellQuote(remotePath)} ] && echo yes || echo no`, { signal: options.signal, timeoutMs: 20_000, maxStdout: 1024 })
  return result.stdout.toString('utf8').trim() === 'yes'
}
