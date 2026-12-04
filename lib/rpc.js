/**
 * Same-origin JSON endpoint for the plugin's client half. It rides the
 * Connection service's authenticated `/api` channel, so only the owner Peer
 * reaches it and the browser's normal session cookie is enough.
 */

const ROUTE = '/api/dsh-remote-workspaces/rpc'

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {any} manager
 * @returns {() => Promise<void>}
 */
export function registerRpcRoute(ctx, manager) {
  return ctx.connection.fetch.register({
    path: ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async request => {
      let body
      try {
        body = await request.json()
      } catch {
        return Response.json({ ok: false, error: { code: 'REMOTE_BAD_REQUEST', message: 'request body must be JSON' } }, { status: 400 })
      }
      const endpoint = body?.endpoint
      const payload = body?.payload ?? {}
      if (typeof endpoint !== 'string') {
        return Response.json({ ok: false, error: { code: 'REMOTE_BAD_REQUEST', message: 'endpoint is required' } }, { status: 400 })
      }
      try {
        const value = await dispatch(manager, endpoint, payload)
        return Response.json({ ok: true, value })
      } catch (error) {
        return Response.json({
          ok: false,
          error: {
            code: /** @type {any} */ (error)?.code ?? 'REMOTE_OPERATION_FAILED',
            message: error instanceof Error ? error.message : String(error),
          },
        })
      }
    },
  })
}

/**
 * @param {any} manager
 * @param {string} endpoint
 * @param {any} payload
 */
async function dispatch(manager, endpoint, payload) {
  switch (endpoint) {
    case 'descriptors':
      return manager.descriptors()
    case 'connection.save':
      return manager.saveConnection(payload)
    case 'connection.test':
      return manager.testConnection(payload.id)
    case 'connection.remove':
      return manager.removeConnection(payload.id)
    case 'gitProvider.save':
      return manager.saveGitProvider(payload)
    case 'git.info':
      return manager.gitInfo(payload.path, payload)
    case 'git.switch':
      return manager.gitSwitch(payload.path, payload.branch)
    case 'git.createBranch':
      return manager.gitCreateBranch(payload.path, payload.name, payload.checkout !== false)
    case 'workspace.readFile':
      return manager.readWorkspaceFile(payload.path, payload)
    case 'workspace.writeFile':
      return manager.writeWorkspaceFile(payload.path, payload.text, payload.version, payload)
    case 'workspace.listDir':
      return manager.listWorkspaceDir(payload.path, payload)
    case 'gitProvider.remove':
      return manager.removeGitProvider(payload.id)
    case 'browse':
      return manager.browse(payload.connectionId, payload.path)
    case 'mkdir':
      return manager.mkdir(payload.connectionId, payload.parent, payload.name)
    case 'workspace.options':
      return manager.workspaceOptions()
    case 'workspace.convert':
      return manager.convertWorkspace(payload)
    case 'workspace.create':
      return manager.createWorkspace(payload)
    case 'workspace.remove':
      return manager.removeWorkspace(payload.workspaceId, { removeContainer: payload.removeContainer === true })
    case 'workspace.selftest':
      return manager.selftest(payload.workspaceId)
    case 'session.describe':
      return manager.describeSession(payload.sessionId) ?? null
    case 'containers':
      return manager.containers(payload.connectionId)
    default:
      throw Object.assign(new Error(`unknown endpoint ${JSON.stringify(endpoint)}`), { code: 'REMOTE_UNKNOWN_ENDPOINT' })
  }
}
