import { useState } from 'react'
import { h } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import { BranchIcon, GlobeIcon } from '../../components/ui.jsx'

const COLORS = ['#4f8cff', '#d6a54a', '#35c46a', '#c586c0', '#e06c75', '#56b6c2', '#e5c07b', '#98c379']
const ROW = 30
const LANE = 16
const DETAIL = 238

function parseRefs(value) {
  return String(value ?? '')
    .trim()
    .replace(/^\(|\)$/gu, '')
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)
    .map(part => {
      if (part.startsWith('HEAD -> ')) return { kind: 'branch', label: part.slice(8), head: true }
      if (part.startsWith('tag: ')) return { kind: 'tag', label: part.slice(5) }
      if (part.startsWith('origin/')) return { kind: 'remote', label: part }
      return { kind: 'branch', label: part }
    })
}

function layout(commits) {
  const assigned = new Map()
  const rows = []
  let maxLane = 0
  for (const commit of commits) {
    let lane = assigned.get(commit.hash)
    if (lane === undefined) {
      lane = 0
      while ([...assigned.values()].includes(lane)) lane += 1
      assigned.set(commit.hash, lane)
    }
    maxLane = Math.max(maxLane, lane)
    for (const [index, parent] of commit.parents.entries()) {
      if (assigned.has(parent)) continue
      if (index === 0) assigned.set(parent, lane)
      else {
        let next = 0
        while ([...assigned.values()].includes(next)) next += 1
        assigned.set(parent, next)
        maxLane = Math.max(maxLane, next)
      }
    }
    rows.push({ ...commit, lane })
  }
  return { rows, maxLane }
}

function laneColor(lane) { return COLORS[lane % COLORS.length] }

/** vscode-git-graph-style table; a row expands inline into commit details. */
export function CommitGraph({ commits, t, path, openDiff }) {
  const rows = Array.isArray(commits) ? commits : []
  const { rows: laid, maxLane } = layout(rows)
  const [expanded, setExpanded] = useState(null)
  const [details, setDetails] = useState({})
  const [loading, setLoading] = useState({})
  const [errors, setErrors] = useState({})
  const graphWidth = Math.max(46, (maxLane + 1) * LANE + 18)
  const detailIndex = laid.findIndex(row => row.hash === expanded)
  const topOf = index => index * ROW + (detailIndex !== -1 && index > detailIndex ? DETAIL : 0)
  const height = laid.length * ROW + (detailIndex === -1 ? 0 : DETAIL)
  const paths = []
  for (const [index, row] of laid.entries()) {
    const x1 = 12 + row.lane * LANE
    const y1 = topOf(index) + ROW / 2
    for (const parent of row.parents) {
      const parentIndex = laid.findIndex(candidate => candidate.hash === parent)
      if (parentIndex === -1) continue
      const parentRow = laid[parentIndex]
      const x2 = 12 + parentRow.lane * LANE
      const y2 = topOf(parentIndex) + ROW / 2
      paths.push({ key: `${row.hash}-${parent}`, d: `M${x1},${y1} C${x1},${y1 + ROW / 2} ${x2},${y2 - ROW / 2} ${x2},${y2}`, color: laneColor(row.lane) })
    }
  }
  const toggle = async row => {
    if (expanded === row.hash) { setExpanded(null); return }
    setExpanded(row.hash)
    if (details[row.hash] !== undefined) return
    setLoading(value => ({ ...value, [row.hash]: true }))
    try {
      const detail = await rpc('git.commit', { path, hash: row.hash })
      setDetails(value => ({ ...value, [row.hash]: detail }))
    } catch (cause) {
      setErrors(value => ({ ...value, [row.hash]: cause instanceof Error ? cause.message : String(cause) }))
    } finally {
      setLoading(value => ({ ...value, [row.hash]: false }))
    }
  }
  const columns = `${graphWidth}px minmax(180px, 1fr) minmax(84px, 104px) minmax(76px, 88px) minmax(68px, 80px)`
  const contentMinWidth = graphWidth + 408
  return h('div', { className: 'drw-graph-table', role: 'table' },
    h('div', { className: 'drw-graph-scroll' },
      h('div', { className: 'drw-graph-header', style: { gridTemplateColumns: columns, minWidth: `${contentMinWidth}px` }, role: 'row' },
        h('span', null, t('git.graphColumn')), h('span', null, t('git.description')), h('span', null, t('git.date')), h('span', null, t('git.author')), h('span', null, t('git.commit'))),
      h('div', { className: 'drw-graph-body', style: { height: `${Math.max(ROW, height)}px`, minWidth: `${contentMinWidth}px` } },
        h('svg', { className: 'drw-commit-svg', width: graphWidth, height: Math.max(ROW, height), viewBox: `0 0 ${graphWidth} ${Math.max(ROW, height)}`, 'aria-hidden': 'true' },
          paths.map(path => h('path', { key: path.key, d: path.d, fill: 'none', stroke: path.color, strokeWidth: 2, opacity: .92 })),
          laid.map((row, index) => h('circle', { key: row.hash, cx: 12 + row.lane * LANE, cy: topOf(index) + ROW / 2, r: 4.5, fill: laneColor(row.lane), stroke: 'var(--dsw-alias-bg-layer-1)', strokeWidth: 1.5 }))),
        laid.map((row, index) => h('div', { key: row.hash },
          h('div', {
            className: `drw-commit-row${expanded === row.hash ? ' is-expanded' : ''}`,
            style: { gridTemplateColumns: columns },
            role: 'button',
            tabIndex: 0,
            'aria-expanded': expanded === row.hash,
            onClick: () => void toggle(row),
            onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void toggle(row) } },
          },
            h('span', { className: 'drw-commit-graph-cell' }),
            h('div', { className: 'drw-commit-desc' },
              parseRefs(row.refs).slice(0, 2).map((ref, refIndex) => h('span', { key: `${row.hash}-${refIndex}`, className: `drw-ref drw-ref-${ref.kind}${ref.head ? ' is-head' : ''}` },
                h('span', { className: 'drw-ref-icon', 'aria-hidden': 'true' }, ref.kind === 'remote' ? h(GlobeIcon, { size: 10 }) : h(BranchIcon, { size: 10 })),
                ref.label)),
              parseRefs(row.refs).length > 2 ? h('span', { className: 'drw-ref drw-ref-more', title: parseRefs(row.refs).slice(2).map(ref => ref.label).join(', ') }, `+${parseRefs(row.refs).length - 2}`) : null,
              h('span', { className: 'drw-commit-subject', title: row.subject }, row.subject)),
            h('span', { className: 'drw-commit-date' }, row.date),
            h('span', { className: 'drw-commit-author' }, row.author),
            h('span', { className: 'drw-commit-hash' }, row.hash.slice(0, 7))),
          expanded === row.hash ? h(CommitDetail, { detail: details[row.hash], loading: loading[row.hash] === true, error: errors[row.hash], t, onOpenDiff: file => openDiff?.(path, row.hash, file), onClose: () => setExpanded(null) }) : null)))))
}

