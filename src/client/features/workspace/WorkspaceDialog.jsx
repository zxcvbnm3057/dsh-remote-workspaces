import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { rpc } from '../../core/api.js'
import {
  Button, Callout, Checkbox, Empty, Field, FolderIcon, Input, Modal, Select, Section, Spinner,
} from '../../components/ui.jsx'

const LAST_CONNECTION = 'dsh.remoteWorkspaces.lastConnection'

function DirectoryList({ entries, onOpen, t }) {
  if (entries.length === 0) return h(Empty, null, t('dialog.emptyDirectory'))
  return h('div', { className: 'drw-list' }, entries.map(entry =>
    h('button', {
      key: entry.path,
      type: 'button',
      className: 'drw-list-item',
      'data-hidden': entry.hidden ? 'true' : 'false',
      onClick: () => onOpen(entry.path),
    },
      h('span', { className: 'drw-list-icon', 'aria-hidden': 'true' }, h(FolderIcon, { size: 14 })),
      h('span', { className: 'drw-grow' }, entry.name))))
}

function boundedCrumbs(crumbs, root) {
  if (crumbs.length === 0 || root === undefined || root === '') return crumbs
  const normalized = String(root).replace(/\/+$/u, '') || '/'
  const index = crumbs.findIndex(crumb => String(crumb.path).replace(/\/+$/u, '') === normalized)
  if (index >= 0) return [{ name: normalized, path: normalized }, ...crumbs.slice(index + 1)]
  // The current path can be outside home. Merge the system-root levels into
  // the first top-level directory instead of exposing a clickable `/`.
  const fallback = crumbs[1] ?? crumbs[0]
  return fallback === undefined ? crumbs : [{ name: fallback.path, path: fallback.path }, ...crumbs.slice(2)]
}

function Crumbs({ crumbs, onOpen }) {
  return h('div', { className: 'drw-crumbs' }, crumbs.map((crumb, index) =>
    h('button', {
      key: crumb.path,
      type: 'button',
      className: 'drw-crumb',
      onClick: () => onOpen(crumb.path),
    }, (index === 0 ? '' : '/') + crumb.name)))
}

