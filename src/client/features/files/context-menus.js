import { rpc } from '../../core/api.js'
import { alertDialog, confirmDialog, promptDialog } from '../../core/dialogs.jsx'
import { copyText } from '../../core/context-menu.js'

const parentOf = path => path.slice(0, Math.max(0, path.lastIndexOf('/'))) || '/'

async function guarded(t, action) {
  try { await action() } catch (cause) {
    await alertDialog({
      title: t('common.error'),
      description: cause instanceof Error ? cause.message : String(cause),
      closeLabel: t('common.close'),
    })
  }
}

function refreshTree(directory) {
  window.dispatchEvent(new CustomEvent('dsh-remote-explorer-action', { detail: { action: 'refresh', directory } }))
}

function tabCommand(detail) {
  window.dispatchEvent(new CustomEvent('dsh-remote-tab-menu', { detail }))
}

function refreshScm() {
  window.dispatchEvent(new CustomEvent('dsh-remote-scm-refresh'))
}

function entryName(t, title, initialValue = '') {
  return promptDialog({
    title,
    label: t('menu.file.name'),
    initialValue,
    confirmLabel: t('common.create'),
    cancelLabel: t('common.cancel'),
  })
}

function validName(name) {
  return typeof name === 'string' && name.trim() !== '' && name !== '.' && name !== '..'
    && !name.includes('/') && !name.includes('\0')
}

function relativePath(root, path) {
  const base = String(root ?? '').replace(/\/+$/u, '')
  return path.startsWith(`${base}/`) ? path.slice(base.length + 1) : path
}

function registerTree(ctx, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: 'remote-files.tree',
    target: 'remote-files.tree',
    order: 100,
    resolve: target => {
      const directory = target.type === 'directory' ? target.path : parentOf(target.path)
      const isDirectory = target.type === 'directory'
      return [
        {
          id: 'new-file',
          label: t('menu.file.newFile'),
          run: () => guarded(t, async () => {
            const name = await entryName(t, t('menu.file.newFile'))
            if (!validName(name)) return
            await rpc('workspace.entry.create', { path: `${directory.replace(/\/+$/u, '')}/${name.trim()}`, type: 'file' })
            refreshTree(directory)
          }),
        },
        {
          id: 'new-folder',
          label: t('menu.file.newFolder'),
          run: () => guarded(t, async () => {
            const name = await entryName(t, t('menu.file.newFolder'))
            if (!validName(name)) return
            await rpc('workspace.entry.create', { path: `${directory.replace(/\/+$/u, '')}/${name.trim()}`, type: 'directory' })
            refreshTree(directory)
          }),
        },
        {
          id: 'rename',
          label: t('menu.file.rename'),
          separatorBefore: true,
          run: () => guarded(t, async () => {
            const name = await promptDialog({
              title: t('menu.file.rename'),
              label: t('menu.file.name'),
              initialValue: target.path.split('/').at(-1) ?? '',
              confirmLabel: t('menu.file.rename'),
              cancelLabel: t('common.cancel'),
            })
            if (!validName(name)) return
            const renamed = await rpc('workspace.entry.rename', { path: target.path, name: name.trim() })
            refreshTree(parentOf(target.path))
            window.dispatchEvent(new CustomEvent('dsh-remote-file-renamed', { detail: { ...renamed, isDirectory } }))
          }),
        },
        {
          id: 'duplicate',
          label: t('menu.file.duplicate'),
          run: () => guarded(t, async () => {
            await rpc('workspace.entry.duplicate', { path: target.path })
            refreshTree(parentOf(target.path))
          }),
        },
        {
          id: 'delete',
          label: t('menu.file.delete'),
          danger: true,
          separatorBefore: true,
          run: () => guarded(t, async () => {
            const confirmed = await confirmDialog({
              title: isDirectory ? t('menu.file.deleteFolderTitle') : t('menu.file.deleteFileTitle'),
              description: t('menu.file.deleteConfirm', { name: target.path.split('/').at(-1) ?? target.path }),
              confirmLabel: t('common.delete'),
              cancelLabel: t('common.cancel'),
            })
            if (!confirmed) return
            await rpc('workspace.entry.remove', { path: target.path })
            refreshTree(parentOf(target.path))
            window.dispatchEvent(new CustomEvent('dsh-remote-file-deleted', { detail: { path: target.path, isDirectory } }))
          }),
        },
        {
          id: 'copy-path',
          label: t('menu.file.copyPath'),
          separatorBefore: true,
          run: () => guarded(t, () => copyText(target.path)),
        },
        {
          id: 'copy-relative',
          label: t('menu.file.copyRelative'),
          run: () => guarded(t, () => copyText(relativePath(target.root, target.path))),
        },
        {
          id: 'refresh',
          label: t('menu.file.refresh'),
          separatorBefore: true,
          run: () => refreshTree(directory),
        },
        {
          id: 'collapse',
          label: t('menu.file.collapse'),
          run: () => window.dispatchEvent(new CustomEvent('dsh-remote-explorer-action', { detail: { action: 'collapse' } })),
        },
      ]
    },
  }), 'remote-files: tree context menu')
}

