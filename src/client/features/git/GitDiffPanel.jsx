import { useEffect, useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { MonacoDiffEditor } from '../files/MonacoDiffEditor.jsx'

/** A commit/file diff opened as its own sidebar tab. */
export function GitDiffPanel({ sessionId, sessions, t, useTabInfo }) {
  const tab = (() => { try { return useTabInfo?.()?.tab } catch { return undefined } })()
  const params = tab?.navigation?.params ?? {}
  const root = typeof params.path === 'string' ? params.path : undefined
  const file = typeof params.file === 'string' ? params.file : ''
  const hash = typeof params.hash === 'string' ? params.hash : ''
  const [diff, setDiff] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const mode = params.mode === 'working' ? 'working' : 'commit'
  useEffect(() => {
    if (root === undefined || file === '' || (mode === 'commit' && hash === '')) { setLoading(false); return }
    let active = true
    setLoading(true); setError('')
    const request = mode === 'working'
      ? rpc('git.diffWorking', { path: root, file, staged: params.staged === true })
      : rpc('git.diff', { path: root, hash, file })
    request.then(value => {
      if (active) setDiff(value)
    }).catch(cause => {
      if (active) setError(cause instanceof Error ? cause.message : String(cause))
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [root, file, hash, mode, params.staged])
  if (root === undefined) return h('div', { className: 'drw-edit-empty' }, t('edit.noWorkspace'))
  return h('div', { className: 'drw-diff-panel' },
    h('div', { className: 'drw-diff-header' },
      h('span', { className: 'drw-diff-file', title: file }, file),
      h('span', { className: 'drw-diff-hash' }, hash.slice(0, 7)),
      h('span', { className: 'drw-diff-label' }, t('git.diff'))),
    error ? h('div', { className: 'drw-edit-error' }, error) : null,
    loading
      ? h('div', { className: 'drw-search-empty' }, t('edit.loadingDiff'))
      : diff?.binary
        ? h('div', { className: 'drw-preview-binary' }, h('div', { className: 'drw-preview-title' }, t('edit.binaryDiff')))
        : h(MonacoDiffEditor, { path: file, original: diff?.oldText ?? '', modified: diff?.newText ?? '' }))
}
