import { h } from '../../core/jsx.js'

export function ShortcutsHelp({ t }) {
  const rows = [
    ['Ctrl+S', t('help.save')], ['Ctrl+F', t('help.find')],
    ['Ctrl+Alt+Shift+F', t('help.search')], ['Ctrl+Alt+Shift+E', t('help.files')],
    ['Ctrl+Alt+Shift+G', t('help.graph')], ['Ctrl+Alt+Shift+P', t('help.commitSearch')],
    ['Ctrl+W', t('help.closeTab')], ['Ctrl+Tab', t('help.nextTab')], ['Ctrl+1–9', t('help.selectTab')],
    ['Esc', t('help.escape')],
  ]
  return h('div', { className: 'drw-help' },
    h('div', { className: 'drw-help-mark' }, '⌘'),
    h('h1', null, t('help.title')),
    h('p', { className: 'drw-help-lead' }, t('help.lead')),
    h('div', { className: 'drw-help-table' }, rows.map(([keys, label]) => h('div', { key: keys, className: 'drw-help-row' },
      h('kbd', null, keys), h('span', null, label)))))
}
