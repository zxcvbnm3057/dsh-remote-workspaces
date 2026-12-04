# dsh-remote-workspaces

**把远程 Linux 服务器上的目录变成 DeepSeek Harness 的工作区。**  
远程工作区里的文件读写、bash、grep/glob、Git、后台任务和终端全部在远端执行；可选 Docker 开发容器，DSH 本机不再保留工作区镜像目录。

> 适用：DSH `>=0.2.3-alpha.3 <0.3.0-0`  
> 当前版本：**1.0.0**  
> 许可：MIT

![Files 面板与远程工作区](docs/screenshots/files-remote.png)

## 特性

- **全局 SSH 连接**：在 Settings → Remote workspaces 统一管理主机、端口、用户、私钥/密码/agent；首次连接固定主机密钥指纹，之后严格校验。
- **全局 Git 凭据**：配置一次 Git 提供商的用户名和 Token，本地、SSH、Docker 工作区的 `git push/pull/fetch/ls-remote` 自动复用；Token 只保存在 DSH 本机 state.json（0600），不会下发给浏览器，也不需要每个远端单独配置。
- **真正的 remote-only 工作区**：DSH Workspace 的路径就是远端绝对路径（例如 `/home/user/project`）。不再创建 `/tmp/dsh-remote-workspaces/<uuid>` 本地占位。
- **Docker 开发环境（可选）**：把同一远端目录 bind-mount 进容器，所有命令通过 `docker exec` 执行，终端使用 `docker exec -it`；镜像可选 Python 3.14 / Node 22 / Rust / Go / Ubuntu，或手填镜像名。
- **全量转发 DSH 内置能力**：
  - `ctx.fs`：read/write/edit/patch/delete/move/list/stat/watch
  - `ctx.shell`：bash、后台 jobs、超时与输出截断
  - `ctx.subprocess`：Git、ripgrep/glob、交互式终端
  - 文件面板、终端、Git/Environment、每轮变更汇总
- **会话与自动化可恢复**：DSH Session、日志和 scheduled automation 保存在本机 DSH；重启后按远端路径恢复，SSH/PTY 按需重连。
- **原生工作区 UI**：接管添加工作区流程，保留 Local / Remote SSH 两个 Tab。
- **远程标识**：
  - Docker 工作区：蓝色 container 图标；普通 SSH：绿色 terminal 图标
  - 工作区 hover：`Remote · Docker` / `Remote · SSH` / `Local`
  - Session header、Files chip、Environment 行显示容器名、SSH 主机和完整容器 ID
  - Files 顶部路径显示 `my-server:/home/user/project`
- **中英双语**：`locale/zh.json`、`locale/en.json` 共用 `ui.*` key。
- **反向代理友好**：RPC 使用 document-relative URL，`/web/ui/` 等 public URL 挂载前缀下可用。

## 安装

前置：

- DSH `>=0.2.3-alpha.3 <0.3.0-0`，web profile
- Node.js `>=24.9`（构建时）
- 远端 Linux + OpenSSH；Docker 可选
- 私钥路径是**运行 DSH 的本机环境**可读路径，例如 `/home/node/.ssh/id_ed25519`

从本目录安装到 profile：

```bash
dsh plugin --profile web add /absolute/path/to/dsh-remote-workspaces
```

或保持 `link:` 开发安装：

```bash
cd ~/.dsh/profiles/web
pnpm add link:/absolute/path/to/dsh-remote-workspaces
```

确认 profile 的 `package.json` 包含：

```json
{
  "dependencies": { "dsh-remote-workspaces": "link:/absolute/path/to/dsh-remote-workspaces" },
  "dsh": { "profile": { "bundles": ["dsh-remote-workspaces"] } }
}
```

然后**重启 DSH**。插件是 bundle，会通过 `cordis.patch.yml` 替换 fs/shell 后端，并接管添加工作区目录流。

安装/升级插件后不要只在页面刷新；Host 侧变更必须重启 DSH 进程或容器。

## 使用

1. **Settings → Remote workspaces → Add connection**：填写主机、端口、用户、认证方式和本机私钥路径；点 **Test**，看到 `Connected · Docker 29.10.1` 即成功。
2. **Settings → Remote workspaces → Git credentials → Add credential**：选 GitHub/GitLab/Gitee/自定义 host，填写用户名和 Personal Access Token。配置一次后，所有工作区的 HTTPS Git 网络操作自动复用；新增/编辑/删除凭据立即对后续 Git 命令生效，不需要重启 DSH（已经打开的终端需要重开，因为终端持有启动时的临时凭据文件）；Token 留空编辑表示保持原值。
3. 侧栏 **Add workspace → Remote SSH**：选择连接，浏览或输入远端绝对路径。
4. 可选 **Docker environment**：
   - 镜像默认 `python:3.14-bookworm`
   - 可选自动安装 git/ripgrep/ruff/python-lsp-server
   - 容器名默认 `dsh-<hash>`
5. 创建后从侧栏打开工作区并新建 Session。所有工具都进入远端。
6. Files 面板、Terminal、Environment/Git 可直接使用。Terminal 卡片需要 `Choose shell → bash` 后打开。
7. 工作区 hover 会显示 Remote/Local 和 Docker/SSH 类型；Files 顶部路径为 `<连接名>:<远端路径>`。

