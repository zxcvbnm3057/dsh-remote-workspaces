import { useCallback, useEffect, useState } from 'react'
import { h } from './jsx.js'
import { invalidateDescriptors, rpc } from './api.js'
import { Button, Callout, Checkbox, Field, Input, Section, Select, Spinner } from './ui.jsx'

/**
 * Local ↔ remote workspace conversion. Remote→local intentionally extracts
 * files only (no Docker), and both directions clone ordinary chat Sessions.
 */
export function ConversionPanel({ descriptors, t }) {
  const [options, setOptions] = useState([])
  const [sourceId, setSourceId] = useState('')
  const [targetPath, setTargetPath] = useState('')
  const [connectionId, setConnectionId] = useState(descriptors.connections?.[0]?.id ?? '')
  const [docker, setDocker] = useState(false)
  const [image, setImage] = useState(descriptors.images?.[0]?.image ?? 'python:3.14-bookworm')
  const [title, setTitle] = useState('')
  const [copySessions, setCopySessions] = useState(true)
  const [deleteSource, setDeleteSource] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const source = options.find(option => option.workspaceId === sourceId)
  const mode = source?.remote ? 'to-local' : 'to-remote'

  const load = useCallback(async () => {
    try { setOptions(await rpc('workspace.options')) } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) }
  }, [])
  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (sourceId === '' && options.length > 0) setSourceId(options[0].workspaceId)
  }, [options, sourceId])

  const convert = async () => {
    if (busy || source === undefined) return
    if (targetPath.trim() === '') { setError(t('settings.convert.targetRequired')); return }
    if (mode === 'to-remote' && connectionId === '') { setError(t('settings.convert.connectionRequired')); return }
    if (deleteSource && !window.confirm(t('settings.convert.deleteConfirm', { name: source.title }))) return
    setBusy(true); setError(''); setResult(null)
    try {
      const value = await rpc('workspace.convert', {
        sourceWorkspaceId: source.workspaceId,
        mode,
        targetPath: targetPath.trim(),
        connectionId: mode === 'to-remote' ? connectionId : undefined,
        docker: mode === 'to-remote' && docker ? { enabled: true, image, installTools: true } : undefined,
        title: title.trim() || undefined,
        copySessions,
        deleteSource,
        deleteSourceFiles: deleteSource,
      })
      setResult(value)
      setTitle('')
      invalidateDescriptors()
      await load()
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)) } finally { setBusy(false) }
  }

  return h(Section, {
    title: t('settings.convert.title'),
    description: t('settings.convert.description'),
  },
    h('div', { className: 'drw-grid-2' },
      h(Field, { label: t('settings.convert.source') },
        h(Select, { value: sourceId, onChange: event => { setSourceId(event.target.value); setTargetPath(''); setResult(null) } },
          h('option', { value: '' }, t('settings.convert.chooseSource')),
          options.map(option => h('option', { key: option.workspaceId, value: option.workspaceId },
            `${option.title} · ${option.remote ? 'Remote' : 'Local'} · ${option.path}`)))),
      h(Field, { label: t('settings.convert.direction'), hint: mode === 'to-local' ? t('settings.convert.toLocalHint') : t('settings.convert.toRemoteHint') },
        h('div', { className: 'drw-convert-direction' }, mode === 'to-local' ? t('settings.convert.toLocal') : t('settings.convert.toRemote'))),
      h(Field, { label: mode === 'to-remote' ? t('settings.convert.remotePath') : t('settings.convert.localPath') },
        h(Input, { value: targetPath, placeholder: mode === 'to-remote' ? '/home/user/project' : '/home/user/project', onChange: event => setTargetPath(event.target.value) })),
      h(Field, { label: t('settings.convert.title') },
        h(Input, { value: title, placeholder: source?.title ?? t('settings.convert.titlePlaceholder'), onChange: event => setTitle(event.target.value) })),
      mode === 'to-remote'
        ? h(Field, { label: t('settings.convert.connection') },
            h(Select, { value: connectionId, onChange: event => setConnectionId(event.target.value) },
              h('option', { value: '' }, t('settings.convert.chooseConnection')),
              (descriptors.connections ?? []).map(connection => h('option', { key: connection.id, value: connection.id }, `${connection.name} · ${connection.user}@${connection.host}`))))
        : h('div'),
      mode === 'to-remote'
        ? h(Field, { label: t('settings.convert.image') },
            h(Input, { value: image, onChange: event => setImage(event.target.value) }))
        : h('div'),
    ),
    mode === 'to-remote'
      ? h(Checkbox, { label: t('settings.convert.docker'), checked: docker, onChange: event => setDocker(event.target.checked) })
      : h(Callout, { tone: 'info', title: t('settings.convert.filesOnlyTitle') }, t('settings.convert.filesOnly')),
    h(Checkbox, { label: t('settings.convert.copySessions'), hint: t('settings.convert.copySessionsHint'), checked: copySessions, onChange: event => setCopySessions(event.target.checked) }),
    h(Checkbox, { label: t('settings.convert.deleteSource'), hint: t('settings.convert.deleteSourceHint'), checked: deleteSource, onChange: event => setDeleteSource(event.target.checked) }),
    error ? h(Callout, { tone: 'error' }, error) : null,
    result ? h(Callout, { tone: 'success', title: t('settings.convert.done') },
      `${result.targetPath} · ${t('settings.convert.sessionsCopied', { count: result.sessionsCopied })}${result.sourceDeleted ? ` · ${t('settings.convert.sourceDeleted')}` : ''}`) : null,
    h('div', { className: 'drw-row', style: { justifyContent: 'flex-end' } },
      busy ? h(Spinner, { label: t('settings.convert.working') }) : null,
      h(Button, { variant: 'primary', busy, disabled: source === undefined, onClick: () => void convert() },
        mode === 'to-local' ? t('settings.convert.runLocal') : t('settings.convert.runRemote'))))
}
