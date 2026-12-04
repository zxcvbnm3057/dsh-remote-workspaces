import { h } from './jsx.js'
import { installLocale } from './i18n.js'
import { SettingsSection } from './SettingsSection.jsx'
import { EnvironmentRow, FilesRemoteChip, SessionChip, RowBadge } from './SessionBadges.jsx'
import { WorkspaceDialog } from './WorkspaceDialog.jsx'
import { WorkspaceIconStyle } from './WorkspaceIconStyle.jsx'
import { WorkspaceHoverBadge } from './WorkspaceHoverBadge.jsx'
import { BranchSwitcher, RemoteEditPanel } from './GitComponents.jsx'

export function createPlugin() {
  return {
    inject: ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions'],
    apply(ctx) {
      const t = installLocale(ctx)
      const api = {
        uiWorkspace: ctx.uiWorkspace,
        workspaces: ctx.workspaces,
        sessions: ctx.sessions,
      }
      const sidebar = ctx.get?.('sidebarRight')
      const tabs = ctx.get?.('sidebarRightTabs')
      const openEditor = params => {
        try { sidebar?.openTab?.('remote-edit', { params: params ?? {} }) } catch { /* sidebar unavailable */ }
      }
      if (tabs !== undefined && typeof tabs.register === 'function') {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: 'dsh-remote-workspaces-edit',
              kind: 'remote-edit',
              priority: 'extension',
              title: () => t('edit.title'),
              guide: [{ id: 'edit', order: 30, title: () => t('edit.title'), description: () => t('edit.guide') }],
            })
          } catch {
            return () => {}
          }
        }, 'remote-workspaces: editor tab type')
      }
      try {
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: 'dsh-remote-workspaces-edit',
          locale: 'remote-workspaces',
        }, props => h(RemoteEditPanel, { ...props, sessions: api.sessions, t })))
      } catch { /* older DSH without the right sidebar */ }

      const dialog = props => h(WorkspaceDialog, { ...props, api, t })
      for (const name of [
        'conversation.hero.workspace.directoryFlow',
        'sidebar.workspaces.directoryFlow',
        'workspace.picker.directoryFlow',
      ]) {
        ctx.slots.inject(name, () => ctx.slots.register({ name, id: 'dsh-remote-workspaces' }, dialog))
      }

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'remote-workspaces',
        order: 120,
        label: () => t('settings.title'),
      }, props => h(SettingsSection, { ...props, api, t })))

      ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
        name: 'conversation.session.header.actions',
        id: 'remote-workspaces-chip',
        order: 40,
      }, props => h(SessionChip, { ...props, sessions: api.sessions, t })))

      ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
        name: 'conversation.session.header.actions',
        id: 'remote-workspaces-edit-action',
        order: 41,
        label: () => t('edit.title'),
      }, props => h('button', {
        type: 'button',
        className: 'drw-header-edit',
        title: t('edit.open'),
        'aria-label': t('edit.title'),
        onClick: () => openEditor({ view: 'edit' }),
      }, h('span', { 'aria-hidden': 'true' }, '✎'))))

      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'remote-workspaces-branch-switcher',
        order: 20,
      }, props => h(BranchSwitcher, { ...props, sessions: api.sessions, t, openEditor })))

      ctx.slots.inject('sidebar.session.row.trailing', () => ctx.slots.register({
        name: 'sidebar.session.row.trailing',
        id: 'remote-workspaces-row-badge',
        order: 40,
      }, props => h(RowBadge, { ...props, sessions: api.sessions, t })))

      ctx.slots.inject('conversation.session.panel.environment.row', () => ctx.slots.register({
        name: 'conversation.session.panel.environment.row',
        id: 'remote-workspaces-environment',
        order: 10,
      }, props => h(EnvironmentRow, { ...props, sessions: api.sessions, t })))

      ctx.slots.inject('sidebar.right.tab.files.actions', () => ctx.slots.register({
        name: 'sidebar.right.tab.files.actions',
        id: 'remote-workspaces-files-chip',
        order: 10,
      }, props => h(FilesRemoteChip, { ...props, sessions: api.sessions, t })))

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'remote-workspaces-icon-style',
        order: 0,
      }, WorkspaceIconStyle))

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'remote-workspaces-hover-badge',
        order: 1,
      }, props => h(WorkspaceHoverBadge, { ...props, t })))

    },
  }
}
