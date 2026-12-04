# Changelog

## 1.3.0 — 2026-12-05

### Added

- Vendored same-origin Monaco editor and diff editor; writable text editing, Markdown preview, image zoom/pan, PDF/video/audio previews, and hex fallback for unknown binaries.
- Multi-file editor tabs with `localStorage` persistence of open tabs, active tab, unsaved text and per-file scroll positions.
- VS Code-like file explorer: lazy tree, create file/folder, collapse all, internal drag-move, external upload, relative breadcrumbs and nested directory picker.
- Unified file-open routing: every `dsh-resource://file/**` open becomes a subtab of the Files editor.
- Global workspace search and replace with case/word/regex options, include/exclude filters, replacement preview, per-result dismissal and exclusion from replace.
- Standalone Git Graph tab replaced by an internal editor tab with branch filtering, commit search, expandable commit details, changed-file tree and per-commit diffs.
- Source Control view with staged/unstaged groups, per-file staging, tree/flat list, inline commit message, Git init, auto-refresh and inline working-tree diffs.
- Native-looking composer branch control with searchable local/remote branch list, checkout, rebase, merge, new branch and remote fetch; official worktree mode retained.
- Inline Git remote table editing with blur-to-save, Esc-to-cancel and a globe button that opens the remote in a new browser tab.
- Git Graph remote table now has a “New remote” row (name + URL) with validation; saving adds the remote and refreshes the list without leaving the graph.
- Optional agent `git commit` interception in plugin settings; manual Source Control commits remain available.
- Host RPCs for workspace stat/create/move/upload/search/replace, Git fetch/commit/stage/unstage/remotes/init/merge/rebase/working diffs, and same-origin file/Monaco asset routes.
- Delete Session from the Session “...” menu, gated by a native DSH confirmation; deletion removes the Session, its workspace accounting, and its local session log directory without archiving first.
- Delete any workspace from the workspace context menu or Settings with optional permanent Session deletion, workspace-file deletion (local or remote), and Docker-container removal for remote workspaces.
- SSH connections gained a root workspace directory (default `/home/<user>/workspace`, following the username until manually edited); remote browse/create/move/copy reject paths outside it and require an absent or empty target.
- Moving/copying a workspace preflights local source permissions and refuses to delete files when the target directory contains another workspace on the same SSH connection.
- Move or copy a workspace between local and remote storage from the workspace context menu (above Delete workspace), using a native DSH dialog. The dialog closes as soon as the request is sent; the target workspace's New Session action stays guarded until the conversion settles. The remote path hints a default below the connection root using the source title, uses that default when left empty, can be edited directly, and the target must not exist or must be empty. Optional Docker creation/source retention remain available.
- Markdown files open in preview by default, with the existing toolbar toggle back to Monaco editing.
- Double-clicking the floating Files panel's top drag bar fills the browser page; double-click again restores its previous rectangle, and a real drag or resize restores before following the pointer.
- The Files title bar now has a left-panel toggle that collapses Explorer/Search/Source Control so the editor fills the pane, and restores on the next click.
- The move dialog's path field fills its hint only when Tab is pressed with the field empty; focusing alone leaves it untouched. The same applies to the local target field.
- Explorer, Source Control, and editor tabs now have IDE-style context menus (new/rename/duplicate/delete/copy path, stage/restore, close others/left/right/saved). The workspace move action also has an icon.
- All project dialogs now use the DSH native `Modal`; confirmation/form dialogs use native `Button`/`Checkbox`/`Input` where applicable. Browser `alert`, `confirm`, and `prompt` are no longer used.
- Persistent WebSocket RPC transport at `/api/dsh-remote-workspaces/ws` with request correlation, heartbeat, reconnect, and an HTTP fallback for hosts that have not loaded the route yet.
- Editor tab drag reordering with persisted tab order.
- Drag a remote file from the Explorer onto the composer to attach it to the conversation; cached files use the native file drop, otherwise a synthetic drop resolves the remote bytes first.
- Editor-scoped shortcut capture for Ctrl/Cmd+W, Ctrl/Cmd+Tab, Ctrl/Cmd+PageUp/PageDown and Ctrl/Cmd+1–9, plus a dirty-tab unload guard.
- Left-aligned breadcrumbs that collapse leading ancestors at narrow widths while keeping the filename visible.
- Unified file-panel control system: 26px control height, 6px control radius, consistent borders, SVG action icons and non-shrinking toolbar buttons.
- Image preview mouse-wheel zoom, cursor-anchored scaling and full left/right/top/bottom pan/scroll reach.
- Search result clicks focus the matching line/column, including a repeat click on the same result after scrolling away.
- Source Control cleanup: removed the extra Changes row, made Staged/Unstaged collapsible with counts, moved the tree/flat toggle into the section header, persisted the chosen view per workspace, and restyled the commit box/change rows to match the rest of the panel.
- Explorer directory expansion is persisted per workspace in `localStorage`.
- Floating Files panels remember their position and resized rectangle per workspace.
- Files floating is now an explicit title-bar button that toggles float/dock; dragging the Files tab outside the sidebar no longer creates a floating panel.
- Source Control M/U/D markers use semantic colors: modified amber, untracked/added green, deleted red, renamed/copied brand.
- Files left navigation is easier to read: section headers 13px, tree rows 13px/26px, search results 12px, and Source Control metadata adjusted so `Source Control` no longer truncates.

