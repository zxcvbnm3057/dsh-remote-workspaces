/**
 * Remote workspace lifecycle: registration as a DSH Workspace, optional Docker
 * dev container, durable mapping, and removal.
 *
 * DSH's stock Workspace creation insists on a local stat. A remote workspace
 * therefore goes through `createCanonicalWorkspace` after the SSH probe has
 * already proved the remote path is a directory.
 */

import { basename, posix } from 'node:path'
import { homedir } from 'node:os'
import { resolve } from 'node:path'
import { environmentName, isUnder, normalizeRemote } from '../core/paths.js'
import { messageOf } from '../core/errors.js'
import { nonEmpty, remotePath } from '../core/validate.js'
import { publicConnection, transportConnection } from '../core/state.js'
import {
  containerName as defaultContainerName,
  ensureContainer,
  listContainers,
  probeContainerShell,
  removeContainer,
  setupDevTools,
} from '../transport/docker.js'
import { listRemoteDir, mkdirRemote, statRemote } from '../transport/fs-ops.js'
import { removeLocalTree, removeRemoteTree } from '../transport/transfer.js'
import { localRipgrepPath } from '../transport/ssh.js'
import { createCanonicalWorkspace, installWorkspaceEntityAdapters } from '../providers/workspace-adapters.js'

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

