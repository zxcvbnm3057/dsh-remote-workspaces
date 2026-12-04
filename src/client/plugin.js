import { h } from './jsx.js'
import { installLocale } from './i18n.js'
import { SettingsSection } from './SettingsSection.jsx'
import { EnvironmentRow, FilesRemoteChip, SessionChip, RowBadge } from './SessionBadges.jsx'
import { WorkspaceDialog } from './WorkspaceDialog.jsx'
import { WorkspaceIconStyle } from './WorkspaceIconStyle.jsx'
import { WorkspaceHoverBadge } from './WorkspaceHoverBadge.jsx'
import { WorkspaceEditor } from './WorkspaceEditor.jsx'
import { GitDiffPanel } from './GitDiffPanel.jsx'
import { FileOpenRouter, FileOpenTitle } from './FileOpenRouter.jsx'
import { FilesTitle } from './FilesTitle.jsx'
import { NativeBranchControl } from './NativeBranchControl.jsx'
import { Styles } from './ui.jsx'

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
      const getService = name => { try { return ctx.get?.(name) } catch { return undefined } }
      const sidebar = getService('sidebarRight')
      const tabs = getService('sidebarRightTabs')
      const openDiff = (path, hash, file) => {
        try { sidebar?.openTab?.('remote-git-diff', { params: { path, hash, file } }) } catch { /* sidebar unavailable */ }
      }
      const openWorkingDiff = (path, file, staged = false) => {
        try { sidebar?.openTab?.('remote-git-diff', { params: { path, file, mode: 'working', staged } }) } catch { /* sidebar unavailable */ }
      }
      const floatTab = (tabId, rect) => {
        try { sidebar?.float?.(tabId, rect) } catch { /* sidebar unavailable */ }
      }
      const dockTab = paneId => {
        try { sidebar?.dock?.(paneId) } catch { /* sidebar unavailable */ }
      }

      // Files moves between docked and floating only through its title button.
      // The host floats any tab released outside the sidebar; cancel that
      // gesture for the Files title while leaving inside-sidebar reordering.
      ctx.effect(() => {
        let source
        const down = event => {
          const target = event.target instanceof Element ? event.target : null
          const title = target?.closest?.('[data-drw-files-title]')
          source = title !== null && title !== undefined && target.closest('button') === null && title.closest('[data-dockkit-float]') === null
            ? { title, pointerId: event.pointerId }
            : undefined
        }
        const up = event => {
          if (source === undefined || event.pointerId !== source.pointerId) return
          const current = source
          source = undefined
          const root = current.title.closest('[data-sidebar-right-session]')
          if (root === null) return
          const rect = root.getBoundingClientRect()
          if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) return
          event.preventDefault()
          event.stopImmediatePropagation()
          try { current.title.releasePointerCapture(event.pointerId) } catch { /* no capture */ }
          try {
            current.title.dispatchEvent(new PointerEvent('pointercancel', {
              bubbles: true,
              cancelable: true,
              pointerId: event.pointerId,
              pointerType: event.pointerType,
              clientX: event.clientX,
              clientY: event.clientY,
            }))
          } catch { /* pointer events unavailable */ }
        }
        window.addEventListener('pointerdown', down, true)
        window.addEventListener('pointerup', up, true)
        return () => {
          window.removeEventListener('pointerdown', down, true)
          window.removeEventListener('pointerup', up, true)
        }
      }, 'remote-workspaces: files float button')

      ctx.effect(() => {
        const listener = event => {
          if (!(event.ctrlKey || event.metaKey) || !event.altKey || !event.shiftKey) return
          const key = event.key.toLowerCase()
          if (key === 'e') {
            event.preventDefault()
            try { sidebar?.openTab?.('files') } catch { /* no session */ }
          }
        }
        window.addEventListener('keydown', listener)
        return () => window.removeEventListener('keydown', listener)
      }, 'remote-workspaces: editor shortcuts')
      if (tabs !== undefined && typeof tabs.register === 'function') {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: 'dsh-remote-workspaces-edit',
              kind: 'remote-edit',
              patterns: ['dsh-resource://file/**'],
              priority: 'extension',
              canOpen: () => true,
              title: address => {
                const name = String(address).split('/').at(-1) ?? ''
                try { return decodeURIComponent(name) || t('edit.title') } catch { return name || t('edit.title') }
              },
            })
          } catch {
            return () => {}
          }
        }, 'remote-workspaces: editor tab type')
      }
      try {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: 'dsh-remote-workspaces-files',
              kind: 'files',
              priority: 'extension',
              title: () => t('edit.files'),
              guide: [{ id: 'workspace', order: 10, title: () => t('edit.workspaceFiles'), description: () => t('edit.workspaceFilesGuide') }],
            })
          } catch { return () => {} }
        }, 'remote-workspaces: workspace files tab type')
      } catch { /* older DSH */ }
      try {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: 'dsh-remote-workspaces-git-diff',
              kind: 'remote-git-diff',
              priority: 'extension',
              title: () => t('git.diff'),
            })
          } catch { return () => {} }
        }, 'remote-workspaces: git diff tab type')
      } catch { /* older DSH */ }
      try {
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: 'dsh-remote-workspaces-edit',
          locale: 'remote-workspaces',
        }, props => h(FileOpenRouter, { ...props })))
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: 'dsh-remote-workspaces-edit',
          locale: 'remote-workspaces',
        }, props => h(FileOpenTitle, { ...props, sessions: api.sessions, t })))
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: 'dsh-remote-workspaces-files',
          locale: 'remote-workspaces',
        }, props => h(WorkspaceEditor, { ...props, sessions: api.sessions, t, floatTab, dockTab, openDiff, openWorkingDiff })))
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: 'dsh-remote-workspaces-files',
          locale: 'remote-workspaces',
        }, props => h(FilesTitle, { ...props, sessions: api.sessions, t, floatTab, dockTab })))

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: 'dsh-remote-workspaces-git-diff',
          locale: 'remote-workspaces',
        }, props => h(GitDiffPanel, { ...props, sessions: api.sessions, t })))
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

      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: 'remote-workspaces-native-branch-control',
        order: 20,
      }, props => h(NativeBranchControl, { ...props, sessions: api.sessions, t })))

      ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
        name: 'conversation.session.header.actions',
        id: 'remote-workspaces-chip',
        order: 40,
      }, props => h(SessionChip, { ...props, sessions: api.sessions, t })))

      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'remote-workspaces-branch-dock',
        order: 30,
      }, props => h(NativeBranchControl, { ...props, sessions: api.sessions, t, variant: 'dock' })))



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
        id: 'remote-workspaces-styles',
        order: 0,
      }, Styles))

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'remote-workspaces-hover-badge',
        order: 1,
      }, props => h(WorkspaceHoverBadge, { ...props, t })))

    },
  }
}
