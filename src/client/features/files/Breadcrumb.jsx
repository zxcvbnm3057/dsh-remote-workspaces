import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { dirname } from '../../core/path.js'

/** Breadcrumb levels expand a lazy tree menu beneath the clicked level. */
export function Breadcrumb({ path, root, file, onOpenFile, t }) {
  const breadcrumbRef = useRef(null)
  const measureRef = useRef(null)
  const [menu, setMenu] = useState(null)
  const [tree, setTree] = useState({})
  const [expanded, setExpanded] = useState(() => new Set())
  const [loading, setLoading] = useState(() => new Set())
  const [error, setError] = useState('')
  const [hidden, setHidden] = useState(0)
  const relative = path === root ? '' : typeof root === 'string' && path.startsWith(`${root}/`) ? path.slice(root.length + 1) : path
  const segments = String(relative ?? '').split('/').filter(Boolean)
  const relativeOf = value => value === root ? '.' : typeof root === 'string' && value.startsWith(`${root}/`) ? value.slice(root.length + 1) : value
  useLayoutEffect(() => {
    const bar = breadcrumbRef.current
    const measure = measureRef.current
    if (bar === null || measure === null) return undefined
    const update = () => {
      const items = [...measure.querySelectorAll('[data-crumb-measure]')]
      const widths = items.map(item => item.getBoundingClientRect().width)
      const available = Math.max(0, bar.clientWidth - 10)
      if (widths.reduce((sum, width) => sum + width, 0) <= available) {
        setHidden(0)
        return
      }
      let visible = 0
      let used = 24
      for (let index = widths.length - 1; index >= 0; index -= 1) {
        if (used + widths[index] > available) break
        used += widths[index]
        visible += 1
      }
      setHidden(Math.max(0, widths.length - Math.max(1, visible)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(bar)
    if (document.fonts !== undefined) void document.fonts.ready.then(update).catch(() => {})
    return () => observer.disconnect()
  }, [relative, root, segments.length])
  useEffect(() => {
    if (menu === null) return
    const close = event => { if (breadcrumbRef.current !== null && !breadcrumbRef.current.contains(event.target)) setMenu(null) }
    const escape = event => { if (event.key === 'Escape') setMenu(null) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])
  const load = async directory => {
    if (tree[directory] !== undefined || loading.has(directory)) return
    setLoading(current => new Set(current).add(directory))
    try {
      const entries = await rpc('workspace.listDir', { path: directory })
      setTree(current => ({ ...current, [directory]: entries }))
      setError('')
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { setLoading(current => { const next = new Set(current); next.delete(directory); return next }) }
  }
  const open = async (directory, event) => {
    if (menu?.dir === directory) { setMenu(null); return }
    const bounds = breadcrumbRef.current?.getBoundingClientRect()
    const target = event.currentTarget.getBoundingClientRect()
    setMenu({ dir: directory, left: Math.max(0, target.left - (bounds?.left ?? 0) - 8) })
    setExpanded(new Set([directory]))
    await load(directory)
  }
  const toggle = async directory => {
    if (expanded.has(directory)) {
      setExpanded(current => { const next = new Set(current); next.delete(directory); return next })
      return
    }
    setExpanded(current => new Set(current).add(directory))
    await load(directory)
  }
  const renderTree = (directory, depth) => {
    const entries = tree[directory]
    if (entries === undefined) return loading.has(directory) ? h('div', { className: 'drw-crumb-empty' }, t('edit.loadingFiles')) : null
    return [...entries].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'directory' ? -1 : 1).map(entry => {
      const isDir = entry.type === 'directory'
      const isOpen = expanded.has(entry.path)
      return h('div', { key: entry.path, className: 'drw-crumb-node' },
        h('button', {
          type: 'button',
          className: 'drw-crumb-entry',
          style: { paddingLeft: `${6 + depth * 13}px` },
          onClick: () => isDir ? void toggle(entry.path) : (onOpenFile(entry.path), setMenu(null)),
        },
          h('span', { className: 'drw-crumb-entry-icon' }, isDir ? '▸' : ''),
          entry.name,
          isDir && loading.has(entry.path) ? h('span', { className: 'drw-crumb-loading' }, '…') : null),
        isDir && isOpen ? renderTree(entry.path, depth + 1) : null)
    })
  }
  const parts = []
  let absPrefix = root
  for (const [index, segment] of segments.entries()) {
    absPrefix = `${absPrefix.replace(/\/+$/u, '')}/${segment}`
    const target = absPrefix
    const last = index === segments.length - 1
    parts.push(h('span', { key: target, className: `drw-crumb-item${last ? ' is-file' : ''}` },
      h('button', {
        type: 'button',
        className: `drw-crumb${last && file ? ' is-file' : ''}`,
        title: relativeOf(target),
        onClick: event => { void open(!last || !file ? target : dirname(target), event) },
      }, segment),
      index < segments.length - 1 ? h('span', { className: 'drw-crumb-sep', 'aria-hidden': 'true' }, '›') : null))
  }
  const menuNode = menu !== null
    ? h('div', { className: 'drw-crumb-menu', style: { left: `${menu.left}px` } },
        h('div', { className: 'drw-crumb-menu-head', title: relativeOf(menu.dir) }, relativeOf(menu.dir)),
        error ? h('div', { className: 'drw-crumb-error' }, error) : null,
        renderTree(menu.dir, 0),
        tree[menu.dir] !== undefined && tree[menu.dir].length === 0 ? h('div', { className: 'drw-crumb-empty' }, t('edit.emptyDir')) : null)
    : null
  const collapseTarget = hidden > 0
    ? `${String(root).replace(/\/+$/u, '')}/${segments.slice(0, hidden).join('/')}`
    : root
  return h('div', { ref: breadcrumbRef, className: 'drw-breadcrumbs', title: relative },
    h('div', { ref: measureRef, className: 'drw-breadcrumb-measure', 'aria-hidden': 'true' },
      segments.map((segment, index) => h('span', { key: `measure-${index}`, className: 'drw-breadcrumb-measure-item', 'data-crumb-measure': '' },
        h('span', { className: 'drw-crumb' }, segment),
        index < segments.length - 1 ? h('span', { className: 'drw-crumb-sep' }, '›') : null))),
    hidden > 0
      ? h('span', { className: 'drw-crumb-item is-collapsed' },
          h('button', { type: 'button', className: 'drw-crumb drw-crumb-collapse', title: collapseTarget, onClick: event => { void open(collapseTarget, event) } }, '…'))
      : null,
    hidden > 0 ? h('span', { className: 'drw-crumb-sep', 'aria-hidden': 'true' }, '›') : null,
    parts.slice(hidden),
    menuNode)
}
