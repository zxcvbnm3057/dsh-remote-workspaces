# 行为与运维细节

本文是 `dsh-remote-workspaces` 的运行时契约：路径语义、执行行为、RPC、磁盘布局、限制和排障。设计动机见 [DESIGN](DESIGN.md)。

> - 适用 DSH：`>=0.2.3-alpha.3 <0.3.0-0`
> - 当前包版本：1.3.0

## 1. 路径与工作区语义

### 1.1 远端绝对路径

- 远端路径必须是绝对 POSIX 路径；反斜杠、NUL 被拒绝。
- 路径会经过 `posix.normalize`；例如 `/home/user/../project` 归一化为 `/home/project`。
- Workspace path 就是远端路径本身。DSH 侧栏、Session header、日志和工具结果中看到的路径都是该路径。
- 本机不会出现 `/tmp/dsh-remote-workspaces/<uuid>` 之类的占位目录。

### 1.2 路径归属

`WorkspaceRegistry` 保存工作区映射（`workspaceId`、`connectionId`、`remotePath`、`docker` 等）。解析一个路径时：

1. 必须是绝对路径；
2. 找出所有 `remotePath` 是它本身或祖先的记录；
3. 选最深的记录；
4. 同深度有多个记录时返回 `ambiguous`，provider 抛出明确错误，不猜测。

没有匹配记录的路径交给本地实现。因此本地工作区与远程工作区可以在同一 DSH 实例中共存。

### 1.3 target key

`ctx.fs` 的远端 target 使用 `drw:<workspaceId>:<remotePath>`。`displayPath` 是真实远端路径。target key 只用于 provider 内部身份，不展示给用户。

## 2. SSH 连接

### 2.1 认证

| 方式 | 说明 |
|---|---|
| `key` | 使用本机可读的私钥路径；可保存 passphrase |
| `password` | 使用 askpass 脚本；可保存密码 |
| `agent` | 使用当前环境的 ssh-agent |

保存连接前会先 probe：读取并固定主机密钥、读取 `$HOME`、探测 Docker 版本、Git/rg 是否存在。失败不会写入连接。连接保存根工作区目录（`rootPath`）；新建连接默认 `/home/<user>/workspace`，用户名字段变化时同步，手动编辑后固定（`rootPathManual`）。旧记录没有该字段时回退到 `$HOME`，`/` 被拒绝。

### 2.2 主机密钥

- 首次 probe 使用 `ssh-keyscan` 获取主机密钥，写入 `$stateDir/known_hosts/<connectionId>.known_hosts`（0600）。
- 后续 ssh 使用 `StrictHostKeyChecking=yes`、`UserKnownHostsFile=<该文件>`、`GlobalKnownHostsFile=/dev/null`。
- 主机密钥变化时连接失败；不会静默接受新密钥。确认主机确实更换后，删除连接并重新添加（会重新固定）。

### 2.3 连接复用

- `ControlMaster=auto`、`ControlPath=/tmp/dsh-remote-workspaces-run/<hash>/<hash>.sock`、`ControlPersist=300`。
- 控制 socket 位于本机临时目录，DSH 重启后失效，按需重连。
- 密码/口令通过 `SSH_ASKPASS` 环境传给 ssh；不写入 argv。

### 2.4 常用 SSH 选项

```
-p <port>
-o StrictHostKeyChecking=yes
-o UserKnownHostsFile=<stateDir>/known_hosts/<connectionId>.known_hosts
-o GlobalKnownHostsFile=/dev/null
-o ConnectTimeout=12
-o ServerAliveInterval=30
-o ServerAliveCountMax=3
-o ControlMaster=auto
-o ControlPath=<runtimeDir>/<hash>.sock
-o ControlPersist=300
-o ForwardAgent=no
-o LogLevel=ERROR
```

## 3. 工作区生命周期

### 3.1 创建

