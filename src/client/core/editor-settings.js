import { useEffect, useState } from 'react'

const KEY = 'dsh-remote-workspaces:minimap'
const EVENT = 'dsh-remote-minimap-changed'

export function minimapEnabled() {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

export function setMinimap(enabled) {
  try { localStorage.setItem(KEY, enabled ? '1' : '0') } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: enabled }))
}

/** Shared preference: every Monaco editor and diff editor updates together. */
export function useMinimap() {
  const [enabled, setEnabled] = useState(minimapEnabled)
  useEffect(() => {
    const listener = () => setEnabled(minimapEnabled())
    window.addEventListener(EVENT, listener)
    window.addEventListener('storage', listener)
    return () => {
      window.removeEventListener(EVENT, listener)
      window.removeEventListener('storage', listener)
    }
  }, [])
  return [enabled, setMinimap]
}
