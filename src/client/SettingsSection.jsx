import { useCallback, useEffect, useState } from 'react'
import { h, Fragment } from './jsx.js'
import { invalidateDescriptors, rpc, useDescriptors } from './api.js'
import {
  Button, Callout, Checkbox, Empty, Field, Input, Modal, PlusIcon, Section, Select, Spinner, Styles,
} from './ui.jsx'
import { ConversionPanel } from './ConversionPanel.jsx'

function ConnectionForm({ editor, setEditor, busy, onSave, onCancel, t }) {
  return h(Section, {
    title: editor.id ? t('settings.connections.formEdit') : t('settings.connections.formAdd'),
  },
    h('div', { className: 'drw-grid-2' },
      h(Field, { label: t('settings.connections.name') },
        h(Input, { value: editor.name, placeholder: 'my-server', onChange: event => setEditor({ ...editor, name: event.target.value }) })),
      h(Field, { label: t('settings.connections.host') },
        h(Input, { value: editor.host, placeholder: 'server.example.com', onChange: event => setEditor({ ...editor, host: event.target.value }) })),
      h(Field, { label: t('settings.connections.port') },
        h(Input, { value: editor.port, inputMode: 'numeric', onChange: event => setEditor({ ...editor, port: event.target.value }) })),
      h(Field, { label: t('settings.connections.user') },
        h(Input, { value: editor.user, onChange: event => setEditor({ ...editor, user: event.target.value }) })),
      h(Field, { label: t('settings.connections.auth') },
        h(Select, { value: editor.authType, onChange: event => setEditor({ ...editor, authType: event.target.value }) },
          h('option', { value: 'key' }, t('settings.connections.authKey')),
          h('option', { value: 'password' }, t('settings.connections.authPassword')),
          h('option', { value: 'agent' }, t('settings.connections.authAgent')))),
      editor.authType === 'key'
        ? h(Field, { label: t('settings.connections.keyPath'), hint: t('settings.connections.keyPathHint') },
            h(Input, { value: editor.keyPath, placeholder: '/home/node/.ssh/id_ed25519', onChange: event => setEditor({ ...editor, keyPath: event.target.value }) }))
        : h('div'),
      h(Field, { label: t('settings.connections.secret'), hint: t('settings.connections.secretHint') },
        h(Input, { type: 'password', value: editor.secret, placeholder: t('common.optional'), onChange: event => setEditor({ ...editor, secret: event.target.value }) })),
    ),
    h('div', { className: 'drw-row', style: { justifyContent: 'flex-end' } },
      h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
      h(Button, { variant: 'primary', busy, onClick: () => void onSave() }, t('settings.connections.saveTest'))),
  )
}


function GitProviderForm({ editor, setEditor, busy, onSave, onCancel, t }) {
  return h(Section, {
    title: editor.id ? t('settings.git.formEdit') : t('settings.git.formAdd'),
  },
    h('div', { className: 'drw-grid-2' },
      h(Field, { label: t('settings.git.name') },
        h(Input, { value: editor.name, placeholder: t('settings.git.namePlaceholder'), onChange: event => setEditor({ ...editor, name: event.target.value }) })),
      h(Field, { label: t('settings.git.kind') },
        h(Select, {
          value: editor.kind,
          onChange: event => {
            const kind = event.target.value
            const defaults = { github: 'github.com', gitlab: 'gitlab.com', gitee: 'gitee.com' }
            const host = ['', 'github.com', 'gitlab.com', 'gitee.com'].includes(editor.host) ? (defaults[kind] ?? editor.host) : editor.host
            setEditor({ ...editor, kind, host })
          },
        },
          h('option', { value: 'github' }, t('settings.git.kinds.github')),
          h('option', { value: 'gitlab' }, t('settings.git.kinds.gitlab')),
          h('option', { value: 'gitee' }, t('settings.git.kinds.gitee')),
          h('option', { value: 'custom' }, t('settings.git.kinds.custom')))),
      h(Field, { label: t('settings.git.host') },
        h(Input, { value: editor.host, placeholder: t('settings.git.hostPlaceholder'), onChange: event => setEditor({ ...editor, host: event.target.value }) })),
      h(Field, { label: t('settings.git.username') },
        h(Input, { value: editor.username, placeholder: t('settings.git.usernamePlaceholder'), onChange: event => setEditor({ ...editor, username: event.target.value }) })),
      h(Field, {
        label: t('settings.git.token'),
        hint: editor.id && editor.hasToken ? t('settings.git.tokenSavedHint') : t('settings.git.tokenHint'),
      },
        h(Input, {
          type: 'password',
          value: editor.token,
          placeholder: editor.id && editor.hasToken ? t('settings.git.tokenSavedPlaceholder') : t('settings.git.tokenPlaceholder'),
          onChange: event => setEditor({ ...editor, token: event.target.value }),
        }))),
    h('div', { className: 'drw-row', style: { justifyContent: 'flex-end' } },
      h(Button, { variant: 'ghost', onClick: onCancel }, t('common.cancel')),
      h(Button, { variant: 'primary', busy, onClick: () => void onSave() }, t('settings.git.save'))),
  )
}

