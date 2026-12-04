import { h } from './jsx.js'
import { installLocale } from './i18n.js'
import { SettingsSection } from './SettingsSection.jsx'
import { EnvironmentRow, FilesRemoteChip, SessionChip, RowBadge } from './SessionBadges.jsx'
import { WorkspaceDialog } from './WorkspaceDialog.jsx'
import { WorkspaceIconStyle } from './WorkspaceIconStyle.jsx'
import { WorkspaceHoverBadge } from './WorkspaceHoverBadge.jsx'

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
