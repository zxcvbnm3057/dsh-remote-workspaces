import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { alertDialog, confirmDialog } from '../../core/dialogs.jsx'
import { TrashIcon } from '../../components/icons.jsx'

async function requestDelete(sessionId, title, t, sessions) {
  const confirmed = await confirmDialog({
    title: t('session.deleteTitle'),
    description: t('session.deleteDescription', { title }),
    confirmLabel: t('common.delete'),
    cancelLabel: t('common.cancel'),
  })
  if (!confirmed) return false
  try {
    await rpc('session.delete', { sessionId })
    sessions?.handleSessionRemoved?.(sessionId)
    return true
  } catch (cause) {
    await alertDialog({
      title: t('session.deleteFailed'),
      description: cause instanceof Error ? cause.message : String(cause),
      closeLabel: t('common.close'),
    })
    return false
  }
}

/** The Session "..." menu entry. */
export function SessionDeleteMenuItem({ sessionId, displayTitle, t, useMenuOpenState, sessions }) {
  const [, setMenuOpen] = useMenuOpenState()
  const title = displayTitle || t('session.untitled')
  return h('button', {
    type: 'button',
    role: 'menuitem',
    className: 'drw-session-menu-item',
    onClick: () => {
      setMenuOpen(false)
      void requestDelete(sessionId, title, t, sessions)
    },
  }, h(TrashIcon, { size: 14 }), h('span', null, t('session.delete')))
}