1. 校验连接与远端路径：路径必须在连接的根工作区目录下，且目标不存在或为空目录。
2. `statRemote` 目标；不存在时按 `createFolder` 决定 `mkdir -p` 或报错；必须是目录。
3. 注册 DSH Workspace（`createCanonicalWorkspace`），安装 entity 适配。
4. 如果启用 Docker：拉取/复用镜像、创建/复用容器、探测 shell、按需安装工具。
5. 确保远端 `rg` 可用：`~/.dsh-remote/bin/rg`。
6. 写入状态并通过 `manager.mutate` 持久化。

任何步骤失败都会删除刚创建的 DSH Workspace 登记；远端目录和已创建容器不会被回滚（容器保留便于排查/复用）。

### 3.2 标题

默认标题为 `<远端目录 basename> · <容器名或连接名>`，超过 120 字符截断。

### 3.3 删除

`workspace.remove` 支持四个独立选项：

| 选项 | 行为 |
|---|---|
| `removeContainer` | 执行 `docker rm -f`，失败只记录 warning |
| `deleteSessions` | 永久删除该 Workspace 的 `sessionIds`（停止工作、解除登记、删除本机日志目录），单个失败收集到 `errors` |
| `deleteDirectory` | 删除远端工作区目录；拒绝 `/` 和连接的 HOME；目录不存在视为已删除 |
| 默认 | 只移除 DSH 登记和插件映射，不删除文件/容器/会话 |

- 删除目录在会话文件删除之前执行；目录删除失败会抛错并保留 Workspace 登记。
- 删除 DSH Workspace 失败会被吞掉，但仍移除插件映射并持久化。
- `session.delete` 直接删除 JSONL session 目录（`root/<project>/<session>/`），并停止工作、解除 workspace/pin/archive 引用；不可恢复。

### 3.4 容器约定

- 名称默认 `dsh-<hash>`；可自定义，但必须唯一。
- 启动参数：`docker run -d --init --name <name> --label dsh.remote.workspace=<id> --label dsh.remote.path=<remotePath> -v <remotePath>:<remotePath> -w <remotePath> <image> sleep infinity`。
- 已存在同名容器时：
  - 路径 label 不一致 → 报错，要求换名；
  - 已停止 → `docker start`；
  - 已运行 → 复用。
- shell 通过 `docker exec <name> sh -c 'command -v bash ...'` 探测，选择 `bash` 或 `sh`。
- 安装工具（默认开启）：git、ripgrep、pip 可用时安装 ruff + python-lsp-server；步骤 best-effort，返回执行日志。

### 3.5 镜像预设

内置：Python 3.14、Node.js 22、Rust 1、Go 1.24、Ubuntu 24.04。插件配置 `imagePresets` 非空时整体替换内置预设。

## 4. 文件系统行为

### 4.1 读取

- 文本读取上限 64 MB（`TEXT_LIMIT`）；二进制内容（含 NUL）报 `FS_NOT_TEXT`。
- 非 UTF-8 文本报 `FS_NOT_TEXT`。
- `readBytes` / 文件预览上限 64 MB。
- 二进制预览走同源 `GET /api/dsh-remote-workspaces/file?path=...`；支持 `HEAD`。

### 4.2 写入与版本守卫

- 写入使用远端临时文件 + `mv -f` 原子替换，保留原有权限位；新文件默认 0644。
- `replaceIfVersion`：读取时记录 `<size>:<mtime>:<human>` 版本，写入前重新 stat；不一致报 `FS_STALE_VERSION`。
- `createIfAbsent`：目标已存在报 `FS_NOT_OBSERVED`。
- 同一 target 的写入通过内存锁串行化。
- 写入前读取旧内容生成 diff basis；超过 `diffBasisMaxBytes`（默认 10 MB）时不再读取 before。

### 4.3 换行

- 内部编辑 basis 使用 LF；`editText`/`patchText` 检测原文件 CRLF/LF 并在写回时恢复。
- 纯文本写入（不经过 edit/patch）按调用方传入内容原样写入。

### 4.4 edit / patch

- `editText` 使用字面量替换；`old_string` 必须非空；默认要求唯一匹配，`replaceAll` 可放宽。
- `patchText` 使用 DSH patch 语义；hunk 不匹配报 `FS_PATCH_MISMATCH`。
- 两者都支持版本守卫和 CRLF 保持。

