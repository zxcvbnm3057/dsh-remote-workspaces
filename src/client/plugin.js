import { h } from './core/jsx.js'
import { installLocale } from './core/i18n.js'
import { SettingsSection } from './features/settings/SettingsSection.jsx'
import { EnvironmentRow, FilesRemoteChip, SessionChip, RowBadge } from './features/session/SessionBadges.jsx'
import { SessionDeleteMenuItem } from './features/session/SessionDelete.jsx'
import { WorkspaceDialog } from './features/workspace/WorkspaceDialog.jsx'
import { WorkspaceIconStyle } from './features/workspace/WorkspaceIconStyle.jsx'
import { WorkspaceHoverBadge } from './features/workspace/WorkspaceHoverBadge.jsx'
import { WorkspaceEditor } from './features/files/WorkspaceEditor.jsx'
import { GitDiffPanel } from './features/git/GitDiffPanel.jsx'
import { FileOpenRouter, FileOpenTitle } from './features/files/FileOpenRouter.jsx'
import { FilesTitle } from './features/files/FilesTitle.jsx'
import { NativeBranchControl } from './features/git/NativeBranchControl.jsx'
import { Styles } from './components/ui.jsx'
import { DialogHost } from './core/dialogs.jsx'
import { installFilesFloatFullscreen } from './features/files/float-fullscreen.js'
import { WorkspaceMoveHost, openWorkspaceMove } from './features/workspace/WorkspaceMoveHost.jsx'
import { installMoveStartGuard } from './features/workspace/move-pending.js'
import { MoveWorkspaceIcon, TrashIcon } from './components/icons.jsx'
import { installContextMenu } from './core/context-menu.js'
import { registerFilesContextMenus } from './features/files/context-menus.js'
import { installWorkspaceDeleteIntercept, installWorkspaceDeleteRowHider, openWorkspaceDelete, WorkspaceDeleteHost } from './features/workspace/WorkspaceDeleteHost.jsx'

export function createPlugin() {
  return {
    inject: ['slots', 'locale', 'contextMenus', 'uiWorkspace', 'workspaces', 'sessions'],
    apply(ctx) {
      const t = installLocale(ctx)
      ctx.effect(() => installContextMenu(ctx.contextMenus), 'remote-files: context menu service')
      ctx.effect(() => installWorkspaceDeleteIntercept(ctx.contextMenus, t, openWorkspaceDelete), 'remote-workspaces: delete menu replacement')
      ctx.effect(() => installWorkspaceDeleteRowHider(t), 'remote-workspaces: hide native delete row')
      registerFilesContextMenus(ctx, t)
      const api = {
        uiWorkspace: ctx.uiWorkspace,
        workspaces: ctx.workspaces,
        sessions: ctx.sessions,
      }
      ctx.effect(() => installMoveStartGuard(ctx.uiWorkspace, ctx.workspaces, t), 'remote-workspaces: block new sessions while moving')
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

      // One registration path keeps the slot name, id, order, and injected
      // props in one place; the extra options carry slot-specific metadata.
      const register = (name, id, component, options = {}) => {
        const { order, ...extra } = options
        ctx.slots.inject(name, () => ctx.slots.register({
          name,
          id,
          ...(order === undefined ? {} : { order }),
          ...extra,
        }, component))
      }

      ctx.effect(() => installFilesFloatFullscreen(), 'remote-workspaces: files float fullscreen')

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
        register(name, 'dsh-remote-workspaces', dialog)
      }

      ctx.slots.inject('contextMenu.icon', function* () {
        yield ctx.slots.register({ name: 'contextMenu.icon', key: 'remote-workspaces.move' }, MoveWorkspaceIcon)
        yield ctx.slots.register({ name: 'contextMenu.icon', key: 'remote-workspaces.delete' }, TrashIcon)
      })
      ctx.effect(() => ctx.contextMenus.register({
        id: 'remote-workspaces.move',
        target: 'workspace',
        order: 250,
        resolve: ({ workspaceId }) => [{
          id: 'move',
          label: t('settings.workspaces.moveAction'),
          icon: { key: 'remote-workspaces.move' },
          run: () => openWorkspaceMove(workspaceId),
        }],
      }), 'remote-workspaces: workspace move menu')
      ctx.effect(() => ctx.contextMenus.register({
        id: 'remote-workspaces.delete',
        target: 'workspace',
        order: 300,
        resolve: ({ workspaceId }) => [{
          id: 'delete',
          label: t('settings.delete.menuAction'),
          icon: { key: 'remote-workspaces.delete' },
          danger: true,
          separatorBefore: true,
          run: () => openWorkspaceDelete(workspaceId),
        }],
      }), 'remote-workspaces: workspace delete menu')

      register('settings.section', 'remote-workspaces', props => h(SettingsSection, { ...props, t }), {
        order: 120,
        label: () => t('settings.title'),
      })
      register('conversation.input.left', 'remote-workspaces-native-branch-control', props => h(NativeBranchControl, { ...props, sessions: api.sessions, t }), { order: 20 })
      register('conversation.session.header.actions', 'remote-workspaces-chip', props => h(SessionChip, { ...props, sessions: api.sessions, t }), { order: 40 })
      register('conversation.composer.dock', 'remote-workspaces-branch-dock', props => h(NativeBranchControl, { ...props, sessions: api.sessions, t, variant: 'dock' }), { order: 30 })
      register('sidebar.session.row.trailing', 'remote-workspaces-row-badge', props => h(RowBadge, { ...props, sessions: api.sessions, t }), { order: 40 })
      register('sidebar.workspaces.session.menu.item', 'remote-workspaces-session-delete-menu', props => h(SessionDeleteMenuItem, { ...props, t, sessions: api.sessions }), { order: 300 })
      register('conversation.session.panel.environment.row', 'remote-workspaces-environment', props => h(EnvironmentRow, { ...props, sessions: api.sessions, t }), { order: 10 })
      register('sidebar.right.tab.files.actions', 'remote-workspaces-files-chip', props => h(FilesRemoteChip, { ...props, sessions: api.sessions, t }), { order: 10 })
      register('shell.overlay', 'remote-workspaces-dialog-host', DialogHost, { order: -1 })
      register('shell.overlay', 'remote-workspaces-move-host', props => h(WorkspaceMoveHost, { ...props, t }), { order: -1 })
      register('shell.overlay', 'remote-workspaces-delete-host', props => h(WorkspaceDeleteHost, { ...props, t, workspaces: api.workspaces, sessions: api.sessions }), { order: -1 })
      register('shell.overlay', 'remote-workspaces-icon-style', WorkspaceIconStyle, { order: 0 })
      register('shell.overlay', 'remote-workspaces-styles', Styles, { order: 0 })
      register('shell.overlay', 'remote-workspaces-hover-badge', props => h(WorkspaceHoverBadge, { ...props, t }), { order: 1 })

    },
  }
}
