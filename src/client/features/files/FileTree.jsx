import { useCallback, useEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { workspaceFileUrl } from '../../core/file-kinds.js'
import { promptDialog } from '../../core/dialogs.jsx'
import { openContextMenu } from '../../core/context-menu.js'
import { FolderIcon } from '../../components/ui.jsx'

function sortEntries(entries) {
  return [...entries].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'directory' ? -1 : 1)
}

function treeStateKey(root) {
  return `dsh-remote-workspaces:tree:${encodeURIComponent(String(root ?? ''))}`
}

function readExpanded(root) {
  try {
    const value = JSON.parse(localStorage.getItem(treeStateKey(root)) ?? 'null')
    return Array.isArray(value) ? value.filter(path => typeof path === 'string') : []
  } catch { return [] }
}

export function FileGlyph({ name, type, expanded }) {
  if (type === 'directory') {
    return h('span', { className: 'drw-tree-icon is-folder', 'aria-hidden': 'true' },
      h('svg', { viewBox: '0 0 16 16', width: 15, height: 15 },
        h('path', { d: expanded ? 'M1.7 4.2h5l1.2 1.3h6.4v6.9a1 1 0 0 1-1 1H2.7a1 1 0 0 1-1-1z' : 'M1.7 4.2h5l1.2 1.3h6.4v6.9a1 1 0 0 1-1 1H2.7a1 1 0 0 1-1-1z', fill: 'currentColor', opacity: .92 })))
  }
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : ''
  const color = /^(ts|tsx)$/u.test(ext) ? '#519aba' : /^(js|jsx|mjs|cjs)$/u.test(ext) ? '#d6bc4a' : /^(py)$/u.test(ext) ? '#519aba' : /^(json)$/u.test(ext) ? '#d6bc4a' : /^(md|markdown)$/u.test(ext) ? '#8a949b' : /^(css|scss|less)$/u.test(ext) ? '#c586c0' : /^(html|htm|vue|svelte)$/u.test(ext) ? '#e44d26' : /^(sh|bash|zsh)$/u.test(ext) ? '#89d185' : 'currentColor'
  return h('span', { className: 'drw-tree-icon is-file', 'aria-hidden': 'true', style: { color } },
    h('svg', { viewBox: '0 0 16 16', width: 14, height: 14 },
      h('path', { d: 'M4 1.8h5.1L12.2 5v9.2H4z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1 }),
      h('path', { d: 'M9 1.9V5h3.1', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1 })))
}

/**
 * Lazy VS Code-like tree: chevrons, folder/file glyphs, indentation and
 * active-file highlight. Directories load only when expanded.
 */
export function FileTree({ root, activePath, onOpen, onChanged, refreshKey, t }) {
  const [children, setChildren] = useState({})
  const [expanded, setExpanded] = useState(() => new Set(readExpanded(root)))
  const [loading, setLoading] = useState(() => new Set())
  const [error, setError] = useState('')
  const [dropTarget, setDropTarget] = useState(null)
  const dragSource = useRef(null)
  const fileCache = useRef(new Map())

  const load = useCallback(async path => {
    setLoading(current => new Set(current).add(path))
    try {
      const entries = await rpc('workspace.listDir', { path })
      setChildren(current => ({ ...current, [path]: sortEntries(entries) }))
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      setLoading(current => { const next = new Set(current); next.delete(path); return next })
    }
  }, [])

  useEffect(() => {
    if (typeof root === 'string' && root.length > 0) {
      setChildren({})
      const saved = readExpanded(root)
      const next = [...new Set([root, ...saved])]
      setExpanded(new Set(next))
      setError('')
      void Promise.all(next.map(path => load(path)))
    }
  }, [root, refreshKey, load])

  useEffect(() => {
    if (typeof root !== 'string' || root.length === 0) return
    try { localStorage.setItem(treeStateKey(root), JSON.stringify([...expanded])) } catch { /* quota/private mode */ }
  }, [expanded, root])

  const toggle = async path => {
    if (expanded.has(path)) {
      setExpanded(current => { const next = new Set(current); next.delete(path); return next })
      return
    }
    setExpanded(current => new Set(current).add(path))
    if (children[path] === undefined && !loading.has(path)) await load(path)
  }

  const primeDragFile = async node => {
    if (node.type !== 'file' || fileCache.current.has(node.path)) return
    try {
      const response = await fetch(workspaceFileUrl(node.path), { credentials: 'same-origin' })
      if (!response.ok) return
      const blob = await response.blob()
      fileCache.current.set(node.path, new File([blob], node.name, { type: blob.type }))
    } catch { /* attachment stays optional */ }
  }

  const onDragStart = (event, node) => {
    if (node.type !== 'file') { event.preventDefault(); return }
    if (!fileCache.current.has(node.path)) void primeDragFile(node)
    dragSource.current = node.path
    event.dataTransfer.effectAllowed = 'copyMove'
    event.dataTransfer.setData('application/x-dsh-remote-path', node.path)
    event.dataTransfer.setData('text/plain', node.path)
    const cached = fileCache.current.get(node.path)
    if (cached !== undefined) {
      try { event.dataTransfer.items.add(cached) } catch { /* browser may reserve items */ }
    }
  }

  const moveTo = async (target, source = dragSource.current) => {
    if (typeof source !== 'string' || source === '') return
    const parent = source.slice(0, Math.max(0, source.lastIndexOf('/'))) || '/'
    if (target === parent) return
    setError('')
    try {
      await rpc('workspace.move', { path: source, directory: target })
      await load(target)
      onChanged?.()
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { dragSource.current = null; setDropTarget(null) }
  }

  const uploadTo = async (target, files) => {
    if (files.length === 0) return
    setError('')
    try {
      for (const file of files) {
        const buffer = new Uint8Array(await file.arrayBuffer())
        let binary = ''
        for (let index = 0; index < buffer.length; index += 0x8000) binary += String.fromCharCode(...buffer.subarray(index, index + 0x8000))
        await rpc('workspace.upload', { directory: target, name: file.name, data: btoa(binary) })
      }
      await load(target)
      onChanged?.()
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { setDropTarget(null) }
  }

  useEffect(() => {
    const clearDragState = () => { delete document.body.dataset.drwFileDrop }
    const attachToComposer = async (path, target, event) => {
      try {
        const response = await fetch(workspaceFileUrl(path), { credentials: 'same-origin' })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const blob = await response.blob()
        const name = path.split('/').at(-1) || 'file'
        const file = new File([blob], name, { type: blob.type || 'application/octet-stream' })
        const transfer = new DataTransfer()
        transfer.items.add(file)
        target.dispatchEvent(new DragEvent('drop', {
          bubbles: true,
          cancelable: true,
          clientX: event.clientX,
          clientY: event.clientY,
          dataTransfer: transfer,
        }))
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause))
      }
    }
    const onDrop = event => {
      clearDragState()
      const transfer = event.dataTransfer
      if (transfer === null || transfer === undefined) return
      if (transfer.files.length > 0) return
      const path = transfer.getData('application/x-dsh-remote-path')
      if (path === '' || !(event.target instanceof Element)) return
      const composer = event.target.closest('[data-composer-card]')
      if (composer === null) return
      event.preventDefault()
      event.stopPropagation()
      void attachToComposer(path, composer, event)
    }
    const onDragOver = event => {
      const transfer = event.dataTransfer
      if (transfer === null || transfer === undefined) return clearDragState()
      if (!transfer.types.includes('application/x-dsh-remote-path')) return clearDragState()
      if (event.target instanceof Element && event.target.closest('[data-composer-card]') !== null) {
        document.body.dataset.drwFileDrop = 'true'
      } else clearDragState()
    }
    document.addEventListener('drop', onDrop, true)
    document.addEventListener('dragover', onDragOver, true)
    document.addEventListener('dragleave', clearDragState, true)
    document.addEventListener('dragend', clearDragState, true)
    return () => {
      clearDragState()
      document.removeEventListener('drop', onDrop, true)
      document.removeEventListener('dragover', onDragOver, true)
      document.removeEventListener('dragleave', clearDragState, true)
      document.removeEventListener('dragend', clearDragState, true)
    }
  }, [])

  const acceptDrop = (event, target) => {
    event.preventDefault()
    event.stopPropagation()
    if (event.dataTransfer.types.includes('application/x-dsh-remote-path')) void moveTo(target)
    else if (event.dataTransfer.files.length > 0) void uploadTo(target, [...event.dataTransfer.files])
  }

  const dropOver = (event, target) => {
    const types = event.dataTransfer.types
    if (types.includes('application/x-dsh-remote-path') || types.includes('Files')) {
      event.preventDefault()
      event.stopPropagation()
      event.dataTransfer.dropEffect = types.includes('application/x-dsh-remote-path') ? 'move' : 'copy'
      setDropTarget(target)
    }
  }

  useEffect(() => {
    const listener = async event => {
      const action = event.detail?.action
      if (action === 'collapse') { setExpanded(new Set([root])); return }
      if (action === 'refresh') {
        const directory = typeof event.detail?.directory === 'string' ? event.detail.directory : root
        await load(directory)
        setExpanded(current => {
          const next = new Set(current)
          next.add(root)
          let cursor = directory
          while (cursor !== root && cursor.startsWith(`${root}/`)) {
            next.add(cursor)
            cursor = cursor.slice(0, Math.max(1, cursor.lastIndexOf('/')))
          }
          return next
        })
        onChanged?.()
        return
      }
      if (action !== 'newFile' && action !== 'newFolder') return
      const directory = typeof event.detail?.directory === 'string' ? event.detail.directory : root
      const name = await promptDialog({
        title: action === 'newFile' ? t('explorer.newFile') : t('explorer.newFolder'),
        label: action === 'newFile' ? t('explorer.newFilePrompt') : t('explorer.newFolderPrompt'),
        confirmLabel: t('common.create'),
        cancelLabel: t('common.cancel'),
      })
      if (name === null || name === '' || name.includes('/')) return
      try {
        await rpc('workspace.entry.create', { path: `${directory.replace(/\/+$/u, '')}/${name}`, type: action === 'newFile' ? 'file' : 'directory' })
        await load(directory)
        onChanged?.()
      } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    }
    window.addEventListener('dsh-remote-explorer-action', listener)
    return () => window.removeEventListener('dsh-remote-explorer-action', listener)
  }, [root, load, onChanged, t])

  const row = (node, depth) => {
    const isDir = node.type === 'directory'
    const open = isDir && expanded.has(node.path)
    const active = node.path === activePath
    return h('div', { key: node.path, className: 'drw-tree-node' },
      h('button', {
        type: 'button',
        className: `drw-tree-row${active ? ' is-active' : ''}${dropTarget === node.path ? ' is-drop-target' : ''}`,
        style: { paddingLeft: `${8 + depth * 14}px` },
        title: node.path,
        draggable: node.type === 'file',
        onPointerDown: () => { if (node.type === 'file') void primeDragFile(node) },
        onDragStart: event => onDragStart(event, node),
        onDragEnd: () => { dragSource.current = null; setDropTarget(null) },
        onDragOver: isDir ? event => dropOver(event, node.path) : undefined,
        onDrop: isDir ? event => acceptDrop(event, node.path) : undefined,
        onClick: () => isDir ? void toggle(node.path) : onOpen(node.path),
        onContextMenu: event => openContextMenu('remote-files.tree', { root, path: node.path, type: node.type }, event),
      },
        h('span', { className: `drw-tree-chevron${isDir ? '' : ' is-empty'}${open ? ' is-open' : ''}`, 'aria-hidden': 'true' }, isDir ? '›' : ''),
        h(FileGlyph, { name: node.name, type: node.type, expanded: open }),
        h('span', { className: 'drw-tree-name' }, node.name),
        loading.has(node.path) ? h('span', { className: 'drw-tree-loading' }, '…') : null),
      open ? (children[node.path] ?? []).map(child => row(child, depth + 1)) : null)
  }

  if (typeof root !== 'string' || root.length === 0) {
    return h('div', { className: 'drw-tree drw-tree-empty' }, t('edit.noWorkspace'))
  }
  return h('div', {
    className: `drw-tree${dropTarget === root ? ' is-drop-target' : ''}`,
    onDragOver: event => dropOver(event, root),
    onDrop: event => acceptDrop(event, root),
  },
    h('div', { className: 'drw-tree-root', title: root },
      h('span', { className: 'drw-tree-root-icon', 'aria-hidden': 'true' }, h(FolderIcon, { size: 14 })),
      h('span', { className: 'drw-tree-root-name' }, root)),
    error ? h('div', { className: 'drw-tree-error' }, error) : null,
    (children[root] ?? []).map(node => row(node, 0)),
    children[root] === undefined && !loading.has(root) ? h('div', { className: 'drw-tree-empty' }, t('edit.loadingFiles')) : null)
}
