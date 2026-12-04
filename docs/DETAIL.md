# 远程工作区

把远程 Linux 服务器上的一个目录（或服务器上的 Docker 开发容器）当作 DSH 的工作区：新建工作区时可以选本机目录，也可以选远程目录；远程工作区里的所有命令、文件操作、grep/glob、后台任务和交互终端都在远端执行。

## 使用方式

1. 在侧栏或空白会话里点击「添加工作区」。
2. 切到「远程 SSH」，新增一个连接：主机、端口、用户名、认证方式。
   - 私钥：填写**运行 DSH 的本机环境**可读的私钥路径，例如 `/home/node/.ssh/id_ed25519`；支持带口令的私钥。
   - 密码 / ssh-agent 也可用。
   - 首次测试连接会读取并固定服务器主机密钥，指纹显示在连接列表里；之后严格校验。
3. 浏览远程目录，或直接输入绝对路径；可以「新建文件夹」。
4. 可勾选「创建 Docker 开发环境」：
   - 基础镜像可选 Python 3.14（默认）、Node.js 22、Rust、Go、Ubuntu，也可手填镜像名。
   - 容器名默认是 `dsh-<hash>`，可用 `docker ps` 直接看到；界面与模型上下文里都会显示这个 hash 名和镜像 ID。
   - 远程目录以**相同绝对路径**挂载进容器，命令通过 `docker exec -i` 在容器内执行；终端使用 `docker exec -it`。
   - 「安装开发工具」会在容器内补 git、ripgrep、ruff（语言服务器）和 python-lsp-server。Python 3.14 官方 bookworm 镜像本身已带 git 与编译工具。
5. 点「创建远程工作区」。完成后从侧栏打开工作区，所有内置工具都走远端。

SSH 连接是**全局配置**：也可以在 **Settings → 远程工作区** 里统一新增、测试、编辑、删除。配置一次后，新建工作区只需要选择连接和目录。该页面还列出已登记的远程工作区、容器名、完整容器 ID、镜像 ID，并可移除登记或移除并删除容器。

本机工作区完全不受影响：没有远程映射的路径仍由原来的本地实现处理。

## 工作区路径

远程工作区的 **DSH Workspace 路径就是远端绝对路径本身**，不创建任何本地 mirror or placeholder。为绕过 DSH 的本地 stat：
- `workspaceRegistry.create()` / `resolveByPath()` 对远端路径走 canonical 创建和路径查找；
- `WorkspaceEntity.attachSession/status` 对远端路径跳过本地 realpath/stat；
- Session Agent 创建时跳过本地 `mkdir(cwd)`，canonical 仍通过 `ctx.fs` 解析远端。`installSessionAgentAdapters` 通过 `sessionController.agents` 完成这一步；`sessionController` 不能放在插件 inject 里（它依赖本插件提供的 fs/shell，会形成启动死锁），改成 fs/shell 安装完成后再用 `ctx.inject` 延迟打补丁。

侧栏工作区的原生 folder 图标会替换成区分类型的 Lucide 小图标：Docker 工作区用蓝色 container，普通 SSH 工作区用绿色 terminal；本地工作区保留 folder。标题只保留远端目录名和容器 hash 名。

## Git 凭据

Settings → Remote workspaces → **Git credentials** 配置一次提供商用户名 + Token；`lib/subprocess-patch.js` 在本地/SSH/Docker 的 Git 网络命令中注入 credential helper：

- 每个 Git 命令/终端创建一个 0600 的临时凭据文件，优先放在 `/dev/shm`（tmpfs），否则系统临时目录；helper 通过 `DSH_GIT_CREDENTIAL_FILE` 路径读取。
- 本地：临时文件路径进环境，内容不进 env/argv。
- 远端：token 通过 SSH stdin 传入，在远端 `/dev/shm`（或临时目录）创建临时文件；命令结束由 trap/显式清理。
- Docker：token 通过 docker exec stdin 写入容器 `/dev/shm`；清理也在容器内执行。bash/terminal 只拿到临时文件路径。
- 生命周期：subprocess 结束、bash 执行结束、terminal 关闭立即清理；本地 detached watchdog 监控 DSH PID，DSH 崩溃即删除；远端命令/终端有父 shell watchdog，SSH/DSH 断开也清理；24h 滑动窗口只做最后兜底；从不写入工作区。
- state.json 保存 Token（0600）；descriptors 只返回 `hasToken`。

## 远端 LSP / inotify / 编辑面板

