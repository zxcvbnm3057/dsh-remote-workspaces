/** Same-origin Monaco assets for the right-sidebar editor. */

import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../assets/monaco', import.meta.url))
const TYPES = new Map(Object.entries({
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}))

/** @param {import('@deepseek-ai/cordis').Context} ctx */
export function registerMonacoAssets(ctx) {
  const webServer = ctx.get('webServer')
  if (webServer === undefined) return () => {}
  const route = '/dsh-remote-workspaces/monaco'
  return webServer.register({
    kind: 'prefix',
    path: route,
    auth: 'anonymous',
    handler: async (req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { allow: 'GET, HEAD' })
        res.end()
        return
      }
      const url = new URL(req.url ?? '/', 'http://dsh.local')
      let relative
      try { relative = decodeURIComponent(url.pathname.slice(route.length)).replace(/^\/+/u, '') } catch {
        res.writeHead(400); res.end(); return
      }
      const file = normalize(join(ROOT, relative))
      if (!file.startsWith(`${ROOT}${sep}`)) { res.writeHead(404); res.end(); return }
      let body
      try { body = await readFile(file) } catch { res.writeHead(404); res.end(); return }
      res.writeHead(200, {
        'content-type': TYPES.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
        'content-length': String(body.byteLength),
        'cache-control': 'public, max-age=86400',
      })
      if (req.method === 'HEAD') res.end()
      else res.end(body)
    },
  })
}
