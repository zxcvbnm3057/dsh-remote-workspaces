# Changelog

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
