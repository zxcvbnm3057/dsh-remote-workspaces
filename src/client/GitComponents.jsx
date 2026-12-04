import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { h, Fragment } from './jsx.js'
import { rpc, sessionWorkingDirectory, useSessionRemoteInfo } from './api.js'
import { MonacoEditor } from './MonacoEditor.jsx'
import { FileTree } from './FileTree.jsx'
import { CommitGraph } from './CommitGraph.jsx'
import { FilePreview } from './FilePreview.jsx'
import { fileKind } from './file-kinds.js'

function workspacePath(sessions, sessionId) {
  const info = sessionWorkingDirectory(sessions, sessionId)
  return typeof info === 'string' && info.length > 0 ? info : undefined
}

function decodeSegment(value) {
  try { return decodeURIComponent(value) } catch { return value }
}

/** Decode a DSH `dsh-resource://file/...` address into a workspace-relative or absolute path. */
function parseFileAddress(address) {
  if (typeof address !== 'string' || !address.startsWith('dsh-resource://file/')) return null
  const body = address.slice('dsh-resource://file/'.length).split(/[?#]/u, 1)[0]
  const segments = body.split('/').map(decodeSegment)
  const kind = segments.shift()
  if (kind === 'absolute') {
    const unc = segments[0] === ''
    if (unc) segments.shift()
    return { absolute: true, path: `${unc ? '//' : '/'}${segments.join('/')}` }
  }
  if (kind === 'session') {
    const sessionId = segments.shift()
    return sessionId && segments.length > 0 ? { sessionId, relative: segments.join('/') } : null
  }
  return null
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
export function BranchSwitcher({ sessionId, sessions, t, openGraph }) {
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
      h('span', { className: 'drw-branch-sep', 'aria-hidden': 'true' }, '·'),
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
)) : null)
}

function fileIcon(type) { return type === 'directory' ? '▸' : '·' }

/** Right-sidebar editor and commit graph. */
export function RemoteEditPanel({ sessionId, sessions, t, useTabInfo }) {
  const path = workspacePath(sessions, sessionId)
  const navigation = (() => { try { return useTabInfo?.()?.tab?.navigation } catch { return undefined } })()
  const params = navigation?.params ?? {}
  const decoded = parseFileAddress(navigation?.address)
  const relativeRoot = workspacePath(sessions, decoded?.sessionId)
  const relative = decoded?.relative?.replace(/^\/+/, '')
  const normalizedRoot = typeof relativeRoot === 'string' ? relativeRoot.replace(/^\/+|\/+$/gu, '') : ''
  const relativeIsAbsolute = relative !== undefined
    && (relative === normalizedRoot || relative.startsWith(`${normalizedRoot}/`))
  const openPath = typeof params.openPath === 'string'
    ? params.openPath
    : decoded?.absolute
      ? decoded.path
      : relative !== undefined
        ? relativeIsAbsolute
          ? `/${relative}`
          : `${relativeRoot?.replace(/\/+$/u, '') ?? path}/${relative}`
        : undefined
  const [view, setView] = useState(params.view === 'graph' ? 'graph' : 'files')
  const [treeVersion, setTreeVersion] = useState(0)
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { info, reload } = useGitInfo(path)

  useEffect(() => {
    if (typeof openPath === 'string') void openFile(openPath)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPath])

  const openFile = async target => {
    setBusy(true); setError('')
    try {
      const info = await rpc('workspace.stat', { path: target })
      let kind = fileKind(target)
      if (kind === 'unknown') {
        try {
          const value = await rpc('workspace.readFile', { path: target })
          setFile({ ...value, kind: 'text', size: info?.size })
          setText(value.text)
          setDirty(false)
          setView('files')
          return
        } catch { kind = 'binary' }
      }
      if (kind === 'text') {
        const value = await rpc('workspace.readFile', { path: target })
        setFile({ ...value, kind, size: info?.size })
        setText(value.text)
      } else {
        setFile({ path: target, kind, size: info?.size, version: info?.version, text: '' })
        setText('')
      }
      setDirty(false)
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
  return h('div', { className: 'drw-edit-panel' },
    h('div', { className: 'drw-edit-toolbar' },
      h('button', { type: 'button', className: `drw-edit-tab${view === 'files' ? ' is-active' : ''}`, onClick: () => setView('files') }, t('edit.files')),
      h('button', { type: 'button', className: `drw-edit-tab${view === 'graph' ? ' is-active' : ''}`, onClick: () => { setView('graph'); void reload() } }, t('edit.graph')),
      h('span', { className: 'drw-edit-spacer' }),
      dirty ? h('span', { className: 'drw-edit-dirty' }, t('edit.unsaved')) : null,
      h('button', { type: 'button', className: 'drw-mini-btn', disabled: busy || !dirty || file?.kind !== 'text', onClick: () => void save() }, t('edit.save')),
      h('button', { type: 'button', className: 'drw-mini-btn', onClick: () => { setTreeVersion(value => value + 1); void reload() } }, '↻')),
    error ? h('div', { className: 'drw-edit-error' }, error) : null,
    view === 'graph' ? h(CommitGraph, {
      commits: info?.commits ?? [],
      branches: info?.branches ?? [],
      t,
    })
      : h('div', { className: 'drw-edit-body' },
        h(FileTree, {
          root: path,
          activePath: file?.path,
          onOpen: target => void openFile(target),
          refreshKey: treeVersion,
          t,
        }),
        h('div', { className: 'drw-editor-pane' },
          h('div', { className: 'drw-editor-path', title: file?.path ?? t('edit.pickFile') }, file?.path ?? t('edit.noFile')),
          file !== null && file.kind !== 'text'
            ? h(FilePreview, { path: file.path, kind: file.kind, size: file.size, t })
            : h(MonacoEditor, {
                key: file?.path ?? 'empty',
                path: file?.path,
                value: file === null ? '' : text,
                readOnly: file === null,
                onChange: value => { setText(value); setDirty(true) },
                onSave: () => void save(),
              }),
          file === null ? h('div', { className: 'drw-editor-empty-overlay' }, t('edit.pickFile')) : null)))
}