export function WorkspaceDialog({ open, busy, onPicked, onCancel, api, t }) {
  const [tab, setTab] = useState('local')
  const [error, setError] = useState('')
  const [local, setLocal] = useState({ listing: null, path: '', loading: false })
  const [remote, setRemote] = useState({ listing: null, path: '', loading: false })
  const [connections, setConnections] = useState([])
  const [images, setImages] = useState([])
  const [connectionId, setConnectionId] = useState('')
  const [dockerEnabled, setDockerEnabled] = useState(false)
  const [imageId, setImageId] = useState('python-3.14')
  const [customImage, setCustomImage] = useState('')
  const [containerName, setContainerName] = useState('')
  const [installTools, setInstallTools] = useState(true)
  const [newFolder, setNewFolder] = useState({ open: false, name: '' })
  const [phase, setPhase] = useState({ label: '', startedAt: 0 })
  const [seconds, setSeconds] = useState(0)
  const remoteRootRef = useRef('')

  remoteRootRef.current = remote.listing?.rootPath ?? ''
  const selectedImage = useMemo(() => images.find(image => image.id === imageId), [images, imageId])
  const effectiveImage = imageId === 'custom' ? customImage.trim() : selectedImage?.image ?? ''
  const locked = Boolean(busy) || phase.label !== ''

  const loadLocal = useCallback(async path => {
    setLocal(current => ({ ...current, loading: true }))
    setError('')
    try {
      const listing = await api.uiWorkspace.listDirectory(path || undefined)
      setLocal({ listing, path: listing.path, loading: false })
    } catch (cause) {
      setLocal(current => ({ ...current, loading: false }))
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [api])

  const loadRemote = useCallback(async (id, path) => {
    if (!id) return
    const root = remoteRootRef.current
    const next = path?.trim()
    if (next && root && next !== root && !next.startsWith(`${root}/`)) {
      setError(t('error.remotePathOutsideRoot', { root }))
      return
    }
    setRemote(current => ({ ...current, loading: true }))
    setError('')
    try {
      const listing = await rpc('browse', { connectionId: id, path: path || undefined })
      setRemote({ listing, path: listing.path, loading: false })
    } catch (cause) {
      setRemote(current => ({ ...current, loading: false }))
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [t])

  const selectConnection = useCallback(id => {
    setConnectionId(id)
    try { window.localStorage.setItem(LAST_CONNECTION, id) } catch { /* private mode */ }
    setRemote({ listing: null, path: '', loading: false })
    if (id) void loadRemote(id)
  }, [loadRemote])

  useEffect(() => {
    if (!open) return
    setError('')
    setTab('local')
    setPhase({ label: '', startedAt: 0 })
    setSeconds(0)
    setNewFolder({ open: false, name: '' })
    setLocal({ listing: null, path: '', loading: true })
    setRemote({ listing: null, path: '', loading: false })
    void loadLocal(undefined)
    void (async () => {
      try {
        const descriptors = await rpc('descriptors')
        setConnections(descriptors.connections ?? [])
        setImages(descriptors.images ?? [])
        let next = ''
        try { next = window.localStorage.getItem(LAST_CONNECTION) ?? '' } catch { /* private mode */ }
        if (!descriptors.connections?.some(connection => connection.id === next)) next = descriptors.connections?.[0]?.id ?? ''
        setConnectionId(next)
        if (next) await loadRemote(next)
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause))
      }
    })()
  }, [open, loadLocal, loadRemote])

  useEffect(() => {
    if (phase.label === '') return undefined
    const started = phase.startedAt
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 500)
    return () => window.clearInterval(timer)
  }, [phase])

  const close = useCallback(() => {
    if (locked) return
    onCancel()
  }, [locked, onCancel])

  const chooseLocal = useCallback(() => {
    const target = (local.path || local.listing?.path || '').trim()
    if (target) onPicked(target)
  }, [local, onPicked])

  const createRemote = useCallback(async () => {
    if (!connectionId) { setError(t('error.noConnection')); return }
    const target = remote.path.trim()
    if (!target.startsWith('/')) { setError(t('error.remotePath')); return }
    const root = remote.listing?.rootPath ?? ''
    if (root !== '' && (target === root || !target.startsWith(`${root}/`))) {
      setError(t('error.remotePathOutsideRoot', { root }))
      return
    }
    if (dockerEnabled && effectiveImage === '') { setError(t('error.imageRequired')); return }
    setError('')
    setPhase({ label: dockerEnabled ? t('dialog.creatingDocker') : t('dialog.creating'), startedAt: Date.now() })
    try {
      const created = await rpc('workspace.create', {
        connectionId,
        remotePath: target,
        createFolder: true,
        docker: dockerEnabled
          ? {
              enabled: true,
              image: effectiveImage,
              containerName: containerName.trim() || undefined,
              installTools,
              language: selectedImage?.language,
            }
          : { enabled: false },
      })
      setPhase({ label: '', startedAt: 0 })
      onPicked(created.path ?? created.remotePath)
    } catch (cause) {
      setPhase({ label: '', startedAt: 0 })
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [connectionId, remote, dockerEnabled, effectiveImage, containerName, installTools, selectedImage, onPicked, t])

  const makeFolder = useCallback(async () => {
    const name = newFolder.name.trim()
    if (name === '') return
    setError('')
    try {
      if (tab === 'local') {
        const created = await api.uiWorkspace.createDirectory(local.path || local.listing?.path || '', name)
        setNewFolder({ open: false, name: '' })
        await loadLocal(created)
      } else {
        const created = await rpc('mkdir', { connectionId, parent: remote.path, name })
        setNewFolder({ open: false, name: '' })
        await loadRemote(connectionId, created)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    }
  }, [newFolder, tab, local, remote, connectionId, api, loadLocal, loadRemote])

  if (!open) return null

  const active = tab === 'local' ? local : remote
  const localCrumbs = boundedCrumbs(local.listing?.crumbs ?? [], local.listing?.home)
  const folderRow = newFolder.open
    ? h('div', { className: 'drw-row' },
        h(Input, {
          autoFocus: true,
          value: newFolder.name,
          placeholder: t('dialog.folderName'),
          onChange: event => setNewFolder({ open: true, name: event.target.value }),
          onKeyDown: event => { if (event.key === 'Enter') void makeFolder() },
        }),
        h(Button, { variant: 'primary', size: 'sm', onClick: () => void makeFolder() }, t('common.create')),
        h(Button, { variant: 'ghost', size: 'sm', onClick: () => setNewFolder({ open: false, name: '' }) }, t('common.cancel')))
    : null

  const footer = h('div', { className: 'drw-native-dialog-footer' },
    h('div', { className: 'drw-note' },
      phase.label !== ''
        ? h(Spinner, { label: `${phase.label} · ${t('dialog.elapsed', { seconds })}` })
        : active.path || ''),
    h('div', { className: 'drw-row' },
      h(Button, { variant: 'ghost', disabled: locked, onClick: close }, t('common.cancel')),
      tab === 'local'
        ? h(Button, { variant: 'primary', disabled: locked || local.loading || local.listing === null, onClick: chooseLocal }, t('dialog.choose'))
        : h(Button, {
            variant: 'primary',
            busy: locked,
            disabled: locked || remote.loading || connectionId === '' || remote.path.trim() === ''
              || (remote.listing?.rootPath !== undefined
                && remote.path.trim().replace(/\/+$/u, '') === remote.listing.rootPath.replace(/\/+$/u, '')),
            onClick: () => void createRemote(),
          }, dockerEnabled ? t('dialog.createDocker') : t('dialog.create'))))

  const remoteSection = connections.length === 0
    ? h(Callout, { tone: 'info' }, t('dialog.remote.emptyConnections'))
    : h('div', { className: 'drw-row' },
        h(Field, { label: t('dialog.remote.connection'), className: 'drw-grow' },
          h(Select, {
            value: connectionId,
            onChange: event => selectConnection(event.target.value),
          }, connections.map(connection =>
            h('option', { key: connection.id, value: connection.id },
              `${connection.name} — ${connection.user}@${connection.host}:${connection.port}`)))),
        h('div', { className: 'drw-field', style: { justifyContent: 'flex-end' } },
          h('span', { className: 'drw-field-hint' }, t('dialog.remote.manageHint'))))

  const remoteCrumbs = remote.listing ? boundedCrumbs(remote.listing.crumbs, remote.listing.rootPath) : []

  return h(Modal, {
    open,
    width: 'lg',
    className: 'drw-workspace-dialog',
    title: t('dialog.title'),
    description: t('dialog.description'),
    closeLabel: t('common.close'),
    onClose: close,
    footer,
  },
    h('div', { className: 'drw-tabs', role: 'tablist' },
      h('button', { type: 'button', role: 'tab', className: 'drw-tab', 'aria-selected': tab === 'local', onClick: () => setTab('local') }, t('dialog.tab.local')),
      h('button', { type: 'button', role: 'tab', className: 'drw-tab', 'aria-selected': tab === 'remote', onClick: () => { setTab('remote'); if (connectionId && remote.listing === null) void loadRemote(connectionId) } }, t('dialog.tab.remote'))),
    h('div', { className: 'drw-dialog-body' },
      tab === 'local'
        ? h(Fragment, null,
            h('div', { className: 'drw-row' },
              h(Input, {
                value: local.path,
                placeholder: '/workspace',
                onChange: event => setLocal(current => ({ ...current, path: event.target.value })),
                onKeyDown: event => { if (event.key === 'Enter') void loadLocal(local.path) },
              }),
              h(Button, { onClick: () => void loadLocal(local.path) }, t('dialog.go')),
              h(Button, { onClick: () => setNewFolder({ open: true, name: '' }) }, t('dialog.newFolder'))),
            folderRow,
            local.listing ? h(Crumbs, { crumbs: localCrumbs, onOpen: path => void loadLocal(path) }) : null,
            local.loading ? h('div', { className: 'drw-note' }, h(Spinner, { label: t('common.loading') })) : null,
            local.listing ? h(DirectoryList, { entries: local.listing.entries, onOpen: path => void loadLocal(path), t }) : null,
            h('div', { className: 'drw-note' }, t('dialog.local.note')))
        : h(Fragment, null,
            remoteSection,
            h('div', { className: 'drw-row' },
              h(Input, {
                value: remote.path,
                placeholder: '/home/user/project',
                onChange: event => setRemote(current => ({ ...current, path: event.target.value })),
                onKeyDown: event => { if (event.key === 'Enter') void loadRemote(connectionId, remote.path) },
              }),
              h(Button, { disabled: !connectionId, onClick: () => void loadRemote(connectionId, remote.path) }, t('dialog.go')),
              h(Button, { disabled: !connectionId, onClick: () => setNewFolder({ open: true, name: '' }) }, t('dialog.newFolder'))),
            remote.listing?.rootPath ? h('div', { className: 'drw-note' }, t('dialog.remote.rootHint', { root: remote.listing.rootPath })) : null,
            folderRow,
            remote.listing ? h(Crumbs, { crumbs: remoteCrumbs ?? [], onOpen: path => void loadRemote(connectionId, path) }) : null,
            remote.loading ? h('div', { className: 'drw-note' }, h(Spinner, { label: t('common.loading') })) : null,
            remote.listing ? h(DirectoryList, { entries: remote.listing.entries, onOpen: path => void loadRemote(connectionId, path), t }) : null,
            h(Section, { title: t('dialog.docker.sectionTitle') },
              h(Checkbox, {
                label: t('dialog.docker.enable'),
                checked: dockerEnabled,
                onChange: event => setDockerEnabled(event.target.checked),
              }),
              dockerEnabled
                ? h(Fragment, null,
                    h('div', { className: 'drw-grid-2' },
                      h(Field, { label: t('dialog.docker.image') },
                        h(Select, { value: imageId, onChange: event => setImageId(event.target.value) },
                          images.map(image => h('option', { key: image.id, value: image.id }, `${image.label} — ${image.image}`)),
                          h('option', { value: 'custom' }, t('dialog.docker.customImage')))),
                      imageId === 'custom'
                        ? h(Field, { label: t('dialog.docker.customImage') },
                            h(Input, { value: customImage, placeholder: 'python:3.14-bookworm', onChange: event => setCustomImage(event.target.value) }))
                        : h(Field, { label: t('dialog.docker.containerName') },
                            h(Input, { value: containerName, placeholder: 'dsh-<hash>', onChange: event => setContainerName(event.target.value) }))),
                    selectedImage?.description ? h('div', { className: 'drw-note' }, selectedImage.description) : null,
                    h(Checkbox, {
                      label: t('dialog.docker.installTools'),
                      checked: installTools,
                      onChange: event => setInstallTools(event.target.checked),
                    }),
                    selectedImage?.language === 'python' ? h('div', { className: 'drw-note' }, t('dialog.docker.pythonNote')) : null,
                    h('div', { className: 'drw-note' }, t('dialog.docker.note')))
                : null),
            h('div', { className: 'drw-note' }, t('dialog.remote.note'))),
      error ? h(Callout, { tone: 'error' }, error) : null))
}
