import { alertDialog } from '../../core/dialogs.jsx'

let sequence = 0
const pending = new Map()
const normalize = path => String(path ?? '').trim().replace(/\/+$/u, '')

/** Mark one move target as busy until the conversion settles. */
export function beginMove(targetPath) {
  const id = ++sequence
  pending.set(id, normalize(targetPath))
  return id
}

/** Release one move target. */
export function endMove(id) {
  pending.delete(id)
}

/** Currently moving target paths. */
export function pendingMoveTargets() {
  return [...new Set(pending.values())]
}

/**
 * Guard the native workspace "New session" actions while a move is settling.
 * The target Workspace can appear before file/session transfer completes.
 */
export function installMoveStartGuard(uiWorkspace, workspaces, t) {
  if (uiWorkspace === undefined || typeof uiWorkspace.startSession !== 'function') return () => {}
  const original = uiWorkspace.startSession
  const guarded = function (workspaceId, options) {
    const targets = pendingMoveTargets()
    if (targets.length > 0) {
      const items = workspaces?.list?.getSnapshot?.().items ?? []
      const selected = workspaceId === undefined ? undefined : items.find(entry => entry.workspaceId === workspaceId)
      if (workspaceId === undefined || targets.includes(normalize(selected?.path))) {
        void alertDialog({
          title: t('settings.move.pendingTitle'),
          description: t('settings.move.pendingSession'),
          closeLabel: t('common.close'),
        })
        return
      }
    }
    return original.call(uiWorkspace, workspaceId, options)
  }
  try { uiWorkspace.startSession = guarded } catch { return () => {} }
  return () => {
    if (uiWorkspace.startSession === guarded) uiWorkspace.startSession = original
  }
}
