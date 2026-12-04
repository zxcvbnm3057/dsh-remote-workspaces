import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { h, Fragment } from './jsx.js'
import { rpc, sessionWorkingDirectory } from './api.js'
import { FileTree } from './FileTree.jsx'
import { MonacoEditor } from './MonacoEditor.jsx'
import { FilePreview } from './FilePreview.jsx'
import { SearchPanel } from './SearchPanel.jsx'
import { SourceControl } from './SourceControl.jsx'
import { GitGraphPanel } from './GitGraphPanel.jsx'
import { fileKind } from './file-kinds.js'
import { useMinimap } from './editor-settings.js'
import { readFloatRect, writeFloatRect } from './float-memory.js'
import { parseFileAddress, resolveFileAddress, workspacePath } from './git-shared.js'
import { takeFileOpen } from './file-open-queue.js'
import { BranchIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, CollapseIcon, FolderPlusIcon, ListIcon, PlusIcon, ReplaceIcon, TreeIcon } from './ui.jsx'

function basename(path) { return String(path).split('/').at(-1) ?? path }
function dirOf(path) { const at = String(path).lastIndexOf('/'); return at > 0 ? path.slice(0, at) : '/' }

/** Breadcrumb levels expand a lazy tree menu beneath the clicked level. */
function Breadcrumb({ path, root, file, onOpenFile, t }) {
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
        onClick: event => { void open(!last || !file ? target : dirOf(target), event) },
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

function isMarkdown(path) { return /[.](?:md|markdown|mdx)$/iu.test(String(path ?? '')) }

function MarkdownPreview({ text }) {
  const blocks = []
  const lines = String(text).split(/\r?\n/u)
  let code = null
  let paragraph = []
  const flush = () => {
    if (paragraph.length > 0) { blocks.push(h('p', { key: `p${blocks.length}` }, paragraph.join(' '))); paragraph = [] }
  }
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      flush()
      if (code === null) code = []
      else { blocks.push(h('pre', { key: `c${blocks.length}` }, h('code', null, code.join('\n')))); code = null }
      continue
    }
    if (code !== null) { code.push(line); continue }
    const heading = line.match(/^(#{1,6})\s+(.*)$/u)
    if (heading !== null) { flush(); blocks.push(h(`h${heading[1].length}`, { key: `h${blocks.length}` }, heading[2])); continue }
    if (/^\s*[-*+]\s+/u.test(line)) { flush(); blocks.push(h('li', { key: `l${blocks.length}` }, line.replace(/^\s*[-*+]\s+/u, ''))); continue }
    if (line.trim() === '') { flush(); continue }
    paragraph.push(line)
  }
  flush()
  if (code !== null) blocks.push(h('pre', { key: 'tailcode' }, h('code', null, code.join('\n'))))
  return h('div', { className: 'drw-markdown-preview' }, blocks)
}

const TAB_STATE_PREFIX = 'dsh-remote-workspaces:tabs:'
const GRAPH_TAB = 'dsh-remote-workspaces://git-graph'
const SCM_VIEW_PREFIX = 'dsh-remote-workspaces:scm-view:'
const floatAdjustedPanes = new Set()

function tabStateKey(root) { return `${TAB_STATE_PREFIX}${encodeURIComponent(String(root ?? ''))}` }
function scmViewKey(root) { return `${SCM_VIEW_PREFIX}${encodeURIComponent(String(root ?? ''))}` }

function readScmView(root) {
  try { return localStorage.getItem(scmViewKey(root)) === 'tree' ? 'tree' : 'flat' } catch { return 'flat' }
}

function readTabState(root) {
  try {
    const value = JSON.parse(localStorage.getItem(tabStateKey(root)) ?? 'null')
    return value !== null && Array.isArray(value.tabs) ? value : null
  } catch { return null }
}

function writeTabState(root, tabs, activePath, scrolls) {
  try {
    localStorage.setItem(tabStateKey(root), JSON.stringify({
      activePath,
      tabs: tabs.map(tab => ({
        path: tab.path,
        kind: tab.kind,
        dirty: tab.dirty === true,
        text: tab.dirty === true ? String(tab.text ?? '').slice(0, 2 * 1024 * 1024) : undefined,
        version: tab.version,
        scrollTop: scrolls.get(tab.path)?.top ?? tab.scrollTop ?? 0,
        scrollLeft: scrolls.get(tab.path)?.left ?? tab.scrollLeft ?? 0,
      })),
    }))
  } catch { /* quota/private mode */ }
}

function ShortcutsHelp({ t }) {
  const rows = [
    ['Ctrl+S', t('help.save')], ['Ctrl+F', t('help.find')],
    ['Ctrl+Alt+Shift+F', t('help.search')], ['Ctrl+Alt+Shift+E', t('help.files')],
    ['Ctrl+Alt+Shift+G', t('help.graph')], ['Ctrl+Alt+Shift+P', t('help.commitSearch')],
    ['Ctrl+W', t('help.closeTab')], ['Ctrl+Tab', t('help.nextTab')], ['Ctrl+1–9', t('help.selectTab')],
    ['Esc', t('help.escape')],
  ]
  return h('div', { className: 'drw-help' },
    h('div', { className: 'drw-help-mark' }, '⌘'),
    h('h1', null, t('help.title')),
    h('p', { className: 'drw-help-lead' }, t('help.lead')),
    h('div', { className: 'drw-help-table' }, rows.map(([keys, label]) => h('div', { key: keys, className: 'drw-help-row' },
      h('kbd', null, keys), h('span', null, label)))))
}

/**
 * Files tab: VS Code-like multi-tab editor. The old save toolbar is gone;
 * Ctrl+S saves, and the tab strip keeps only compact editor actions.
 */
export function WorkspaceEditor({ sessionId, sessions, t, useTabInfo, floatTab, dockTab, openDiff, openWorkingDiff }) {
  const root = workspacePath(sessions, sessionId)
  const tabInfo = (() => { try { return useTabInfo?.() } catch { return undefined } })()
  const tab = tabInfo?.tab
  const floating = tabInfo?.panel?.isFloating === true
  const navigation = tab?.navigation
  const decoded = parseFileAddress(navigation?.address)
  const addressPath = resolveFileAddress(sessions, decoded, root)
  const initial = typeof addressPath === 'string'
    ? addressPath
    : typeof navigation?.params?.openPath === 'string' ? navigation.params.openPath : undefined
  const [tabs, setTabs] = useState([])
  const [activePath, setActivePath] = useState(null)
  const [dragTab, setDragTab] = useState(null)
  const [dropTab, setDropTab] = useState(null)
  const [treeRoot, setTreeRoot] = useState(root)
  const [treeVersion, setTreeVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sections, setSections] = useState({ explorer: true, search: false, scm: false })
  const [scmInfo, setScmInfo] = useState({ branch: '', count: 0 })
  const [scmView, setScmView] = useState(() => readScmView(root))
  const scmViewRootRef = useRef(root)
  const [scmBranches, setScmBranches] = useState([])
  const [branchOpen, setBranchOpen] = useState(false)
  const [scmBusy, setScmBusy] = useState(false)
  const branchRef = useRef(null)
  const [sectionFlex, setSectionFlex] = useState({ explorer: 2, search: 1, scm: 1 })
  const [leftWidth, setLeftWidth] = useState(260)
  const leftDrag = useRef(null)
  const sectionDrag = useRef(null)
  const scrolls = useRef(new Map())
  const tabsRef = useRef([])
  const activeRef = useRef(null)
  const rootRef = useRef(root)
  const initialRef = useRef(initial)
  const restoredRef = useRef(false)
  const persistTimer = useRef(null)
  const panelRef = useRef(null)
  const leftRef = useRef(null)
  const tabStripRef = useRef(null)
  tabsRef.current = tabs
  activeRef.current = activePath
  rootRef.current = root
  initialRef.current = initial
  const [reveal, setReveal] = useState({ line: undefined, column: undefined, nonce: 0 })
  const revealAt = (line, column) => setReveal(current => ({ line, column, nonce: (current.nonce ?? 0) + 1 }))
  const [markdownPreview, setMarkdownPreview] = useState(false)
  const [minimap, setMinimap] = useMinimap()
  const opening = useRef(false)
  const openFileRef = useRef(null)
  const active = tabs.find(entry => entry.path === activePath)

  useEffect(() => {
    if (typeof root !== 'string' || panelRef.current === null) return undefined
    const host = panelRef.current.closest('[data-dockkit-float]')
    if (!(host instanceof HTMLElement)) return undefined
    const paneId = host.getAttribute('data-dockkit-float') ?? tabInfo?.panel?.id
    const tabId = tab?.id ?? host.getAttribute('data-dockkit-content') ?? host.querySelector('[data-dockkit-tab]')?.getAttribute('data-dockkit-tab')
    if (tabId === undefined) return undefined
    const measure = () => {
      const rect = host.getBoundingClientRect()
      return { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
    }
    const current = measure()
    const saved = readFloatRect(root)
    if (saved !== undefined && ['x', 'y', 'width', 'height'].some(key => Math.abs(saved[key] - current[key]) > 2)) {
      const key = `${root}:${tabId}:${saved.x}:${saved.y}:${saved.width}:${saved.height}`
      if (paneId !== undefined && dockTab !== undefined && floatTab !== undefined && !floatAdjustedPanes.has(key)) {
        floatAdjustedPanes.add(key)
        dockTab(paneId)
        setTimeout(() => floatTab(tabId, saved), 0)
        return undefined
      }
    }
    if (saved === undefined) writeFloatRect(root, current)
    let timer
    let first = true
    const scheduleSave = () => {
      if (first) { first = false; return }
      if (timer !== undefined) clearTimeout(timer)
      timer = setTimeout(() => { timer = undefined; writeFloatRect(root, measure()) }, 150)
    }
    const observer = new ResizeObserver(scheduleSave)
    const mutation = new MutationObserver(scheduleSave)
    observer.observe(host)
    mutation.observe(host, { attributes: true, attributeFilter: ['style', 'data-dockkit-float'] })
    return () => {
      if (timer !== undefined) clearTimeout(timer)
      observer.disconnect()
      mutation.disconnect()
    }
  }, [root, floating, tab?.id, tabInfo?.panel?.id, dockTab, floatTab])

  useEffect(() => {
    setTreeRoot(root)
    setTabs([]); setActivePath(null); setError('')
    restoredRef.current = false
    let cancelled = false
    const saved = readTabState(root)
    if (saved === null || saved.tabs.length === 0) {
      restoredRef.current = true
      if (typeof initialRef.current === 'string') {
        const target = initialRef.current
        setTimeout(() => { void openFileRef.current?.(target) }, 0)
      }
      return undefined
    }
    void Promise.all(saved.tabs.map(async entry => {
      if (typeof entry.path !== 'string') return undefined
      if (entry.path === GRAPH_TAB || entry.kind === 'graph') return { path: GRAPH_TAB, kind: 'graph', text: '', dirty: false }
      try {
        const info = await rpc('workspace.stat', { path: entry.path })
        let kind = fileKind(entry.path)
        if (kind === 'unknown') {
          try { const value = await rpc('workspace.readFile', { path: entry.path }); kind = 'text'; return { path: entry.path, kind, size: info?.size, version: value.version, text: value.text, dirty: false, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft } }
          catch { kind = 'binary' }
        }
        if (kind === 'text') {
          if (entry.dirty === true && typeof entry.text === 'string') return { path: entry.path, kind, size: info?.size, version: entry.version, text: entry.text, dirty: true, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft }
          const value = await rpc('workspace.readFile', { path: entry.path })
          return { path: entry.path, kind, size: info?.size, version: value.version, text: value.text, dirty: false, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft }
        }
        return { path: entry.path, kind, size: info?.size, version: info?.version, text: '', dirty: false, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft }
      } catch { return undefined }
    })).then(restored => {
      if (cancelled) return
      const alive = restored.filter(Boolean)
      if (alive.length === 0) {
        restoredRef.current = true
        const target = initialRef.current
        if (typeof target === 'string') {
          setActivePath(target)
          setTimeout(() => { void openFileRef.current?.(target) }, 0)
        }
        return
      }
      restoredRef.current = true
      setTabs(alive)
      const target = initialRef.current
      if (typeof target === 'string') {
        setActivePath(target)
        setTimeout(() => { void openFileRef.current?.(target) }, 0)
      } else {
        setActivePath(alive.some(entry => entry.path === saved.activePath) ? saved.activePath : alive[0].path)
      }
    })
    return () => { cancelled = true }
  }, [root])

  const openGraph = useCallback(() => {
    setTabs(current => current.some(entry => entry.path === GRAPH_TAB) ? current : [...current, { path: GRAPH_TAB, kind: 'graph', text: '', dirty: false }])
    setActivePath(GRAPH_TAB)
    setSections(value => ({ ...value, scm: true }))
  }, [])

  const updateTab = useCallback((path, patch) => {
    setTabs(current => current.map(entry => entry.path === path ? { ...entry, ...patch } : entry))
  }, [])

  const moveTab = (from, to) => {
    setTabs(current => {
      const fromIndex = current.findIndex(entry => entry.path === from)
      const toIndex = current.findIndex(entry => entry.path === to)
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return current
      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    })
  }

  const openFile = useCallback(async (target, line, column) => {
    const existing = tabsRef.current.find(entry => entry.path === target)
    if (existing !== undefined) {
      setActivePath(target)
      revealAt(line, column)
      return
    }
    if (opening.current) return
    opening.current = true
    setBusy(true); setError('')
    try {
      const info = await rpc('workspace.stat', { path: target })
      let kind = fileKind(target)
      if (kind === 'unknown') {
        try {
          const value = await rpc('workspace.readFile', { path: target })
          const opened = { path: target, kind: 'text', size: info?.size, version: value.version, text: value.text, dirty: false }
          setTabs(current => current.some(entry => entry.path === target) ? current : [...current, opened])
          setActivePath(target); revealAt(line, column)
          return
        } catch { kind = 'binary' }
      }
      if (kind === 'text') {
        const value = await rpc('workspace.readFile', { path: target })
        const opened = { path: target, kind, size: info?.size, version: value.version, text: value.text, dirty: false }
        setTabs(current => current.some(entry => entry.path === target) ? current : [...current, opened])
      } else {
        const opened = { path: target, kind, size: info?.size, version: info?.version, text: '', dirty: false }
        setTabs(current => current.some(entry => entry.path === target) ? current : [...current, opened])
      }
      setActivePath(target); revealAt(line, column)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      opening.current = false
      setBusy(false)
    }
  }, [])
  openFileRef.current = openFile

  useEffect(() => {
    const handle = detail => {
      const address = typeof detail.address === 'string' ? detail.address : undefined
      const decodedAddress = parseFileAddress(address)
      const target = resolveFileAddress(sessions, decodedAddress, root)
      if (typeof target === 'string') void openFile(target)
      else if (typeof detail.params?.openPath === 'string') void openFile(detail.params.openPath)
    }
    const listener = event => handle(takeFileOpen() ?? event.detail ?? {})
    window.addEventListener('dsh-remote-open-address', listener)
    const pending = takeFileOpen()
    if (pending !== null) handle(pending)
    return () => window.removeEventListener('dsh-remote-open-address', listener)
  }, [openFile, root, sessions])

  useEffect(() => {
    const openSearch = () => setSections(value => ({ ...value, search: true }))
    window.addEventListener('dsh-remote-open-search', openSearch)
    const listener = event => {
      const key = event.key.toLowerCase()
      if (!(panelRef.current?.contains(document.activeElement) === true)) return
      if ((event.ctrlKey || event.metaKey) && event.altKey && event.shiftKey && key === 'f') {
        event.preventDefault()
        setSections(value => ({ ...value, search: true }))
      }
    }
    window.addEventListener('keydown', listener)
    return () => {
      window.removeEventListener('dsh-remote-open-search', openSearch)
      window.removeEventListener('keydown', listener)
    }
  }, [])

  useEffect(() => { sectionDrag.current = null }, [sections])
  useEffect(() => {
    const listener = event => setScmInfo({ branch: event.detail?.branch ?? '', count: event.detail?.count ?? 0 })
    window.addEventListener('dsh-remote-scm-info', listener)
    return () => window.removeEventListener('dsh-remote-scm-info', listener)
  }, [])

  useEffect(() => {
    if (typeof root !== 'string') return undefined
    let active = true
    const load = async () => {
      try {
        const info = await rpc('git.info', { path: root })
        if (!active) return
        const count = String(info?.status ?? '').split('\n').filter(Boolean).length
        const branch = info?.branch ?? ''
        setScmInfo(current => current.branch === branch && current.count === count ? current : { branch, count })
        const nextBranches = (info?.branches ?? []).filter(entry => !entry.name.startsWith('origin/'))
        setScmBranches(current => JSON.stringify(current) === JSON.stringify(nextBranches) ? current : nextBranches)
      } catch { /* keep last known */ }
    }
    void load()
    const timer = setInterval(() => { void load() }, 3000)
    const changed = () => { void load() }
    window.addEventListener('dsh-remote-git-changed', changed)
    return () => { active = false; clearInterval(timer); window.removeEventListener('dsh-remote-git-changed', changed) }
  }, [root])
  useEffect(() => {
    if (!branchOpen) return undefined
    const close = event => { if (branchRef.current !== null && !branchRef.current.contains(event.target)) setBranchOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [branchOpen])


  useEffect(() => {
    const graphKey = event => {
      if (!(event.ctrlKey || event.metaKey) || !event.altKey || !event.shiftKey || event.key.toLowerCase() !== 'g' || panelRef.current?.contains(document.activeElement) !== true) return
      event.preventDefault()
      openGraph()
    }
    window.addEventListener('keydown', graphKey)
    const find = event => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'f' || panelRef.current?.contains(document.activeElement) !== true) return
      event.preventDefault()
      event.stopPropagation()
      const monaco = globalThis.monaco
      const focused = monaco?.editor?.getEditors?.().find(editor => editor.hasTextFocus?.())
      if (focused !== undefined) focused.getAction?.('actions.find')?.run()
      else {
        setSections(value => ({ ...value, search: true }))
        setTimeout(() => window.dispatchEvent(new CustomEvent('dsh-remote-focus-search')), 30)
      }
    }
    window.addEventListener('keydown', find, true)
    return () => {
      window.removeEventListener('keydown', graphKey)
      window.removeEventListener('keydown', find, true)
    }
  }, [openGraph])

  const save = useCallback(async (target = active) => {
    if (target === undefined || target.kind !== 'text' || target.dirty !== true) return
    setBusy(true); setError('')
    try {
      await rpc('workspace.writeFile', { path: target.path, text: target.text, version: target.version })
      const value = await rpc('workspace.readFile', { path: target.path })
      updateTab(target.path, { ...value, kind: 'text', text: value.text, dirty: false })
      window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) } finally { setBusy(false) }
  }, [active, updateTab])

  const close = (target, event) => {
    event?.stopPropagation()
    if (target.dirty === true && !window.confirm(t('edit.discardChanges'))) return
    setTabs(current => {
      const index = current.findIndex(entry => entry.path === target.path)
      const next = current.filter(entry => entry.path !== target.path)
      if (activePath === target.path) setActivePath(next[Math.min(index, next.length - 1)]?.path ?? null)
      return next
    })
  }

  useEffect(() => {
    const handler = event => {
      const panel = panelRef.current
      if (panel === null || panel.offsetParent === null) return
      if (document.querySelector('dialog[open]') !== null) return
      if (!(event.ctrlKey || event.metaKey)) return
      const key = event.key.toLowerCase()
      const currentTabs = tabsRef.current
      const activeId = activeRef.current
      const stop = () => {
        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation?.()
      }
      if (key === 'w') {
        stop()
        const target = currentTabs.find(entry => entry.path === activeId)
        if (target !== undefined) close(target, event)
        return
      }
      if (!panel.contains(document.activeElement)) return
      if (key === 'tab' || key === 'pagedown' || key === 'pageup') {
        if (currentTabs.length === 0) return
        stop()
        const index = Math.max(0, currentTabs.findIndex(entry => entry.path === activeId))
        const backwards = event.shiftKey || key === 'pageup'
        const next = (index + (backwards ? -1 : 1) + currentTabs.length) % currentTabs.length
        setActivePath(currentTabs[next].path)
        return
      }
      if (/^[1-9]$/u.test(key)) {
        const target = currentTabs[Number(key) - 1]
        if (target === undefined) return
        stop()
        setActivePath(target.path)
      }
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [close])

  useEffect(() => {
    const guard = event => {
      if (!tabsRef.current.some(entry => entry.dirty === true)) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [])

  useEffect(() => { setMarkdownPreview(false) }, [activePath])
  useEffect(() => {
    if (scmViewRootRef.current !== root) {
      scmViewRootRef.current = root
      setScmView(readScmView(root))
      return
    }
    if (typeof root !== 'string' || root === '') return
    try { localStorage.setItem(scmViewKey(root), scmView) } catch { /* quota/private mode */ }
  }, [scmView, root])
  useEffect(() => {
    const strip = tabStripRef.current
    if (strip === null) return
    const activeTab = strip.querySelector('.drw-editor-tab.is-active')
    if (activeTab === null) return
    const left = activeTab.offsetLeft
    const right = left + activeTab.offsetWidth
    if (left < strip.scrollLeft) strip.scrollLeft = Math.max(0, left - 8)
    else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth + 8
  }, [activePath, tabs])

  const persistNow = () => {
    if (typeof rootRef.current !== 'string') return
    if (!restoredRef.current) return
    writeTabState(rootRef.current, tabsRef.current, activeRef.current, scrolls.current)
  }
  const schedulePersist = () => {
    if (!restoredRef.current) return
    if (persistTimer.current !== null) clearTimeout(persistTimer.current)
    persistTimer.current = setTimeout(() => { persistTimer.current = null; persistNow() }, 180)
  }
  useEffect(() => {
    tabsRef.current = tabs
    activeRef.current = activePath
    schedulePersist()
  }, [tabs, activePath])
  useEffect(() => () => {
    if (persistTimer.current !== null) clearTimeout(persistTimer.current)
    persistNow()
  }, [])

  const startLeftResize = event => {
    event.preventDefault()
    leftDrag.current = { x: event.clientX, width: leftWidth }
    const move = moveEvent => setLeftWidth(Math.max(180, Math.min(560, leftDrag.current.width + moveEvent.clientX - leftDrag.current.x)))
    const stop = () => { leftDrag.current = null; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', stop) }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', stop, { once: true })
  }
  const toggleSection = id => setSections(value => ({ ...value, [id]: !value[id] }))
  const startSectionResize = (id, event) => {
    const order = ['explorer', 'search', 'scm'].filter(key => sections[key])
    const next = order[order.indexOf(id) + 1]
    if (next === undefined) return
    event.preventDefault()
    const totalWeight = order.reduce((sum, key) => sum + sectionFlex[key], 0)
    const expandedHeight = [...(leftRef.current?.querySelectorAll('.drw-left-section.is-open') ?? [])]
      .reduce((sum, element) => sum + element.getBoundingClientRect().height, 0)
    const drag = { id, next, y: event.clientY, weights: { ...sectionFlex }, scale: totalWeight / Math.max(1, expandedHeight) }
    sectionDrag.current = drag
    const move = moveEvent => {
      const delta = (moveEvent.clientY - drag.y) * drag.scale
      setSectionFlex(value => ({ ...value, [drag.id]: Math.max(0.35, drag.weights[drag.id] + delta), [drag.next]: Math.max(0.35, drag.weights[drag.next] - delta) }))
    }
    const stop = () => { sectionDrag.current = null; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', stop) }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', stop, { once: true })
  }

  if (typeof root !== 'string' || root.length === 0) {
    return h('div', { className: 'drw-edit-empty' }, t('edit.noWorkspace'))
  }
  const renderExplorer = () => h(FileTree, {
    root: treeRoot,
    activePath,
    onOpen: target => void openFile(target),
    onChanged: () => setTreeVersion(value => value + 1),
    refreshKey: treeVersion,
    t,
  })
  const sectionDefs = [
    { id: 'explorer', label: t('explorer.title'), body: renderExplorer },
    { id: 'search', label: t('search.title'), body: () => h(SearchPanel, { root, onOpen: openFile, onClose: () => setSections(value => ({ ...value, search: false })), t }) },
    { id: 'scm', label: t('scm.title'), body: () => h(SourceControl, { root, onOpenFile: target => void openFile(target), onDiff: (target, staged) => openWorkingDiff?.(root, target, staged), openGraph, t, view: scmView }) },
  ]
  const expandedSections = sectionDefs.filter(section => sections[section.id])
  return h('div', { ref: panelRef, className: 'drw-edit-panel' },
    h('div', { className: 'drw-edit-body' },
      h('div', { ref: leftRef, className: 'drw-left', style: { width: `${leftWidth}px` } },
        sectionDefs.map(section => h('div', { key: section.id, className: `drw-left-section${sections[section.id] ? ' is-open' : ''}`, style: sections[section.id] ? { flex: `${sectionFlex[section.id]} 1 0` } : { flex: 'none' } },
          h('div', { className: 'drw-left-head' },
            h('button', {
              type: 'button',
              className: 'drw-left-head-main',
              onClick: () => toggleSection(section.id),
              'aria-expanded': sections[section.id],
            },
              h('span', { className: 'drw-left-chevron' }, sections[section.id] ? h(ChevronDownIcon, { size: 12 }) : h(ChevronRightIcon, { size: 12 })),
              h('span', { className: 'drw-left-label' }, section.label)),
            section.id === 'scm' && scmInfo.branch !== '' ? h('span', { className: 'drw-scm-branch' },
              h('span', { className: 'drw-scm-branch-icon' }, h(BranchIcon, { size: 12 })), scmInfo.branch, scmInfo.count > 0 ? h('span', { className: 'drw-scm-branch-count' }, ` · ${scmInfo.count}`) : null) : null,
            section.id === 'explorer' ? h('div', { className: 'drw-left-head-actions' },
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('explorer.newFile'), onClick: event => { event.stopPropagation(); setSections(value => ({ ...value, explorer: true })); setTimeout(() => window.dispatchEvent(new CustomEvent('dsh-remote-explorer-action', { detail: { action: 'newFile' } })), 40) } }, h(PlusIcon, { size: 14 })),
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('explorer.newFolder'), onClick: event => { event.stopPropagation(); setSections(value => ({ ...value, explorer: true })); setTimeout(() => window.dispatchEvent(new CustomEvent('dsh-remote-explorer-action', { detail: { action: 'newFolder' } })), 40) } }, h(FolderPlusIcon, { size: 14 })),
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('explorer.collapseAll'), onClick: event => { event.stopPropagation(); window.dispatchEvent(new CustomEvent('dsh-remote-explorer-action', { detail: { action: 'collapse' } })) } }, h(CollapseIcon, { size: 14 }))) : null,
            section.id === 'search' ? h('div', { className: 'drw-left-head-actions' },
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('search.clear'), onClick: event => { event.stopPropagation(); window.dispatchEvent(new CustomEvent('dsh-remote-search-action', { detail: { action: 'clear' } })) } }, h(CloseIcon, { size: 14 })),
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('search.collapseAll'), onClick: event => { event.stopPropagation(); window.dispatchEvent(new CustomEvent('dsh-remote-search-action', { detail: { action: 'collapse' } })) } }, h(CollapseIcon, { size: 14 })),
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('search.toggleReplace'), onClick: event => { event.stopPropagation(); window.dispatchEvent(new CustomEvent('dsh-remote-search-action', { detail: { action: 'replace' } })) } }, h(ReplaceIcon, { size: 14 }))) : null,
            section.id === 'scm' ? h('div', { className: 'drw-left-head-actions' },
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('scm.toggleView'), onClick: event => { event.stopPropagation(); setScmView(value => value === 'tree' ? 'flat' : 'tree') } }, scmView === 'tree' ? h(ListIcon, { size: 14 }) : h(TreeIcon, { size: 14 })),
              h('button', { type: 'button', className: 'drw-mini-btn', title: t('git.graph'), onClick: event => { event.stopPropagation(); openGraph() } }, h(BranchIcon, { size: 14 }))) : null),
          sections[section.id] ? h('div', { className: 'drw-left-body' }, section.body()) : null,
          sections[section.id] && expandedSections.at(-1)?.id !== section.id ? h('div', {
            className: 'drw-section-resizer',
            onPointerDown: event => startSectionResize(section.id, event),
          }) : null))),
      h('div', {
        className: 'drw-hresizer',
        onPointerDown: startLeftResize,
      }),
      h('div', { className: 'drw-editor-column' },
        active === undefined ? h(ShortcutsHelp, { t }) : h(Fragment, null,
        h('div', { className: 'drw-editor-tabs' },
          h('div', { ref: tabStripRef, className: 'drw-tab-strip', onWheel: event => { event.currentTarget.scrollLeft += event.deltaY } },
            tabs.map(entry => h('div', {
              key: entry.path,
              className: `drw-editor-tab${entry.path === activePath ? ' is-active' : ''}${dragTab === entry.path ? ' is-dragging' : ''}${dragTab !== null && dropTab === entry.path && dragTab !== entry.path ? ' is-drop-target' : ''}`,
              role: 'tab',
              tabIndex: 0,
              draggable: true,
              title: entry.path,
              onClick: () => { setActivePath(entry.path); setReveal({ line: undefined, column: undefined, nonce: 0 }) },
              onKeyDown: event => { if (event.key === 'Enter') setActivePath(entry.path) },
              onDragStart: event => {
                setDragTab(entry.path)
                setDropTab(null)
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('application/x-dsh-remote-tab', entry.path)
                event.dataTransfer.setData('text/plain', entry.path)
              },
              onDragOver: event => {
                if (dragTab === null || dragTab === entry.path) return
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
                setDropTab(entry.path)
              },
              onDrop: event => {
                const from = dragTab ?? event.dataTransfer.getData('application/x-dsh-remote-tab')
                if (from === '') return
                event.preventDefault()
                event.stopPropagation()
                moveTab(from, entry.path)
                setDragTab(null)
                setDropTab(null)
              },
              onDragEnd: () => { setDragTab(null); setDropTab(null) },
            },
              h('span', { className: 'drw-tab-name' }, entry.path === GRAPH_TAB ? t('git.graph') : basename(entry.path)),
              entry.dirty === true
                ? h('button', { type: 'button', className: 'drw-tab-dirty', title: t('edit.unsaved'), onClick: event => close(entry, event) }, '')
                : h('button', { type: 'button', className: 'drw-tab-close', title: t('edit.close'), onClick: event => close(entry, event) }, h(CloseIcon, { size: 12 })))),
            tabs.length === 0 ? h('span', { className: 'drw-tabs-empty' }, t('edit.noFile')) : null),
          h('div', { className: 'drw-tab-actions' },
            isMarkdown(active?.path) ? h('button', {
              type: 'button',
              className: `drw-mini-btn${markdownPreview ? ' is-on' : ''}`,
              title: t('edit.markdownPreview'),
              onClick: () => setMarkdownPreview(value => !value),
            }, markdownPreview ? t('edit.edit') : t('edit.preview')) : null)),
        h(Breadcrumb, { path: active?.kind === 'graph' ? t('git.graph') : active?.path ?? treeRoot, root, file: active, onOpenFile: target => void openFile(target), t }),
        error ? h('div', { className: 'drw-edit-error' }, error) : null,
        busy ? h('div', { className: 'drw-edit-busy' }, '…') : null,
        active.kind === 'graph'
          ? h(GitGraphPanel, { sessionId, sessions, t, useTabInfo, openDiff })
          : active.kind !== 'text'
            ? h(FilePreview, { path: active.path, kind: active.kind, size: active.size, t })
            : markdownPreview && isMarkdown(active.path)
            ? h(MarkdownPreview, { text: active.text })
            : h(MonacoEditor, {
                key: active.path,
                path: active.path,
                value: active.text,
                readOnly: false,
                onChange: value => updateTab(active.path, { text: value, dirty: true }),
                onSave: () => void save(active),
                revealLine: reveal.line,
                revealColumn: reveal.column,
                revealNonce: reveal.nonce,
                initialScrollTop: scrolls.current.get(active.path)?.top ?? active.scrollTop ?? 0,
                initialScrollLeft: scrolls.current.get(active.path)?.left ?? active.scrollLeft ?? 0,
                onScroll: (top, left) => { scrolls.current.set(active.path, { top, left }); schedulePersist() },
              })))))

}
