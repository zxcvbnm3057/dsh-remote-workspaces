import { useEffect, useState, useSyncExternalStore } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { alertDialog } from '../../core/dialogs.jsx'
import { WorkspaceDeleteDialog } from '../settings/WorkspaceDeleteDialog.jsx'

let request
const listeners = new Set()
const emit = () => { for (const listener of listeners) listener() }
const subscribe = listener => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** Open the workspace delete options dialog from the native workspace menu. */
export function openWorkspaceDelete(workspaceId) {
  request = { workspaceId }
  emit()
}

function close() {
  request = undefined
  emit()
}

/**
 * Replace the native workspace-delete menu action with our options dialog.
 * The native menu still supplies the row; its click is captured before the
 * native action runs.
 */
export function installWorkspaceDeleteIntercept(contextMenus, t, open) {
  const handler = event => {
    const target = contextMenus.active?.getSnapshot?.()
    if (target?.kind !== 'workspace') return
    const custom = [...document.querySelectorAll('[data-context-menu] button[role="menuitem"]')]
      .some(button => button.textContent?.trim() === t('settings.delete.menuAction'))
    if (!custom) return
    const button = event.target instanceof Element ? event.target.closest('button[role="menuitem"]') : null
    if (button === null) return
    const text = button.textContent?.trim()
    const label = t('settings.delete.menuLabel')
    if (text !== label) return
    event.preventDefault()
    event.stopPropagation()
    contextMenus.close?.()
    open(target.value.workspaceId)
  }
  document.addEventListener('click', handler, true)
  return () => document.removeEventListener('click', handler, true)
}


/** Hide the built-in workspace delete row once a workspace menu renders. */
export function installWorkspaceDeleteRowHider(t) {
  const label = t('settings.delete.menuLabel')
  let queued = false
  const scan = () => {
    queued = false
    const menu = document.querySelector('[data-context-menu]')
    if (menu === null) return
    const custom = t('settings.delete.menuAction')
    if (![...menu.querySelectorAll('button[role="menuitem"]')].some(button => button.textContent?.trim() === custom)) return
    for (const button of menu.querySelectorAll('button[role="menuitem"]')) {
      if (button.textContent?.trim() !== label) continue
      let row = button
      while (row.parentElement !== null && row.parentElement.getAttribute('role') !== 'presentation') {
        row = row.parentElement
      }
      if (row.parentElement?.getAttribute('role') === 'presentation') row.style.display = 'none'
      else button.style.display = 'none'
    }
  }
  const schedule = () => {
    if (queued) return
    queued = true
    queueMicrotask(scan)
  }
  const observer = new MutationObserver(schedule)
  observer.observe(document.body, { childList: true, subtree: true })
  schedule()
  return () => observer.disconnect()
}

/** Frame-wide workspace delete dialog used by the native menu replacement. */
export function WorkspaceDeleteHost({ t, workspaces, sessions }) {
  const current = useSyncExternalStore(subscribe, () => request, () => undefined)
  const snapshot = useSyncExternalStore(
    listener => workspaces.list.subscribe(listener),
    () => workspaces.list.getSnapshot(),
    () => workspaces.list.getSnapshot(),
  )
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [readyId, setReadyId] = useState('')

  useEffect(() => {
    if (current === undefined) return undefined
    let active = true
    const id = current.workspaceId
    setLoading(true)
    setReadyId('')
    rpc('workspace.options').then(value => { if (active) setOptions(value) })
      .catch(() => { if (active) setOptions([]) })
      .finally(() => { if (active) { setLoading(false); setReadyId(id) } })
    return () => { active = false }
  }, [current?.workspaceId])

  const view = snapshot.items.find(entry => entry.workspaceId === current?.workspaceId)
  const remote = options.find(entry => entry.workspaceId === current?.workspaceId && entry.remote === true)
  if (current === undefined) return null
  if (readyId !== current.workspaceId) return null
  if (view === undefined && remote === undefined) {
    if (!loading) {
      void alertDialog({
        title: t('common.error'),
        description: t('settings.delete.unknown'),
        closeLabel: t('common.close'),
      }).then(close)
    }
    return null
  }
  const record = {
    workspaceId: current.workspaceId,
    title: view?.title ?? remote?.title ?? current.workspaceId,
    remotePath: remote?.remotePath ?? view?.path ?? '',
    sessionCount: view?.sessionIds?.length ?? remote?.sessionCount ?? 0,
    sessionIds: view?.sessionIds ?? [],
    docker: remote?.docker ?? null,
    remote: remote !== undefined,
  }


  return h(WorkspaceDeleteDialog, {
    open: true,
    record,
    t,
    onClose: close,
    onDone: (result, options) => {
      if (options?.deleteSessions === true) {
        for (const sessionId of record.sessionIds) sessions?.handleSessionRemoved?.(sessionId)
      }
      close()
    },
  })
}
