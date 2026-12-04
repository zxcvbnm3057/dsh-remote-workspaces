import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { h, Fragment } from './jsx.js'
import { rpc, sessionWorkingDirectory, useSessionRemoteInfo } from './api.js'

function workspacePath(sessions, sessionId) {
  const info = sessionWorkingDirectory(sessions, sessionId)
  return typeof info === 'string' && info.length > 0 ? info : undefined
}

function useGitInfo(path) {
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    if (path === undefined) return
    try {
      setError('')
      setInfo(await rpc('git.info', { path }))
    } catch (cause) {
      setInfo(null)
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [path])
  useEffect(() => {
    void load()
    const listener = () => { void load() }
    window.addEventListener('dsh-remote-git-changed', listener)
    return () => window.removeEventListener('dsh-remote-git-changed', listener)
  }, [load])
  return { info, error, reload: load }
}

function branchLabel(branch) {
  return branch.current ? '●' : branch.name.startsWith('origin/') ? '↗' : '○'
}

/** Compact branch switcher below the composer. */
export function BranchSwitcher({ sessionId, sessions, t, openEditor }) {
  const path = workspacePath(sessions, sessionId)
  const { info, error, reload } = useGitInfo(path)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = event => {
      if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false)
    }
    const escape = event => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  if (path === undefined || (info !== null && info.repo !== true)) return null
  const branches = (info?.branches ?? []).filter(branch => query === '' || branch.name.toLowerCase().includes(query.toLowerCase()))
  const change = async branch => {
    if (busy || branch.current) return
    setBusy(true)
    try {
      await rpc('git.switch', { path, branch: branch.name })
      setOpen(false)
      await reload()
      window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : String(cause))
    } finally { setBusy(false) }
  }
  const create = async () => {
    if (busy || name.trim() === '') return
    setBusy(true)
    try {
      await rpc('git.createBranch', { path, name: name.trim(), checkout: true })
      setName('')
      setCreating(false)
      setOpen(false)
      await reload()
      window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : String(cause))
    } finally { setBusy(false) }
  }
  return h('div', { className: 'drw-branch-root', ref: rootRef },
    h('button', {
      type: 'button',
      className: 'drw-branch-pill',
      title: error || t('git.currentBranch'),
      onClick: () => setOpen(value => !value),
    },
      h('span', { className: 'drw-branch-icon', 'aria-hidden': 'true' }, '⑂'),
      h('span', { className: 'drw-branch-name' }, info?.branch || '…'),
      h('span', { className: 'drw-branch-meta' }, info?.status ? `${info.status.split('\n').length} changes` : 'clean')),
    open ? h('div', { className: 'drw-branch-pop' },
      h('div', { className: 'drw-branch-pop-head' },
        h('input', { className: 'drw-input', placeholder: t('git.searchBranches'), value: query, onChange: event => setQuery(event.target.value) }),
        h('button', { type: 'button', className: 'drw-mini-btn', onClick: () => setCreating(value => !value), title: t('git.newBranch') }, '+')),
      creating ? h('div', { className: 'drw-branch-create' },
        h('input', { className: 'drw-input', autoFocus: true, placeholder: t('git.branchName'), value: name, onChange: event => setName(event.target.value), onKeyDown: event => { if (event.key === 'Enter') void create() } }),
        h('button', { type: 'button', className: 'drw-mini-btn', disabled: busy, onClick: () => void create() }, t('git.create'))) : null,
      h('div', { className: 'drw-branch-list' }, branches.length === 0
        ? h('div', { className: 'drw-empty-line' }, t('git.noBranches'))
        : branches.map(branch => h('button', {
            type: 'button',
            key: branch.name,
            className: `drw-branch-row${branch.current ? ' is-current' : ''}`,
            disabled: busy,
            onClick: () => void change(branch),
          },
            h('span', { className: 'drw-branch-mark' }, branchLabel(branch)),
            h('span', { className: 'drw-branch-row-name' }, branch.name),
            branch.track ? h('span', { className: 'drw-branch-track' }, branch.track) : null))),
      h('div', { className: 'drw-branch-pop-foot' },
        h('button', { type: 'button', className: 'drw-link-btn', onClick: () => { setOpen(false); openEditor({ view: 'graph' }) } }, t('git.graph')),
        h('button', { type: 'button', className: 'drw-link-btn', onClick: () => { setOpen(false); openEditor({ view: 'edit' }) } }, t('git.editPanel')))) : null)
}

function fileIcon(type) { return type === 'directory' ? '▸' : '·' }

