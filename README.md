# dsh-remote-workspaces

把远程 Linux 服务器上的目录变成 DeepSeek Harness（DSH）的工作区；可选 Docker 开发容器。远程工作区里的文件读写、bash、grep/glob、Git、LSP、后台任务和终端全部在远端执行，DSH 本机不保留工作区镜像目录。

> - 适用 DSH：`>=0.2.3-alpha.3 <0.3.0-0`
> - Node.js：`>=24.9.0`
> - 当前包版本：**1.3.0**（变更见 [CHANGELOG](CHANGELOG.md)）
> - 许可：[MIT](LICENSE)

![Files 面板与远程工作区](docs/screenshots/files-remote.png)

## 为什么需要它

常规远程开发方案通常会在本机放一份 mirror，再把工具调用“映射”过去，容易出现路径不一致、文件监听失效、Git 在错误目录执行等问题。本插件的选择是：

- **远端绝对路径就是 DSH Workspace path**，没有本地占位目录或 mirror。
- **替换执行 seam，而不是在工具层逐个打补丁**：`ctx.fs`、`ctx.shell`、`ctx.subprocess`、`ctx.lsp` 和持久终端都由同一套路径路由决定本地还是远端。
- **默认安全**：SSH 主机密钥固定、秘密只留在 Host、Git Token 不进入 argv/env/浏览器。
- **可选 Docker**：同一远端目录以相同绝对路径 bind mount 进容器，命令走 `docker exec`，终端走 `docker exec -it`。

## 功能

### 远程工作区

- 全局 SSH 连接：主机、端口、用户、私钥/密码/ssh-agent，以及根工作区目录（默认跟随用户名为 `/home/<user>/workspace`，手动编辑后固定）；首次连接固定主机密钥指纹，之后严格校验。
- 新建工作区时可在 Local / Remote SSH 之间选择；远程选择连接后默认浏览根工作区目录，远程路径必须位于根工作区目录下。
- 远程路径直接注册为 DSH Workspace；Session、自动化和恢复流程按远端路径工作。
- 删除工作区默认只移除 DSH 登记；所有工作区右键菜单都显示插件自己的“删除工作区…”行并隐藏原生行。打开插件删除对话框，可单独勾选删除会话（含本机日志）、删除工作区文件；远程工作区有容器时还可删除容器。若目标目录内嵌套了同一 SSH server 上的其他工作区，删除文件请求会被拒绝。
- 删除会话使用 DSH 原生模态框二次确认；确认后直接删除会话、工作区登记和本机 session 日志文件，不经过归档。
- 工作区菜单（“删除工作区”上方）提供移动/复制：先选 SSH 连接；远程路径留空时使用提示中的默认路径（根工作区/源工作区标题），也可以直接编辑；聚焦后按 Tab 可把 hint 写入输入框（本地/远程路径输入框同理）。默认移动，可勾选“复制而不是移动”保留源，目标必须不存在或为空。提交后对话框立即关闭；目标工作区的新建会话入口会锁定到移动完成，避免在文件/Session 传输期间创建会话。
- 所有确认/输入/错误弹窗使用 DSH 原生 Modal，不再使用浏览器 `alert`/`confirm`/`prompt` 或自绘对话框。

### 完整执行路由

| 能力 | 执行位置 |
|---|---|
| 文件 read/write/edit/patch/delete/move/list/stat/watch | 远端 POSIX 工具，经 `ctx.fs` |
| bash、后台任务、超时、输出截断、取消 | 远端 shell，经 `ctx.shell` |
| Git、ripgrep/glob、LSP、交互终端 | 远端进程，经 `ctx.subprocess` |
| 持久终端 | SSH PTY，或容器内 `docker exec -it` |
| LSP | 目标主机/容器内的语言服务器 |

- 文件 watch 优先使用远端 inotify（上传零依赖 Python watcher）；没有 Python 时回退到版本轮询。
- 远端命令运行在独立 process group 的 supervisor 下；取消、超时或 SSH 断开会发送 TERM→KILL。
- 远端 Git 网络命令自动复用全局 Git Token；token 只通过临时 0600 凭据文件读取。

### Docker 开发环境

- 目录以相同绝对路径 bind mount 进容器；容器使用 `sleep infinity` 保持运行。
- 镜像预设：Python 3.14、Node.js 22、Rust 1、Go 1.24、Ubuntu 24.04；也可手填镜像。
- 可选安装 git、ripgrep、ruff、python-lsp-server。
- 容器名默认 `dsh-<hash>`，可在 `docker ps` 中直接看到；Settings 里显示完整容器 ID/镜像 ID。

