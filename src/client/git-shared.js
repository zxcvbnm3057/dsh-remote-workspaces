import { useCallback, useEffect, useState } from 'react'
import { rpc, sessionWorkingDirectory } from './api.js'

export function workspacePath(sessions, sessionId) {
  const info = sessionWorkingDirectory(sessions, sessionId)
  return typeof info === 'string' && info.length > 0 ? info : undefined
}

function decode(value) { try { return decodeURIComponent(value) } catch { return value } }

export function parseFileAddress(address) {
  if (typeof address !== 'string' || !address.startsWith('dsh-resource://file/')) return null
  const body = address.slice('dsh-resource://file/'.length).split(/[?#]/u, 1)[0]
  const segments = body.split('/').map(decode)
  const kind = segments.shift()
  if (kind === 'absolute') {
    const unc = segments[0] === ''
    if (unc) segments.shift()
    return { absolute: true, path: `${unc ? '//' : '/'}${segments.join('/')}` }
  }
  if (kind === 'session') {
    const sessionId = segments.shift()
    return sessionId && segments.length > 0 ? { sessionId, relative: segments.join('/') } : null
  }
  return null
}

/**
 * Turn a parsed resource address into the absolute path the editor should
 * request. Host file links use `session/<id>/<absolute-path>`, so a leading
 * slash is already workspace-absolute and must not be joined to the cwd again.
 */
export function resolveFileAddress(sessions, decoded, fallbackRoot) {
  if (decoded?.absolute === true) return decoded.path
  if (decoded?.relative === undefined) return undefined
  if (decoded.relative.startsWith('/') || /^[A-Za-z]:\//u.test(decoded.relative)) return decoded.relative
  const base = workspacePath(sessions, decoded.sessionId)?.replace(/\/+$/u, '')
    ?? (typeof fallbackRoot === 'string' ? fallbackRoot.replace(/\/+$/u, '') : undefined)
  return typeof base === 'string' && base !== '' ? `${base}/${decoded.relative}` : decoded.relative
}

export function useGitInfo(path) {
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    if (path === undefined) return
    try {
      setError('')
      setInfo(await rpc('git.info', { path }))
    } catch (cause) {
      setInfo(null)
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [path])
  useEffect(() => {
    void load()
    const listener = () => { void load() }
    window.addEventListener('dsh-remote-git-changed', listener)
    return () => window.removeEventListener('dsh-remote-git-changed', listener)
  }, [load])
  return { info, error, reload: load }
}