export class WorkspaceService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
  }

  /**
   * Every workspace the DSH registry knows, with the remote facts this plugin
   * can attach to it.
   */
  options() {
    const workspaces = this.ctx.get('workspaceRegistry')?.list?.() ?? []
    return workspaces.map(workspace => {
      let record
      try {
        const remote = this.manager.registry.findRemote(normalizeRemote(workspace.path))
        record = remote !== undefined && !('ambiguous' in remote) ? remote.record : undefined
      } catch {
        record = undefined
      }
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

  /** @returns {any[]} */
  list() {
    return this.manager.state.workspaces.map(record => ({
      workspaceId: record.workspaceId,
      connectionId: record.connectionId,
      remotePath: record.remotePath,
      title: record.title,
      rgPath: record.rgPath,
      docker: record.docker,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      environment: environmentName(record),
      sessionCount: this.ctx.workspaceRegistry?.get?.(record.workspaceId)?.sessionIds?.length ?? 0,
      connection: this.manager.state.connections
        .filter(entry => entry.id === record.connectionId)
        .map(publicConnection)[0],
    }))
  }

  /**
   * Register a DSH Workspace whose path is the remote directory.
   * @param {string} path
   * @param {string} title
   */
  async #createRemote(path, title) {
    const workspace = await createCanonicalWorkspace(this.ctx.workspaceRegistry, path, title)
    installWorkspaceEntityAdapters(workspace)
    return workspace
  }

  /**
   * Create a DSH workspace backed by a remote directory, optionally with a
   * Docker dev environment.
   * @param {any} request
   */
  async create(request) {
    const connection = this.manager.connection(request.connectionId)
    const target = remotePath(request.remotePath)
    const rootValue = connection.rootPath ?? connection.home
    if (typeof rootValue !== 'string' || rootValue === '') throw new Error('connection root workspace is not configured')
    const root = normalizeRemote(rootValue)
    if (target === root || !isUnder(root, target)) {
      throw new Error(`remote path must be under the connection root (${root}): ${target}`)
    }
    const connectionSnapshot = transportConnection(connection)
    let info = await statRemote(this.manager.transport, connectionSnapshot, target)
    if (info === undefined) {
      if (request.createFolder === false) throw new Error(`remote directory does not exist: ${target}`)
      await mkdirRemote(this.manager.transport, connectionSnapshot, target)
      info = await statRemote(this.manager.transport, connectionSnapshot, target)
    }
    if (info?.type !== 'directory') throw new Error(`remote path is not a directory: ${target}`)
    const existing = await listRemoteDir(this.manager.transport, connectionSnapshot, target)
    if (existing.length > 0) throw new Error(`remote directory is not empty: ${target}`)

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
    const workspace = await this.#createRemote(target, title)
    let created
    try {
      if (dockerRequest) {
        const container = await ensureContainer(this.manager.transport, connectionSnapshot, {
          remotePath: target,
          image,
          workspaceId: workspace.id,
          name: resolvedContainerName,
          signal: request.signal,
        })
        const shell = await probeContainerShell(this.manager.transport, connectionSnapshot, container.name)
        let setupLog
        if (dockerRequest.installTools !== false) {
          setupLog = await setupDevTools(this.manager.transport, connectionSnapshot, container.name, {
            language: dockerRequest.language,
            signal: request.signal,
          })
        }
        created = {
          ...container,
          shell,
          path: target,
          ...(setupLog === undefined ? {} : { setupLog }),
        }
      }
      const rgPath = posix.join(connection.home ?? `/home/${connection.user}`, '.dsh-remote', 'bin', 'rg')
      const rgReady = await this.manager.transport.ensureRipgrep(connectionSnapshot, localRipgrepPath(), rgPath)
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
      this.manager.state.workspaces = [...this.manager.state.workspaces, record]
      await this.manager.mutate(async () => {})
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
   * Remove the DSH registration and plugin mapping. Files are kept unless
   * `deleteDirectory` is set; a remote container is kept unless
   * `removeContainer` is set. The path comes from the remote record for remote
   * workspaces and from the registered Workspace for local workspaces.
   * @param {string} workspaceId
   * @param {{ removeContainer?: boolean, deleteDirectory?: boolean, deleteSessions?: boolean }} [options]
   */
  async remove(workspaceId, options = {}) {
    const record = this.manager.state.workspaces.find(entry => entry.workspaceId === workspaceId)
    const workspace = this.ctx.workspaceRegistry.get(workspaceId)
    if (workspace === undefined) throw new Error(`unknown workspace ${JSON.stringify(workspaceId)}`)
    const sessionIds = [...(workspace.sessionIds ?? [])]
    const errors = []
    let sessionsDeleted = 0
    let directoryDeleted = false

    if (options.deleteDirectory) {
      const target = this.#normalizeTrackedPath(record?.remotePath ?? workspace.path)
      const nested = this.#nestedWorkspaces(workspaceId, target, record === undefined ? { kind: 'local' } : { kind: 'remote', connectionId: record.connectionId })
      if (nested.length > 0) {
        const names = nested.map(entry => entry.title || entry.path).join(', ')
        throw new Error(`cannot delete workspace files: the directory contains nested workspace(s): ${names}`)
      }
    }

    if (record === undefined) {
      if (options.removeContainer) throw new Error('a local workspace has no Docker container')
      if (options.deleteDirectory) directoryDeleted = await this.#removeLocalDirectory(workspace.path)
      if (options.deleteSessions && sessionIds.length > 0) {
        const result = await this.manager.sessions.deleteMany(sessionIds)
        sessionsDeleted = result.deleted
        for (const issue of result.errors) errors.push(`session ${issue.sessionId}: ${issue.message}`)
      }
      await this.ctx.workspaceRegistry.delete(workspaceId).catch(() => {})
      return { removed: true, sessionsDeleted, directoryDeleted, errors }
    }

    if (options.removeContainer && record.docker?.containerName) {
      const connection = this.manager.connection(record.connectionId)
      await removeContainer(this.manager.transport, transportConnection(connection), record.docker.containerName).catch(error => {
        this.manager.logger?.warn?.(`dsh-remote-workspaces: could not remove container: ${messageOf(error)}`)
      })
    }
    if (options.deleteDirectory) {
      directoryDeleted = await this.#removeDirectory(record)
    }
    if (options.deleteSessions && sessionIds.length > 0) {
      const result = await this.manager.sessions.deleteMany(sessionIds)
      sessionsDeleted = result.deleted
      for (const issue of result.errors) errors.push(`session ${issue.sessionId}: ${issue.message}`)
    }

    await this.ctx.workspaceRegistry.delete(workspaceId).catch(() => {})
    this.manager.state.workspaces = this.manager.state.workspaces.filter(entry => entry.workspaceId !== workspaceId)
    await this.manager.mutate(async () => {})
    return { removed: true, sessionsDeleted, directoryDeleted, errors }
  }

  /** @param {string} path */
  #normalizeTrackedPath(path) {
    try { return normalizeRemote(String(path)) } catch { return String(path).replace(/\/+$/u, '') }
  }

  /**
   * Tracked workspaces that live inside the target directory and share its
   * namespace. A remote target only nests remote workspaces on the same SSH
   * connection; a local target only nests local workspaces. Paths from another
   * server can legitimately have the same absolute path.
   * @param {string} workspaceId
   * @param {string} target
   * @param {{ kind: 'local' } | { kind: 'remote', connectionId: string }} namespace
   * @returns {Array<{ workspaceId: string, path: string, title?: string }>}
   */
  #nestedWorkspaces(workspaceId, target, namespace) {
    const nested = new Map()
    const include = (id, path, title, candidate) => {
      if (id === workspaceId) return
      if (candidate.kind !== namespace.kind) return
      if (candidate.kind === 'remote' && candidate.connectionId !== namespace.connectionId) return
      if (isUnder(target, path) && path !== target) nested.set(id, { workspaceId: id, path, title })
    }

    for (const workspace of this.ctx.workspaceRegistry.list?.() ?? []) {
      let candidate = { kind: 'local' }
      let path = workspace.path
      try {
        const mapped = this.manager.registry?.findRemote?.(normalizeRemote(workspace.path))
        if (mapped !== undefined && 'ambiguous' in mapped) {
          const ambiguousPath = this.#normalizeTrackedPath(workspace.path)
          if (isUnder(target, ambiguousPath) && ambiguousPath !== target) {
            nested.set(workspace.id, { workspaceId: workspace.id, path: ambiguousPath, title: `${workspace.title ?? workspace.path} (ambiguous)` })
          }
          continue
        }
        if (mapped !== undefined) {
          candidate = { kind: 'remote', connectionId: mapped.record.connectionId }
          path = mapped.record.remotePath
        }
      } catch {
        // A non-remote path or an unavailable registry lookup stays local.
      }
      include(workspace.id, this.#normalizeTrackedPath(path), workspace.title, candidate)
    }
    for (const record of this.manager.state.workspaces) {
      include(record.workspaceId, this.#normalizeTrackedPath(record.remotePath), record.title, {
        kind: 'remote',
        connectionId: record.connectionId,
      })
    }
    return [...nested.values()]
  }


  /**
   * Delete the local directory behind a local Workspace. Refuse the filesystem
   * root, HOME, and any ancestor of HOME; a missing directory is already done.
   * @param {string} path
   * @returns {Promise<boolean>}
   */
  async #removeLocalDirectory(path) {
    const target = resolve(path)
    const home = resolve(homedir())
    if (target === '/' || target === home || isUnder(target, home)) {
      throw new Error(`refusing to delete local root, HOME, or an ancestor of HOME: ${target}`)
    }
    try {
      await removeLocalTree(target)
      return true
    } catch (error) {
      if (error?.code === 'ENOENT') return false
      throw error
    }
  }

  /**
   * Delete one remote workspace directory, refusing the remote root and the
   * connection's HOME. A missing directory is already in the desired state.
   * @param {any} record
   * @returns {Promise<boolean>}
   */
  async #removeDirectory(record) {
    const connection = this.manager.connection(record.connectionId)
    const target = normalizeRemote(record.remotePath)
    let home
    try { home = normalizeRemote(connection.home ?? '') } catch { home = undefined }
    if (target === '/' || target === home) {
      throw new Error(`refusing to delete remote root or home directory: ${target}`)
    }
    const connectionSnapshot = transportConnection(connection)
    const info = await statRemote(this.manager.transport, connectionSnapshot, target)
    if (info === undefined) return false
    if (info.type !== 'directory') throw new Error(`remote path is not a directory: ${target}`)
    await removeRemoteTree(this.manager.transport, connectionSnapshot, target)
    return true
  }

  /** @param {string} connectionId */
  async containers(connectionId) {
    const connection = this.manager.connection(connectionId)
    return listContainers(this.manager.transport, transportConnection(connection))
  }
}
