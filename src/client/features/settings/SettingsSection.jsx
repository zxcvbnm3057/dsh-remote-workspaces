import { useCallback, useEffect, useState } from 'react'
import { h, Fragment } from '../../core/jsx.js'
import { invalidateDescriptors, rpc, useDescriptors } from '../../core/api.js'
import { confirmDialog } from '../../core/dialogs.jsx'
import {
  Button, Callout, Checkbox, Empty, PlusIcon, Section, Spinner, Styles,
} from '../../components/ui.jsx'
import { ConnectionForm } from './ConnectionForm.jsx'
import { GitProviderForm } from './GitProviderForm.jsx'
import { WorkspaceDeleteDialog } from './WorkspaceDeleteDialog.jsx'

export function SettingsSection({ t }) {
  const descriptors = useDescriptors()
  const connections = descriptors.connections ?? []
  const workspaces = descriptors.workspaces ?? []
  const gitProviders = descriptors.gitProviders ?? []
  const [editor, setEditor] = useState(null)
  const [busy, setBusy] = useState(false)
  const [testingId, setTestingId] = useState('')
  const [feedback, setFeedback] = useState({})
  const [notice, setNotice] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [providerEditor, setProviderEditor] = useState(null)
  const [error, setError] = useState('')
  const [gitIntercept, setGitIntercept] = useState(false)

  const reload = useCallback(async () => {
    invalidateDescriptors()
  }, [])

  const showError = useCallback(cause => {
    setError(cause instanceof Error ? cause.message : String(cause))
  }, [])

  useEffect(() => { invalidateDescriptors() }, [])
  useEffect(() => {
    rpc('git.intercept', {}).then(value => setGitIntercept(value?.enabled === true)).catch(() => {})
  }, [])
  const toggleGitIntercept = useCallback(async enabled => {
    setGitIntercept(enabled)
    try { const value = await rpc('git.intercept', { enabled }); setGitIntercept(value?.enabled === true) }
    catch (cause) { showError(cause) }
  }, [showError])

  const test = useCallback(async connection => {
    setTestingId(connection.id)
    setError('')
    try {
      const result = await rpc('connection.test', { id: connection.id })
      setFeedback(current => ({
        ...current,
        [connection.id]: {
          kind: 'success',
          text: result.docker
            ? t('settings.connections.readyDocker', { docker: result.docker })
            : t('settings.connections.ready', { latency: result.latencyMs ?? 0 }),
        },
      }))
      invalidateDescriptors()
    } catch (cause) {
      setFeedback(current => ({
        ...current,
        [connection.id]: { kind: 'error', text: `${t('settings.connections.failed')}: ${cause instanceof Error ? cause.message : String(cause)}` },
      }))
    } finally {
      setTestingId('')
    }
  }, [t])

  const save = useCallback(async () => {
    if (!editor) return
    setBusy(true)
    setError('')
    try {
      const saved = await rpc('connection.save', {
        id: editor.id,
        name: editor.name,
        host: editor.host,
        port: Number(editor.port || 22),
        user: editor.user,
        authType: editor.authType,
        keyPath: editor.keyPath,
        rootPath: editor.rootPath,
        rootPathManual: editor.rootTouched === true,
        secret: editor.secret || undefined,
      })
      setEditor(null)
      setNotice({ tone: 'success', text: `${saved.name} · ${t('settings.connections.saved')}` })
      invalidateDescriptors()
    } catch (cause) {
      showError(cause)
    } finally {
      setBusy(false)
    }
  }, [editor, showError, t])

  const confirmRemove = useCallback(async ({ title, action, success }) => {
    const confirmed = await confirmDialog({
      title,
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
    })
    if (!confirmed) return
    setBusy(true)
    setError('')
    try {
      await action()
      setNotice({ tone: 'success', text: success })
      invalidateDescriptors()
    } catch (cause) {
      showError(cause)
    } finally {
      setBusy(false)
    }
  }, [showError, t])

  const removeConnection = useCallback(connection => confirmRemove({
    title: t('settings.connections.deleteConfirm', { name: connection.name }),
    action: () => rpc('connection.remove', { id: connection.id }),
    success: connection.name,
  }), [confirmRemove, t])

  const saveProvider = useCallback(async () => {
    if (!providerEditor) return
    setBusy(true)
    setError('')
    try {
      const saved = await rpc('gitProvider.save', {
        id: providerEditor.id,
        name: providerEditor.name,
        kind: providerEditor.kind,
        host: providerEditor.host,
        username: providerEditor.username,
        token: providerEditor.token || undefined,
      })
      setProviderEditor(null)
      setNotice({ tone: 'success', text: `${saved.name} · ${t('settings.git.saved')}` })
      invalidateDescriptors()
    } catch (cause) {
      showError(cause)
    } finally {
      setBusy(false)
    }
  }, [providerEditor, showError, t])

  const removeProvider = useCallback(provider => confirmRemove({
    title: t('settings.git.deleteConfirm', { name: provider.name }),
    action: () => rpc('gitProvider.remove', { id: provider.id }),
    success: provider.name,
  }), [confirmRemove, t])

  const connectionRows = connections.length === 0
    ? h(Empty, null, t('settings.connections.empty'))
    : h('div', null, connections.map(connection => {
        const state = feedback[connection.id]
        return h('div', { key: connection.id, className: 'drw-connection' },
          h('div', { className: 'drw-connection-main' },
            h('div', { className: 'drw-connection-title' }, connection.name),
            h('div', { className: 'drw-connection-meta' }, `${connection.user}@${connection.host}:${connection.port} · ${connection.authType}${connection.docker ? ` · Docker ${connection.docker}` : ''}`),
            connection.rootPath ? h('div', { className: 'drw-connection-meta' }, `Root: ${connection.rootPath}`) : null,
            connection.fingerprint ? h('div', { className: 'drw-code' }, connection.fingerprint) : null,
            testingId === connection.id
              ? h('div', { className: 'drw-connection-status' }, h(Spinner, { label: t('settings.connections.testing') }))
              : state ? h('div', { className: 'drw-connection-status', 'data-kind': state.kind }, state.text) : null),
          h('div', { className: 'drw-connection-actions' },
            h(Button, { size: 'sm', disabled: testingId === connection.id, onClick: () => void test(connection) }, t('common.test')),
            h(Button, {
              size: 'sm',
              onClick: () => setEditor({
                id: connection.id,
                name: connection.name,
                host: connection.host,
                port: String(connection.port),
                user: connection.user,
                authType: connection.authType,
                keyPath: connection.keyPath ?? '',
                rootPath: connection.rootPath ?? '',
                rootTouched: connection.rootPathManual === true,
                secret: '',
              }),
            }, t('common.edit')),
            h(Button, { size: 'sm', variant: 'danger', onClick: () => void removeConnection(connection) }, t('common.delete'))))
      }))

  const providerRows = gitProviders.length === 0
    ? h(Empty, null, t('settings.git.empty'))
    : h('div', null, gitProviders.map(provider => h('div', { key: provider.id, className: 'drw-connection' },
        h('div', { className: 'drw-connection-main' },
          h('div', { className: 'drw-connection-title' }, provider.name),
          h('div', { className: 'drw-connection-meta' }, `${provider.kind} · ${provider.username}@${provider.host}`),
          h('div', { className: 'drw-connection-meta' }, provider.hasToken ? t('settings.git.tokenStored') : t('settings.git.tokenMissing'))),
        h('div', { className: 'drw-connection-actions' },
          h(Button, {
            size: 'sm',
            onClick: () => setProviderEditor({
              id: provider.id,
              name: provider.name,
              kind: provider.kind,
              host: provider.host,
              username: provider.username,
              token: '',
              hasToken: provider.hasToken,
            }),
          }, t('common.edit')),
          h(Button, { size: 'sm', variant: 'danger', disabled: busy, onClick: () => void removeProvider(provider) }, t('common.delete'))))))

  const workspaceRows = workspaces.length === 0
    ? h(Empty, null, t('settings.workspaces.empty'))
    : h('div', null, workspaces.map(record => h('div', { key: record.workspaceId, className: 'drw-workspace' },
        h('div', { className: 'drw-workspace-main' },
          h('div', { className: 'drw-workspace-title' }, record.title),
          h('div', { className: 'drw-workspace-meta' }, `${record.connection?.user ?? ''}@${record.connection?.host ?? ''} → ${record.remotePath}`),
          record.docker
            ? h(Fragment, null,
                h('div', { className: 'drw-workspace-meta' },
                  `${t('settings.workspaces.container')} `, h('span', { className: 'drw-code' }, record.docker.containerName)),
                h('div', { className: 'drw-workspace-meta' },
                  `${t('settings.workspaces.containerId')} `, h('span', { className: 'drw-code' }, record.docker.containerId)),
                h('div', { className: 'drw-workspace-meta' },
                  `${t('settings.workspaces.image')} `, h('span', { className: 'drw-code' }, record.docker.imageId ?? record.docker.image)))
            : h('div', { className: 'drw-workspace-meta' }, t('settings.workspaces.hostMode'))),
        h('div', { className: 'drw-workspace-actions' },
          h(Button, { size: 'sm', variant: 'danger', disabled: busy, onClick: () => setDeleteTarget(record) }, t('common.delete'))))))

  return h('div', { className: 'drw-settings' },
    h(Styles),
    h('div', { className: 'drw-settings-head' },
      h('h2', { className: 'drw-settings-title' }, t('settings.title')),
      h('p', { className: 'drw-settings-description' }, t('settings.description'))),
    error ? h(Callout, { tone: 'error' }, error) : null,
    notice ? h(Callout, { tone: notice.tone }, notice.text) : null,
    h(Section, {
      title: t('settings.connections.title'),
      description: t('settings.connections.description'),
      actions: h(Button, {
        variant: 'primary',
        onClick: () => setEditor({
          id: undefined, name: '', host: '', port: '22', user: '',
          authType: 'key', keyPath: '', rootPath: '', rootTouched: false, secret: '',
        }),
      }, h(PlusIcon, { size: 13 }), t('settings.connections.add')),
    }, connectionRows),
    editor
      ? h(ConnectionForm, {
          editor,
          setEditor,
          busy,
          onSave: save,
          onCancel: () => setEditor(null),
          t,
        })
      : null,
    h(Section, {
      title: t('settings.git.title'),
      description: t('settings.git.description'),
      actions: h(Button, {
        variant: 'primary',
        onClick: () => setProviderEditor({ id: undefined, name: '', kind: 'github', host: 'github.com', username: '', token: '', hasToken: false }),
      }, h(PlusIcon, { size: 13 }), t('settings.git.add')),
    }, providerRows),
    providerEditor
      ? h(GitProviderForm, {
          editor: providerEditor,
          setEditor: setProviderEditor,
          busy,
          onSave: saveProvider,
          onCancel: () => setProviderEditor(null),
          t,
        })
      : null,
    h(Section, {
      title: t('settings.gitIntercept.title'),
      description: t('settings.gitIntercept.description'),
    }, h(Checkbox, {
      label: t('settings.gitIntercept.enable'),
      hint: t('settings.gitIntercept.hint'),
      checked: gitIntercept,
      onChange: event => void toggleGitIntercept(event.target.checked),
    })),
    h(Section, {
      title: t('settings.workspaces.title'),
      description: t('settings.workspaces.description'),
    }, workspaceRows),
    h(WorkspaceDeleteDialog, {
      open: deleteTarget !== null,
      record: deleteTarget,
      onClose: () => setDeleteTarget(null),
      onDone: result => {
        setDeleteTarget(null)
        const failed = result.errors?.length ?? 0
        setNotice({
          tone: failed > 0 ? 'error' : 'success',
          text: t('settings.delete.done', { count: result.sessionsDeleted ?? 0 })
            + (failed > 0 ? ` · ${t('settings.delete.partial', { count: failed })}` : ''),
        })
        invalidateDescriptors()
      },
      t,
    })
  )
}
