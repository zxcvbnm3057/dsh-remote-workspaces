import { h } from '../../core/jsx.js'
import { FloatIcon, PanelLeftIcon } from '../../components/ui.jsx'
import { readFloatRect } from './float-memory.js'
import { workspacePath } from '../../core/workspace-path.js'
import { toggleLeftCollapsed, useLeftCollapsed } from './left-panel.js'

/** Files tab title with the explicit float/dock toggle. */
export function FilesTitle({ useTabInfo, sessions, sessionId, t, floatTab, dockTab }) {
  const info = (() => { try { return useTabInfo?.() } catch { return undefined } })()
  const tab = info?.tab
  const panel = info?.panel
  const floating = panel?.isFloating === true
  const root = workspacePath(sessions, sessionId)
  const leftCollapsed = useLeftCollapsed(root)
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
      className: `drw-files-title-collapse${leftCollapsed ? ' is-active' : ''}`,
      title: leftCollapsed ? t('edit.showLeft') : t('edit.hideLeft'),
      'aria-label': leftCollapsed ? t('edit.showLeft') : t('edit.hideLeft'),
      'aria-pressed': leftCollapsed,
      onPointerDown: event => event.stopPropagation(),
      onClick: event => { event.preventDefault(); event.stopPropagation(); toggleLeftCollapsed(root) },
    }, h(PanelLeftIcon, { size: 12 })),
    h('button', {
      type: 'button',
      className: 'drw-files-title-float',
      title: floating ? t('edit.dock') : t('edit.float'),
      'aria-label': floating ? t('edit.dock') : t('edit.float'),
      onPointerDown: event => event.stopPropagation(),
      onClick: toggle,
    }, h(FloatIcon, { size: 12 })))
}
