/**
 * Same-origin JSON endpoint for the plugin's client half. It rides the
 * Connection service's authenticated `/api` channel, so only the owner Peer
 * reaches it and the browser's normal session cookie is enough.
 */

const ROUTE = '/api/dsh-remote-workspaces/rpc'
const FILE_ROUTE = '/api/dsh-remote-workspaces/file'

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {any} manager
 * @returns {() => Promise<void>}
 */
export function registerRpcRoute(ctx, manager) {
  const disposeRpc = ctx.connection.fetch.register({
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
  const disposeFile = ctx.connection.fetch.register({
    path: FILE_ROUTE,
    methods: ['GET', 'HEAD'],
    requestBody: 'buffered',
    fetch: async request => {
      const url = new URL(request.url)
      const path = url.searchParams.get('path')
      if (typeof path !== 'string' || !path.startsWith('/')) {
        return new Response('path is required', { status: 400 })
      }
      try {
        const bytes = await manager.readWorkspaceBytes(path, request.signal)
        const headers = {
          'content-type': mimeType(path),
          'content-length': String(bytes.byteLength),
          'cache-control': 'no-store',
          'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(path.split('/').at(-1) ?? 'file')}`,
        }
        if (request.method === 'HEAD') return new Response(null, { headers })
        return new Response(bytes, { headers })
      } catch (error) {
        return new Response(error instanceof Error ? error.message : String(error), { status: 404 })
      }
    },
  })
  return async () => {
    await disposeRpc()
    await disposeFile()
  }
}

/** @param {string} path */
function mimeType(path) {
  const extension = path.slice(path.lastIndexOf('.') + 1).toLowerCase()
  return ({
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
    bmp: 'image/bmp', ico: 'image/x-icon', avif: 'image/avif', svg: 'image/svg+xml',
    pdf: 'application/pdf', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
    ogv: 'video/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
    flac: 'audio/flac', aac: 'audio/aac', txt: 'text/plain; charset=utf-8', md: 'text/markdown; charset=utf-8',
    json: 'application/json; charset=utf-8', html: 'text/html; charset=utf-8',
  })[extension] ?? 'application/octet-stream'
}

/**
 * @param {any} manager
 * @param {string} endpoint
 * @param {any} payload
 */
export async function dispatch(manager, endpoint, payload) {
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
    case 'git.diff':
      return manager.gitCommitDiff(payload.path, payload.hash, payload.file)
    case 'git.init':
      return manager.gitInit(payload.path)
    case 'git.stage':
      return manager.gitStage(payload.path, payload.files)
    case 'git.unstage':
      return manager.gitUnstage(payload.path, payload.files)
    case 'git.commitChanges':
      return manager.gitCommitChanges(payload.path, payload.message)
    case 'git.remotes':
      return manager.gitRemotes(payload.path)
    case 'git.remote.set':
      return manager.gitSetRemote(payload.path, payload.name, payload.url)
    case 'git.diffWorking':
      return manager.gitWorkingDiff(payload.path, payload.file, payload.staged === true)
    case 'git.intercept':
      return payload.enabled === undefined ? manager.gitInterception() : manager.setGitInterception(payload.enabled)
    case 'git.commit':
      return manager.gitCommit(payload.path, payload.hash)
    case 'git.fetch':
      return manager.gitFetch(payload.path)
    case 'git.switch':
      return manager.gitSwitch(payload.path, payload.branch)
    case 'git.rebase':
      return manager.gitRebase(payload.path, payload.branch)
    case 'git.merge':
      return manager.gitMerge(payload.path, payload.branch)
    case 'git.createBranch':
      return manager.gitCreateBranch(payload.path, payload.name, payload.checkout !== false)
    case 'workspace.move':
      return manager.moveWorkspaceFile(payload.path, payload.directory)
    case 'workspace.create':
      return manager.createWorkspaceEntry(payload.path, payload.type)
    case 'workspace.upload':
      return manager.uploadWorkspaceFile(payload.directory, payload.name, payload.data)
    case 'workspace.replace':
      return manager.replaceWorkspace(payload.path, payload.query, payload.replacement, payload)
    case 'workspace.search':
      return manager.searchWorkspace(payload.path, payload.query, payload)
    case 'workspace.stat':
      return manager.statWorkspaceFile(payload.path, payload)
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