### 4.5 删除与移动

- `deleteFile` 只删除普通文件；目录删除由上层工具/其他能力处理。
- `moveFile` 要求源和目标属于同一远程 workspace；跨 workspace 拒绝。
- 移动先写入目标，再删除源；源删除失败时返回 `sourceDeleted: false` 和 `sourceFailure`，目标写入保留。
- 删除前会尽量读取 before 内容用于变更汇总；读取失败时 before 为 null。

### 4.6 列表与 stat

- `listDir` 使用远端 `find -mindepth 1 -maxdepth 1 -printf ...`；返回 name/type/size/version。
- `stat` 跟随符号链接；`lstat` 不跟随。
- 目录类型归一化为 `file` / `directory` / `other`。

### 4.7 watch

- 首选远端 inotify：上传 `scripts/inotify-watch.py` 到 `~/.dsh-remote/bin/dsh-inotify-watch.py`（容器内为 `/tmp/dsh-inotify-watch.py`），通过持久 SSH 事件通道运行。
- 事件去抖 120 ms 后触发 `changed()`。
- SSH 事件通道失败、目标不存在或没有 Python 时回退版本轮询（1.5 s）。
- 取消 watch 会终止远端 watcher。

## 5. Shell 行为

### 5.1 路由

- 没有远端映射的 workdir 走 `SandboxBashExecutor` 原逻辑。
- 远程 workdir 必须是绝对路径；`read-only` 模式直接报错。
- Docker 工作区使用 `docker exec -i -w <remotePath> <container> <shell> -c <supervised>`；普通 SSH 使用 `cd <remotePath> && exec <shell> -c <supervised>`。

### 5.2 进程监督

- 远端命令在 `setsid`（可用时）下运行，pid 写入 `/tmp/dsh-remote-<uuid>.pid`。
- 取消/超时/SSH 断开：向进程组发送 TERM，短暂等待后 KILL；清理 pid 文件。
- `RemoteBashExecutor` 继承本地 executor 的超时、输出截断、后台任务和取消语义。

### 5.3 环境变量

- `dshEnv` 中以合法 shell 变量名传递，值用 shell quote；不把 Host 的完整环境透传到远端。
- Git 网络命令额外获得 `DSH_GIT_CREDENTIAL_FILE` 路径和 credential helper 配置；token 不在环境值里。

### 5.4 输出与错误

- 继承 DSH 的 stdout/stderr 上限和截断语义。
- 远端失败抛出明确错误；不会回退到本地执行。
- SSH 认证/主机密钥错误会保留 ssh 的 stderr；日志和 issue 中不要包含 secret。

## 6. 子进程与终端

### 6.1 Git

- `ctx.subprocess.spawn` 识别 argv[0] 为 `git`；cwd 在远程映射内时，把命令通过 SSH（或 `docker exec`）重放到远端 cwd。
- 网络操作（`clone`、`fetch`、`ls-remote`、`pull`、`push`、`remote`、`submodule`）才注入凭据 helper。
- Git 环境只转发 `GIT_*`、`LC_*`、`LANG`，不转发 Host PATH/HOME。
- `git fetch` 超时 120 s；其他命令使用调用方 signal/默认。

### 6.2 ripgrep / glob

- 识别 `rg` 或包含 `@vscode/ripgrep` 的 argv，替换为远端 `rgPath`（默认 `~/.dsh-remote/bin/rg`）。
- 每次创建远程 workspace 时尝试上传本地 rg；上传失败时 `rgPath` 为空，回退 PATH 中的 `rg`。
- 搜索使用 `rg --json`，`--max-count 200 --max-filesize 2M`，最多返回 500 条匹配；超过标记 `truncated`。

### 6.3 持久终端