### 文件与编辑器

- 右侧 Files 工作区：懒加载文件树、搜索、Source Control、多文件 tab。
- Monaco 文本编辑（Ctrl/Cmd+S、版本守卫保存）、Markdown 默认打开预览并可切回编辑、图片缩放/平移、PDF/视频/音频预览、十六进制预览。
- 文件/文件夹新建、重命名、复制一份、删除、拖动移动、外部上传、拖到 composer 作为附件。
- Explorer / Source Control / Editor tab 提供右键菜单：新建/删除/复制路径、暂存/还原、关闭其他/左右/已保存等。
- 所有 `dsh-resource://file/**` 链接统一进入 Files 编辑器。
- tab、未保存文本、滚动位置、文件树展开状态、浮动窗口尺寸按工作区持久化。

### Git

- Source Control：staged/unstaged 分组、单文件暂存/取消暂存、提交框、初始化仓库。
- 提交图：分支过滤、提交搜索、内联详情、变更文件树、按提交/file diff。
- composer 下方 branch pill：搜索/切换本地和远端分支、新建分支、rebase、merge、fetch。
- 远端 remote 表格内联编辑与新增。
- 可选拦截 Agent 发起的 `git commit`，要求人工在 Source Control 审阅后提交。

### UI 与可访问性

- 工作区行、hover、Session header、Files chip、Environment 行显示 Remote/Local 与 Docker/SSH 类型。
- Files 顶部路径显示 `<连接名>:<远端路径>`。
- 中英双语（`locale/zh.json`、`locale/en.json` 共用 `ui.*` key）。
- RPC 使用 document-relative URL，兼容 `/web/ui/` 等反向代理前缀。

## 环境要求

- DSH `>=0.2.3-alpha.3 <0.3.0-0`，web profile。
- 构建/开发需要 Node.js `>=24.9.0`。
- 远端 Linux + OpenSSH；Docker 可选。
- 私钥路径是**运行 DSH 的本机环境**可读的路径，例如 `/home/node/.ssh/id_ed25519`。
- 远端建议安装 Python 3（inotify watcher；缺失时轮询）和所需语言服务器。

## 安装

从本目录安装到 DSH profile：

```bash
dsh plugin --profile web add /absolute/path/to/dsh-remote-workspaces
```

开发时也可以保持 `link:` 安装：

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

然后**重启 DSH**。插件是 bundle，会通过 [cordis.patch.yml](cordis.patch.yml) 替换 fs/shell 后端并挂载终端组；只在页面刷新不会加载 Host 变更。

升级插件后同样需要重启 DSH。客户端 `client.js` 的改动可以刷新页面生效。

## 快速开始

1. **添加连接**：Settings → Remote workspaces → Add connection，填写主机、端口、用户、认证方式和根工作区目录；点 Test，看到 `Connected · Docker <version>` 即成功。
2. **添加工作区**：侧栏 Add workspace → Remote SSH，选择连接，在根工作区目录下浏览或输入绝对路径；目标必须不存在或为空。
3. **可选 Docker**：勾选 Docker environment，选择镜像；默认安装开发工具。
4. **创建并打开**：创建完成后从侧栏打开工作区，新建 Session；所有内置工具都进入远端。
5. **使用 Files/Git/Terminal**：Files 面板、Terminal 卡片、Source Control 和 `terminal_*` 工具共享同一远端执行目标。

> read-only 权限模式不支持远程执行；远程命令需要 `workspace-write` 或 `danger-full-access`。

## 配置

插件在 `index.js` 中暴露两个配置项：

| 配置 | 默认值 | 说明 |
|---|---|---|
| `stateDir` | `$DSH_HOME/storages/dsh-remote-workspaces` | `state.json`、`known_hosts/` 和控制 socket 的父目录 |
| `imagePresets` | 空数组 | 替换工作区对话框中的 Docker 镜像预设；每项含 `id`、`label`、`image`，可选 `language`、`description` |

相关环境变量：

| 变量 | 默认值 | 用途 |
|---|---|---|
| `DSH_HOME` | `~/.dsh` | DSH 数据根目录，决定默认 `stateDir` |
| `DSH_SSH_BINARY` | `/usr/bin/ssh` | 替换 SSH 客户端路径 |
| `DSH_SSH_KEYSCAN` | `/usr/bin/ssh-keyscan` | 替换主机密钥探测客户端 |
| `DSH_RIPGREP_BINARY` | DSH 内置 ripgrep 路径 | 上传到远端的本地 rg 二进制 |

