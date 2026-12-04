import { useEffect, useState } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { invalidateDescriptors, rpc } from '../../core/api.js'
import { Button as DshButton, Checkbox as DshCheckbox } from '@deepseek-ai/dsh-client-ui-primitives'
import { Callout, Modal } from '../../components/ui.jsx'

/**
 * Delete one registered remote workspace. The default keeps the remote
 * directory and Sessions; the user can opt into permanently deleting the
 * workspace's Sessions, deleting its directory, and removing its Docker container.
 */
export function WorkspaceDeleteDialog({ open, record, onClose, onDone, t }) {
  const [deleteSessions, setDeleteSessions] = useState(false)
  const [deleteDirectory, setDeleteDirectory] = useState(false)
  const [removeContainer, setRemoveContainer] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setDeleteSessions(false)
    setDeleteDirectory(false)
    setRemoveContainer(false)
    setBusy(false)
    setError('')
  }, [open, record?.workspaceId])

  if (!open || record === undefined) return null
  const sessionCount = record.sessionCount ?? 0
  const remote = record.remote !== false
  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const result = await rpc('workspace.remove', {
        workspaceId: record.workspaceId,
        removeContainer,
        deleteSessions,
        deleteDirectory,
      })
      invalidateDescriptors()
      onDone(result, { deleteSessions })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      setBusy(false)
    }
  }

  const footer = h(Fragment, null,
    h(DshButton, { variant: 'outline', onClick: onClose, disabled: busy }, t('common.cancel')),
    h(DshButton, { variant: 'primary', onClick: () => void submit(), disabled: busy }, t('common.delete')))

  return h(Modal, {
    open,
    width: 'sm',
    tone: 'warning',
    title: t('settings.delete.title'),
    description: remote
      ? t('settings.delete.description', { title: record.title })
      : t('settings.delete.descriptionLocal', { title: record.title }),
    closeLabel: t('common.close'),
    onClose: busy ? () => {} : onClose,
    footer,
  },
    h('div', { className: 'drw-note drw-mono' }, record.remotePath),
    h(DshCheckbox, {
      checked: deleteSessions,
      disabled: busy,
      label: t('settings.delete.sessions', { count: sessionCount }),
      onChange: setDeleteSessions,
    }),
    deleteSessions ? h('div', { className: 'drw-note' }, t('settings.delete.sessionsWarning')) : null,
    h(DshCheckbox, {
      checked: deleteDirectory,
      disabled: busy,
      label: t('settings.delete.files'),
      onChange: setDeleteDirectory,
    }),
    remote && record.docker
      ? h(DshCheckbox, {
          checked: removeContainer,
          disabled: busy,
          label: t('settings.delete.container'),
          onChange: setRemoveContainer,
        })
      : null,
    deleteDirectory ? h(Callout, { tone: 'error' }, t('settings.delete.filesWarning')) : null,
    error ? h(Callout, { tone: 'error' }, error) : null)
}
