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
        const bytes = await manager.files.readBytes(path, request.signal)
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
 * One endpoint table for the HTTP and WebSocket carriers. The manager is a
 * composition root; feature services own the actual operations.
 * @param {any} manager
 * @param {string} endpoint
 * @param {any} payload
 */
export async function dispatch(manager, endpoint, payload) {
  switch (endpoint) {
    case 'descriptors':
      return manager.descriptors()

    case 'connection.save':
      return manager.connections.save(payload)
    case 'connection.test':
      return manager.connections.test(payload.id)
    case 'connection.remove':
      return manager.connections.remove(payload.id)
    case 'browse':
      return manager.connections.browse(payload.connectionId, payload.path)
    case 'mkdir':
      return manager.connections.mkdir(payload.connectionId, payload.parent, payload.name)

    case 'gitProvider.save':
      return manager.git.saveProvider(payload)
    case 'gitProvider.remove':
      return manager.git.removeProvider(payload.id)

    case 'git.info':
      return manager.git.info(payload.path, payload)
    case 'git.diff':
      return manager.git.commitDiff(payload.path, payload.hash, payload.file)
    case 'git.init':
      return manager.git.init(payload.path)
    case 'git.stage':
      return manager.git.stage(payload.path, payload.files)
    case 'git.unstage':
      return manager.git.unstage(payload.path, payload.files)
    case 'git.restore':
      return manager.git.restore(payload.path, payload.files)
    case 'git.commitChanges':
      return manager.git.commitChanges(payload.path, payload.message)
    case 'git.remotes':
      return manager.git.remotes(payload.path)
    case 'git.remote.set':
      return manager.git.setRemote(payload.path, payload.name, payload.url)
    case 'git.diffWorking':
      return manager.git.workingDiff(payload.path, payload.file, payload.staged === true)
    case 'git.intercept':
      return payload.enabled === undefined ? manager.git.interception() : manager.git.setInterception(payload.enabled)
    case 'git.commit':
      return manager.git.commit(payload.path, payload.hash)
    case 'git.fetch':
      return manager.git.fetch(payload.path)
    case 'git.switch':
      return manager.git.switch(payload.path, payload.branch)
    case 'git.rebase':
      return manager.git.rebase(payload.path, payload.branch)
    case 'git.merge':
      return manager.git.merge(payload.path, payload.branch)
    case 'git.createBranch':
      return manager.git.createBranch(payload.path, payload.name, payload.checkout !== false)

    case 'workspace.move':
      return manager.files.move(payload.path, payload.directory)
    case 'workspace.entry.create':
      return manager.files.createEntry(payload.path, payload.type)
    case 'workspace.entry.remove':
      return manager.files.remove(payload.path)
    case 'workspace.entry.rename':
      return manager.files.rename(payload.path, payload.name)
    case 'workspace.entry.duplicate':
      return manager.files.duplicate(payload.path)
    case 'workspace.upload':
      return manager.files.upload(payload.directory, payload.name, payload.data)
    case 'workspace.replace':
      return manager.search.replace(payload.path, payload.query, payload.replacement, payload)
    case 'workspace.search':
      return manager.search.search(payload.path, payload.query, payload)
    case 'workspace.stat':
      return manager.files.stat(payload.path, payload)
    case 'workspace.readFile':
      return manager.files.read(payload.path, payload)
    case 'workspace.writeFile':
      return manager.files.write(payload.path, payload.text, payload.version, payload)
    case 'workspace.listDir':
      return manager.files.listDir(payload.path, payload)

    case 'workspace.options':
      return manager.workspaces.options()
    case 'workspace.convert':
      return manager.conversion.convert(payload)
    case 'workspace.create':
      return manager.workspaces.create(payload)
    case 'workspace.remove':
      return manager.workspaces.remove(payload.workspaceId, {
        removeContainer: payload.removeContainer === true,
        deleteSessions: payload.deleteSessions === true,
        deleteDirectory: payload.deleteDirectory === true,
      })
    case 'workspace.selftest':
      return manager.selftest.run(payload.workspaceId)

    case 'session.delete':
      return manager.sessions.delete(payload.sessionId, { signal: payload.signal })
    case 'session.describe':
      return manager.sessions.describe(payload.sessionId) ?? null
    case 'containers':
      return manager.workspaces.containers(payload.connectionId)

    default:
      throw Object.assign(new Error(`unknown endpoint ${JSON.stringify(endpoint)}`), { code: 'REMOTE_UNKNOWN_ENDPOINT' })
  }
}