/** Right-sidebar editor and commit graph. */
export function RemoteEditPanel({ sessionId, sessions, t, useTabInfo }) {
  const path = workspacePath(sessions, sessionId)
  const params = (() => { try { return useTabInfo?.()?.tab?.navigation?.params ?? {} } catch { return {} } })()
  const [view, setView] = useState(params.view === 'graph' ? 'graph' : 'files')
  const [dir, setDir] = useState(path)
  const [entries, setEntries] = useState([])
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { info, reload } = useGitInfo(path)

  const loadDir = useCallback(async target => {
    if (typeof target !== 'string') return
    setBusy(true); setError('')
    try {
      const list = await rpc('workspace.listDir', { path: target })
      setEntries([...list].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'directory' ? -1 : 1))
      setDir(target)
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) } finally { setBusy(false) }
  }, [])
  useEffect(() => { if (path !== undefined) void loadDir(path) }, [path, loadDir])
  useEffect(() => {
    if (typeof params.openPath === 'string') void openFile(params.openPath)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.openPath])

  const openFile = async target => {
    setBusy(true); setError('')
    try {
      const value = await rpc('workspace.readFile', { path: target })
      setFile(value); setText(value.text); setDirty(false)
      setView('files')
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) } finally { setBusy(false) }
  }
  const save = useCallback(async () => {
    if (file === null || !dirty) return
    setBusy(true); setError('')
    try {
      await rpc('workspace.writeFile', { path: file.path, text, version: file.version })
      const value = await rpc('workspace.readFile', { path: file.path })
      setFile(value); setDirty(false)
      window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) } finally { setBusy(false) }
  }, [file, text, dirty])
  useEffect(() => {
    const listener = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); void save() }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [save])

  if (path === undefined) return h('div', { className: 'drw-edit-empty' }, t('edit.noWorkspace'))
  const rel = dir !== undefined && path !== undefined && dir.startsWith(path) ? dir.slice(path.length).replace(/^\//u, '') : ''
  return h('div', { className: 'drw-edit-panel' },
    h('div', { className: 'drw-edit-toolbar' },
      h('button', { type: 'button', className: `drw-edit-tab${view === 'files' ? ' is-active' : ''}`, onClick: () => setView('files') }, t('edit.files')),
      h('button', { type: 'button', className: `drw-edit-tab${view === 'graph' ? ' is-active' : ''}`, onClick: () => { setView('graph'); void reload() } }, t('edit.graph')),
      h('span', { className: 'drw-edit-spacer' }),
      dirty ? h('span', { className: 'drw-edit-dirty' }, t('edit.unsaved')) : null,
      h('button', { type: 'button', className: 'drw-mini-btn', disabled: busy || !dirty, onClick: () => void save() }, t('edit.save')),
      h('button', { type: 'button', className: 'drw-mini-btn', onClick: () => { void loadDir(dir); void reload() } }, '↻')),
    error ? h('div', { className: 'drw-edit-error' }, error) : null,
    view === 'graph' ? h('div', { className: 'drw-graph-view' },
      h('div', { className: 'drw-graph-side' },
        h('div', { className: 'drw-graph-title' }, `${t('edit.branch')} · ${info?.branch ?? '…'}`),
        (info?.branches ?? []).map(branch => h('div', { key: branch.name, className: `drw-graph-branch${branch.current ? ' is-current' : ''}` },
          h('span', null, branchLabel(branch)),
          h('span', { title: branch.name }, branch.name),
          branch.track ? h('span', { className: 'drw-graph-track' }, branch.track) : null))),
      h('pre', { className: 'drw-graph-log' }, info?.graph || (info?.repo === false ? info.error : t('edit.noGraph'))))
      : h('div', { className: 'drw-edit-body' },
        h('div', { className: 'drw-file-tree' },
          h('div', { className: 'drw-file-tree-path', title: dir }, `${rel || '.'}`),
          dir !== path ? h('button', { type: 'button', className: 'drw-file-row', onClick: () => { const parent = dir.slice(0, dir.lastIndexOf('/')); void loadDir(parent.length < (path?.length ?? 0) ? path : parent) } }, '..') : null,
          entries.map(entry => h('button', {
            type: 'button',
            key: entry.path,
            className: `drw-file-row${file?.path === entry.path ? ' is-current' : ''}`,
            onClick: () => entry.type === 'directory' ? void loadDir(entry.path) : void openFile(entry.path),
          }, h('span', { className: 'drw-file-glyph' }, fileIcon(entry.type)), entry.name))),
        h('div', { className: 'drw-editor-pane' },
          file === null ? h('div', { className: 'drw-edit-empty' }, t('edit.pickFile')) : h(Fragment, null,
            h('div', { className: 'drw-editor-path', title: file.path }, file.path),
            h('textarea', {
              className: 'drw-editor-text',
              spellCheck: false,
              value: text,
              onChange: event => { setText(event.target.value); setDirty(true) },
            })))))
}