function registerTabs(ctx, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: 'remote-files.tabs',
    target: 'remote-files.tabs',
    order: 100,
    resolve: target => {
      const paths = Array.isArray(target.paths) ? target.paths : []
      const index = paths.indexOf(target.path)
      const right = index >= 0 ? paths.slice(index + 1) : []
      const left = index > 0 ? paths.slice(0, index) : []
      const others = paths.filter(path => path !== target.path)
      const actions = [
        { id: 'close', label: t('menu.tab.close'), run: () => tabCommand({ action: 'close', path: target.path }) },
        { id: 'close-others', label: t('menu.tab.closeOthers'), run: () => tabCommand({ action: 'close-paths', paths: others }) },
        { id: 'close-right', label: t('menu.tab.closeRight'), disabled: right.length === 0, run: () => tabCommand({ action: 'close-paths', paths: right }) },
        { id: 'close-left', label: t('menu.tab.closeLeft'), disabled: left.length === 0, run: () => tabCommand({ action: 'close-paths', paths: left }) },
        { id: 'close-saved', label: t('menu.tab.closeSaved'), separatorBefore: true, run: () => tabCommand({ action: 'close-saved' }) },
        { id: 'close-all', label: t('menu.tab.closeAll'), run: () => tabCommand({ action: 'close-paths', paths }) },
      ]
      actions.push(
        { id: 'save', label: t('common.save'), separatorBefore: true, run: () => tabCommand({ action: 'save', path: target.path }) },
        { id: 'copy-path', label: t('menu.file.copyPath'), run: () => guarded(t, () => copyText(target.path)) },
        { id: 'copy-relative', label: t('menu.file.copyRelative'), run: () => guarded(t, () => copyText(relativePath(target.root, target.path))) },
      )
      return actions
    },
  }), 'remote-files: tab context menu')
}

function registerScm(ctx, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: 'remote-files.scm',
    target: 'remote-files.scm',
    order: 100,
    resolve: target => {
      const paths = Array.isArray(target.paths) && target.paths.length > 0 ? target.paths : [target.path]
      const actions = []
      if (target.type === 'file') {
        actions.push({
          id: 'open-diff',
          label: t('menu.scm.openDiff'),
          run: () => window.dispatchEvent(new CustomEvent('dsh-remote-scm-open', { detail: { path: target.path, staged: target.staged } })),
        })
      }
      actions.push(
        target.staged
          ? { id: 'unstage', label: t('menu.scm.unstage'), run: () => guarded(t, async () => { await rpc('git.unstage', { path: target.root, files: paths }); refreshScm() }) }
          : { id: 'stage', label: t('menu.scm.stage'), run: () => guarded(t, async () => { await rpc('git.stage', { path: target.root, files: paths }); refreshScm() }) },
        {
          id: 'restore',
          label: target.type === 'directory' ? t('menu.scm.restoreFolder') : t('menu.scm.restoreFile'),
          danger: true,
          separatorBefore: true,
          run: () => guarded(t, async () => {
            const confirmed = await confirmDialog({
              title: t('menu.scm.restoreTitle'),
              description: t('menu.scm.restoreConfirm', { count: paths.length }),
              confirmLabel: t('menu.scm.restore'),
              cancelLabel: t('common.cancel'),
            })
            if (!confirmed) return
            await rpc('git.restore', { path: target.root, files: paths })
            refreshScm()
            window.dispatchEvent(new CustomEvent('dsh-remote-git-changed'))
          }),
        },
        { id: 'copy-path', label: t('menu.file.copyPath'), separatorBefore: true, run: () => guarded(t, () => copyText(`${target.root.replace(/\/+$/u, '')}/${target.path}`)) },
        { id: 'copy-relative', label: t('menu.file.copyRelative'), run: () => guarded(t, () => copyText(target.path)) },
        { id: 'refresh', label: t('menu.file.refresh'), run: refreshScm },
      )
      return actions
    },
  }), 'remote-files: source-control context menu')
}

/** Register Explorer, editor-tab, and Source Control context menus. */
export function registerFilesContextMenus(ctx, t) {
  registerTree(ctx, t)
  registerTabs(ctx, t)
  registerScm(ctx, t)
}
