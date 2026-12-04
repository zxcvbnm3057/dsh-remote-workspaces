import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { CommitGraph } from './CommitGraph.jsx'
import { workspacePath } from '../../core/workspace-path.js'
import { useGitInfo } from './use-git-info.js'
import { CloseIcon, CloudDownloadIcon, GlobeIcon, NetworkIcon, PlusIcon, RefreshIcon } from '../../components/ui.jsx'

function reachableCommits(commits, tips) {
  if (tips.length === 0) return commits
  const byHash = new Map(commits.map(commit => [commit.hash, commit]))
  const seen = new Set()
  const queue = [...tips]
  while (queue.length > 0) {
    const hash = queue.shift()
    if (seen.has(hash)) continue
    seen.add(hash)
    const commit = byHash.get(hash)
    if (commit === undefined) continue
    for (const parent of commit.parents) queue.push(parent)
  }
  return commits.filter(commit => seen.has(commit.hash))
}

function RemoteRow({ remote, path, t, onSaved }) {
  const [url, setUrl] = useState(remote.url)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const skipSave = useRef(false)
  useEffect(() => { setUrl(remote.url) }, [remote.url])
  const save = async () => {
    if (skipSave.current) { skipSave.current = false; return }
    if (busy || url === remote.url) return
    setBusy(true); setError('')
    try { await rpc('git.remote.set', { path, name: remote.name, url }); await onSaved() }
    catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { setBusy(false) }
  }
  return h('div', { className: 'drw-remote-table-row' },
    h('span', { className: 'drw-remote-name' }, remote.name),
    h('input', {
      className: 'drw-remote-url',
      value: url,
      disabled: busy,
      onChange: event => setUrl(event.target.value),
      onBlur: () => void save(),
      onKeyDown: event => {
        if (event.key === 'Escape') { skipSave.current = true; setUrl(remote.url); event.currentTarget.blur() }
        if (event.key === 'Enter') { event.currentTarget.blur() }
      },
    }),
    h('a', { className: 'drw-graph-remote-globe', href: url, target: '_blank', rel: 'noreferrer', title: t('scm.openRemote') }, h(GlobeIcon, { size: 13 })),
    error !== '' ? h('div', { className: 'drw-edit-error' }, error) : null)
}

function RemoteAddRow({ path, t, remotes, onAdded, onCancel }) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const nameRef = useRef(null)
  useEffect(() => { nameRef.current?.focus() }, [])
  const submit = async () => {
    if (busy) return
    const remoteName = name.trim()
    const remoteUrl = url.trim()
    if (!/^[A-Za-z0-9._-]+$/u.test(remoteName)) { setError(t('scm.remoteNameInvalid')); return }
    if (remoteUrl === '') { setError(t('scm.remoteUrlInvalid')); return }
    if (remotes.some(remote => remote.name === remoteName)) { setError(t('scm.remoteExists', { name: remoteName })); return }
    setBusy(true); setError('')
    try {
      await rpc('git.remote.set', { path, name: remoteName, url: remoteUrl })
      await onAdded(remoteName)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally { setBusy(false) }
  }
  const keyDown = event => {
    if (event.key === 'Escape') { event.preventDefault(); onCancel() }
    if (event.key === 'Enter') { event.preventDefault(); void submit() }
  }
  return h('div', { className: 'drw-remote-table-row drw-remote-add-row' },
    h('input', {
      ref: nameRef,
      className: 'drw-remote-name-input',
      value: name,
      disabled: busy,
      placeholder: t('scm.remoteNamePlaceholder'),
      onChange: event => setName(event.target.value),
      onKeyDown: keyDown,
    }),
    h('input', {
      className: 'drw-remote-url',
      value: url,
      disabled: busy,
      placeholder: t('scm.remoteUrlPlaceholder'),
      onChange: event => setUrl(event.target.value),
      onKeyDown: keyDown,
    }),
    h('button', {
      type: 'button',
      className: 'drw-remote-add-confirm',
      title: t('scm.addRemote'),
      disabled: busy || name.trim() === '' || url.trim() === '',
      onClick: () => void submit(),
    }, busy ? '…' : h(PlusIcon, { size: 14 })),
    error !== '' ? h('div', { className: 'drw-edit-error' }, error) : null)
}