- 远程 cwd 调用 `spawnTerminal` 时使用 `ssh -tt` 或 `ssh -tt ... docker exec -it`。
- 终端与侧栏 Terminal、`terminal_*` 工具共享同一个 controller/registry。
- Git 凭据在终端启动时创建临时文件；终端退出/关闭时清理，watchdog 兜底。
- PTY 不跨 DSH 重启保留；重启后需要重新打开。

### 6.4 取消

- `handle.terminate()` 对远程 handle 会额外触发远端 process-group kill。
- 调用方 abort signal 会触发远端 TERM→KILL，避免留下 `sleep`/测试进程。

## 7. LSP

- `lib/providers/lsp.js` 向 `ctx.lsp` 注册 provider。
- 语言服务器通过 `ctx.subprocess` 在远端 workspace 根目录启动；文件经 `ctx.fs` 读取。
- 默认服务器：

| id | 命令 | 扩展名 |
|---|---|---|
| python | `pylsp` | `.py`, `.pyi` |
| python-ruff | `ruff server` | `.py`, `.pyi` |
| typescript | `typescript-language-server --stdio` | `.ts`, `.tsx`, `.js`, `.jsx` |
| go | `gopls serve` | `.go` |
| bash | `bash-language-server start` | `.sh`, `.bash` |

- 单次请求超时 25 s；消息上限 32 MB；文档上限 8 MB。
- 找不到语言服务器或服务器退出时返回 `LSP_UNAVAILABLE`/`LSP_SERVER_EXITED`；按扩展名依次尝试候选服务器。

## 8. Git 功能

Host RPC 提供：

- `git.info`：repo、branch、branches、status、graph、commits。
- `git.commit`：单提交详情和 file status/numstat。
- `git.diff` / `git.diffWorking`：提交或工作区 diff。
- `git.stage` / `git.unstage` / `git.commitChanges` / `git.init`。
- `git.remotes` / `git.remote.set`。
- `git.fetch` / `git.switch` / `git.rebase` / `git.merge` / `git.createBranch`。
- `git.intercept`：读取/设置 Agent commit 拦截开关。

提交图、Source Control、branch pill 的 UI 行为见第 10 节。

## 9. RPC

### 9.1 传输

- WebSocket：`/api/dsh-remote-workspaces/ws`，owner principal，文本帧；请求 `{ id, endpoint, payload }`，响应 `{ id, ok, value | error }`。
- HTTP：`POST /api/dsh-remote-workspaces/rpc`，body `{ endpoint, payload }`，响应 `{ ok, value | error }`。
- 浏览器优先 WebSocket；连接/发送失败时回退 HTTP。
- 客户端 25 s app-level ping；服务端 30 s ping；连接超时 5 s；失败冷却 60 s；RPC 超时 120 s。
- 文件下载：`GET/HEAD /api/dsh-remote-workspaces/file?path=<absolute>`。
- Monaco：`/dsh-remote-workspaces/monaco/*`（同源静态资源）。

### 9.2 endpoint 表

| 分组 | endpoint |
|---|---|
| 描述符 | `descriptors` |
| 连接 | `connection.save`, `connection.test`, `connection.remove`, `browse`, `mkdir` |
| Git provider | `gitProvider.save`, `gitProvider.remove` |
| Git | `git.info`, `git.diff`, `git.init`, `git.stage`, `git.unstage`, `git.commitChanges`, `git.remotes`, `git.remote.set`, `git.diffWorking`, `git.intercept`, `git.commit`, `git.fetch`, `git.switch`, `git.rebase`, `git.merge`, `git.createBranch` |
| 文件 | `workspace.move`, `workspace.entry.create`, `workspace.upload`, `workspace.replace`, `workspace.search`, `workspace.stat`, `workspace.readFile`, `workspace.writeFile`, `workspace.listDir` |
| 工作区 | `workspace.options`, `workspace.convert`, `workspace.create`, `workspace.remove`, `workspace.selftest` |
| 会话/容器 | `session.delete`, `session.describe`, `containers` |

`workspace.create` 创建远程工作区；`workspace.entry.create` 创建文件/目录条目。两者含义不同，不可合并。

错误响应：

