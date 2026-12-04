import { useEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { basename } from '../../core/path.js'
import { rpc } from '../../core/api.js'
import { CloseIcon, MoreIcon, ReplaceIcon } from '../../components/ui.jsx'

function keyOf(file, match) { return `${file}:${match.line}:${match.column}` }

function matcher(query, caseSensitive, wholeWord, regex) {
  const escaped = String(query).replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const body = wholeWord ? `\\b${regex ? query : escaped}\\b` : (regex ? query : escaped)
  try { return new RegExp(body, `g${caseSensitive ? '' : 'i'}u`) } catch { return undefined }
}

/** Workspace-wide content search and replace, grouped per file like VS Code. */
export function SearchPanel({ root, onOpen, onClose, t }) {
  const [query, setQuery] = useState('')
  const [replacement, setReplacement] = useState('')
  const [include, setInclude] = useState('')
  const [exclude, setExclude] = useState('')
  const [replaceOpen, setReplaceOpen] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [preserveCase, setPreserveCase] = useState(false)
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [wholeWord, setWholeWord] = useState(false)
  const [regex, setRegex] = useState(false)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [collapsed, setCollapsed] = useState(() => new Set())
  const [excluded, setExcluded] = useState(() => new Map())
  const input = useRef(null)
  const options = { path: root, query, include, exclude, caseSensitive, wholeWord, regex }
  const run = async () => {
    if (query.trim() === '' || busy) return
    setBusy(true); setError(''); setExcluded(new Map())
    try { setResult(await rpc('workspace.search', options)) }
    catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { setBusy(false) }
  }
  const replaceAll = async () => {
    if (query.trim() === '' || busy) return
    setBusy(true); setError('')
    try {
      await rpc('workspace.replace', { ...options, replacement, preserveCase, excluded: [...excluded.values()] })
      setResult(await rpc('workspace.search', options))
      setExcluded(new Map())
      window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
    finally { setBusy(false) }
  }
  useEffect(() => {
    const focus = () => { input.current?.focus(); input.current?.select() }
    window.addEventListener('dsh-remote-focus-search', focus)
    focus()
    return () => window.removeEventListener('dsh-remote-focus-search', focus)
  }, [])
  useEffect(() => {
    const listener = event => {
      const action = event.detail?.action
      if (action === 'clear') { setQuery(''); setResult(null); setExcluded(new Map()) }
      else if (action === 'collapse') setCollapsed(new Set(result?.files.map(file => file.path) ?? []))
      else if (action === 'replace') setReplaceOpen(value => !value)
    }
    window.addEventListener('dsh-remote-search-action', listener)
    return () => window.removeEventListener('dsh-remote-search-action', listener)
  })
  const toggleFile = path => setCollapsed(current => {
    const next = new Set(current)
    if (next.has(path)) next.delete(path); else next.add(path)
    return next
  })
  const visibleFiles = (result?.files ?? []).map(file => ({
    ...file,
    matches: file.matches.filter(match => !excluded.has(keyOf(file.path, match))),
  })).filter(file => file.matches.length > 0)
  const first = visibleFiles[0]?.matches[0]
  const previewFile = first === undefined ? undefined : visibleFiles[0]
  const pattern = matcher(query, caseSensitive, wholeWord, regex)
  const previewAfter = previewFile !== undefined && pattern !== undefined ? previewFile.matches[0].text.replace(pattern, replacement) : ''
  return h('div', { className: 'drw-search-panel' },
    h('div', { className: 'drw-search-field' },
      h('input', {
        ref: input,
        className: 'drw-search-input',
        placeholder: t('search.placeholder'),
        value: query,
        onChange: event => setQuery(event.target.value),
        onKeyDown: event => { if (event.key === 'Enter') void run(); if (event.key === 'Escape') onClose() },
      }),
      h('div', { className: 'drw-search-inline-toggles' },
        h('button', { type: 'button', className: `drw-toggle${caseSensitive ? ' is-on' : ''}`, title: t('search.caseSensitive'), onClick: () => setCaseSensitive(value => !value) }, 'Aa'),
        h('button', { type: 'button', className: `drw-toggle${wholeWord ? ' is-on' : ''}`, title: t('search.wholeWord'), onClick: () => setWholeWord(value => !value) }, 'ab'),
        h('button', { type: 'button', className: `drw-toggle${regex ? ' is-on' : ''}`, title: t('search.regex'), onClick: () => setRegex(value => !value) }, '.*'))),
    replaceOpen ? h('div', { className: 'drw-search-field is-replace' },
      h('input', { className: 'drw-search-input', placeholder: t('search.replace'), value: replacement, onChange: event => setReplacement(event.target.value), onKeyDown: event => { if (event.key === 'Enter') void replaceAll() } }),
      h('button', { type: 'button', className: `drw-toggle${preserveCase ? ' is-on' : ''}`, title: t('search.preserveCase'), onClick: () => setPreserveCase(value => !value) }, 'AB'),
      h('button', { type: 'button', className: 'drw-icon-btn', title: t('search.replaceAll'), disabled: busy || replacement === '', onClick: () => void replaceAll() }, h(ReplaceIcon, { size: 14 }))) : null,
    replaceOpen && replacement !== '' && previewFile !== undefined ? h('div', { className: 'drw-search-preview' },
      h('div', { className: 'drw-search-preview-line is-before' }, h('span', null, '-'), previewFile.matches[0].text),
      h('div', { className: 'drw-search-preview-line is-after' }, h('span', null, '+'), previewAfter)) : null,
    h('div', { className: 'drw-search-filter-toggle-row' },
      h('button', { type: 'button', className: 'drw-search-dots', title: t('search.filters'), onClick: () => setFiltersOpen(value => !value) }, h(MoreIcon, { size: 14 }))),
    filtersOpen ? h('div', { className: 'drw-search-filter-block' },
      h('label', null, t('search.includeLabel')),
      h('input', { className: 'drw-search-filter-input', placeholder: t('search.includePlaceholder'), value: include, onChange: event => setInclude(event.target.value) }),
      h('label', null, t('search.excludeLabel')),
      h('input', { className: 'drw-search-filter-input', placeholder: t('search.exclude'), value: exclude, onChange: event => setExclude(event.target.value) })) : null,
    error ? h('div', { className: 'drw-edit-error' }, error) : null,
    h('div', { className: 'drw-search-results' },
      result === null
        ? h('div', { className: 'drw-search-empty' }, t('search.hint'))
        : visibleFiles.length === 0
          ? h('div', { className: 'drw-search-empty' }, t('search.noResults'))
          : visibleFiles.map(file => h('div', { key: file.path, className: 'drw-search-file' },
              h('button', { type: 'button', className: 'drw-search-file-name', title: file.path, onClick: () => toggleFile(file.path) },
                h('span', null, collapsed.has(file.path) ? '▸' : '▾'), basename(file.path), h('span', null, file.path)),
              collapsed.has(file.path) ? null : file.matches.map(match => {
                const key = keyOf(file.path, match)
                return h('div', { key, className: 'drw-search-match-row' },
                  h('button', { type: 'button', className: 'drw-search-match', onClick: () => onOpen(file.path, match.line, match.column) },
                    h('span', { className: 'drw-search-line' }, String(match.line)),
                    h('span', { className: 'drw-search-text' }, match.text)),
                  h('button', { type: 'button', className: 'drw-search-dismiss', title: t('search.dismissResult'), onClick: () => setExcluded(current => new Map(current).set(key, { path: file.path, line: match.line, column: match.column })) }, h(CloseIcon, { size: 12 })))
              }))),
      result?.truncated ? h('div', { className: 'drw-search-empty' }, t('search.truncated')) : null))
}
