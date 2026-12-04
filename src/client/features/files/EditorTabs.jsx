import { h } from '../../core/jsx.js'
import { basename } from '../../core/path.js'
import { CloseIcon } from '../../components/ui.jsx'
import { GRAPH_TAB } from './tab-state.js'
import { openContextMenu } from '../../core/context-menu.js'

/** Draggable editor tab strip plus the Markdown preview toggle. */
export function EditorTabs({
  tabs,
  root,
  activePath,
  dragTab,
  dropTab,
  tabStripRef,
  markdownPreview,
  onActivate,
  onClose,
  onMoveTab,
  onDragTab,
  onDropTab,
  onTogglePreview,
  t,
}) {
  return h('div', { className: 'drw-editor-tabs' },
    h('div', {
      ref: tabStripRef,
      className: 'drw-tab-strip',
      onWheel: event => { event.currentTarget.scrollLeft += event.deltaY },
    },
      tabs.map(entry => h('div', {
        key: entry.path,
        className: `drw-editor-tab${entry.path === activePath ? ' is-active' : ''}${dragTab === entry.path ? ' is-dragging' : ''}${dragTab !== null && dropTab === entry.path && dragTab !== entry.path ? ' is-drop-target' : ''}`,
        role: 'tab',
        tabIndex: 0,
        draggable: true,
        title: entry.path,
        onClick: () => onActivate(entry),
        onKeyDown: event => { if (event.key === 'Enter') onActivate(entry) },
        onContextMenu: event => openContextMenu('remote-files.tabs', { root, path: entry.path, paths: tabs.map(tab => tab.path), activePath }, event),
        onDragStart: event => {
          onDragTab(entry.path)
          onDropTab(null)
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('application/x-dsh-remote-tab', entry.path)
          event.dataTransfer.setData('text/plain', entry.path)
        },
        onDragOver: event => {
          if (dragTab === null || dragTab === entry.path) return
          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'
          onDropTab(entry.path)
        },
        onDrop: event => {
          const from = dragTab ?? event.dataTransfer.getData('application/x-dsh-remote-tab')
          if (from === '') return
          event.preventDefault()
          event.stopPropagation()
          onMoveTab(from, entry.path)
          onDragTab(null)
          onDropTab(null)
        },
        onDragEnd: () => { onDragTab(null); onDropTab(null) },
      },
        h('span', { className: 'drw-tab-name' }, entry.path === GRAPH_TAB ? t('git.graph') : basename(entry.path)),
        entry.dirty === true
          ? h('button', { type: 'button', className: 'drw-tab-dirty', title: t('edit.unsaved'), onClick: event => onClose(entry, event) }, '')
          : h('button', { type: 'button', className: 'drw-tab-close', title: t('edit.close'), onClick: event => onClose(entry, event) }, h(CloseIcon, { size: 12 })))),
      tabs.length === 0 ? h('span', { className: 'drw-tabs-empty' }, t('edit.noFile')) : null),
    h('div', { className: 'drw-tab-actions' },
      onTogglePreview !== undefined
        ? h('button', {
            type: 'button',
            className: `drw-mini-btn${markdownPreview ? ' is-on' : ''}`,
            title: markdownPreview ? t('edit.edit') : t('edit.preview'),
            onClick: onTogglePreview,
          }, markdownPreview ? t('edit.edit') : t('edit.preview'))
        : null))
}
