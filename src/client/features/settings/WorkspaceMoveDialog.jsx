import { useEffect, useMemo, useState } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { invalidateDescriptors, rpc } from '../../core/api.js'
import { Button as DshButton, Checkbox as DshCheckbox, Input as DshInput } from '@deepseek-ai/dsh-client-ui-primitives'
import { Callout, Field, Modal, Select, Spinner } from '../../components/ui.jsx'
import { alertDialog } from '../../core/dialogs.jsx'
import { beginMove, endMove } from '../workspace/move-pending.js'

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
  const [connectionId, setConnectionId] = useState(descriptors.connections?.[0]?.id ?? '')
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
  const defaultProject = String(source?.title ?? 'workspace').replace(/[\\/]+/gu, '-').trim() || 'workspace'
  const defaultTarget = mode === 'to-remote' && rootPath !== ''
    ? joinRemote(rootPath, defaultProject)
    : ''
  const hintTarget = mode === 'to-remote' ? (defaultTarget || '/home/user/project') : '/home/user/project'
  const resolvedTarget = target !== '' ? target : (mode === 'to-remote' ? defaultTarget : '')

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
    setCopyMode(false)
    setCopySessions(true)
    setDocker(false)
    setError('')
  }, [open, sourceId])

  useEffect(() => {
    if (!open || connections.length === 0) return
    if (!connections.some(entry => entry.id === connectionId)) setConnectionId(connections[0].id)
  }, [open, connections, connectionId])

  if (!open) return null
  const targetInsideRoot = mode !== 'to-remote'
    || (rootPath !== '' && resolvedTarget !== rootPath && resolvedTarget.startsWith(`${rootPath}/`))
  const canSubmit = source !== undefined
    && resolvedTarget.startsWith('/')
    && targetInsideRoot
    && (mode !== 'to-remote' || connectionId !== '')
    && !busy

  const submit = async () => {
    if (!canSubmit) {
      setError(mode === 'to-remote' && rootPath === ''
        ? t('settings.move.rootMissing')
        : mode === 'to-remote' && !targetInsideRoot
          ? t('settings.move.pathOutsideRoot', { root: rootPath })
          : resolvedTarget.startsWith('/') ? t('settings.convert.connectionRequired') : t('settings.convert.targetRequired'))
      return
    }
    setBusy(true)
    setError('')
    const token = beginMove(resolvedTarget)
    const operation = rpc('workspace.convert', {
      sourceWorkspaceId: source.workspaceId,
      mode,
      targetPath: resolvedTarget,
      connectionId: mode === 'to-remote' ? connectionId : undefined,
      docker: mode === 'to-remote' && docker ? { enabled: true, image, installTools: true } : undefined,
      copySessions,
      deleteSource: !copyMode,
      deleteSourceFiles: !copyMode,
      deleteSourceSessions: !copyMode,
    })
    // The target workspace is intentionally created early. Close the dialog
    // now and keep the target's New Session action guarded until this settles.
    onClose()
    try {
      const result = await operation
      invalidateDescriptors()
      onDone(result)
    } catch (cause) {
      await alertDialog({
        title: t('settings.move.failedTitle'),
        description: cause instanceof Error ? cause.message : String(cause),
        closeLabel: t('common.close'),
      })
    } finally {
      endMove(token)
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
      onChange: event => setConnectionId(event.target.value),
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
          h(Field, { label: t('settings.convert.remotePath'), hint: t('settings.move.pathHint') },
            h(DshInput, {
              value: targetPath,
              placeholder: hintTarget,
              disabled: busy,
              onKeyDown: event => {
                if (event.key !== 'Tab' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return
                if (targetPath.trim() !== '' || hintTarget === '') return
                event.preventDefault()
                setTargetPath(hintTarget)
              },
              onChange: event => setTargetPath(event.target.value),
            })))
      : h(Field, { label: t('settings.convert.localPath'), hint: t('settings.move.pathHint') },
          h(DshInput, {
            value: targetPath,
            placeholder: hintTarget,
            disabled: busy,
            onKeyDown: event => {
              if (event.key !== 'Tab' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return
              if (targetPath.trim() !== '' || hintTarget === '') return
              event.preventDefault()
              setTargetPath(hintTarget)
            },
            onChange: event => setTargetPath(event.target.value),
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
