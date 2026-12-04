/**
 * SSH connection records: validation, probing, persistence, and the remote
 * directory picker.
 *
 * Probe results (host-key fingerprint, HOME, Docker/Git availability) are
 * cached on the record so the UI never has to reconnect just to render.
 */

import { randomUUID } from 'node:crypto'
import { posix } from 'node:path'
import { isUnder, normalizeRemote } from '../core/paths.js'
import { publicConnection, transportConnection } from '../core/state.js'
import { nonEmpty, pathSegment, remotePath } from '../core/validate.js'
import { listRemoteDir, mkdirRemote, statRemote } from '../transport/fs-ops.js'
import { SshTransport } from '../transport/ssh.js'

export class ConnectionService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
    this.stateDir = manager.stateDir
    this.logger = manager.logger
    this.transport = manager.transport
  }

  /** @returns {any[]} */
  list() {
    return this.manager.state.connections.map(publicConnection)
  }

  /** @param {string} id */
  get(id) {
    const connection = this.manager.state.connections.find(entry => entry.id === id)
    if (connection === undefined) throw new Error(`unknown remote connection ${JSON.stringify(id)}`)
    return connection
  }

  /**
   * The connection's workspace root. Older records fall back to HOME.
   * @param {any} connection
   * @returns {string}
   */
  #root(connection) {
    const value = connection.rootPath ?? connection.home
    if (typeof value !== 'string' || value === '') {
      throw new Error('connection root workspace is not configured')
    }
    return normalizeRemote(value)
  }

  /**
   * Create or update one SSH connection, verifying it before saving.
   * @param {any} input
   */
  async save(input) {
    const name = nonEmpty(input.name ?? input.host, 'name')
    const host = nonEmpty(input.host, 'host')
    const user = nonEmpty(input.user, 'user')
    const port = Number(input.port ?? 22)
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('port must be an integer between 1 and 65535')
    const authType = input.authType ?? (input.keyPath ? 'key' : 'password')
    if (!['key', 'password', 'agent'].includes(authType)) throw new Error('authType must be key, password, or agent')
    const existing = input.id ? this.get(input.id) : undefined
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
      rootPath: input.rootPath === undefined
        ? existing?.rootPath
        : input.rootPath === '' ? undefined : remotePath(input.rootPath),
      rootPathManual: input.rootPathManual !== undefined
        ? input.rootPathManual === true
        : existing?.rootPathManual ?? existing?.rootPath !== undefined,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const probeTransport = new SshTransport({ stateDir: this.stateDir, logger: this.logger })
    probeTransport.setConnections([candidate])
    const probe = await probeTransport.probe(candidate)
    candidate.fingerprint = probe.fingerprint
    candidate.home = probe.home
    if (candidate.rootPath === undefined) candidate.rootPath = remotePath(posix.join(probe.home ?? '/', 'workspace'))
    if (candidate.rootPath === '/') throw new Error('root workspace directory must not be /')
    candidate.docker = probe.docker
    candidate.git = probe.git
    const removed = this.manager.state.connections.filter(entry => entry.id !== candidate.id)
    this.manager.state.connections = [...removed, candidate]
    await this.manager.mutate(async () => {})
    return publicConnection(candidate)
  }

  /** @param {string} id */
  async test(id) {
    const connection = this.get(id)
    const probe = await this.transport.probe(transportConnection(connection))
    await this.manager.mutate(async () => {
      connection.fingerprint = probe.fingerprint
      connection.home = probe.home
      connection.docker = probe.docker
      connection.git = probe.git
      connection.updatedAt = new Date().toISOString()
    })
    return { ...publicConnection(connection), latencyMs: probe.latencyMs, rg: probe.rg }
  }

  /** @param {string} id */
  async remove(id) {
    await this.manager.mutate(async () => {
      this.manager.state.connections = this.manager.state.connections.filter(entry => entry.id !== id)
    })
  }

  /**
   * List one remote directory for the picker.
   * @param {string} connectionId
   * @param {string | undefined} path
   */
  async browse(connectionId, path) {
    const connection = this.get(connectionId)
    const root = this.#root(connection)
    const start = path?.trim() ? remotePath(path) : root
    if (start !== root && !isUnder(root, start)) {
      throw new Error(`remote path is outside the connection root (${root}): ${start}`)
    }
    const target = transportConnection(connection)
    const info = await statRemote(this.transport, target, start)
    if (info === undefined && start === root) {
      return {
        path: root,
        home: connection.home,
        rootPath: root,
        crumbs: [{ name: root === '/' ? '/' : posix.basename(root), path: root }],
        entries: [],
      }
    }
    if (info === undefined) throw new Error(`remote directory does not exist: ${start}`)
    if (info.type !== 'directory') throw new Error(`remote path is not a directory: ${start}`)
    const entries = await listRemoteDir(this.transport, target, start)
    const crumbs = []
    let cursor = start
    for (;;) {
      crumbs.unshift({ name: cursor === '/' ? '/' : posix.basename(cursor), path: cursor })
      if (cursor === root) break
      const parent = posix.dirname(cursor)
      if (parent === cursor) break
      cursor = parent
    }
    return {
      path: start,
      home: connection.home,
      rootPath: root,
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
    const connection = this.get(connectionId)
    const root = this.#root(connection)
    const base = remotePath(parent)
    if (base !== root && !isUnder(root, base)) {
      throw new Error(`remote path is outside the connection root (${root}): ${base}`)
    }
    const target = posix.join(base, pathSegment(name))
    if (!isUnder(root, target)) throw new Error(`remote path is outside the connection root (${root}): ${target}`)
    await mkdirRemote(this.transport, transportConnection(connection), target)
    return target
  }
}
