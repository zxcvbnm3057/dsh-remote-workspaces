import { useSyncExternalStore } from 'react'
import { h } from '../../core/jsx.js'
import { useDescriptors } from '../../core/api.js'
import { WorkspaceMoveDialog } from '../settings/WorkspaceMoveDialog.jsx'

let request
const listeners = new Set()
function emit() { for (const listener of listeners) listener() }
function subscribe(listener) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** Open the move/copy dialog from the workspace context menu. */
export function openWorkspaceMove(workspaceId) {
  request = { workspaceId }
  emit()
}

function close() {
  request = undefined
  emit()
}

/** Frame-wide host for the workspace move/copy dialog. */
export function WorkspaceMoveHost({ t }) {
  const current = useSyncExternalStore(subscribe, () => request, () => undefined)
  const descriptors = useDescriptors()
  if (current === undefined) return null
  return h(WorkspaceMoveDialog, {
    open: true,
    initialWorkspaceId: current.workspaceId,
    descriptors,
    onClose: close,
    onDone: close,
    t,
  })
}
