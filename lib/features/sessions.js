/**
 * Session-facing remote facts: what a Session's cwd resolves to, the prompt
 * context the model sees, the badge payload the client polls, and Session
 * cloning used by workspace conversion.
 *
 * The service is read-only with respect to connection/workspace state; it is
 * the adapter between DSH's session model and this plugin's registry.
 */

import { randomUUID } from 'node:crypto'
import { readdir, rm } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'
import { messageOf } from '../core/errors.js'
import { environmentName, isUnder, normalizeRemote } from '../core/paths.js'

/** NFS silly-renames are `.nfs*` placeholders for an unlinked open file. */
export function isNfsSillyName(name) {
  return typeof name === 'string' && name.startsWith('.nfs')
}

export class SessionService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
  }

  /** @param {string} cwd */
  describeCwd(cwd) {
    if (typeof cwd !== 'string') return undefined
    try {
      const remote = this.manager.registry.findRemote(normalizeRemote(cwd))
      if (remote !== undefined && !('ambiguous' in remote)) {
        const connection = this.manager.state.connections.find(entry => entry.id === remote.record.connectionId)
        return { record: remote.record, connection, remotePath: normalizeRemote(cwd) }
      }
    } catch {
      // Not an absolute remote path.
    }
    return undefined
  }

  /**
   * Model-visible context for one Session's working directory.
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
   * Describe one Session's execution target for client badges.
   * @param {string} sessionId
   */
  describe(sessionId) {
    const sessions = this.ctx.get('sessions')
    const session = sessions?.get?.(sessionId)
    const described = this.describeCwd(session?.header?.cwd)
    if (described === undefined) return undefined
    const record = described.record
    const connection = described.connection
    return {
      workspaceId: record.workspaceId,
      title: record.title,
      remotePath: described.remotePath,
      environment: environmentName(record),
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

  /**
   * Permanently delete one Session: stop its work, remove it from workspace
   * accounting, unpin/unarchive it, and delete its local JSONL artifact
   * directory. This intentionally does not use workspace archive.
   * @param {string} sessionId
   * @param {{ signal?: AbortSignal }} [options]
   */
  async delete(sessionId, options = {}) {
    const registry = this.ctx.workspaceRegistry
    if (registry === undefined) throw new Error('workspace registry is unavailable')
    const persistence = this.ctx.get('sessionPersistence')
    if (persistence === undefined) throw new Error('session persistence is unavailable')

    try {
      await this.ctx.parallel('workspace/session-stop', { sessionId })
    } catch (error) {
      this.manager.logger?.warn?.(`dsh-remote-workspaces: could not stop session ${sessionId}: ${messageOf(error)}`)
    }
    // A live Agent keeps the Session in the in-memory store and may append
    // again after the cancel. Dispose its agent scope before touching files.
    try {
      const agent = this.ctx.get('agents')?.get?.(sessionId)
      if (typeof agent?.ctx?.fiber?.dispose === 'function') await agent.ctx.fiber.dispose()
    } catch (error) {
      this.manager.logger?.warn?.(`dsh-remote-workspaces: could not dispose agent ${sessionId}: ${messageOf(error)}`)
    }

    // Capture the accounting before deleting the artifact: the entity's
    // `sessionIds` projection may prune ids whose stored header just vanished.
    const workspaces = (registry.list?.() ?? [])
      .filter(workspace => Array.isArray(workspace.sessionIds) && workspace.sessionIds.includes(sessionId))

    // Delete the artifact before changing registry references so an
    // unsupported backend or filesystem failure leaves the row inspectable.
    const filesDeleted = await this.#deleteSessionFiles(persistence, sessionId, options.signal)

    try { await registry.unpinSession?.(sessionId) } catch { /* not pinned / older registry */ }
    try { await registry.unarchiveSession?.(sessionId) } catch { /* not archived / older registry */ }
    for (const workspace of workspaces) {
      await workspace.detachSession(sessionId).catch(error => {
        this.manager.logger?.warn?.(`dsh-remote-workspaces: could not detach session ${sessionId}: ${messageOf(error)}`)
      })
    }

    return { deleted: true, filesDeleted }
  }

  /**
   * Delete several Sessions and collect per-Session failures.
   * @param {Iterable<string>} sessionIds
   * @param {{ signal?: AbortSignal }} [options]
   */
  async deleteMany(sessionIds, options = {}) {
    let deleted = 0
    const errors = []
    for (const sessionId of sessionIds) {
      try {
        await this.delete(sessionId, options)
        deleted += 1
      } catch (error) {
        errors.push({ sessionId, message: messageOf(error) })
      }
    }
    return { deleted, errors }
  }

  /**
   * The local artifact is a per-Session directory inside the JSONL backend
   * root (root/<project>/<session>/session.v*.jsonl[.zstd]). Delete that
   * directory, including historical generations and lock files, but never the
   * project directory or the backend root.
   * @param {any} persistence
   * @param {string} sessionId
   * @param {AbortSignal} [signal]
   * @returns {Promise<boolean>}
   */
  async #deleteSessionFiles(persistence, sessionId, signal) {
    if (typeof persistence.delete === 'function') {
      await persistence.delete(sessionId, { signal })
      return true
    }
    const snapshot = await persistence.stat(sessionId, { signal })
    const location = snapshot?.location
    if (location === undefined) return false
    if (location.kind !== 'jsonl') {
      throw new Error(`direct Session deletion requires JSONL session storage (found ${String(location.kind)})`)
    }
    const root = persistence.config?.root
    if (typeof root !== 'string' || root === '') throw new Error('cannot locate the session persistence root')
    const directory = dirname(location.path)
    const rootPath = resolve(root)
    const sessionPath = resolve(directory)
    const depth = relative(rootPath, sessionPath).split(sep).filter(Boolean).length
    if (!isUnder(rootPath, sessionPath) || depth < 2) {
      throw new Error(`refusing to delete unexpected session directory: ${sessionPath}`)
    }
    try {
      await rm(sessionPath, { recursive: true, force: true })
      return true
    } catch (error) {
      if (error?.code === 'ENOENT') return true
      const remaining = await readdir(sessionPath, { withFileTypes: true }).catch(() => null)
      if (remaining !== null && remaining.length > 0 && remaining.every(entry => isNfsSillyName(entry.name))) {
        // NFS keeps a silly-rename placeholder while another client/process
        // still holds the unlinked log open. The session's data file is gone;
        // the placeholder disappears when that handle closes.
        this.manager.logger?.warn?.(`dsh-remote-workspaces: session ${sessionId} left only NFS silly-rename files in ${sessionPath}`)
        return true
      }
      throw error
    }
  }

  /**
   * Clone the ordinary Sessions attached to a source workspace into a target
   * workspace, rewriting their header cwd to the target path.
   * @param {string} sourceWorkspaceId
   * @param {string} targetWorkspaceId
   * @param {{ signal?: AbortSignal }} [options]
   */
  async clone(sourceWorkspaceId, targetWorkspaceId, options = {}) {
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
        this.manager.logger?.warn?.(`dsh-remote-workspaces: could not copy session ${sessionId}: ${messageOf(error)}`)
      } finally {
        await childHandle?.close().catch(() => {})
        await handle?.close().catch(() => {})
      }
    }
    return copied
  }
}