function buildFileTree(files) {
  const root = { children: new Map() }
  for (const file of files ?? []) {
    const segments = String(file.path).split('/').filter(Boolean)
    let node = root
    for (const [index, segment] of segments.entries()) {
      const last = index === segments.length - 1
      if (!node.children.has(segment)) node.children.set(segment, { name: segment, type: last ? 'file' : 'directory', children: new Map(), file: last ? file : undefined })
      node = node.children.get(segment)
    }
  }
  return root
}

function FileTree({ node, depth, collapsed, setCollapsed, onOpenDiff, t }) {
  return [...node.children.values()].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'directory' ? -1 : 1).map(child => {
    const path = child.file?.path ?? child.name
    const open = !collapsed.has(path)
    if (child.type === 'directory') {
      return h('div', { key: path, className: 'drw-detail-tree-node' },
        h('button', { type: 'button', className: 'drw-detail-tree-row is-dir', style: { paddingLeft: `${depth * 13 + 3}px` }, onClick: () => setCollapsed(current => { const next = new Set(current); if (next.has(path)) next.delete(path); else next.add(path); return next }) },
          h('span', { className: `drw-tree-chevron${open ? ' is-open' : ''}`, 'aria-hidden': 'true' }, '›'),
          h('span', { className: 'drw-detail-tree-icon' }, '▸'), child.name),
        open ? h(FileTree, { node: child, depth: depth + 1, collapsed, setCollapsed, onOpenDiff, t }) : null)
    }
    return h('button', { key: path, type: 'button', className: 'drw-detail-tree-row is-file', style: { paddingLeft: `${depth * 13 + 20}px` }, title: child.file?.path, onClick: () => onOpenDiff?.(child.file?.path) },
      h('span', { className: 'drw-detail-tree-icon' }, '▤'),
      h('span', { className: 'drw-detail-tree-name' }, child.name),
      h('span', { className: `drw-detail-status is-${String(child.file?.status ?? 'M').toLowerCase()}` }, child.file?.status ?? 'M'),
      h('span', { className: 'drw-detail-counts' }, child.file?.additions > 0 ? h('span', { className: 'is-add' }, `+${child.file.additions}`) : null, child.file?.deletions > 0 ? h('span', { className: 'is-del' }, `-${child.file.deletions}`) : null))
  })
}

function CommitDetail({ detail, loading, error, t, onOpenDiff, onClose }) {
  const [collapsed, setCollapsed] = useState(() => new Set())
  return h('div', { className: 'drw-commit-detail' },
    h('div', { className: 'drw-commit-detail-main' },
      error ? h('div', { className: 'drw-edit-error' }, error) : null,
      loading && detail === undefined ? h('div', { className: 'drw-search-empty' }, t('edit.loadingDetails')) : null,
      detail !== undefined ? h('div', { className: 'drw-commit-detail-meta' },
        h('dl', null,
          h('dt', null, t('git.commit')), h('dd', null, detail.hash),
          h('dt', null, t('git.parents')), h('dd', null, detail.parents.length > 0 ? detail.parents.map(hash => h('button', { key: hash, type: 'button', className: 'drw-detail-link' }, hash.slice(0, 7))) : '—'),
          h('dt', null, t('git.author')), h('dd', null, `${detail.author} <${detail.email}>`),
          h('dt', null, t('git.committer')), h('dd', null, `${detail.committer} <${detail.committerEmail}>`),
          h('dt', null, t('git.date')), h('dd', null, detail.committedAt),
          h('dt', null, t('git.message')), h('dd', { className: 'drw-detail-message' }, detail.message))) : null),
    h('div', { className: 'drw-commit-detail-files' },
      h('div', { className: 'drw-detail-files-title' }, t('git.changedFiles'), detail?.files?.length ? ` (${detail.files.length})` : ''),
      detail?.files?.length ? h(FileTree, { node: buildFileTree(detail.files), depth: 0, collapsed, setCollapsed, onOpenDiff, t }) : h('div', { className: 'drw-search-empty' }, t('git.noFiles'))),
    h('button', { type: 'button', className: 'drw-detail-close', title: t('edit.close'), onClick: onClose }, '×'))
}
