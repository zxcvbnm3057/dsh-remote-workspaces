import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { FileGlyph } from '../files/FileTree.jsx'
import { Button, MinusIcon, PlusIcon } from '../../components/ui.jsx'
import { openContextMenu } from '../../core/context-menu.js'

function parseStatus(text) {
  const staged = []
  const unstaged = []
  for (const line of String(text ?? '').split('\n')) {
    if (line.length < 4) continue
    const x = line[0]
    const y = line[1]
    let path = line.slice(3).trim()
    if (path.includes(' -> ')) path = path.split(' -> ').at(-1).trim()
    path = path.replace(/^"|"$/gu, '')
    if (x !== ' ' && x !== '?' && x !== '!') staged.push({ code: x, path })
    if (y !== ' ' && y !== '?') unstaged.push({ code: y, path })
    if (x === '?') unstaged.push({ code: 'U', path })
  }
  return { staged, unstaged }
}

function fileTree(changes) {
  const root = { children: new Map() }
  for (const change of changes) {
    const parts = change.path.split('/').filter(Boolean)
    let node = root
    for (const [index, part] of parts.entries()) {
      const last = index === parts.length - 1
      if (!node.children.has(part)) node.children.set(part, { name: part, children: new Map(), change: last ? change : undefined })
      node = node.children.get(part)
    }
  }
  return root
}

function changeKey(path, stagedView) { return `${stagedView ? 's' : 'u'}:${path}` }

function ChangeRow({ change, depth, stagedView, onOpen, onStage, onUnstage, onMenu }) {
  const [hover, setHover] = useState(false)
  return h('div', {
    className: 'drw-tree-row drw-source-file-row',
    role: 'button',
    tabIndex: 0,
    title: change.path,
    style: { paddingLeft: `${8 + depth * 14}px` },
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    onClick: () => onOpen(change.path, stagedView),
    onKeyDown: event => { if (event.key === 'Enter') onOpen(change.path, stagedView) },
    onContextMenu: event => onMenu(event, { type: 'file', path: change.path, paths: [change.path] }),
  },
    h('span', { className: 'drw-tree-chevron is-empty', 'aria-hidden': 'true' }),
    h(FileGlyph, { name: change.path.split('/').at(-1), type: 'file' }),
    h('span', { className: 'drw-tree-name' }, change.path.split('/').at(-1)),
    hover ? h('button', {
      type: 'button',
      className: 'drw-source-hover-action',
      title: stagedView ? 'Unstage' : 'Stage',
      onClick: event => { event.stopPropagation(); if (stagedView) onUnstage(change.path); else onStage(change.path) },
    }, stagedView ? h(MinusIcon, { size: 12 }) : h(PlusIcon, { size: 12 })) : null,
    h('span', { className: `drw-source-marker is-${String(change.code).toLowerCase()}`, title: change.code }, change.code))
}

function collectChanges(node) {
  const paths = []
  for (const child of node.children.values()) {
    if (child.change !== undefined) paths.push(child.change.path)
    else paths.push(...collectChanges(child))
  }
  return paths
}

function ChangeTree({ node, depth, stagedView, expanded, toggle, onOpen, onStage, onUnstage, onMenu, prefix = '' }) {
  return [...node.children.values()].sort((a, b) => (a.change === undefined ? 0 : 1) - (b.change === undefined ? 0 : 1) || a.name.localeCompare(b.name)).map(child => {
    const isDir = child.change === undefined
    if (!isDir) {
      return h(ChangeRow, {
        key: changeKey(child.change.path, stagedView), change: child.change, depth, stagedView,
        onOpen, onStage, onUnstage,
        onMenu: (event, value) => onMenu(event, { ...value, paths: [child.change.path] }),
      })
    }
    const open = expanded.has(child.name)
    const childPath = prefix === '' ? child.name : `${prefix}/${child.name}`
    return h('div', { key: `${depth}:${child.name}` },
      h('div', {
        className: 'drw-tree-row is-dir',
        role: 'button',
        style: { paddingLeft: `${8 + depth * 14}px` },
        onClick: () => toggle(child.name),
        onContextMenu: event => onMenu(event, { type: 'directory', path: childPath, paths: collectChanges(child) }),
      },
        h('span', { className: `drw-tree-chevron${open ? ' is-open' : ''}`, 'aria-hidden': 'true' }, '›'),
        h(FileGlyph, { name: child.name, type: 'directory', expanded: open }),
        h('span', { className: 'drw-tree-name' }, child.name)),
      open ? h(ChangeTree, { node: child, depth: depth + 1, stagedView, expanded, toggle, onOpen, onStage, onUnstage, onMenu, prefix: childPath }) : null)
  })
}

