import { useSyncExternalStore } from 'react'

const collapsed = new Map()
const listeners = new Set()
const keyOf = root => typeof root === 'string' ? root : ''

function subscribe(listener) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function getLeftCollapsed(root) {
  return collapsed.get(keyOf(root)) === true
}

export function setLeftCollapsed(root, next) {
  const key = keyOf(root)
  if (getLeftCollapsed(root) === next) return
  collapsed.set(key, next)
  for (const listener of listeners) listener()
}

export function toggleLeftCollapsed(root) {
  setLeftCollapsed(root, !getLeftCollapsed(root))
}

/** Shared by the Files title button and the editor layout for one workspace. */
export function useLeftCollapsed(root) {
  return useSyncExternalStore(subscribe, () => getLeftCollapsed(root), () => false)
}
