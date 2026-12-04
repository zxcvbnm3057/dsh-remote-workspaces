import { useCallback, useEffect, useState } from 'react'
import { rpc } from '../../core/api.js'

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
