/**
 * dsh-remote-workspaces Host half.
 *
 * Registers the path-routed filesystem and shell providers in place of the
 * bundled sandboxing backends (see cordis.patch.yml), the client RPC route,
 * the subprocess adapters for ripgrep and terminals, per-session remote
 * context, and the `remote_workspace` agent tool.
 */

import z from '@deepseek-ai/schemastery'
import { RemoteWorkspaceManager } from './lib/manager.js'
import { RemoteFileSystem } from './lib/providers/filesystem.js'
import { RemoteBashExecutor } from './lib/providers/shell.js'
import { installSubprocessAdapters } from './lib/providers/subprocess.js'
import { registerRpcRoute, dispatch as dispatchRpc } from './lib/api/rpc.js'
import { registerRpcSocket } from './lib/api/ws-rpc.js'
import { registerRemoteWorkspaceTool } from './lib/api/tool.js'
import { installSessionAgentAdapters } from './lib/providers/workspace-adapters.js'
import { RemoteLspProvider } from './lib/providers/lsp.js'
import { registerRemoteLspTool } from './lib/api/lsp-tool.js'
import { registerMonacoAssets } from './lib/api/monaco-assets.js'
import { runtime } from './lib/core/runtime.js'

/** Cordis plugin name. */
export const name = 'remote-workspaces'

/**
 * Services this plugin consumes. Deliberately omits `workingDirectory`, the
 * `fs`/`shell` services it provides, and `sessionController`: waiting for them
 * here would deadlock the composition (they inject fs, which this plugin
 * provides). sessionController is patched from a deferred `ctx.inject` after
 * the fs/shell providers are installed.
 */
export const inject = ['workspaceRegistry', 'sandboxPolicy', 'subprocess', 'sandbox', 'connection', 'systemPrompt', 'tools']

/** Plugin configuration. */
export const Config = z.object({
  /** Directory holding state.json, known_hosts, and control sockets. */
  stateDir: z.string(),
  /** Extra or replacement image presets for the workspace dialog. */
  imagePresets: z.array(z.object({
    id: z.string().required(),
    label: z.string().required(),
    image: z.string().required(),
    language: z.string(),
    description: z.string(),
  })).default([]),
})

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {any} config
 */
export async function apply(ctx, config) {
  const manager = new RemoteWorkspaceManager({ ctx, config: config ?? {}, logger: ctx.logger })
  // Install the replacement seams before any host service can wait on them.
  // The bundle patch disables the stock fs/shell providers, so a failure before
  // these two calls would leave the whole harness without an `fs` service.
  ctx.plugin(RemoteFileSystem)
  ctx.plugin(RemoteBashExecutor)
  try {
    await manager.init()
  } catch (error) {
    // Keep the harness bootable even if persisted remote state is damaged; the
    // local workspace paths still work through the inherited providers.
    ctx.logger?.error?.('dsh-remote-workspaces: manager init failed', error)
  }

  // sessionController itself injects the fs/shell services provided above, so
  // waiting for it in `inject` would deadlock the whole composition. Patch it
  // once it becomes active; until then stock Session creation stays untouched.
  ctx.inject(['sessionController'], injected => {
    injected.effect(() => {
      installSessionAgentAdapters(injected)
      return () => {}
    }, 'remote-workspaces: session agent adapter')
  })

  ctx.effect(() => installSubprocessAdapters(ctx), 'remote-workspaces: subprocess adapters')

  // Optional guard: keep agent-run `git commit` from bypassing the Source
  // Control review screen. Manual commits go through the plugin RPC instead.
  if (typeof ctx.tools.guard === 'function') {
    ctx.effect(() => ctx.tools.guard(exec => {
      if (manager.git.interception().enabled !== true) return undefined
      const text = `${exec.name} ${JSON.stringify(exec.args ?? {})}`
      if (/git\s+commit\b/u.test(text)) {
        return 'Git commit intercepted by dsh-remote-workspaces. Review staged changes in Source Control and commit manually.'
      }
      return undefined
    }), 'remote-workspaces: git commit review guard')
  }
  ctx.inject(['webServer'], injected => {
    injected.effect(() => registerMonacoAssets(injected), 'remote-workspaces: monaco assets')
  })

  // The LSP seam is optional in the base composition. When present, every
  // query is answered by a language server beside the workspace, not by a
  // host-local process.
  ctx.inject(['lsp', 'tools', 'workingDirectory'], injected => {
    const provider = new RemoteLspProvider(injected)
    injected.effect(() => {
      try {
        const dispose = injected.lsp.registerProvider(provider)
        return () => { dispose(); provider.dispose() }
      } catch (error) {
        injected.logger?.warn?.(`dsh-remote-workspaces: remote LSP provider not registered: ${String(error)}`)
        provider.dispose()
        return () => {}
      }
    }, 'remote-workspaces: remote lsp provider')
    injected.effect(() => registerRemoteLspTool(injected), 'remote-workspaces: lsp tool')
  })
  ctx.effect(() => registerRpcRoute(ctx, manager), 'remote-workspaces: rpc route')
  ctx.inject(['webServer'], injected => {
    injected.effect(
      () => registerRpcSocket(injected, (endpoint, payload) => dispatchRpc(manager, endpoint, payload)),
      'remote-workspaces: rpc websocket',
    )
  })
  ctx.effect(() => registerRemoteWorkspaceTool(ctx, manager), 'remote-workspaces: tool')

  ctx.inject(['workingDirectory'], injected => {
    injected.effect(() => injected.systemPrompt.context({
      name: 'remote-workspace:execution-target',
      order: 101,
      interpolate: false,
      text: context => {
        if (context.agent === undefined) return ''
        try {
          return manager.sessions.promptFor(injected.workingDirectory.get(context.agent.session))
        } catch {
          return ''
        }
      },
    }), 'remote-workspaces: session context')
  })

  ctx.logger?.info?.(`dsh-remote-workspaces: ready (${runtime.registry.list().length} remote workspace mapping(s))`)
}
