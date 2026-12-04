import { h } from './jsx.js'
import { FloatIcon } from './ui.jsx'
import { readFloatRect } from './float-memory.js'
import { workspacePath } from './git-shared.js'

/** Files tab title with the explicit float/dock toggle. */
export function FilesTitle({ useTabInfo, sessions, sessionId, t, floatTab, dockTab }) {
  const info = (() => { try { return useTabInfo?.() } catch { return undefined } })()
  const tab = info?.tab
  const panel = info?.panel
  const floating = panel?.isFloating === true
  const root = workspacePath(sessions, sessionId)
  const toggle = event => {
    event.preventDefault()
    event.stopPropagation()
    if (tab === undefined) return
    if (floating) {
      if (panel?.id !== undefined) dockTab?.(panel.id)
      return
    }
    floatTab?.(tab.id, readFloatRect(root))
  }
  return h('span', { className: 'drw-files-title', 'data-drw-files-title': 'true' },
    h('span', { className: 'drw-files-title-label' }, tab?.title ?? t('edit.files')),
    h('button', {
      type: 'button',
      className: 'drw-files-title-float',
      title: floating ? t('edit.dock') : t('edit.float'),
      'aria-label': floating ? t('edit.dock') : t('edit.float'),
      onPointerDown: event => event.stopPropagation(),
      onClick: toggle,
    }, h(FloatIcon, { size: 12 })))
}