/** Standalone commit-graph tab (not a sub-tab of the file editor). */
export function GitGraphPanel({ sessionId, sessions, t, openDiff }) {
  const path = workspacePath(sessions, sessionId)
  const { info, error, reload } = useGitInfo(path)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [showRemote, setShowRemote] = useState(true)
  const [branch, setBranch] = useState('')
  const [busy, setBusy] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [remoteOpen, setRemoteOpen] = useState(false)
  const [remotes, setRemotes] = useState([])
  const [remoteError, setRemoteError] = useState('')
  const [adding, setAdding] = useState(false)
  const search = useRef(null)

  useEffect(() => {
    const listener = event => {
      const withModifier = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()
      if (withModifier && ((event.altKey && event.shiftKey && key === 'p') || (!event.altKey && !event.shiftKey && key === 'f'))) {
        event.preventDefault()
        setSearchOpen(true)
        setTimeout(() => search.current?.focus(), 0)
      }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  const remoteNames = useMemo(() => {
    const known = remotes.map(remote => remote.name).filter(Boolean)
    return known.length > 0 ? known : ['origin']
  }, [remotes])
  const branches = useMemo(() => {
    const list = info?.branches ?? []
    const isRemote = entry => entry.kind === 'remote' || remoteNames.some(name => entry.name.startsWith(`${name}/`))
    return showRemote ? list : list.filter(entry => !isRemote(entry))
  }, [info, showRemote, remoteNames])
  const commits = useMemo(() => {
    let list = info?.commits ?? []
    if (branch !== '') {
      const tip = (info?.branches ?? []).filter(entry => entry.name === branch).map(entry => entry.hash).filter(Boolean)
      list = reachableCommits(list, tip)
    }
    const needle = query.trim().toLowerCase()
    if (needle !== '') list = list.filter(commit => `${commit.subject} ${commit.author} ${commit.hash}`.toLowerCase().includes(needle))
    return list
  }, [info, branch, query])
  const refreshRemotes = useCallback(async () => {
    if (path === undefined) return
    try {
      const list = await rpc('git.remotes', { path })
      setRemotes(Array.isArray(list) ? list : [])
    } catch (cause) { setRemoteError(cause instanceof Error ? cause.message : String(cause)) }
  }, [path])

  const openRemotes = async () => {
    setRemoteOpen(true); setRemoteError('')
    await refreshRemotes()
  }

  const completeAdd = async () => {
    setAdding(false)
    setRemoteError('')
    await Promise.all([refreshRemotes(), reload()])
    setShowRemote(true)
    window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
  }

  const fetch = async () => {
    if (busy) return
    setBusy(true); setFetchError('')
    try {
      await rpc('git.fetch', { path })
      await reload()
    } catch (cause) { setFetchError(cause instanceof Error ? cause.message : String(cause)) } finally { setBusy(false) }
  }
  if (path === undefined) return h('div', { className: 'drw-edit-empty' }, t('edit.noWorkspace'))
  return h('div', { className: 'drw-git-tab' },
    h('div', { className: 'drw-git-toolbar' },
      h('span', { className: 'drw-git-label' }, t('git.branches')),
      h('select', { className: 'drw-graph-select', value: branch, onChange: event => setBranch(event.target.value) },
        h('option', { value: '' }, t('git.showAll')),
        branches.map(entry => h('option', { key: entry.name, value: entry.name }, entry.name))),
      h('label', { className: 'drw-git-check' },
        h('input', { type: 'checkbox', checked: showRemote, onChange: event => setShowRemote(event.target.checked) }),
        t('git.showRemote')),
      h('span', { className: 'drw-edit-spacer' }),
      h('div', { className: 'drw-git-actions' },
        h('button', { type: 'button', className: 'drw-graph-control', title: t('scm.remotes'), onClick: () => { if (remoteOpen) { setRemoteOpen(false); setAdding(false) } else void openRemotes() } }, h(NetworkIcon, { size: 14 })),
        h('button', { type: 'button', className: 'drw-graph-control', title: t('git.fetch'), disabled: busy, onClick: () => void fetch() }, busy ? '…' : h(CloudDownloadIcon, { size: 14 })),
        h('button', { type: 'button', className: 'drw-graph-control', title: t('git.refresh'), onClick: () => void reload() }, h(RefreshIcon, { size: 14 })))),
    remoteOpen ? h('div', { className: 'drw-graph-remotes' },
      h('div', { className: 'drw-remote-table-head' }, h('span', null, t('scm.remoteName')), h('span', null, t('scm.remoteUrl'))),
      remotes.map(remote => h(RemoteRow, { key: remote.name, remote, path, t, onSaved: openRemotes })),
      remotes.length === 0 && !adding ? h('div', { className: 'drw-left-empty' }, t('scm.noRemotes')) : null,
      adding ? h(RemoteAddRow, { path, t, remotes, onAdded: completeAdd, onCancel: () => setAdding(false) }) : null,
      !adding ? h('button', {
        type: 'button',
        className: 'drw-remote-add-entry',
        onClick: () => { setRemoteError(''); setAdding(true) },
      }, h(PlusIcon, { size: 12 }), h('span', null, t('scm.addRemote'))) : null,
      remoteError !== '' ? h('div', { className: 'drw-edit-error' }, remoteError) : null) : null,
    searchOpen ? h('div', { className: 'drw-graph-search' },
      h('input', { ref: search, className: 'drw-search-input', placeholder: t('git.searchPlaceholder'), value: query, onChange: event => setQuery(event.target.value), onKeyDown: event => { if (event.key === 'Escape') setSearchOpen(false) } }),
      h('button', { type: 'button', className: 'drw-graph-control', onClick: () => setSearchOpen(false) }, h(CloseIcon, { size: 14 }))) : null,
    error || fetchError ? h('div', { className: 'drw-edit-error' }, error || fetchError) : null,
    h(CommitGraph, { commits, t, path, openDiff }))
}
