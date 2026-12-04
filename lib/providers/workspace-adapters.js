/**
 * Remote Workspaces have no local directory. Two stock WorkspaceEntity
 * operations still assume one:
 *
 * - attachSession realpaths and stats the Session cwd with node:fs.
 * - status stats the record path with node:fs.
 *
 * Patch those two prototype methods to defer to the routed filesystem for
 * remote paths. Everything else in the registry is path-string based and
 * works unchanged.
 */

import { normalizeRemote } from '../core/paths.js'
import { runtime } from '../core/runtime.js'

const patched = new WeakSet()

/** Call the registry's canonical creation step even when a service proxy hides it. */
export function createCanonicalWorkspace(registry, path, title) {
  const direct = registry?.createCanonical
  if (typeof direct === 'function') return direct.call(registry, path, title)
  const inherited = Object.getPrototypeOf(registry)?.createCanonical
  if (typeof inherited === 'function') return inherited.call(registry, path, title)
  throw new Error('this DSH build cannot register a workspace without a local directory')
}

/** @param {unknown} value */
function mappedPath(value) {
  if (typeof value !== 'string' || value.length === 0) return false
  try {
    const remote = runtime.registry.findRemote(normalizeRemote(value))
    return remote !== undefined && !('ambiguous' in remote)
  } catch {
    return false
  }
}

/**
 * @param {any} workspaceEntity
 */
export function installWorkspaceEntityAdapters(workspaceEntity) {
  if (workspaceEntity === undefined || workspaceEntity === null) return
  const proto = Object.getPrototypeOf(workspaceEntity)
  if (proto === null || proto === Object.prototype || patched.has(proto)) return
  if (typeof proto.attachSession !== 'function' || typeof proto.status !== 'function') return
  patched.add(proto)

  const originalAttach = proto.attachSession
  const attachRemoteSession = async function attachRemoteSession(sessionId) {
    if (!mappedPath(this.record?.path)) return originalAttach.call(this, sessionId)
    if (!this.record.sessionIds.includes(sessionId)) {
      const header = await this.host.readSessionHeader(sessionId)
      if (header?.cwd === undefined) {
        throw new Error(`cannot attach session '${sessionId}' to remote workspace '${this.record.path}': its stored header carries no cwd`)
      }
      if (!mappedPath(header.cwd)) return originalAttach.call(this, sessionId)
      this.host.rememberSessionPath?.(sessionId, this.record.path)
    }
    return this.mutate(record => record.sessionIds.includes(sessionId)
      ? record
      : { ...record, sessionIds: [sessionId, ...record.sessionIds] })
  }

  const originalStatus = proto.status
  const remoteStatus = async function remoteStatus() {
    if (mappedPath(this.record?.path)) return 'ok'
    return originalStatus.call(this)
  }
  try {
    proto.attachSession = attachRemoteSession
    proto.status = remoteStatus
  } catch {
    patched.delete(proto)
  }
}

/**
 * The client "Add workspace" flow calls the stock Workspace create command
 * again with the path returned by the directory flow. That command realpaths
 * and stats the path locally. For a mapped remote path, create the canonical
 * record instead (idempotent for the manager-created record).
 * @param {any} registry
 */
export function installWorkspaceRegistryAdapters(registry) {
  if (registry === undefined || registry === null) return
  if (typeof registry.create !== 'function') return
  const canonical = registry.createCanonical ?? Object.getPrototypeOf(registry)?.createCanonical
  if (typeof canonical !== 'function') return
  if (registry.create.__remoteWorkspaces === true) return
  const originalCreate = registry.create
  const originalResolve = registry.resolveByPath
  const create = async function createRemoteAware(path, title) {
    if (mappedPath(path)) return createCanonicalWorkspace(registry, path, title)
    return originalCreate.call(this, path, title)
  }
  create.__remoteWorkspaces = true
  try {
    registry.create = create
  } catch {
    return
  }
  if (typeof originalResolve === 'function') {
    const resolveByPath = async function resolveRemotePath(path) {
      if (mappedPath(path)) {
        try {
          const remote = normalizeRemote(path)
          return registry.list()
            .filter(workspace => workspace.path === remote || remote.startsWith(`${workspace.path}/`))
            .sort((left, right) => right.path.length - left.path.length)[0]
        } catch {
          return undefined
        }
      }
      return originalResolve.call(this, path)
    }
    resolveByPath.__remoteWorkspaces = true
    try {
      registry.resolveByPath = resolveByPath
    } catch {
      // The create adapter is still useful if resolveByPath is read-only.
    }
  }
}

/**
 * Session creation has one unconditional local `mkdir(cwd)` before it hands
 * the directory to the Agent. Remote paths must not be created on the DSH
 * host, and the existing canonical step already goes through ctx.fs. Replace
 * only that path's creation call; local Sessions keep the stock method.
 * @param {any} ctx
 */
export function installSessionAgentAdapters(ctx) {
  const controller = ctx.get?.('sessionController')
  const agents = controller?.agents
  if (agents === undefined || typeof agents.createAgent !== 'function') return
  if (agents.createAgent.__remoteWorkspaces === true) return
  const original = agents.createAgent
  const createAgent = async function createRemoteAgent(sessionId, cwd, composition) {
    if (!mappedPath(cwd)) return original.call(this, sessionId, cwd, composition)
    const meta = {
      cwd: await this.canonical(cwd),
      ...(composition?.agentPreset === undefined ? {} : { agentPreset: composition.agentPreset }),
    }
    return (await this.ctx.agents.create({
      sessionId,
      agentOptions: this.agentOptions(),
      meta,
      setup: composition?.setup,
    })).agent
  }
  createAgent.__remoteWorkspaces = true
  try {
    agents.createAgent = createAgent
  } catch {
    // Leave the stock method in place when this build does not allow patching.
  }
}
