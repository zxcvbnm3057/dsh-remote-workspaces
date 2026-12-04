import { useEffect, useRef } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { remoteTooltip, shortContainerId, useSessionRemoteInfo } from '../../core/api.js'
import { ContainerIcon, TerminalIcon } from '../../components/ui.jsx'
import { workspaceIconMask } from '../workspace/workspace-icon.js'

export function SessionChip({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId)
  if (!info) return null
  const label = info.docker
    ? `${info.docker.containerName} · ${shortContainerId(info.docker.containerId)}`
    : (info.connection?.host ?? info.environment)
  return h(Fragment, null,
    h('span', { className: 'drw-chip', title: remoteTooltip(info, t) },
      h('span', { className: 'drw-chip-icon', 'aria-hidden': 'true' },
        info.docker ? h(ContainerIcon, { size: 12 }) : h(TerminalIcon, { size: 12 })),
      label))
}

export function RowBadge({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId)
  if (!info) return null
  return h(Fragment, null,
    h('span', {
      className: 'drw-row-icon',
      title: remoteTooltip(info, t),
      'aria-label': t('badge.rowLabel'),
  }, info.docker ? h(ContainerIcon, { size: 14 }) : h(TerminalIcon, { size: 14 })))
}

/** Environment-panel row showing the remote execution target and container id. */
export function EnvironmentRow({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId)
  if (!info) return null
  return h(Fragment, null,
    h('div', { className: 'drw-env-row', title: remoteTooltip(info, t) },
      h('span', { className: 'drw-env-icon', 'aria-hidden': 'true' }, info.docker ? h(ContainerIcon, { size: 15 }) : h(TerminalIcon, { size: 15 })),
      h('span', { className: 'drw-env-main' },
        h('span', { className: 'drw-env-title' }, info.remotePath),
        h('span', { className: 'drw-env-meta' }, `${info.connection?.user ?? ''}@${info.connection?.host ?? ''}`),
        info.docker
          ? h('span', { className: 'drw-env-meta' }, `${info.docker.containerName} · ${info.docker.containerId.slice(0, 12)}`)
          : null)))
}

/** Files-tab action chip: makes the remote path explicit beside the mirror view. */
export function FilesRemoteChip({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId)
  const ref = useRef(null)
  const displayPath = info === null
    ? ''
    : `${info.connection?.name ?? info.connection?.host ?? 'remote'}:${info.remotePath}`

  useEffect(() => {
    const page = ref.current?.closest('[data-files-page]')
    const path = page?.querySelector(':scope > div > [data-files-path]')
    if (path instanceof HTMLElement && displayPath !== '') {
      path.setAttribute('title', displayPath)
      path.setAttribute('aria-label', displayPath)
    }
  }, [displayPath])

  if (!info) return null
  const basename = info.remotePath.split('/').filter(Boolean).at(-1) ?? info.remotePath
  const css = [
    `[data-files-page]:has([data-files-remote="${sessionId}"]) > div > [data-files-path] { margin-right: auto; min-width: 0; max-width: 64%; }`,
    `[data-files-page]:has([data-files-remote="${sessionId}"]) > div > [data-files-path] > span { display: none; }`,
    `[data-files-page]:has([data-files-remote="${sessionId}"]) > div > [data-files-path]::before { content: ${JSON.stringify(displayPath)}; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-left: 18px; background: ${workspaceIconMask(info.docker ? 'docker' : 'ssh')} left center / 14px 14px no-repeat; font-size: 12px; color: var(--dsw-alias-label-primary); }`,
  ].join('\n')
  return h(Fragment, null,
    h('style', null, css),
    h('span', {
      ref,
      className: 'drw-chip',
      title: remoteTooltip(info, t),
      'data-files-remote': sessionId,
      'aria-label': `ssh ${info.connection?.name ?? basename}`,
    },
      h('span', { className: 'drw-chip-icon', 'aria-hidden': 'true' }, info.docker ? h(ContainerIcon, { size: 12 }) : h(TerminalIcon, { size: 12 })),
    ))
}