```json
{ "ok": false, "error": { "code": "REMOTE_...", "message": "human readable" } }
```

## 10. 客户端行为

### 10.1 Slot 与页面

- 目录选择流程：`conversation.hero.workspace.directoryFlow`、`sidebar.workspaces.directoryFlow`、`workspace.picker.directoryFlow`。
- Settings 页面、Session header chip、Environment 行、侧栏 Session 行徽标、Files chip、hover 徽标。
- Files 工作区注册 `files` tab，编辑器注册 `remote-edit`，diff 注册 `remote-git-diff`。
- `dsh-resource://file/**` 资源 tab 只做转发，最终进入唯一 Files tab。

### 10.2 会话/工作区操作

- 删除会话：Session 行 `...` 隐藏菜单中的“删除会话”，先弹 DSH 原生 Modal 二次确认，再调用 `session.delete`。
- 删除工作区：所有工作区右键菜单都隐藏原生“删除工作区”行，显示插件自己的“删除工作区…”行；Settings → Remote workspaces 的“删除”打开同一套选项。默认只移除 DSH 登记；可勾选删除会话、删除工作区文件，远程有容器时还可删除容器。本地路径来自 Workspace entity，远端路径来自 remote record。
- 移动/复制工作区：工作区行的 `...` 菜单中“移动工作区…”打开原生 Modal，位于“删除工作区”上方；本地→远程先选 SSH 连接；远程路径输入框留空时使用 hint 默认值（根工作区/源工作区标题），也可以直接编辑；聚焦后按 Tab 可把 hint 写入输入框（本地/远程路径输入框同理）。远程→本地只提取文件；默认移动，可勾选“复制而不是移动”。提交后对话框立即关闭，目标工作区的新建会话入口在 `workspace.convert` 完成前保持锁定。
- 移动、复制和远程新建在执行前检查目标路径：必须位于连接根工作区下，且不存在或为空目录。
- 新建目录选择器的面包屑以本地 `home` 或远程连接 `rootPath` 为根，根 crumb 显示完整路径，根之前的层级被合并；当前路径会过滤越界 crumb，Host 仍做最终校验。
- 所有确认、输入和错误提示走 `src/client/core/dialogs.jsx` 的 native dialog host；不再使用浏览器 `alert`/`confirm`/`prompt`。

### 10.3 Files 工作区

- 左侧：Explorer / Search / Source Control 三个可折叠区域，可拖动调整高度；左侧宽度可拖动。
- 中间：多文件 tab，可拖拽排序；关闭 dirty tab 需要确认。
- 右侧内容：Monaco 文本编辑、Markdown 默认预览（可切回编辑）、图片/PDF/媒体/二进制预览。
- Files 标题栏按钮切换浮动/停靠；浮动窗口位置和尺寸按工作区记忆。
- 浮动 Files 面板双击顶部拖动条切换页面内全屏；再次双击恢复原矩形。拖动/调整大小会先退出全屏，全屏期间不写浮窗矩形。
- Files 标题栏左侧面板按钮折叠/恢复 Explorer/Search/Source Control；状态按 workspace 在内存中隔离。
- Explorer 右键：新建文件/文件夹、重命名、复制一份、删除、复制路径/相对路径、刷新、全部折叠。
- Source Control 右键：打开差异、暂存/取消暂存、还原文件/文件夹、复制路径、刷新。
- Editor tab 右键：关闭、关闭其他、关闭左右、关闭已保存、全部关闭、保存、复制路径/相对路径。
- 文件树支持懒加载、新建文件/文件夹、折叠全部、拖拽移动、外部上传、拖到 composer 附件。

### 10.4 快捷键