export function SettingsSection({ api, t }) {
  const descriptors = useDescriptors()
  const connections = descriptors.connections ?? []
  const workspaces = descriptors.workspaces ?? []
  const gitProviders = descriptors.gitProviders ?? []
  const [editor, setEditor] = useState(null)
  const [busy, setBusy] = useState(false)
  const [testingId, setTestingId] = useState('')
  const [feedback, setFeedback] = useState({})
  const [notice, setNotice] = useState(null)
  const [confirm, setConfirm] = useState(null)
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

  const removeConnection = useCallback(connection => {
    setConfirm({
      title: t('settings.connections.deleteConfirm', { name: connection.name }),
      message: '',
      action: async () => {
        setBusy(true)
        try {
          await rpc('connection.remove', { id: connection.id })
          setConfirm(null)
          setNotice({ tone: 'success', text: connection.name })
          invalidateDescriptors()
        } catch (cause) { showError(cause) } finally { setBusy(false) }
      },
    })
  }, [t, showError])

  const removeWorkspace = useCallback((record, removeContainer) => {
    setConfirm({
      title: t('settings.workspaces.removeConfirm', {
        title: record.title,
        extra: removeContainer ? t('settings.workspaces.removeExtra') : t('settings.workspaces.removeExtraHost'),
      }),
      message: '',
      action: async () => {
        setBusy(true)
        try {
          await rpc('workspace.remove', { workspaceId: record.workspaceId, removeContainer })
          setConfirm(null)
          setNotice({ tone: 'success', text: record.title })
          invalidateDescriptors()
        } catch (cause) { showError(cause) } finally { setBusy(false) }
      },
    })
  }, [t, showError])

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

  const removeProvider = useCallback(provider => {
    setConfirm({
      title: t('settings.git.deleteConfirm', { name: provider.name }),
      message: '',
      action: async () => {
        setBusy(true)
        try {
          await rpc('gitProvider.remove', { id: provider.id })
          setConfirm(null)
          setNotice({ tone: 'success', text: provider.name })
          invalidateDescriptors()
        } catch (cause) { showError(cause) } finally { setBusy(false) }
      },
    })
  }, [t, showError])

  const connectionRows = connections.length === 0
    ? h(Empty, null, t('settings.connections.empty'))
    : h('div', null, connections.map(connection => {
        const state = feedback[connection.id]
        return h('div', { key: connection.id, className: 'drw-connection' },
          h('div', { className: 'drw-connection-main' },
            h('div', { className: 'drw-connection-title' }, connection.name),
            h('div', { className: 'drw-connection-meta' }, `${connection.user}@${connection.host}:${connection.port} · ${connection.authType}${connection.docker ? ` · Docker ${connection.docker}` : ''}`),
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
                secret: '',
              }),
            }, t('common.edit')),
            h(Button, { size: 'sm', variant: 'danger', onClick: () => removeConnection(connection) }, t('common.delete'))))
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
          h(Button, { size: 'sm', variant: 'danger', disabled: busy, onClick: () => removeProvider(provider) }, t('common.delete'))))))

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
          h(Button, { size: 'sm', disabled: busy, onClick: () => removeWorkspace(record, false) }, t('settings.workspaces.remove')),
          record.docker
            ? h(Button, { size: 'sm', variant: 'danger', disabled: busy, onClick: () => removeWorkspace(record, true) }, t('settings.workspaces.removeContainer'))
            : null))))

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
          authType: 'key', keyPath: '', secret: '',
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
    h(ConversionPanel, { descriptors, t }),
    h(Section, {
      title: t('settings.workspaces.title'),
      description: t('settings.workspaces.description'),
    }, workspaceRows),
    h(Modal, {
      open: confirm !== null,
      width: 'sm',
      title: confirm?.title ?? '',
      closeLabel: t('common.cancel'),
      onClose: () => setConfirm(null),
      footer: h(Fragment, null,
        h('div'),
        h('div', { className: 'drw-row' },
          h(Button, { variant: 'ghost', onClick: () => setConfirm(null) }, t('common.cancel')),
          h(Button, { variant: 'danger', busy, onClick: () => void confirm?.action() }, t('common.remove')))),
    }, confirm?.message ? h('div', { className: 'drw-note' }, confirm.message) : null)
  )
}
