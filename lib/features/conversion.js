/**
 * Local ↔ remote workspace conversion. Files stream through tar; ordinary
 * Sessions are cloned before an optional source deletion.
 *
 * Remote→local extracts files only. The source workspace keeps its Docker
 * environment until the user explicitly asks to delete it.
 */

import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { normalizeRemote } from '../core/paths.js'
import { transportConnection } from '../core/state.js'
import { copyLocalToRemote, copyRemoteToLocal, removeLocalTree } from '../transport/transfer.js'
import { createCanonicalWorkspace } from '../providers/workspace-adapters.js'

export class ConversionService {
  /** @param {{ manager: any }} options */
  constructor({ manager }) {
    this.manager = manager
    this.ctx = manager.ctx
  }

  /**
   * A move must be able to delete the local source before we create a remote
   * target. NFS ACLs can make `access()` optimistic while create/unlink still
   * fail, so probe with a real temporary file in both the source directory and
   * its parent.
   * @param {string} path
   */
  async #assertLocalSourceRemovable(path) {
    const sourcePath = resolve(String(path))
    for (const [directory, label] of [
      [sourcePath, 'source directory'],
      [dirname(sourcePath), 'source parent directory'],
    ]) {
      const probe = join(directory, `.dsh-remote-move-check-${process.pid}-${Date.now()}`)
      try {
        await writeFile(probe, '', { mode: 0o600 })
        await unlink(probe)
      } catch (error) {
        if (['EACCES', 'EPERM', 'EROFS'].includes(error?.code)) {
          throw new Error(`cannot move local workspace: ${label} is not writable: ${directory}`)
        }
        throw error
      }
    }
  }

  /**
   * Convert one workspace between local and remote storage.
   * @param {any} request
   */
  async convert(request) {
    const registry = this.ctx.get('workspaceRegistry')
    if (registry === undefined) throw new Error('workspace registry is unavailable')
    const source = registry.get(request.sourceWorkspaceId)
    if (source === undefined) throw new Error('source workspace not found')
    const remote = (() => {
      try { return this.manager.registry.findRemote(normalizeRemote(source.path)) } catch { return undefined }
    })()
    const sourceRemote = remote !== undefined && !('ambiguous' in remote) ? remote.record : undefined
    const mode = request.mode === 'to-local' ? 'to-local' : 'to-remote'
    if (mode === 'to-remote' && sourceRemote !== undefined) throw new Error('source workspace is already remote')
    if (mode === 'to-local' && sourceRemote === undefined) throw new Error('source workspace is already local')
    const copySessions = request.copySessions !== false
    const deleteSource = request.deleteSource === true
    const deleteSourceFiles = request.deleteSourceFiles === true
    const deleteSourceSessions = request.deleteSourceSessions === true
    const targetPath = String(request.targetPath ?? '').trim()
    if (!targetPath.startsWith('/')) throw new Error('target path must be an absolute path')
    if (targetPath === source.path || targetPath.startsWith(`${source.path}/`) || source.path.startsWith(`${targetPath}/`)) {
      throw new Error('source and target directories must not contain each other')
    }
    let targetWorkspace
    let targetRecord
    let copied = 0
    let sourceSessionsDeleted = 0
    if (mode === 'to-remote') {
      if (!request.connectionId) throw new Error('connectionId is required for a remote target')
      if (deleteSource && deleteSourceFiles) await this.#assertLocalSourceRemovable(source.path)
      const created = await this.manager.workspaces.create({
        connectionId: request.connectionId,
        remotePath: targetPath,
        title: request.title?.trim() || source.title,
        docker: request.docker?.enabled === true ? request.docker : undefined,
        createFolder: true,
        signal: request.signal,
      })
      targetRecord = this.manager.record(created.workspaceId)
      targetWorkspace = registry.get(created.workspaceId)
      if (targetWorkspace === undefined) throw new Error('remote target workspace was not registered')
      const connection = this.manager.connection(targetRecord.connectionId)
      await copyLocalToRemote(
        this.manager.transport,
        transportConnection(connection),
        source.path,
        targetRecord.remotePath,
        { signal: request.signal },
      )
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
        const connection = this.manager.connection(sourceRemote.connectionId)
        await copyRemoteToLocal(
          this.manager.transport,
          transportConnection(connection),
          sourceRemote.remotePath,
          targetPath,
          { signal: request.signal },
        )
      }
    }
    if (copySessions) {
      copied = await this.manager.sessions.clone(source.id, targetWorkspace.id, { signal: request.signal })
    }
    if (deleteSource) {
      if (sourceRemote !== undefined) {
        // Let the workspace service order container removal, directory
        // deletion, session archival, and registration removal consistently.
        const removed = await this.manager.workspaces.remove(source.id, {
          removeContainer: deleteSourceFiles,
          deleteDirectory: deleteSourceFiles,
          deleteSessions: deleteSourceSessions,
        })
        sourceSessionsDeleted = removed.sessionsDeleted ?? 0
      } else {
        if (deleteSourceFiles) await removeLocalTree(source.path)
        if (deleteSourceSessions) {
          const result = await this.manager.sessions.deleteMany(source.sessionIds ?? [])
          sourceSessionsDeleted = result.deleted
        }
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
      sourceSessionsDeleted,
    }
  }
}