/** Source Control: staged/unstaged views, commit box, remotes and graph. */
export function SourceControl({ root, onOpenFile, onDiff, openGraph, t, view = 'flat' }) {
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(() => new Set())
  const [collapsedGroups, setCollapsedGroups] = useState(() => new Set())
  const messageRef = useRef(null)
  const load = useCallback(async (silent = false) => {
    if (root === undefined) return
    if (!silent) setBusy(true)
    setError('')
    try {
      const next = await rpc('git.info', { path: root })
      setInfo(current => JSON.stringify(current) === JSON.stringify(next) ? current : next)
    }
    catch (cause) { setInfo(null); setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { if (!silent) setBusy(false) }
  }, [root])
  useEffect(() => {
    void load()
    const listener = () => { void load(true) }
    const timer = setInterval(() => { void load(true) }, 3000)
    window.addEventListener('dsh-remote-git-changed', listener)
    return () => {
      clearInterval(timer)
      window.removeEventListener('dsh-remote-git-changed', listener)
    }
  }, [load])
  const { staged, unstaged } = useMemo(() => parseStatus(info?.status), [info])
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('dsh-remote-scm-info', { detail: { branch: info?.branch ?? '', count: staged.length + unstaged.length } }))
  }, [info, staged.length, unstaged.length])
  useEffect(() => {
    const refresh = () => { void load() }
    window.addEventListener('dsh-remote-scm-refresh', refresh)
    return () => window.removeEventListener('dsh-remote-scm-refresh', refresh)
  }, [load])
  const openDiffFile = (path, stagedView = false) => {
    if (onDiff !== undefined) onDiff(path, stagedView)
    else onOpenFile(`${root.replace(/\/+$/u, '')}/${path}`)
  }
  useEffect(() => {
    const open = event => {
      if (typeof event.detail?.path !== 'string') return
      openDiffFile(event.detail.path, event.detail.staged === true)
    }
    window.addEventListener('dsh-remote-scm-open', open)
    return () => window.removeEventListener('dsh-remote-scm-open', open)
  }, [openDiffFile])
  const run = async action => {
    setBusy(true); setError('')
    try { await action(); await load(); window.dispatchEvent(new CustomEvent('dsh-remote-git-changed')) }
    catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { setBusy(false) }
  }
  useEffect(() => {
    const element = messageRef.current
    if (element === null) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(140, Math.max(30, element.scrollHeight))}px`
  }, [message])
  if (root === undefined) return h('div', { className: 'drw-left-empty' }, t('edit.noWorkspace'))
  if (info?.repo === false) {
    return h('div', { className: 'drw-source-control' },
      h('div', { className: 'drw-left-empty' }, t('scm.noRepo')),
      h('button', { type: 'button', className: 'drw-mini-btn', disabled: busy, onClick: () => void run(() => rpc('git.init', { path: root })) }, t('scm.init')))
  }
  const renderChanges = (changes, stagedView) => {
    if (view !== 'tree') return changes.map(change => h(ChangeRow, {
      key: changeKey(change.path, stagedView), change, depth: 0, stagedView,
      onOpen: openDiffFile,
      onStage: path => void run(() => rpc('git.stage', { path: root, files: [path] })),
      onUnstage: path => void run(() => rpc('git.unstage', { path: root, files: [path] })),
      onMenu: (event, value) => openContextMenu('remote-files.scm', { root, staged: stagedView, ...value }, event),
    }))
    return h(ChangeTree, {
      node: fileTree(changes), depth: 0, stagedView,
      expanded, toggle: name => setExpanded(current => { const next = new Set(current); if (next.has(name)) next.delete(name); else next.add(name); return next }),
      onOpen: openDiffFile,
      onStage: path => void run(() => rpc('git.stage', { path: root, files: [path] })),
      onUnstage: path => void run(() => rpc('git.unstage', { path: root, files: [path] })),
      onMenu: (event, value) => openContextMenu('remote-files.scm', { root, staged: stagedView, ...value }, event),
    })
  }
  const toggleGroup = key => setCollapsedGroups(current => {
    const next = new Set(current)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })
  const renderGroup = (key, title, changes, stagedView) => {
    const collapsed = collapsedGroups.has(key)
    return h('div', { className: 'drw-source-group' },
      h('button', {
        type: 'button',
        className: 'drw-source-group-title',
        'aria-expanded': !collapsed,
        onClick: () => toggleGroup(key),
      },
        h('span', { className: `drw-tree-chevron${collapsed ? '' : ' is-open'}`, 'aria-hidden': 'true' }, '›'),
        h('span', { className: 'drw-source-group-name' }, title),
        h('span', { className: 'drw-source-group-count' }, String(changes.length))),
      collapsed ? null : renderChanges(changes, stagedView))
  }

  return h('div', { className: 'drw-source-control' },
    h('div', { className: 'drw-source-commit' },
      h('textarea', { ref: messageRef, rows: 1, className: 'drw-source-message', placeholder: t('scm.commitMessage'), value: message, onChange: event => setMessage(event.target.value) }),
      h(Button, { size: 'sm', variant: 'primary', disabled: busy || message.trim() === '' || staged.length === 0, onClick: () => void run(async () => { await rpc('git.commitChanges', { path: root, message }); setMessage('') }) }, t('scm.commit'))),
    h('div', { className: 'drw-source-list' },
      staged.length > 0 ? renderGroup('staged', t('scm.staged'), staged, true) : null,
      unstaged.length > 0 ? renderGroup('unstaged', t('scm.unstaged'), unstaged, false) : null,
      staged.length === 0 && unstaged.length === 0 ? h('div', { className: 'drw-left-empty' }, t('scm.clean')) : null),
    error ? h('div', { className: 'drw-edit-error' }, error) : null,
  )
}
