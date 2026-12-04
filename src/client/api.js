import { useEffect, useState } from 'react'

/** Same-origin JSON endpoint, relative to the document mount (public URL). */
export async function rpc(endpoint, payload = {}) {
  const url = new URL('api/dsh-remote-workspaces/rpc', document.baseURI)
  let response
  try {
    response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ endpoint, payload }),
    })
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : String(error))
  }
  const text = await response.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`HTTP ${response.status}`)
  }
  if (data?.ok !== true) throw new Error(data?.error?.message ?? `HTTP ${response.status}`)
  return data.value
}

/* Remote workspace descriptors are global for the page; every badge, dialog,
   and settings page shares one request and one invalidation point. */
let descriptorPromise
let descriptorValue = { connections: [], workspaces: [], images: [] }
const descriptorListeners = new Set()

export function loadDescriptors(force = false) {
  if (force) descriptorPromise = undefined
  if (descriptorPromise === undefined) {
    descriptorPromise = rpc('descriptors').then(value => {
      descriptorValue = value
      for (const listener of descriptorListeners) listener()
      return value
    }).catch(() => descriptorValue)
  }
  return descriptorPromise
}

export function invalidateDescriptors() {
  descriptorPromise = undefined
  void loadDescriptors(true)
}

export function useDescriptors() {
  const [value, setValue] = useState(descriptorValue)
  useEffect(() => {
    let alive = true
    loadDescriptors().then(next => { if (alive) setValue(next) })
    const listener = () => setValue(descriptorValue)
    descriptorListeners.add(listener)
    return () => { alive = false; descriptorListeners.delete(listener) }
  }, [])
  return value
}

function projectedString(values, key) {
  if (values === undefined || values === null) return undefined
  const value = values[key]
  return typeof value === 'string' ? value : undefined
}

export function sessionWorkingDirectory(sessions, sessionId) {
  const state = sessions?.list?.getSnapshot?.()
  if (state === undefined) return undefined
  return projectedString(state.projectionsBySession?.[sessionId]?.values, 'workingDirectory')
    ?? projectedString(state.byId?.[sessionId]?.projectionValues, 'workingDirectory')
    ?? state.byId?.[sessionId]?.cwd
}

export function matchRemoteWorkspace(cwd, workspaces) {
  if (typeof cwd !== 'string') return null
  return workspaces.find(record =>
    cwd === record.remotePath || cwd.startsWith(`${record.remotePath}/`)) ?? null
}

export function useSessionRemoteInfo(sessions, sessionId) {
  const descriptors = useDescriptors()
  return matchRemoteWorkspace(sessionWorkingDirectory(sessions, sessionId), descriptors.workspaces ?? [])
}

export function shortContainerId(value) {
  return typeof value === 'string' ? value.replace(/^sha256:/u, '').slice(0, 12) : ''
}

export function remoteTooltip(info, t) {
  if (!info) return ''
  const lines = [t('badge.tooltip.workspace', { path: info.remotePath })]
  if (info.connection) lines.push(t('badge.tooltip.ssh', info.connection))
  if (info.docker) {
    lines.push(t('badge.tooltip.container', { name: info.docker.containerName }))
    lines.push(t('badge.tooltip.containerId', { id: info.docker.containerId }))
    lines.push(t('badge.tooltip.image', { image: info.docker.image, imageId: info.docker.imageId }))
  } else {
    lines.push(t('badge.tooltip.hostMode'))
  }
  return lines.join('\n')
}