- LSP：`lib/lsp.js` 注册 `ctx.lsp` provider；语言服务器通过远端 `ctx.subprocess` 启动，文件经 `ctx.fs` 读取。默认支持 pylsp/ruff、typescript-language-server、gopls、bash-language-server。
- inotify：`scripts/inotify-watch.py` 上传到远端，经持久 SSH 事件通道输出 inotify 事件；取消时 supervisor 终止 watcher。无 Python 时回退轮询。
- 编辑面板：`remote-edit` 右侧 Sidebar tab；文件树、版本守卫保存、分支列表、`git log --graph`。tab 可拖拽排序，文件可从 Explorer 拖到 composer 附加，聊天历史文件链接会进入 Files editor；Ctrl/Cmd+W 关闭 editor tab 而不是浏览器标签页。
- 分支切换：composer dock 的 branch pill；`git.info`/`git.switch`/`git.createBranch` RPC。
- 浏览器 RPC：持久 WebSocket `/api/dsh-remote-workspaces/ws`，按 `id` 关联请求，带心跳/重连；Host 未加载 WS 路由时回退到 `/api/dsh-remote-workspaces/rpc` HTTP。
- 持久终端：bundle patch 挂载 terminal registry/panel/tool，与 Terminal 卡片共用 `terminalController`。

## 编辑/转换

- 文件预览页签由 `remote-edit` resource tab 接管：文本文件直接编辑，非文本继续走官方预览；没有额外编辑菜单。
- 分支 pill 位于 composer dock；提交图从 branch pill 打开。
- Settings → Convert workspace：本地↔远程转换，tar 流复制；远程→本地只提取文件；默认保留两份，可显式删除源。
- 普通 Chat Session 克隆到目标 workspace：新 id、header cwd 改为目标路径、复制持久化事件历史。

## 已验证

- DSH 0.2.3-alpha.3（web profile，Docker 内运行）；插件以 `link:` 方式安装在本机 profile。
- 远端 Ubuntu 24.04、OpenSSH、rootless Docker 29.10.1。
- GUI：添加工作区对话框的本机/远程切换、远程目录浏览、新建目录、Docker 选项、创建过程进度与禁用重复提交。
- 全局 Settings → Remote workspaces：SSH 连接新增/编辑/删除、点击测试后显示 `Connected · Docker 29.10.1` 或用例错误、指纹；远程工作区列表显示完整容器 ID/镜像 ID，并可移除登记/移除并删除容器。
- 远端私钥登录、主机指纹固定、目录浏览/创建、`python:3.14-bookworm` 拉取、容器创建、`docker exec`、容器内 ruff/pylsp/git/ripgrep 安装。
- 经 `ctx.fs` / `ctx.shell` 的读写、stat、list、删除、远端 shell 自测；`spawnTerminal` 的 `ssh -tt` + `docker exec -it` 自测（容器内 `TERM_SELFTEST_OK`、`pwd` 正确）。
- 在 DSH 会话中实际执行：`pwd`、`hostname`、`python3 --version`、`git --version`，写入并读回 `hello.txt`；命令运行在容器 `dsh-<hash>` 内。
- 右侧边栏 File 面板：标题路径显示 `my-server:/home/user/project`（Docker 工作区同样显示 SSH 主机名，因为目录是挂载的）；树里正常列出 `hello.txt`/`src`，远端 inotify watch 已生效（外部创建文件后无需刷新即出现；watcher 取消后无遗留 Python）。
- 右侧边栏 Start → New terminal → Choose shell → bash：实际打开 `root@<container>:/home/user/project` 的 xterm，输入 `hostname; pwd; echo TERM_UI_OK` 返回容器 ID、远端目录和 `TERM_UI_OK`。
- 远程 Git：通过 `ctx.subprocess` 把 `git` 命令转发到宿主机/容器，`git rev-parse --show-toplevel`、`branch`、`status` 在两种模式下均返回远端路径与 `master`（Host 重启后供 Environment/变更面板使用）。
- 远程标识：侧栏工作区标题就是工作区级标识（`ux-test · dsh-...`，前面是蓝色 container 图标）；工作区 hover 卡顶部显示 `Remote · Docker` / `Remote · SSH` / `Local` 胶囊（中文界面为「远程 · Docker」/「远程 · SSH」/「本地」）；会话标题旁只显示 Lucide container（Docker）/ terminal（SSH）图标加 `dsh-<hash> · <container id 前 12 位>`（没有 Docker/SSH/Remote 文本；悬停显示完整容器 ID、镜像 ID、远端路径）；侧栏会话行按类型显示 container/terminal 图标。Environment 面板已验证：远端路径、SSH 主机、容器 hash/ID、Git 分支 master、Project directory、Local changes。
- 文件面板远端路径：`<连接名>:<remotePath>`，例如 `my-server:/home/user/project`；Docker 工作区也显示 SSH 连接名；本地工作区不受影响。
- 反向代理挂载验证：页面在 `http://127.0.0.1:3090/web/ui/`（模拟 public URL 的 `/web/ui/` 前缀）下登录后，客户端 RPC 地址为 `/web/ui/api/dsh-remote-workspaces/rpc`，经代理剥离前缀后返回 200；说明 RPC 使用 document-relative 路径，不再写死 `/api/...`。
- 图标依赖：`lucide-static`（ISC，devDependency；构建时把 SVG 内联进 client.js，运行时不加载额外包）。工作区行的原生 folder 图标通过按 workspace id 生成的 CSS mask 替换，因为 DSH 没有 workspace-row icon slot。
- 代码结构：`src/client/` 按 `plugin / api / i18n / ui / WorkspaceDialog / SettingsSection / SessionBadges` 拆分，`styles.css` 统一设计层，`locale/zh.json` 与 `locale/en.json` 使用同一套 `ui.*` key；`client.js` 由 `scripts/build-client.mjs` 打包生成。

