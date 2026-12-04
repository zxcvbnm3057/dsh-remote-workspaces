# Changelog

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
- Global SSH connection settings with host-key pinning, password/key/agent auth and test feedback.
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
