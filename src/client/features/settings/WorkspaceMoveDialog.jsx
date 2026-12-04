import { useEffect, useMemo, useState } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { invalidateDescriptors, rpc } from '../../core/api.js'
import { Button as DshButton, Checkbox as DshCheckbox, Input as DshInput } from '@deepseek-ai/dsh-client-ui-primitives'
import { Callout, Field, Modal, Select, Spinner } from '../../components/ui.jsx'

function joinRemote(root, name) {
  const base = String(root ?? '').trim().replace(/\/+$/u, '')
  const segment = String(name ?? '').trim().replace(/^\/+|\/+$/gu, '')
  return base === '' || segment === '' ? '' : `${base}/${segment}`
}


/**
 * Move or copy a workspace between local and remote storage. The Host's
 * workspace.convert operation streams files with tar, clones ordinary
 * Sessions, and can remove the source registration/files for a move.
 */
export function WorkspaceMoveDialog({ open, initialWorkspaceId, descriptors, onClose, onDone, t }) {
  const [options, setOptions] = useState([])
  const [sourceId, setSourceId] = useState(initialWorkspaceId ?? '')
  const [targetPath, setTargetPath] = useState('')
  const [title, setTitle] = useState('')
  const [connectionId, setConnectionId] = useState(descriptors.connections?.[0]?.id ?? '')
  const [projectName, setProjectName] = useState('')
  const [pathTouched, setPathTouched] = useState(false)
  const [docker, setDocker] = useState(false)
  const [image, setImage] = useState(descriptors.images?.[0]?.image ?? 'python:3.14-bookworm')
  const [copyMode, setCopyMode] = useState(false)
  const [copySessions, setCopySessions] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const source = options.find(option => option.workspaceId === sourceId)
  const mode = source?.remote === true ? 'to-local' : 'to-remote'
  const connections = descriptors.connections ?? []
  const connection = useMemo(() => connections.find(entry => entry.id === connectionId), [connections, connectionId])
  const rootPath = String(connection?.rootPath ?? '').replace(/\/+$/u, '')
  const target = targetPath.trim()

  useEffect(() => {
    if (!open) return undefined
    let active = true
    setLoading(true)
    setError('')
    rpc('workspace.options').then(value => {
      if (!active) return
      setOptions(value)
      const preferred = initialWorkspaceId && value.some(entry => entry.workspaceId === initialWorkspaceId)
        ? initialWorkspaceId
        : value[0]?.workspaceId ?? ''
      setSourceId(preferred)
    }).catch(cause => {
      if (active) setError(cause instanceof Error ? cause.message : String(cause))
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [open, initialWorkspaceId])

  useEffect(() => {
    if (!open) return
    setTargetPath('')
    setTitle('')
    setProjectName('')
    setPathTouched(false)
    setCopyMode(false)
    setCopySessions(true)
    setDocker(false)
    setError('')
  }, [open, sourceId])

  useEffect(() => {
    if (!open || connections.length === 0) return
    if (!connections.some(entry => entry.id === connectionId)) setConnectionId(connections[0].id)
  }, [open, connections, connectionId])

  // Remote path stays derived from the connection root + project name until
  // the user edits the path field directly.
  useEffect(() => {
    if (!open || mode !== 'to-remote' || pathTouched || rootPath === '') return
    setTargetPath(projectName.trim() === '' ? rootPath : joinRemote(rootPath, projectName))
  }, [open, mode, rootPath, projectName, pathTouched])

  if (!open) return null
  const targetInsideRoot = mode !== 'to-remote'
    || (rootPath !== '' && target !== rootPath && target.startsWith(`${rootPath}/`))
  const canSubmit = source !== undefined
    && target.startsWith('/')
    && targetInsideRoot
    && (mode !== 'to-remote' || connectionId !== '')
    && !busy

  const submit = async () => {
    if (!canSubmit) {
      setError(mode === 'to-remote' && rootPath === ''
        ? t('settings.move.rootMissing')
        : mode === 'to-remote' && !targetInsideRoot
          ? t('settings.move.pathOutsideRoot', { root: rootPath })
          : target.startsWith('/') ? t('settings.convert.connectionRequired') : t('settings.convert.targetRequired'))
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await rpc('workspace.convert', {
        sourceWorkspaceId: source.workspaceId,
        mode,
        targetPath: target,
        connectionId: mode === 'to-remote' ? connectionId : undefined,
        docker: mode === 'to-remote' && docker ? { enabled: true, image, installTools: true } : undefined,
        title: title.trim() || undefined,
        copySessions,
        deleteSource: !copyMode,
        deleteSourceFiles: !copyMode,
        deleteSourceSessions: !copyMode,
      })
      invalidateDescriptors()
      onDone(result)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      setBusy(false)
    }
  }

  const footer = h(Fragment, null,
    h(DshButton, { variant: 'outline', onClick: onClose, disabled: busy }, t('common.cancel')),
    h(DshButton, { variant: 'primary', onClick: () => void submit(), disabled: !canSubmit }, busy ? h(Spinner) : null,
      mode === 'to-local' ? t('settings.move.runLocal') : t('settings.move.runRemote')))

  const connectionField = h(Field, { label: t('settings.convert.connection') },
    h(Select, {
      value: connectionId,
      disabled: busy,
      onChange: event => {
        setConnectionId(event.target.value)
        setPathTouched(false)
      },
    },
      h('option', { value: '' }, t('settings.convert.chooseConnection')),
      connections.map(entry => h('option', { key: entry.id, value: entry.id }, `${entry.name} · ${entry.user}@${entry.host}`))))

  return h(Modal, {
    open,
    width: 'md',
    title: t('settings.move.title'),
    description: t('settings.move.description'),
    closeLabel: t('common.close'),
    onClose: busy ? () => {} : onClose,
    footer,
  },
    loading ? h('div', { className: 'drw-note' }, h(Spinner, { label: t('common.loading') })) : null,
    h(Field, { label: t('settings.convert.source') },
      h(Select, { value: sourceId, disabled: busy, onChange: event => setSourceId(event.target.value) },
        h('option', { value: '' }, t('settings.convert.chooseSource')),
        options.map(option => h('option', { key: option.workspaceId, value: option.workspaceId },
          `${option.title} · ${option.remote ? t('settings.move.remote') : t('settings.move.local')} · ${option.path}`)))),
    source ? h('div', { className: 'drw-note' }, `${source.path}${source.sessionCount > 0 ? ` · ${t('settings.move.sessionCount', { count: source.sessionCount })}` : ''}`) : null,
    mode === 'to-remote'
      ? h(Fragment, null,
          connectionField,
          h('div', { className: 'drw-note' }, rootPath ? t('settings.move.rootHint', { root: rootPath }) : t('settings.move.rootMissing')),
          h(Field, { label: t('settings.move.projectName') },
            h(DshInput, {
              value: projectName,
              placeholder: source?.title ?? 'project',
              disabled: busy,
              onChange: event => {
                setProjectName(event.target.value)
                if (!pathTouched) {
                  setTargetPath(event.target.value.trim() === '' ? rootPath : joinRemote(rootPath, event.target.value))
                }
              },
            })),
          h(Field, { label: t('settings.convert.remotePath'), hint: t('settings.move.pathHint') },
            h(DshInput, {
              value: targetPath,
              placeholder: rootPath ? `${rootPath}/project` : '/home/user/project',
              disabled: busy,
              onChange: event => {
                setTargetPath(event.target.value)
                setPathTouched(true)
              },
            })))
      : h(Field, { label: t('settings.convert.localPath') },
          h(DshInput, {
            value: targetPath,
            placeholder: '/home/user/project',
            disabled: busy,
            onChange: event => setTargetPath(event.target.value),
          })),
    h(Field, { label: t('settings.convert.title') },
      h(DshInput, {
        value: title,
        placeholder: source?.title ?? t('settings.convert.titlePlaceholder'),
        disabled: busy,
        onChange: event => setTitle(event.target.value),
      })),
    mode === 'to-local'
      ? h(Callout, { tone: 'info', title: t('settings.convert.filesOnlyTitle') }, t('settings.convert.filesOnly'))
      : null,
    mode === 'to-remote'
      ? h(Fragment, null,
          h(DshCheckbox, { checked: docker, disabled: busy, label: t('settings.convert.docker'), onChange: setDocker }),
          docker ? h(Field, { label: t('settings.convert.image') }, h(DshInput, { value: image, disabled: busy, onChange: event => setImage(event.target.value) })) : null)
      : null,
    h(DshCheckbox, { checked: copyMode, disabled: busy, label: t('settings.move.copy'), onChange: setCopyMode }),
    h('div', { className: 'drw-note' }, copyMode ? t('settings.move.copyHint') : t('settings.move.moveHint')),
    h(DshCheckbox, {
      checked: copySessions,
      disabled: busy,
      label: copyMode ? t('settings.convert.copySessions') : t('settings.move.moveSessions'),
      onChange: setCopySessions,
    }),
    error ? h(Callout, { tone: 'error' }, error) : null)
}