| 快捷键 | 行为 |
|---|---|
| `Ctrl/Cmd+S` | 保存当前文本 tab |
| `Ctrl/Cmd+F` | Files 内搜索/定位 |
| `Ctrl/Cmd+W` | 关闭当前 editor tab（不是浏览器标签页） |
| `Ctrl/Cmd+Tab` / `Ctrl/Cmd+PageUp/PageDown` | 切换 editor tab |
| `Ctrl/Cmd+1..9` | 选择第 N 个 editor tab |
| `Ctrl/Cmd+Alt+Shift+E` | 打开 Files |
| `Ctrl/Cmd+Alt+Shift+F` | 打开搜索 |
| `Ctrl/Cmd+Alt+Shift+G` | 打开提交图 |
| `Ctrl/Cmd+Alt+Shift+P` | 提交搜索 |
| `Esc` | 关闭菜单/搜索 |

浏览器可能保留部分系统快捷键（例如 Windows Edge 的 Ctrl+W/Ctrl+Tab）；这是浏览器限制。

### 10.5 持久化 key

| key | 内容 |
|---|---|
| `dsh-remote-workspaces:tabs:<workspace>` | 打开 tab、active tab、未保存文本、滚动位置 |
| `dsh-remote-workspaces:tree:<workspace>` | Explorer 展开目录 |
| `dsh-remote-workspaces:float-rect:<workspace>` | 浮动窗口矩形 |
| `dsh-remote-workspaces:scm-view:<workspace>` | Source Control 树/平铺 |
| `dsh-remote-workspaces:minimap` | Monaco minimap 开关 |

### 10.6 事件

- `dsh-remote-git-changed`
- `dsh-remote-open-address`
- `dsh-remote-open-search`
- `dsh-remote-focus-search`
- `dsh-remote-explorer-action`
- `dsh-remote-search-action`
- `dsh-remote-scm-info`
- `dsh-remote-scm-refresh`
- `dsh-remote-minimap-changed`

## 11. 磁盘布局

```text
$DSH_HOME/storages/dsh-remote-workspaces/
  state.json                       # 0600；连接、工作区、Git provider
  known_hosts/
    <connectionId>.known_hosts     # 0600；固定主机密钥

/tmp/dsh-remote-workspaces-run/<stateDirHash>/
  askpass.sh                       # 0700；密码/口令 askpass
  <connectionHash>.sock            # ssh ControlMaster socket

远端：
~/.dsh-remote/bin/rg                # 上传的 ripgrep
~/.dsh-remote/bin/dsh-inotify-watch.py  # 普通 SSH 工作区的 watcher
/tmp/dsh-inotify-watch.py                # Docker 容器内的 watcher
/dev/shm/dsh-git-*                       # 临时 Git 凭据目录（不可用时回退临时目录）
```

## 12. 限制与故障

| 现象 | 处理 |
|---|---|
| `read-only` 下远程命令失败 | 切到 `workspace-write` 或 `danger-full-access`；这是预期限制 |
| SSH 登录失败 | 检查主机/端口/用户/私钥路径；确认本机 DSH 进程能读该私钥 |
| 主机密钥错误 | 确认主机身份；删除连接后重新添加以重新固定 |
| Docker 不可用 | 连接 probe 会显示 unavailable；工作区仍可作为普通 SSH 使用 |
| inotify 不可用 | 自动轮询；安装 Python 3 可恢复 inotify |
| LSP 不可用 | 在目标主机/容器安装对应语言服务器 |
| 移动/复制/新建目标目录非空 | 目标必须不存在或为空目录；插件不会覆盖 |
| 远程路径不在根工作区下 | 拒绝创建/浏览；先在连接设置中调整根工作区目录 |
| 删除源工作区后无法恢复 | 删除源文件不可撤销；先确认复制成功 |
| PTY 打开失败 | 目标环境可能缺少 PTY 能力（容器/内核限制）；ssh 命令和普通工具不受影响 |
| 页面 RPC 失败 | 检查反向代理是否转发 `/api/dsh-remote-workspaces/*`；WebSocket 不通会自动回退 HTTP |

## 13. 验证

- 单元/静态测试：`npm test`。
- 客户端构建：`npm run build:client`。
- 远端 SSH/Docker 集成：`node scripts/plugin-test.mjs`（需要 `TEST_HOST`/私钥环境，会创建并清理容器）。
- 测试记录与证据索引：[docs/tests/README.md](tests/README.md)。