## 截图

| Docker 工作区 hover | 普通 SSH 工作区 |
| --- | --- |
| ![Docker hover](docs/screenshots/hover-docker.png) | ![SSH workspace](docs/screenshots/ssh-workspace.png) |

## 架构

```text
src/client/        UI：dialog / settings / badges / locale / styles
lib/ssh.js         OpenSSH + ControlMaster + askpass + 主机密钥
lib/fs-ops.js      POSIX shell 文件操作
lib/remote-fs.js   ctx.fs 远程 provider
lib/remote-shell.js ctx.shell 远程 executor
lib/subprocess-patch.js Git/rg/terminal 适配
lib/workspace-adapters.js DSH Workspace remote-only 适配
lib/manager.js     连接/工作区生命周期、Docker、selftest
lib/rpc.js         /api/dsh-remote-workspaces/rpc
index.js           Host 插件入口
client.js          浏览器 bundle（由 scripts/build-client.mjs 生成）
```

关键设计：

- 远端绝对路径直接作为 DSH Workspace path；没有本地镜像。
- DSH 的 `workspaceRegistry.create/resolveByPath`、`WorkspaceEntity.attachSession/status`、Session Agent 的本地 `mkdir` 做了 remote-aware 适配，避免对远端路径做本机 `stat`。
- SSH 进程、ripgrep、交互终端通过 `ctx.subprocess` 路由；Git 命令会在远端 cwd 执行。
- 文件 watch 使用 1.5s 轮询版本令牌；远端文件变化会自动刷新 Files。
- 远程路径的 UI 标识由 client 注入 CSS/DOM 补充；DSH 没有 workspace-row icon slot 和 hover slot。

## 已知限制

- **read-only 模式不支持远程执行**；远程命令需要 `workspace-write` 或 `danger-full-access`。
- **LSP 不转发**：DSH 的 `lsp` 工具仍在本机进程运行；容器里的 pylsp/ruff 可在终端使用，但不会接入编辑器 LSP。
- 远端 watch 是轮询，不是 inotify；默认 1.5s 延迟。
- Terminal 卡片的 shell 选择是 DSH 自身交互；agent 的 `terminal_*` 工具还依赖持久化终端能力。
- 远端 `/tmp` 控制 socket、ControlMaster 等只在当前 DSH 进程生命周期内有效；重启后重连。
- 远端命令取消会结束本地 SSH，远端进程可能继续运行一段时间。
- Docker 固定同路径 bind mount + `sleep infinity`；暂不支持 compose、端口映射、自定义用户或自定义挂载路径。
- 密码/私钥口令和 Git Token 保存在 `$DSH_HOME/storages/dsh-remote-workspaces/state.json`（0600）；只有密钥路径的连接不保存秘密，Token 永远不会返回浏览器。
- Git Token 不进入 argv、不进入工作区、也不常驻 shell 环境：每个 Git 命令/终端只获得一个 `0600` 的临时 tmpfs 凭据文件（优先 `/dev/shm`），helper 通过 `DSH_GIT_CREDENTIAL_FILE` 路径读取；文件在进程/终端退出时删除；本地另有 detached watchdog，DSH 崩溃时立即删除；远端命令有父 shell watchdog，SSH/DSH 断开也会清理；24h 滑动窗口只做最后兜底。
- 自动化任务在 SSH 主机/密钥不可达时会报连接错误，不会回退到本地路径。

## 与 VS Code 类工作台插件共存

本插件接管 DSH 的 `ctx.fs` / `ctx.shell`，让所有 DSH 内置工具走远端。第三方 VS Code 工作台如果直接使用 Node `fs` 或自带 SSH 执行层，不会自动复用本插件的远端路由：

- `dsh-vscode-workbench` 的 SSH 模式有自己的 `ssh_workspace` 工具和 tools.guard，会与我们的执行层冲突；不要在同一 Session 同时启用它的 SSH 目标。
- `DSH_VsCodeMode` 的远程适配面向 `.remote-ssh.json` 本地 mirror（dsh-remote-ssh），与本插件的 remote-only 路径不兼容；它不会接管 SSH，但编辑器可能读不到我们的远端文件。
- 如果需要一体化的远端 VS Code 工作台，应改造工作台的 Host 文件/Git/终端层使用 `ctx.fs`，而不是叠加两套远程执行。

## 开发

```bash
pnpm install --ignore-scripts   # 安装 esbuild / lucide-static
node scripts/build-client.mjs   # 生成 client.js
node --check index.js
node --check lib/*.js
```

`lucide-static` 是构建期依赖；SVG 会内联进 `client.js`，运行时不需要额外图标包。第三方许可见 [docs/THIRD_PARTY.md](docs/THIRD_PARTY.md)。

## 文档

- [详细说明与验证记录](docs/DETAIL.md)
- [v1.0.0 release note](docs/releases/v1.0.0.md)
- [变更记录](CHANGELOG.md)
- [第三方依赖](docs/THIRD_PARTY.md)

## License

MIT
