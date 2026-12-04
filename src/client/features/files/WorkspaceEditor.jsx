import { useCallback, useEffect, useRef, useState } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { FileTree } from './FileTree.jsx'
import { MonacoEditor } from './MonacoEditor.jsx'
import { FilePreview } from './FilePreview.jsx'
import { SearchPanel } from './SearchPanel.jsx'
import { SourceControl } from '../git/SourceControl.jsx'
import { GitGraphPanel } from '../git/GitGraphPanel.jsx'
import { fileKind } from '../../core/file-kinds.js'
import { useMinimap } from '../../core/editor-settings.js'
import { readFloatRect, writeFloatRect } from './float-memory.js'
import { parseFileAddress, resolveFileAddress, workspacePath } from '../../core/workspace-path.js'
import { takeFileOpen } from '../../core/file-open-queue.js'
import { useLeftCollapsed } from './left-panel.js'
import { isFilesFloatFullscreen } from './float-fullscreen.js'
import { confirmDialog } from '../../core/dialogs.jsx'
import { BranchIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, CollapseIcon, FolderPlusIcon, ListIcon, PlusIcon, ReplaceIcon, TreeIcon } from '../../components/ui.jsx'
import { Breadcrumb } from './Breadcrumb.jsx'
import { MarkdownPreview, isMarkdown } from './MarkdownPreview.jsx'
import { ShortcutsHelp } from './ShortcutsHelp.jsx'
import { GRAPH_TAB, readScmView, readTabState, writeScmView, writeTabState } from './tab-state.js'
import { EditorTabs } from './EditorTabs.jsx'

const floatAdjustedPanes = new Set()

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
  const leftCollapsed = useLeftCollapsed(root)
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
      // A presentation-only fullscreen must never overwrite the saved floating
      // rectangle; restoring the class would otherwise return to page size.
      if (isFilesFloatFullscreen(host)) return undefined
      const rect = host.getBoundingClientRect()
      return { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
    }
    const current = measure()
    const saved = readFloatRect(root)
    if (current !== undefined) {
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
    }
    let timer
    let first = true
    const scheduleSave = () => {
      if (first) { first = false; return }
      if (timer !== undefined) clearTimeout(timer)
      timer = setTimeout(() => {
        timer = undefined
        const rect = measure()
        if (rect !== undefined) writeFloatRect(root, rect)
      }, 150)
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

  const removeTab = target => {
    setTabs(current => {
      const index = current.findIndex(entry => entry.path === target.path)
      const next = current.filter(entry => entry.path !== target.path)
      if (activePath === target.path) setActivePath(next[Math.min(index, next.length - 1)]?.path ?? null)
      return next
    })
  }
  const close = (target, event) => {
    event?.stopPropagation()
    if (target.dirty !== true) {
      removeTab(target)
      return
    }
    void confirmDialog({
      title: t('edit.unsaved'),
      description: t('edit.discardChanges'),
      confirmLabel: t('common.discard'),
      cancelLabel: t('common.cancel'),
    }).then(confirmed => { if (confirmed) removeTab(target) })
  }

  useEffect(() => {
    const removePaths = (paths, skipConfirm = false) => {
      const remove = new Set(paths)
      const targets = tabsRef.current.filter(entry => remove.has(entry.path))
      if (targets.length === 0) return
      const apply = () => setTabs(current => {
        const active = activeRef.current
        const index = current.findIndex(entry => entry.path === active)
        const next = current.filter(entry => !remove.has(entry.path))
        if (remove.has(active)) setActivePath(next[Math.min(Math.max(index, 0), next.length - 1)]?.path ?? null)
        return next
      })
      const dirty = targets.filter(entry => entry.dirty === true).length
      if (skipConfirm || dirty === 0) { apply(); return }
      void confirmDialog({
        title: t('edit.unsaved'),
        description: t('menu.tab.discardMany', { count: dirty }),
        confirmLabel: t('common.discard'),
        cancelLabel: t('common.cancel'),
      }).then(confirmed => { if (confirmed) apply() })
    }

    const onTabCommand = event => {
      const detail = event.detail ?? {}
      const path = detail.path
      if (detail.action === 'close') {
        const target = tabsRef.current.find(entry => entry.path === path)
        if (target === undefined) return
        if (target.dirty !== true) { removePaths([path], true); return }
        void confirmDialog({
          title: t('edit.unsaved'),
          description: t('edit.discardChanges'),
          confirmLabel: t('common.discard'),
          cancelLabel: t('common.cancel'),
        }).then(confirmed => { if (confirmed) removePaths([path], true) })
        return
      }
      if (detail.action === 'close-paths' && Array.isArray(detail.paths)) { removePaths(detail.paths); return }
      if (detail.action === 'close-saved') {
        removePaths(tabsRef.current.filter(entry => entry.dirty !== true).map(entry => entry.path), true)
        return
      }
      if (detail.action === 'save') {
        const target = tabsRef.current.find(entry => entry.path === path)
        if (target !== undefined) void save(target)
      }
    }
    const onFileDeleted = event => {
      const path = event.detail?.path
      if (typeof path !== 'string') return
      removePaths(tabsRef.current
        .filter(entry => event.detail?.isDirectory === true ? entry.path === path || entry.path.startsWith(`${path}/`) : entry.path === path)
        .map(entry => entry.path), true)
    }
    const onFileRenamed = event => {
      const from = event.detail?.from
      const to = event.detail?.to
      if (typeof from !== 'string' || typeof to !== 'string') return
      const isDirectory = event.detail?.isDirectory === true
      const map = path => path === from ? to : isDirectory && path.startsWith(`${from}/`) ? `${to}${path.slice(from.length)}` : path
      setTabs(current => current.map(entry => ({ ...entry, path: map(entry.path) })))
      setActivePath(current => current === null ? null : map(current))
    }
    window.addEventListener('dsh-remote-tab-menu', onTabCommand)
    window.addEventListener('dsh-remote-file-deleted', onFileDeleted)
    window.addEventListener('dsh-remote-file-renamed', onFileRenamed)
    return () => {
      window.removeEventListener('dsh-remote-tab-menu', onTabCommand)
      window.removeEventListener('dsh-remote-file-deleted', onFileDeleted)
      window.removeEventListener('dsh-remote-file-renamed', onFileRenamed)
    }
  }, [save, t])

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

  useEffect(() => { setMarkdownPreview(isMarkdown(activePath)) }, [activePath])
  useEffect(() => {
    if (scmViewRootRef.current !== root) {
      scmViewRootRef.current = root
      setScmView(readScmView(root))
      return
    }
    if (typeof root !== 'string' || root === '') return
    writeScmView(root, scmView)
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
    h('div', { className: `drw-edit-body${leftCollapsed ? ' is-left-collapsed' : ''}` },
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
        h(EditorTabs, {
          tabs,
          root,
          activePath,
          dragTab,
          dropTab,
          tabStripRef,
          markdownPreview,
          onActivate: entry => {
            setActivePath(entry.path)
            setReveal({ line: undefined, column: undefined, nonce: 0 })
          },
          onClose: close,
          onMoveTab: moveTab,
          onDragTab: setDragTab,
          onDropTab: setDropTab,
          onTogglePreview: isMarkdown(active?.path) ? () => setMarkdownPreview(value => !value) : undefined,
          t,
        }),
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
