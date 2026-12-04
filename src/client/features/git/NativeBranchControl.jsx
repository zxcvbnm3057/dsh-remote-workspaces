import { useEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { workspacePath } from '../../core/workspace-path.js'
import { useGitInfo } from './use-git-info.js'
import { alertDialog, confirmDialog, promptDialog } from '../../core/dialogs.jsx'
import { CheckIcon, PlusIcon } from '../../components/ui.jsx'

function remoteSlug(url) {
  return String(url ?? '')
    .replace(/^git@[^:]+:/u, '')
    .replace(/^https?:\/\/[^/]+\//u, '')
    .replace(/\.git$/u, '')
}

/**
 * Replaces DSH's native branch chip with an identical-looking control at the
 * composer tool row. When "New worktree" is checked the native chip is shown
 * instead, so the official worktree flow stays untouched.
 */
export function NativeBranchControl({ sessionId, sessions, t, variant = 'composer' }) {
  const path = workspacePath(sessions, sessionId)
  const { info, reload } = useGitInfo(path)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [fallbackAllowed, setFallbackAllowed] = useState(variant === 'composer')
  const [worktree, setWorktree] = useState(false)
  const [query, setQuery] = useState('')
  const [remotes, setRemotes] = useState([])
  const rootRef = useRef(null)
  const branches = info?.branches ?? []
  const remoteList = Array.isArray(info?.remotes) && info.remotes.length > 0 ? info.remotes : remotes
  const knownRemoteNames = [...new Set(remoteList.map(remote => remote.name))]
    .filter(name => typeof name === 'string' && name !== '')
  // Until the remote list arrives, treat `origin/*` as remote-tracking refs so
  // the first open of the menu never files them under local branches.
  const remoteNames = (knownRemoteNames.length > 0 ? knownRemoteNames : ['origin'])
    .sort((a, b) => b.length - a.length)
  const remoteNameOf = branch => {
    if (typeof branch.remote === 'string' && branch.remote !== '') return branch.remote
    const match = remoteNames.find(name => branch.name.startsWith(`${name}/`))
    if (match !== undefined) return match
    return branch.kind === 'remote' ? branch.name.split('/')[0] : undefined
  }
  const isRemoteBranch = branch => remoteNameOf(branch) !== undefined
  const visibleBranches = branches.filter(branch => !isRemoteBranch(branch) || !branch.name.endsWith('/HEAD'))

  useEffect(() => {
    const html = document.documentElement
    html.dataset.drwBranchControl = 'true'
    const sync = () => {
      const checkbox = [...document.querySelectorAll('input[type="checkbox"]')]
        .find(input => /New worktree|新建工作树/i.test(input.closest('label')?.innerText ?? input.parentElement?.innerText ?? ''))
      const checked = checkbox?.checked === true
      setWorktree(checked)
      html.dataset.drwWorktree = checked ? 'true' : 'false'
    }
    const native = document.querySelector('button[aria-label^="Current branch:"]')
    if (native instanceof HTMLElement) native.title = ''
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['checked'] })
    document.addEventListener('change', sync, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('change', sync, true)
      delete html.dataset.drwBranchControl
      delete html.dataset.drwWorktree
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const close = event => { if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false) }
    const escape = event => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', escape) }
  }, [open])

  useEffect(() => {
    if (!open || path === undefined) return
    rpc('git.remotes', { path }).then(setRemotes).catch(() => setRemotes([]))
    void reload()
  }, [open, path, reload])
  useEffect(() => { if (worktree) setOpen(false) }, [worktree])

  useEffect(() => {
    if (variant === 'composer') return undefined
    const check = () => {
      const primary = [...document.querySelectorAll('.drw-official-branch-clone:not(.drw-official-branch-header):not(.drw-official-branch-dock)')]
        .find(element => element.offsetParent !== null && getComputedStyle(element).display !== 'none')
      setFallbackAllowed(primary === undefined)
    }
    check()
    const timer = setInterval(check, 400)
    return () => clearInterval(timer)
  }, [variant])

  if (variant !== 'composer' && !fallbackAllowed) return null
  if (path === undefined || info?.repo !== true || worktree) return null
  const alertError = async cause => {
    await alertDialog({
      title: t('common.error'),
      description: cause instanceof Error ? cause.message : String(cause),
      closeLabel: t('common.close'),
    })
  }
  const act = async (operation, branch) => {
    setBusy(true)
    try {
      if (operation === 'switch') await rpc('git.switch', { path, branch })
      else if (operation === 'merge') await rpc('git.merge', { path, branch })
      else await rpc('git.rebase', { path, branch })
      setOpen(false)
      await reload()
      window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
    } catch (cause) { await alertError(cause) } finally { setBusy(false) }
  }
  const filtered = visibleBranches.filter(branch => query === '' || branch.name.toLowerCase().includes(query.toLowerCase()))
  const localBranches = filtered.filter(branch => !isRemoteBranch(branch))
  const remoteGroups = new Map()
  for (const remote of remoteList) remoteGroups.set(remote.name, { remote, branches: [] })
  for (const branch of filtered) {
    const name = remoteNameOf(branch)
    if (name === undefined) continue
    if (!remoteGroups.has(name)) remoteGroups.set(name, { remote: { name, url: '' }, branches: [] })
    remoteGroups.get(name).branches.push(branch)
  }
  const visibleRemoteGroups = [...remoteGroups.values()].filter(group => group.branches.length > 0 || query === '')
  const currentRemoteRef = branches.find(branch => branch.current)?.upstream ?? ''
  const createBranch = async name => {
    if (name === null || name.trim() === '') return
    setBusy(true)
    try { await rpc('git.createBranch', { path, name: name.trim(), checkout: true }); setOpen(false); setQuery(''); await reload(); window.dispatchEvent(new CustomEvent('dsh-remote-git-changed')) }
    catch (cause) { await alertError(cause) }
    finally { setBusy(false) }
  }
  const promptCreateBranch = async () => {
    const name = await promptDialog({
      title: t('scm.newBranch'),
      label: t('scm.newBranchPrompt'),
      confirmLabel: t('common.create'),
      cancelLabel: t('common.cancel'),
    })
    if (name !== null) await createBranch(name)
  }
  const createAuto = () => {
    const stamp = new Date().toISOString().replace(/[-:T]/gu, '').slice(0, 12)
    void createBranch(`branch-${stamp}`)
  }
  const fetchRemote = async () => {
    setBusy(true)
    try { await rpc('git.fetch', { path }); await reload(); setRemotes(await rpc('git.remotes', { path }).catch(() => remotes)) }
    catch (cause) { await alertError(cause) }
    finally { setBusy(false) }
  }
  const row = (branch, remoteView = false) => h('div', { key: branch.name, className: `drw-branch-menu-row${branch.current ? ' is-current' : ''}` },
    h('span', { className: 'drw-branch-row-icon', 'aria-hidden': 'true' }, h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 },
      h('circle', { cx: 4.5, cy: 3.5, r: 1.5 }), h('circle', { cx: 4.5, cy: 12.5, r: 1.5 }), h('circle', { cx: 11.5, cy: 6, r: 1.5 }), h('path', { d: 'M4.5 5v6M4.5 7.3c0-1.6 1.3-2.8 3-2.8h2.3' }))),
    h('button', { type: 'button', className: 'drw-branch-menu-branch', disabled: busy, onClick: () => void act('switch', branch.name) }, branch.name),
    branch.current ? h('span', { className: 'drw-branch-current-badge' }, t('scm.current')) : null,
    branch.current ? h('span', { className: 'drw-branch-check is-current' }, h(CheckIcon, { size: 13 })) : null,
    !branch.current && !remoteView ? h('span', { className: 'drw-branch-row-actions' },
      h('button', { type: 'button', className: 'drw-branch-menu-action', title: t('scm.rebase'), disabled: busy, onClick: () => { void confirmDialog({ title: t('scm.rebase'), description: t('scm.rebaseConfirm', { branch: branch.name }), confirmLabel: t('scm.rebase'), cancelLabel: t('common.cancel') }).then(ok => { if (ok) void act('rebase', branch.name) }) } }, '⤺'),
      h('button', { type: 'button', className: 'drw-branch-menu-action', title: t('scm.merge'), disabled: busy, onClick: () => { void confirmDialog({ title: t('scm.merge'), description: t('scm.mergeConfirm', { branch: branch.name }), confirmLabel: t('scm.merge'), cancelLabel: t('common.cancel') }).then(ok => { if (ok) void act('merge', branch.name) }) } }, '⇉')) : null,
    remoteView && !branch.current && branch.name === currentRemoteRef ? h('span', { className: 'drw-branch-check' }, h(CheckIcon, { size: 13 })) : null)
  return h('div', { ref: rootRef, className: `drw-official-branch-clone${variant === 'header' ? ' drw-official-branch-header' : variant === 'dock' ? ' drw-official-branch-dock' : ''}` },
    h('button', {
      type: 'button',
      className: 'drw-official-branch-button',
      onClick: () => setOpen(value => !value),
      disabled: busy,
      title: '',
    },
      h('svg', { className: 'drw-official-branch-icon', width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.35, strokeLinecap: 'round', 'aria-hidden': 'true' },
        h('circle', { cx: 4.5, cy: 3.5, r: 1.6 }), h('circle', { cx: 4.5, cy: 12.5, r: 1.6 }), h('circle', { cx: 11.5, cy: 6, r: 1.6 }),
        h('path', { d: 'M4.5 5.1v5.8M4.5 7.3c0-1.7 1.3-2.9 3.1-2.9h2.3' })),
      h('span', { className: 'drw-official-branch-name' }, info?.branch ?? '—'),
      h('span', { className: 'drw-official-branch-chevron' }, '▾')),
    open ? h('div', { className: 'drw-official-branch-menu' },
      h('div', { className: 'drw-branch-search' },
        h('svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': 'true' }, h('circle', { cx: 7, cy: 7, r: 4.2 }), h('path', { d: 'm10.2 10.2 3 3' })),
        h('input', { autoFocus: true, value: query, placeholder: t('scm.searchBranches'), onChange: event => setQuery(event.target.value) })),
      localBranches.length > 0 ? h('div', { className: 'drw-branch-section is-local' },
        localBranches.map(branch => row(branch, false))) : null,
      visibleRemoteGroups.map(group => h('div', { key: `remote:${group.remote.name}`, className: 'drw-branch-section' },
        h('div', { className: 'drw-branch-section-title' },
          h('span', null, `${t('scm.remote')} · ${group.remote.name}`),
          group.remote.url ? h('span', { className: 'drw-branch-remote-slug' }, remoteSlug(group.remote.url)) : null),
        group.branches.length > 0
          ? group.branches.map(branch => row(branch, true))
          : h('button', { type: 'button', className: 'drw-branch-fetch', disabled: busy, onClick: () => void fetchRemote() }, t('scm.fetchRemoteBranches')))),
      filtered.length === 0 ? h('div', { className: 'drw-crumb-empty' }, t('search.noResults')) : null,
      h('div', { className: 'drw-branch-new' },
        h('button', { type: 'button', className: 'drw-branch-new-main', onClick: () => void promptCreateBranch() }, h(PlusIcon, { size: 12 }), t('scm.newBranch')),
        h('button', { type: 'button', className: 'drw-branch-new-auto', onClick: createAuto }, t('scm.autoName')))) : null)
}