## 已知限制

- **只读权限模式不支持远程执行**：远程命令需要 `workspace-write` 或 `danger-full-access`；`read-only` 会明确报错。
- DSH 的 `lsp` 工具仍在本机进程里启动语言服务器，远程工作区暂不转发；容器内的 pylsp/ruff 可供终端或编辑器使用。
- 每轮变更汇总/Environment 的 Git 行依赖 Host 的 git 转发。Workspace Write 模式下 forge 会先调用本地 `ctx.sandbox.confine` 包装命令；插件已为远程 workspace 旁路这个包装，让 git/rg argv 能被转发（已实测 Environment 显示 master、Project directory、Local changes）。
- 文件搜索（grep/glob）通过上传到远端 `~/.dsh-remote/bin/rg` 的 ripgrep 执行；首次创建时会上传。
- Windows Edge 会把 Ctrl+W、Ctrl+Tab 等保留快捷键在页面之外处理，插件的 editor keydown 捕获无法可靠阻止；这是浏览器限制，不是插件快捷键实现缺失。
- Docker 第一版固定「相同路径挂载 + `sleep infinity`」，还没有 compose、端口映射、自定义用户或挂载路径；后续可扩展。
- 远端命令统一由 process-group supervisor 执行；取消/超时/SSH 断开发送 TERM→KILL，远端进程组不会继续运行。
- 远程连接断开时，远程工作区的工具调用会返回明确错误；重新连接后即可继续。
- 删除工作区只移除 DSH 登记；不会删除远端目录。容器默认保留，可在管理入口选择一并删除。
- 如果填写了密码/私钥口令，它会保存在本机 `$DSH_HOME/storages/dsh-remote-workspaces/state.json`（0600）；只有密钥路径的连接不保存秘密。
- 右侧边栏 Terminal 与 agent `terminal_*` 共用持久化远端 PTY；shell 选择器仍是 DSH 控制器交互。
- 远端 shell 没有本机的 OSC 133 shell-integration 标记，空闲回收/命令边界提示可能不如本机精确。
- 文件面板标题的远端路径是客户端用 `[data-files-page]` / `[data-files-path]` 的 CSS 替换实现的（保留原生点击区域，title/aria-label 已改为远端路径）；点击路径弹出的目录菜单仍由 DSH 按 Workspace 路径构造。

## 重启、会话与自动化

- DSH 的 Session、Session 日志和自动化（scheduled task）记录都在本机 DSH 持久化；重启 DSH 后会话仍会恢复。
- SSH 连接本身不是常驻会话：插件按需重新建立 SSH，ControlMaster socket 在重启后失效；正在运行的远端 PTY/终端不会保留，远端后台进程是否继续取决于远端进程本身（断开 SSH 时可能收到 SIGHUP）。
- 自动化任务重跑时会重新加载插件映射、重新 SSH；如果那时主机/密钥不可达，任务会报连接错误，而不是回退到本地目录。远程工作区不再依赖 `/tmp` 占位，因此容器重建后只要插件状态还在，会话与自动化仍能定位远端路径。

## 更新方式

插件目录以软链接安装到 profile。修改本目录的代码后，**重启 DSH**（或由你在外部终端重新执行 `dsh plugin --profile web ...`）即可生效；不要在正在运行本插件的 agent 会话里调用 `install_bundle` / `set_plugin`，那会等待该 agent 结束并造成死锁。

客户端（`client.js`）的改动可以通过刷新页面加载；Host 侧（`lib/`、`index.js`，包括 git/文件 watch 转发）需要重启 DSH。修改客户端源码后运行 `node scripts/build-client.mjs` 重新生成 `client.js`。

## 测试记录

- 测试记录索引与模板：[docs/tests/README.md](tests/README.md)
- 2026-12-04 WebSocket + editor UI 测试矩阵、证据与复跑步骤：[docs/tests/2026-12-04-ws-editor-ui.md](tests/2026-12-04-ws-editor-ui.md)
