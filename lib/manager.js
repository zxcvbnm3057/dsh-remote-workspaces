/**
 * Composition root for the remote-workspaces host.
 *
 * The manager owns durable state, the SSH transport, and the service objects
 * that provide connections, workspaces, files, search, Git, sessions,
 * conversion, and self-testing. Execution providers reach the manager only for
 * the two lookups they need at request time (`connection` / `record`), which
 * keeps transport modules independent of feature modules.
 */

import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { defaultStateDir, loadState, saveState, transportConnection } from './core/state.js'
import { runtime } from './core/runtime.js'
import { SshTransport } from './transport/ssh.js'
import { IMAGE_PRESETS } from './transport/docker.js'
import { installWorkspaceEntityAdapters, installWorkspaceRegistryAdapters } from './providers/workspace-adapters.js'
import { WorkspaceFileService } from './features/files.js'
import { WorkspaceSearchService } from './features/search.js'
import { GitService } from './features/git.js'
import { SessionService } from './features/sessions.js'
import { ConnectionService } from './features/connections.js'
import { WorkspaceService } from './features/workspaces.js'
import { ConversionService } from './features/conversion.js'
import { SelfTestService } from './features/selftest.js'

/** Owns the remote connection table and workspace mappings. */
export class RemoteWorkspaceManager {
  /**
   * @param {{ ctx: any, config: any, logger?: any }} options
   */
  constructor(options) {
    this.ctx = options.ctx
    this.config = options.config ?? {}
    this.logger = options.logger
    this.stateDir = this.config.stateDir ?? defaultStateDir()
    this.registry = runtime.registry
    this.transport = new SshTransport({ stateDir: this.stateDir, logger: options.logger })
    runtime.transport = this.transport
    runtime.manager = this
    /** @type {{ version: number, connections: any[], workspaces: any[], gitProviders: any[] }} */
    this.state = { version: 1, connections: [], workspaces: [], gitProviders: [] }
    this.persistQueue = Promise.resolve()
    this.initialized = false

    // Services share the manager as their runtime context. Each service owns
    // one responsibility; the wiring lives here and nowhere else.
    this.files = new WorkspaceFileService({ manager: this })
    this.search = new WorkspaceSearchService({ manager: this })
    this.git = new GitService({ manager: this })
    this.sessions = new SessionService({ manager: this })
    this.connections = new ConnectionService({ manager: this })
    this.workspaces = new WorkspaceService({ manager: this })
    this.conversion = new ConversionService({ manager: this })
    this.selftest = new SelfTestService({ manager: this })
  }

  /**
   * Load persisted state and publish mappings to the execution services.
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

  /**
   * Run one state mutation serially and persist it. Services call this after
   * changing `manager.state`; it also republishes the derived lookups.
   * @param {() => Promise<any> | any} mutator
   */
  async mutate(mutator) {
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

  /** @param {string} id */
  connection(id) {
    return this.connections.get(id)
  }

  /** @param {string} workspaceId */
  record(workspaceId) {
    const record = this.state.workspaces.find(entry => entry.workspaceId === workspaceId)
    if (record === undefined) throw new Error(`unknown remote workspace ${JSON.stringify(workspaceId)}`)
    return record
  }

  /** Discovery data for the client dialog and settings page. */
  descriptors() {
    return {
      connections: this.connections.list(),
      workspaces: this.workspaces.list(),
      gitProviders: this.git.listProviders(),
      images: this.config.imagePresets?.length ? this.config.imagePresets : IMAGE_PRESETS,
    }
  }
}
