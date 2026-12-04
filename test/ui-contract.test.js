import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const read = path => readFile(path, 'utf8')

test('FilesTitle defines root before the left-panel hook (TDZ regression)', async () => {
  const source = await read('src/client/features/files/FilesTitle.jsx')
  assert.ok(source.indexOf('const root = workspacePath') < source.indexOf('useLeftCollapsed(root)'))
})

test('Session delete lives in the hidden menu, not a row action', async () => {
  const plugin = await read('src/client/plugin.js')
  assert.equal(plugin.includes("sidebar.workspaces.session.row.action"), false)
  assert.equal(plugin.includes("sidebar.workspaces.session.menu.item"), true)
})

test('workspace move entry is registered in the workspace context menu, not Settings', async () => {
  const plugin = await read('src/client/plugin.js')
  const settings = await read('src/client/features/settings/SettingsSection.jsx')
  assert.match(plugin, /target:\s*'workspace',\s*order:\s*250/u)
  assert.equal(settings.includes('WorkspaceMoveDialog'), false)
})

test('move/copy dialog defaults to move', async () => {
  const source = await read('src/client/features/settings/WorkspaceMoveDialog.jsx')
  assert.ok(source.includes('const [copyMode, setCopyMode] = useState(false)'))
  assert.ok(source.includes('deleteSource: !copyMode'))
  assert.ok(source.includes("t('settings.move.moveSessions')"))
})

test('connection form, root-bound remote picker, and move dialog are wired', async () => {
  const form = await read('src/client/features/settings/ConnectionForm.jsx')
  const dialog = await read('src/client/features/workspace/WorkspaceDialog.jsx')
  const move = await read('src/client/features/settings/WorkspaceMoveDialog.jsx')
  assert.ok(form.includes("settings.connections.rootPath"))
  assert.ok(form.includes('defaultRootForUser'))
  assert.ok(form.includes('rootTouched'))
  assert.ok(dialog.includes('remote.listing?.rootPath'))
  assert.ok(dialog.includes('remotePathOutsideRoot'))
  assert.ok(dialog.includes('remoteCrumbs'))
  assert.ok(move.includes('defaultTarget'))
  assert.ok(move.includes('targetInsideRoot'))
  assert.ok(move.includes("const resolvedTarget = target !== '' ? target : (mode === 'to-remote' ? defaultTarget : '')"))
  assert.ok(move.includes("event.key !== 'Tab'"))
  assert.ok(move.includes('event.preventDefault()'))
  assert.equal(move.includes("settings.move.projectName"), false)
  assert.equal(move.includes("settings.convert.title'"), false)
})

test('Files surfaces bind context menus and the move action has an icon', async () => {
  const plugin = await read('src/client/plugin.js')
  const tree = await read('src/client/features/files/FileTree.jsx')
  const tabs = await read('src/client/features/files/EditorTabs.jsx')
  const scm = await read('src/client/features/git/SourceControl.jsx')
  assert.ok(plugin.includes('registerFilesContextMenus'))
  assert.ok(plugin.includes("icon: { key: 'remote-workspaces.move' }"))
  assert.ok(tree.includes("openContextMenu('remote-files.tree'"))
  assert.ok(tabs.includes("openContextMenu('remote-files.tabs'"))
  assert.ok(scm.includes("openContextMenu('remote-files.scm'"))
})

test('native workspace delete menu is replaced by the options dialog', async () => {
  const plugin = await read('src/client/plugin.js')
  const host = await read('src/client/features/workspace/WorkspaceDeleteHost.jsx')
  const dialog = await read('src/client/features/settings/WorkspaceDeleteDialog.jsx')
  assert.ok(plugin.includes('installWorkspaceDeleteIntercept'))
  assert.ok(plugin.includes('installWorkspaceDeleteRowHider'))
  assert.ok(plugin.includes("id: 'remote-workspaces.delete'"))
  assert.ok(plugin.includes("label: t('settings.delete.menuAction')"))
  assert.ok(plugin.includes('remote-workspaces-delete-host'))
  assert.ok(host.includes("contextMenus.active?.getSnapshot?.()"))
  assert.ok(host.includes("settings.delete.menuLabel"))
  assert.ok(host.includes('button[role="menuitem"]'))
})

test('workspace picker merges breadcrumbs and keeps its loader stable', async () => {
  const dialog = await read('src/client/features/workspace/WorkspaceDialog.jsx')
  assert.ok(dialog.includes('boundedCrumbs'))
  assert.ok(dialog.includes('name: normalized, path: normalized'))
  assert.ok(dialog.includes('}, [t])'))
})

test('move dialog closes early and guards target New Session', async () => {
  const dialog = await read('src/client/features/settings/WorkspaceMoveDialog.jsx')
  const guard = await read('src/client/features/workspace/move-pending.js')
  const plugin = await read('src/client/plugin.js')
  assert.ok(dialog.includes('beginMove(resolvedTarget)'))
  assert.ok(dialog.includes('onClose()'))
  assert.ok(dialog.includes('endMove(token)'))
  assert.ok(guard.includes('pendingMoveTargets'))
  assert.ok(guard.includes('settings.move.pendingSession'))
  assert.ok(plugin.includes('installMoveStartGuard'))
})

test('client locale registration is disposable and local delete stays local', async () => {
  const i18n = await read('src/client/core/i18n.js')
  const host = await read('src/client/features/workspace/WorkspaceDeleteHost.jsx')
  const dialog = await read('src/client/features/settings/WorkspaceDeleteDialog.jsx')
  assert.ok(i18n.includes('ctx.effect(() => ctx.locale.register'))
  assert.ok(host.includes("entry.remote === true"))
  assert.ok(dialog.includes("t('settings.delete.descriptionLocal'"))
})

test('deleted sessions are removed from the client list', async () => {
  const session = await read('src/client/features/session/SessionDelete.jsx')
  const host = await read('src/client/features/workspace/WorkspaceDeleteHost.jsx')
  const dialog = await read('src/client/features/settings/WorkspaceDeleteDialog.jsx')
  assert.ok(session.includes('handleSessionRemoved'))
  assert.ok(host.includes('handleSessionRemoved'))
  assert.ok(dialog.includes('onDone(result, { deleteSessions })'))
})
