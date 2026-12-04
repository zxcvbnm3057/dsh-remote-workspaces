import { h } from '../../core/jsx.js'
import { Button, Field, Input, Section, Select } from '../../components/ui.jsx'

function defaultRootForUser(user) {
  const name = String(user ?? '').trim()
  return name === '' ? '' : `/home/${name}/workspace`
}

export function ConnectionForm({ editor, setEditor, busy, onSave, onCancel, t }) {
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
        h(Input, {
          value: editor.user,
          onChange: event => setEditor({
            ...editor,
            user: event.target.value,
            ...(editor.rootTouched ? {} : { rootPath: defaultRootForUser(event.target.value) }),
          }),
        })),
      h(Field, { label: t('settings.connections.rootPath'), hint: t('settings.connections.rootPathHint'), className: 'drw-span-2' },
        h(Input, { value: editor.rootPath ?? '', placeholder: '/home/user/workspace', onChange: event => setEditor({ ...editor, rootPath: event.target.value, rootTouched: true }) })),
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
