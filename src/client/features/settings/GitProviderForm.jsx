import { h } from '../../core/jsx.js'
import { Button, Field, Input, Section, Select } from '../../components/ui.jsx'

export function GitProviderForm({ editor, setEditor, busy, onSave, onCancel, t }) {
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
