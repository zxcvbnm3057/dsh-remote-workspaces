import { useEffect, useState } from 'react'

const HTTP_ROUTE = 'api/dsh-remote-workspaces/rpc'
const WS_ROUTE = 'api/dsh-remote-workspaces/ws'
const RPC_TIMEOUT_MS = 120_000
const CONNECT_TIMEOUT_MS = 5_000
const RETRY_AFTER_MS = 60_000

let socket
let connecting
let heartbeat
let requestSeq = 0
let retryAfter = 0
const pending = new Map()

function responseError(error) {
  const result = new Error(error?.message ?? 'RPC failed')
  if (typeof error?.code === 'string') result.code = error.code
  return result
}

function transportError(message) {
  const error = new Error(message)
  error.transport = true
  return error
}

function websocketUrl() {
  const url = new URL(WS_ROUTE, document.baseURI)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.toString()
}

function rejectPending(error) {
  for (const entry of pending.values()) {
    clearTimeout(entry.timer)
    entry.reject(error)
  }
  pending.clear()
}

function openSocket() {
  if (typeof WebSocket !== 'function') return Promise.reject(transportError('WebSocket is unavailable'))
  if (socket?.readyState === WebSocket.OPEN) return Promise.resolve(socket)
  if (connecting !== undefined) return connecting
  if (Date.now() < retryAfter) return Promise.reject(transportError('WebSocket is cooling down'))
  connecting = new Promise((resolve, reject) => {
    let settled = false
    const ws = new WebSocket(websocketUrl())
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      connecting = undefined
      retryAfter = Date.now() + RETRY_AFTER_MS
      try { ws.close() } catch { /* ignore */ }
      reject(transportError('WebSocket connection timed out'))
    }, CONNECT_TIMEOUT_MS)
    const fail = message => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      connecting = undefined
      retryAfter = Date.now() + RETRY_AFTER_MS
      try { ws.close() } catch { /* ignore */ }
      reject(transportError(message))
    }
    ws.onopen = () => {
      if (settled) { try { ws.close() } catch { /* ignore */ } return }
      settled = true
      clearTimeout(timer)
      connecting = undefined
      retryAfter = 0
      socket = ws
      if (heartbeat !== undefined) clearInterval(heartbeat)
      heartbeat = setInterval(() => {
        try { if (ws.readyState === WebSocket.OPEN) ws.send('{"type":"ping"}') } catch { /* ignore */ }
      }, 25_000)
      resolve(ws)
    }
    ws.onmessage = event => {
      if (typeof event.data !== 'string') return
      let message
      try { message = JSON.parse(event.data) } catch { return }
      if (message?.type === 'pong') return
      const entry = pending.get(message?.id)
      if (entry === undefined) return
      pending.delete(message.id)
      clearTimeout(entry.timer)
      if (message.ok === true) entry.resolve(message.value)
      else entry.reject(responseError(message.error))
    }
    ws.onerror = () => fail('WebSocket connection failed')
    ws.onclose = () => {
      const current = socket === ws
      if (current) {
        socket = undefined
        if (heartbeat !== undefined) {
          clearInterval(heartbeat)
          heartbeat = undefined
        }
      }
      if (!settled) fail('WebSocket connection closed')
      else if (current) rejectPending(responseError({ code: 'REMOTE_CONNECTION_CLOSED', message: 'WebSocket connection closed' }))
    }
  })
  return connecting
}

async function websocketRpc(endpoint, payload) {
  const ws = await openSocket()
  return new Promise((resolve, reject) => {
    const id = ++requestSeq
    const timer = setTimeout(() => {
      pending.delete(id)
      reject(responseError({ code: 'REMOTE_TIMEOUT', message: 'RPC timed out' }))
    }, RPC_TIMEOUT_MS)
    pending.set(id, { resolve, reject, timer })
    try {
      ws.send(JSON.stringify({ id, endpoint, payload }))
    } catch (cause) {
      pending.delete(id)
      clearTimeout(timer)
      reject(transportError(cause instanceof Error ? cause.message : String(cause)))
    }
  })
}

/** Same-origin JSON fallback for hosts that have not loaded the WebSocket route yet. */
async function httpRpc(endpoint, payload = {}) {
  const url = new URL(HTTP_ROUTE, document.baseURI)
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

/**
 * Persistent WebSocket RPC with a same-origin HTTP fallback.
 * Requests are correlated by id, so unrelated UI actions can run concurrently.
 */
export async function rpc(endpoint, payload = {}) {
  try {
    return await websocketRpc(endpoint, payload)
  } catch (error) {
    if (error?.transport !== true) throw error
    return httpRpc(endpoint, payload)
  }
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
