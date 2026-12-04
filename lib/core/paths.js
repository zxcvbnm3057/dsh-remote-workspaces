/**
 * Path identity for remote workspaces.
 *
 * The DSH Workspace path is the remote absolute path itself; there is no local
 * mirror. Every provider resolves an absolute path against the registered
 * remote workspace and returns an opaque target key for ctx.fs.
 */

import { posix, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'

/** Prefix of every remote target key minted by this plugin. */
export const TARGET_PREFIX = 'drw:'

/**
 * Quote one value for a POSIX shell word.
 * @param {string} value
 * @returns {string}
 */
export function shellQuote(value) {
  return `'${String(value).replaceAll("'", `'\\''`)}'`
}

/**
 * Join remote POSIX path segments.
 * @param {...string} parts
 * @returns {string}
 */
export function remoteJoin(...parts) {
  const joined = posix.join(...parts.map(part => part.replaceAll('\\', '/')))
  return joined.startsWith('/') ? joined : `/${joined}`
}

/**
 * Normalize one remote absolute path.
 * @param {string} value
 * @returns {string}
 */
export function normalizeRemote(value) {
  if (!value.startsWith('/')) throw new TypeError(`remote path must be absolute: ${JSON.stringify(value)}`)
  return posix.normalize(value)
}

/**
 * True when `child` equals `parent` or lives below it.
 * @param {string} parent
 * @param {string} child
 * @returns {boolean}
 */
export function isUnder(parent, child) {
  if (parent === child) return true
  const prefix = parent.endsWith('/') ? parent : `${parent}/`
  return child.startsWith(prefix)
}

/**
 * Stable short hash used for control sockets and container names.
 * @param {string} value
 * @param {number} [length]
 * @returns {string}
 */
export function shortHash(value, length = 10) {
  return createHash('sha256').update(value).digest('hex').slice(0, length)
}

/** Default environment label shown for a workspace record. */
export function environmentName(record) {
  if (record.docker?.containerName) return record.docker.containerName
  return `ssh-${shortHash(`${record.connectionId}:${record.remotePath}`, 8)}`
}

/** A real local directory used only as cwd for the ssh/docker wrapper process. */
export function hostWorkingDirectory() {
  return resolve(tmpdir())
}

/**
 * The registry of persisted remote mappings, rebuilt from plugin state.
 */
export class WorkspaceRegistry {
  /** @type {Map<string, any>} */
  #byId = new Map()

  /** @param {Iterable<any>} records */
  replace(records) {
    this.#byId = new Map()
    for (const record of records) this.add(record)
  }

  /** @param {any} record */
  add(record) {
    if (!record?.workspaceId || !record?.remotePath) {
      throw new TypeError('workspace mapping needs workspaceId and remotePath')
    }
    record.remotePath = normalizeRemote(record.remotePath)
    this.#byId.set(record.workspaceId, record)
  }

  /** @param {string} workspaceId */
  remove(workspaceId) {
    return this.#byId.delete(workspaceId)
  }

  /** @returns {any[]} */
  list() {
    return [...this.#byId.values()]
  }

  /** @param {string} workspaceId */
  get(workspaceId) {
    return this.#byId.get(workspaceId)
  }

  /** @param {string} connectionId */
  byConnection(connectionId) {
    return this.list().filter(record => record.connectionId === connectionId)
  }

  /**
   * Resolve one remote absolute path to its workspace record.
   * @param {string} remotePath
   * @returns {{record: any, remotePath: string} | {ambiguous: any[]} | undefined}
   */
  findRemote(remotePath) {
    const remote = normalizeRemote(remotePath)
    const matches = this.list().filter(record => isUnder(record.remotePath, remote))
    if (matches.length === 0) return undefined
    const deepest = Math.max(...matches.map(record => record.remotePath.length))
    const best = matches.filter(record => record.remotePath.length === deepest)
    if (best.length > 1) return { ambiguous: best }
    return { record: best[0], remotePath: remote }
  }

  /**
   * Mint the opaque target key for a remote path.
   * @param {any} record
   * @param {string} remotePath
   * @returns {string}
   */
  targetKey(record, remotePath) {
    return `${TARGET_PREFIX}${record.workspaceId}:${normalizeRemote(remotePath)}`
  }

  /**
   * Parse a target key minted above.
   * @param {string} key
   * @returns {{workspaceId: string, remotePath: string} | undefined}
   */
  parseTargetKey(key) {
    if (typeof key !== 'string' || !key.startsWith(TARGET_PREFIX)) return undefined
    const rest = key.slice(TARGET_PREFIX.length)
    const separator = rest.indexOf(':')
    if (separator <= 0) return undefined
    return { workspaceId: rest.slice(0, separator), remotePath: rest.slice(separator + 1) }
  }

  /**
   * Resolve a target key to its record and remote path.
   * @param {string} key
   * @returns {{record: any, remotePath: string} | undefined}
   */
  resolveTargetKey(key) {
    const parsed = this.parseTargetKey(key)
    if (parsed === undefined) return undefined
    const record = this.#byId.get(parsed.workspaceId)
    if (record === undefined) return undefined
    return { record, remotePath: parsed.remotePath }
  }
}