状态文件 `state.json` 为 0600，保存连接（含可选择保存的密码/口令）和 Git Token；浏览器永远拿不到秘密字段。详见 [SECURITY.md](SECURITY.md)。

## 架构

```text
Browser (client.js)
  │  WebSocket RPC / HTTP fallback
  ▼
DSH Host ── index.js ── RemoteWorkspaceManager（组合根）
  │                         ├─ core/        paths / state / runtime / validation
  │                         ├─ transport/   ssh / docker / fs-ops / credentials / transfer
  │                         ├─ providers/   ctx.fs / ctx.shell / ctx.subprocess / ctx.lsp
  │                         ├─ features/    connections / workspaces / files / search / git /
  │                         │               sessions / conversion / selftest
  │                         └─ api/         HTTP RPC / WebSocket RPC / Monaco / tools
  ▼
SSH host ── 远端 POSIX / shell / Git / LSP / PTY
  └─ 可选 Docker container（相同绝对路径 bind mount，docker exec）
```

关键约束：

- 远端路径直接作为 Workspace path；本机不创建 mirror。
- `ctx.fs`/`ctx.shell` 由本插件提供，因此插件 `inject` 不能等待依赖它们的 `sessionController`；该补丁在 fs/shell 安装后延迟注入。
- provider 通过 `runtime.registry` 解析路径，并在请求时通过 `manager.connection/record` 查表；transport 不依赖 feature 模块。
- 浏览器 RPC 按 `id` 关联并发请求，带心跳、自动重连和 HTTP 回退。

完整决策、数据模型和扩展点见 [docs/DESIGN.md](docs/DESIGN.md)；运行时契约见 [docs/DETAIL.md](docs/DETAIL.md)。

## 开发

```bash
pnpm install --ignore-scripts   # esbuild / lucide-static
npm test                        # host 单元测试（不连接远端）
npm run build:client            # 生成 client.js
find lib -name '*.js' -print0 | xargs -0 -n1 node --check
node --check index.js
```

- Host 侧（`index.js`、`lib/`）改动后重启 DSH。
- Client 侧（`src/client/`）改动后运行 `npm run build:client`，刷新页面。
- 远端集成测试脚本需要可用的 SSH 主机和私钥；部分脚本会创建并清理 Docker 容器。
- 详细流程、调试方法和发布步骤见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)；代码/目录/安全规范见 [docs/CONVENTIONS.md](docs/CONVENTIONS.md)。

## 已知限制

- read-only 模式不支持远程执行。
- 远端 inotify 需要 Python 3；缺失时回退到版本轮询。
- 语言服务器必须安装在目标主机/容器；默认命令见 [DETAIL](docs/DETAIL.md)。
- Docker 固定同路径 bind mount + `sleep infinity`；暂不支持 compose、端口映射、自定义用户或挂载路径。
- 远端 Terminal 的实际 shell 由目标环境启动，选择器元数据仍来自 DSH 控制器。
- 工作区移动默认删除源工作区、源目录和源会话；勾选“作为复制而非移动”可保留源。目录/会话删除不可撤销。
- Chat Session 克隆会复制历史日志并改写 header cwd；工具结果中的历史绝对路径不会改写。
- 密码/口令/Git Token 保存在本机 `state.json`（0600）；只有密钥路径的连接不保存秘密。
- 自动化任务在 SSH 主机/密钥不可达时会报连接错误，不会回退到本地路径。
- Windows 浏览器会保留部分 Ctrl+W/Ctrl+Tab 快捷键；这是浏览器限制。

## 文档

- [文档索引](docs/README.md)
- [架构与设计](docs/DESIGN.md)
- [行为与运维细节](docs/DETAIL.md)
- [开发指南](docs/DEVELOPMENT.md)
- [开发规范](docs/CONVENTIONS.md)
- [路线图](docs/ROADMAP.md)
- [安全策略](SECURITY.md)
- [贡献指南](CONTRIBUTING.md)
- [行为准则](CODE_OF_CONDUCT.md)
- [测试记录](docs/tests/README.md)
- [发布记录](docs/releases/README.md)
- [第三方许可](docs/THIRD_PARTY.md)
- [变更记录](CHANGELOG.md)

## License

[MIT](LICENSE)
