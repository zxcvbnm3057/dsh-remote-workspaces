/**
 * Shared runtime objects between the plugin entry, the execution services,
 * and the client RPC handlers. One plugin instance owns one registry and one
 * transport; loading the bundle twice is not supported (and the second
 * `ctx.fs` registration would fail anyway).
 */

import { WorkspaceRegistry } from './paths.js'

export const runtime = {
  /** @type {WorkspaceRegistry} */
  registry: new WorkspaceRegistry(),
  /** @type {import('../transport/ssh.js').SshTransport | undefined} */
  transport: undefined,
  /** @type {import('../manager.js').RemoteWorkspaceManager | undefined} */
  manager: undefined,
}