### Changed

- The old inline workspace conversion panel was replaced by the native move/copy dialog while the existing `workspace.convert` Host operation remains the single implementation.
- Documentation was rebuilt around the current implementation: `README.md`, `docs/DESIGN.md`, `docs/DETAIL.md`, `docs/DEVELOPMENT.md`, `docs/CONVENTIONS.md`, `docs/ROADMAP.md`, the documentation/release/test indexes, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.editorconfig`, `.node-version`, `.gitattributes`, and GitHub issue/PR templates.
- Host code is now organized as `lib/{core,transport,providers,features,api}` with `lib/manager.js` as a composition root; the former 1,267-line manager is split into connection, workspace, file, search, Git, session, conversion, and self-test services.
- Client code is organized as `src/client/{core,components,features,styles}`; the files editor is split into breadcrumb, Markdown preview, shortcuts, tab persistence, and Monaco modules, and the stylesheet is split into ordered partials under `src/client/styles`.
- Added `npm test` host unit tests for paths, validation, state persistence, RPC dispatch, and manager services.
- Files tab now fills the remaining width; the save toolbar was removed.
- Explorer, Search and Source Control are collapsible vertical sections with draggable separators.
- Left sidebar and editor area are independently resizable; section drag speed is pixel-accurate.
- Search and Source Control refresh silently and reuse unchanged state to avoid UI jitter.
- Search hotkeys only take over when focus is inside the Files editor.
- Editor tab strip scrolls horizontally by mouse wheel.
- Added a persistent test-record index under `docs/tests/` with the 2026-12-04 WebSocket/editor/UI evidence set and a rerun checklist.

### Fixed

- Session deletion now removes the row from the client Session list immediately; workspace deletion removes deleted Session ids as well instead of leaving them in Ungrouped.
- Client locale dictionaries now unregister with the plugin, so HMR cannot leave stale locale keys; the workspace menu and delete dialog render localized labels after reload.
- Local workspace deletion no longer gets remote-only options: `workspace.options` includes local entries, and the delete host now requires `remote === true` before treating a row as remote.
- Session deletion now tolerates NFS `.nfs*` silly-rename placeholders left by an unlinked open session log, instead of failing the whole delete with `ENOTEMPTY`.
- The same-origin file route now reads through `manager.files.readBytes` after the Host service split; a regression test covers the route.
- `workspace.create` was declared twice in the RPC dispatch table, so remote workspace creation could fall into the file-entry handler; file/folder creation now uses `workspace.entry.create`, and a regression test asserts the two routes stay distinct.
- Git commands with a `timeoutMs` (notably `git fetch`) now actually enforce that deadline instead of silently ignoring it.
- Git credential files now fall back to the system temp directory when `/dev/shm` exists but is not writable, instead of silently dropping the credential helper for local Git commands.
- Recursive Monaco subscription disposal causing `RangeError: Maximum call stack size exceeded` and a crashed sidebar tab.
- Missing `Fragment` import that crashed the Files editor.
- Dock fallback infinite re-render (React #185).
- Editor column only occupying half the sidebar.
- Resizer position drift after collapse/expand.
- Image drag being intercepted by the attachment/drop flow.
- Remote listing now falls back to Git config and displays configured remotes even when `git remote -v` parsing is incomplete.
- Composer branch manager now lists remote-tracking branches for every configured remote instead of dropping `origin/*` refs before rendering.
- Chat-history file links now decode session-absolute paths correctly and hand off to the Files editor even when the transient resource tab opens in the background.
- Files editor initial-open handling no longer races with tab restoration, so a chat link opens its file after the Files tab is recreated.
- Files editor no longer writes an empty tab list to `localStorage` before restoration finishes, so reloads keep the previous tabs.
- Commit-graph columns no longer overlap in narrow sidebars; the header stays sticky and scrolls with the body.
- Buttons no longer collapse to unusable widths inside tight toolbars; text and icon padding/radii are consistent.
- Image preview no longer scales with a CSS transform that leaves the scroll area at the old size; zoom now resizes the image box and its canvas so all four edges are scrollable.
- Search results no longer stop at the first reveal when the same file/line is clicked again; a reveal nonce plus a post-layout pass keeps the cursor and scroll position on the hit line.
- Breadcrumb directory menus no longer prefix plain files with a `·` marker.
- Source Control change markers no longer sit under the vertical scrollbar; the list reserves a gutter and rows use border-box padding.
- Floating Files panels no longer reopen at the host default size after being resized, docked, and floated again.

See [docs/releases/v1.3.0.md](docs/releases/v1.3.0.md).


## 1.2.1 — 2026-12-04

### Fixed

- Opening a text file from the right Sidebar now decodes session file addresses whose path segment is already workspace-absolute, instead of prefixing the workspace a second time.
- Verified the file preview tab is replaced by the editable `remote-edit` tab in an isolated profile: `hello.txt` opened with its textarea content, no header edit menu, no console errors.

## 1.2.0 — 2026-12-04

### Changed

- The official file-preview tab is now replaced by the editable `remote-edit` resource tab for text files; there is no separate header edit menu. The branch popover remains the entry to the commit graph.

### Added

- Local ↔ remote workspace conversion from Settings: local→remote optionally creates Docker; remote→local extracts files only.
- Source and target are both kept by default; an explicit delete option removes source files/registration only after a successful copy.
- Ordinary Chat Sessions are cloned into the target workspace with their history and cwd rewritten to the target path.
- `workspace.options` and `workspace.convert` RPCs; tar-stream file copying in both directions.

## 1.1.0 — 2026-12-04

### Added

- Remote LSP provider for `ctx.lsp` plus an `lsp` tool fallback; language servers spawn inside the SSH host/Docker container and read sources through `ctx.fs`.
- Filesystem watch over a persistent SSH event channel using a zero-dependency Python inotify watcher (120 ms debounce); bounded polling fallback when Python is absent.
- Persistent `terminal_*` tools mounted with the experimental terminal registry/panel; agent terminals and the sidebar Terminal share the remote PTY.
- Remote process-group supervisor for `ctx.subprocess` and remote bash: TERM→KILL on local abort/timeout/SSH loss, so remote commands do not outlive their local SSH process.
- Right sidebar Edit tab: lazy file tree, text editor with Ctrl+S and version-guarded save, branch list and `git log --graph` commit graph.
- Composer branch switcher: search local/remote branches, `git switch`, create-and-switch, and open the commit graph.
- Git/workspace RPC: `git.info`, `git.switch`, `git.createBranch`, `workspace.readFile/writeFile/listDir`.

### Fixed

- Remote command cancellation now kills the remote process group instead of only closing local SSH.
- Remote watch no longer polls every 1.5 s when the target has Python 3.
- Remote terminals now persist through the terminal registry instead of only the sidebar card's transient shell.

See [docs/releases/v1.1.0.md](docs/releases/v1.1.0.md).

## 1.0.0 — 2026-12-04

First stable release.

### Added

- Remote-only DSH workspaces: the remote absolute path is the DSH Workspace path; no local mirror/placeholder.
- Global SSH connection settings with host-key pinning, password/key/agent auth, and test feedback.
- Global Git provider credentials (GitHub/GitLab/Gitee/custom) reused by local, SSH and Docker workspaces for HTTPS push/pull/fetch/ls-remote; tokens stay host-side and are passed per command.
- Optional Docker dev containers with same-path bind mount, `docker exec` commands and `docker exec -it` terminals.
- Full routing of fs, shell, Git, ripgrep/glob, background jobs, files panel, terminal, file watch and session context.
- Workspace/session/automation adapters for remote paths.
- Remote/local and Docker/SSH icons, Files path `connection:/remote/path`, hover `Remote · Docker` / `Remote · SSH` / `Local`, container/hash badges and Environment row.
- Chinese/English locale, split client modules, shared CSS design layer, generated `client.js`.
- Public-URL-relative RPC.

### Fixed

- Startup cycle caused by injecting `sessionController` (forgePanel unavailable).
- React #185 render loop when a remote Session badge appeared.
- Stale session projection caches causing conversations not to load.
- Git forwarding under Workspace Write being wrapped by the local sandbox.
- Local placeholder directory and legacy mirror state removed.

### Breaking

- No backward compatibility with v0 mirror workspaces. Re-register remote workspaces after upgrading.
- Requires DSH `>=0.2.3-alpha.3 <0.3.0-0` and a DSH restart.
- Old title markers (`Docker`/`SSH`/`▣`/`◈`) are gone.

See [docs/releases/v1.0.0.md](docs/releases/v1.0.0.md).
