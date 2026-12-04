# 设计文档

本文解释 `dsh-remote-workspaces` 的架构、关键决策和扩展边界。它回答“为什么这样设计”，不替代 [DETAIL](DETAIL.md) 的运行时契约，也不替代 [CONVENTIONS](CONVENTIONS.md) 的编码规范。

## 1. 问题

DeepSeek Harness 的内置能力默认面向本机文件系统：

- 文件工具经过 `ctx.fs`，shell 经过 `ctx.shell`，Git/ripgrep/终端经过 `ctx.subprocess`。
- Workspace 创建、Session cwd、自动化和 `workspaceRegistry.resolveByPath` 都假设路径可以在本机 `stat`。
- 用户希望直接编辑、运行和调试远程 Linux 服务器上的项目，而不是维护两份文件。

本插件把“远程目录”变成一等 Workspace，同时保持 DSH 的工具语义、权限语义和 UI 形态。

## 2. 目标

1. **remote-only**：远端绝对路径就是 Workspace path，本机不产生 mirror。
2. **全量路由**：文件、命令、搜索、Git、LSP、终端和后台任务使用同一执行目标。
3. **本地不受影响**：没有远程映射的路径继续使用 DSH 原有本地实现。
4. **可恢复**：DSH 重启后，连接、工作区映射、Session 和自动化仍能按远端路径恢复。
5. **默认安全**：主机密钥固定；秘密只留在 Host；Token 不进入 argv、环境变量、工作区或浏览器。
6. **可维护**：按职责分层，provider/transport/feature/api 边界清晰，纯逻辑可单元测试。

## 3. 非目标

- 不做 VS Code extension host、完整 workbench 或通用远程 IDE。
- 不做本地镜像缓存、双向同步或离线编辑。
- 不接管 DSH 之外、直接使用 Node `fs` 的第三方插件。
- 不提供 compose、端口转发、自定义挂载路径或容器用户管理（当前版本）。
- 不在 read-only 权限模式下执行远程命令。
- 不把 Git Token 下发给浏览器或写入工作区。

## 4. 核心决策

| 决策 | 理由 | 代价/约束 |
|---|---|---|
| 远端绝对路径直接作为 Workspace path | 避免 mirror 带来的路径漂移、监听失效和 Git cwd 错误 | 必须适配 DSH 中假设本机 `stat`/`mkdir` 的少数位置 |
| 替换 `ctx.fs`/`ctx.shell` provider，而不是逐个工具打补丁 | 所有内置工具自动获得远端语义，新增工具无需重复适配 | 插件启动顺序敏感；必须自己保证本地路径回退正确 |
| `RemoteWorkspaceManager` 作为组合根，feature services 分管能力 | 避免 god object；依赖显式、可测试 | service 共享 manager 的 state/transport，需要遵守边界规范 |
| 路径路由用“注册表 + 最深匹配” | 支持一个连接下多个工作区、嵌套目录和会话 cwd | 同一路径被多个工作区覆盖时必须报歧义 |
| 浏览器 RPC 使用持久 WebSocket + HTTP 回退 | 并发请求按 id 关联，减少每次 UI 操作的重连开销 | 需要自己实现 WebSocket 帧、心跳和重连 |
| Monaco 同源托管 | 不依赖 CDN，反向代理下可用 | 构建产物较大（约 6 MB assets） |
| Git Token 只通过临时 0600 凭据文件暴露 | 避免 token 进入 argv/env/日志/工作区 | 需要本地/远端/容器三套清理与 watchdog |
| Docker 同路径 bind mount | 远端路径在主机和容器中一致，文件工具与 Git 不会错位 | 不支持不同挂载路径、compose 或端口映射 |

## 5. 系统上下文

```text
┌────────────────────────────── Browser ──────────────────────────────┐
│ plugin.js: slots / tabs / badges / settings / workspace dialog      │
│ core/api.js: WebSocket RPC (primary) + HTTP fallback                │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ authenticated same-origin
┌───────────────────────────────▼─────────────────────────────────────┐
│ DSH Host                                                            │
│  index.js                                                            │
│   ├─ RemoteWorkspaceManager (composition root)                      │
│   │   ├─ ConnectionService / WorkspaceService / SessionService       │
│   │   ├─ WorkspaceFileService / WorkspaceSearchService / GitService  │
│   │   ├─ ConversionService / SelfTestService                         │
│   │   └─ SshTransport + WorkspaceRegistry + durable state           │
│   ├─ RemoteFileSystem  (ctx.fs)                                     │
│   ├─ RemoteBashExecutor (ctx.shell)                                 │
│   ├─ subprocess adapters (Git/rg/LSP/terminal)                      │
│   ├─ RemoteLspProvider (ctx.lsp)                                    │
│   └─ RPC routes + agent tools + Monaco assets                       │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ ssh / ssh -tt / docker exec
┌───────────────────────────────▼─────────────────────────────────────┐
│ Remote Linux host                                                   │
│   POSIX tools · bash · git · rg · language servers · PTY            │
│   └─ optional Docker container (same absolute path bind mount)      │
└─────────────────────────────────────────────────────────────────────┘
```

`cordis.patch.yml` 做三件事：

1. 禁用 `fs-sandbox`、`bash-sandbox` 和 `directory-picker` 的默认实现。
2. 插入本插件的 directory-picker 替代和 Host bundle。
3. 挂载 `@deepseek-ai/dsh-terminal` 的 registry/panel/tool，使侧栏终端与 `terminal_*` 工具共用持久远端 PTY。

## 6. Host 分层与依赖规则

```text
lib/
  manager.js             组合根：state、transport、service 装配、descriptors
  core/                  paths、state、runtime、validation、errors
  transport/             ssh、process、fs-ops、docker、credentials、transfer
  providers/             filesystem、shell、subprocess、lsp、workspace-adapters、fs-text
  features/              connections、workspaces、files、search、git、sessions、conversion、selftest
  api/                   rpc、ws-rpc、monaco-assets、tool、lsp-tool
```

依赖方向：

- `core` 不依赖 `transport`、`providers`、`features`、`api`。
- `transport` 只依赖 `core` 和 Node 标准库；不依赖 `features`。
- `providers` 可以依赖 `core`/`transport`；通过 `runtime.registry` 解析路径，并在请求时通过 `runtime.manager.connection/record` 查表，不直接依赖 feature 实现。
- `features` 通过构造时注入的 `manager` 访问 state/transport/其他 service；不允许反向依赖 `api`。
- `api` 依赖 `features`/`manager`，是唯一的入口适配层。
- `index.js` 只做 Cordis 装配，不承载业务逻辑。

服务之间只通过 manager 暴露的有限接口协作：

```js
manager.state          // 持久化状态（service 修改后调用 manager.mutate）
manager.mutate(fn)     // 串行保存并重发 transport/registry 快照
manager.connection(id) // 连接记录
manager.record(id)     // 工作区映射记录
manager.transport      // SSH 传输
manager.logger
manager.registry       // 远端路径注册表
```

## 7. 路径模型

### 7.1 远端路径

- 必须是绝对 POSIX 路径；反斜杠和 NUL 被拒绝。
- 统一用 `posix.normalize` 归一化。
- `WorkspaceRegistry.findRemote(path)` 取**最深**的覆盖记录；同一深度多个记录时返回 `ambiguous`，调用方必须拒绝操作。
- `isUnder(parent, child)` 使用目录边界判断，`/a/b` 不匹配 `/a/bc`。

### 7.2 target key

`ctx.fs` 的 target 需要稳定标识。远端 target 使用：

```text
drw:<workspaceId>:<remotePath>
```

`RemoteFileSystem` 通过 `resolve()` 把绝对路径映射到 `{ targetKey, displayPath }`，其中 `displayPath` 是真实远端路径，保证工具输出、错误信息和后续绝对路径解析一致。`Runtime.registry` 同时提供：

- `targetKey(record, remotePath)`
- `parseTargetKey(key)`
- `resolveTargetKey(key)`

### 7.3 DSH 适配点

DSH 有少数位置假设本机路径：

| 位置 | 适配 |
|---|---|
| `workspaceRegistry.create` | 远程路径走 `createCanonicalWorkspace`，跳过本机 realpath/stat |
| `workspaceRegistry.resolveByPath` | 远程路径从 registry 最深匹配返回 |
| `WorkspaceEntity.attachSession` | 远程 cwd 不调用本机 realpath/stat，直接维护 `sessionIds` |
| `WorkspaceEntity.status` | 远程路径直接返回 `ok` |
| Session Agent 创建 | 跳过本地 `mkdir(cwd)`，canonical 仍经 `ctx.fs` |
| `sandbox.confine` | 远程工作区绕过本地包装，避免隐藏 Git/rg argv |

这些适配集中在 [workspace-adapters.js](../lib/providers/workspace-adapters.js)，避免散落在工具层。

## 8. 执行路由

### 8.1 路由判定

所有 provider 使用同一个模式：如果路径不在远端注册表中，调用父类/本地实现；否则走远端。

```text
path -> normalize -> registry.findRemote
  undefined  -> local super.*
  ambiguous  -> explicit error
  record     -> remote implementation
```

### 8.2 各 seam 的责任

| Seam | 远端实现 | 本地回退 |
|---|---|---|
| `ctx.fs` | POSIX shell 原语 + base64 传输；版本守卫、写锁、CRLF 保持 | `SandboxedFileSystem` |
| `ctx.shell` | `ssh -T` 包装远端命令；process-group supervisor；可选 `docker exec` | `SandboxBashExecutor` |
| `ctx.subprocess.spawn` | Git/rg 重写 argv，cwd 指向远端；其他 argv 走 supervisor | 原 subprocess |
| `ctx.subprocess.spawnTerminal` | `ssh -tt` + 可选 `docker exec -it` | 原 terminal |
| `ctx.lsp` | 在目标环境 spawn 语言服务器，文件经 `ctx.fs` 读写 | 不注册 provider 时不生效 |
| 文件 watch | 持久 SSH 事件通道 + 远端 inotify；失败回退轮询 | 本地 watch |

### 8.3 远端进程生命周期

- `superviseShell`/`superviseArgv` 在远端写 pid 文件并记录 process group。
- 本地取消/超时/SSH 断开时，通过 `killScript` 向远端发送 TERM→KILL。
- `RemoteBashExecutor` 继承本地 executor 的截止时间、输出上限、后台任务和取消语义，只替换最终执行命令。
- 远端 PTY 不保留跨 DSH 重启状态；重启后按需重连。

### 8.4 sandbox 语义

- `workspace-write`/`danger-full-access` 才允许远程执行；`read-only` 明确报错。
- 远端 workspace 的写操作以远端 workspace root 作为 `workspaceRoot`，避免 DSH 本机 workspace 判断误伤。
- 远程 target 的 `_assertWritable` 在 provider 内再次检查策略，不依赖调用方。

## 9. 数据模型

`state.json`（0600）结构：

```json
{
  "version": 1,
  "connections": [
    {
      "id": "uuid",
      "name": "my-server",
      "host": "server.example.com",
      "port": 22,
      "user": "dev",
      "auth": { "type": "key", "keyPath": "/home/node/.ssh/id_ed25519" },
      "fingerprint": "SHA256:...",
      "home": "/home/dev",
      "rootPath": "/home/dev/workspace",
      "rootPathManual": false,
      "docker": "29.10.1",
      "git": true,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "workspaces": [
    {
      "workspaceId": "workspace-...",
      "connectionId": "uuid",
      "remotePath": "/home/dev/project",
      "title": "project · dsh-...",
      "rgPath": "/home/dev/.dsh-remote/bin/rg",
      "docker": {
        "enabled": true,
        "containerName": "dsh-...",
        "containerId": "...",
        "image": "python:3.14-bookworm",
        "imageId": "sha256:...",
        "shell": "bash",
        "reused": false,
        "setup": "..."
      },
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "gitProviders": [
    {
      "id": "uuid",
      "name": "GitHub",
      "kind": "github",
      "host": "github.com",
      "username": "tester",
      "token": "host-only",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

不变量：

- `state.connections[].id` 唯一；`state.workspaces[].workspaceId` 唯一。
- `workspace.connectionId` 必须指向存在的连接。
- `remotePath` 必须是归一化绝对 POSIX 路径。
- `docker === null` 表示普通 SSH 工作区；`docker.enabled` 为 true 时必须有 `containerName`。
- 所有持久化写入走 `manager.mutate`，保证串行和原子替换。

## 10. 生命周期

### 10.1 启动顺序

```text
apply()
 ├─ new RemoteWorkspaceManager()
 │   ├─ SshTransport（askpass 异步准备）
 │   ├─ 构造 feature services
 │   └─ runtime.transport / runtime.manager
 ├─ ctx.plugin(RemoteFileSystem)   // 先安装 ctx.fs
 ├─ ctx.plugin(RemoteBashExecutor) // 再安装 ctx.shell
 ├─ manager.init()
 │   ├─ mkdir known_hosts
 │   ├─ loadState
 │   ├─ transport.ready()
 │   ├─ registry.replace / transport.setConnections
 │   └─ install workspace registry/entity adapters
 ├─ 延迟 patch sessionController（不能放进 inject，避免死锁）
 ├─ subprocess adapters / git guard / RPC / tools / LSP / prompt context
 └─ 完成
```

fs/shell 必须最先安装；否则依赖它们解锁的 host 服务会等待。`sessionController` 自身依赖 fs/shell，所以不能出现在插件 `inject` 里。

### 10.2 状态 mutation

所有连接/工作区/Git provider 变更都走：

```text
mutate(mutator)
  -> persistQueue.then(mutator)
  -> saveState(stateDir, state)   // 临时文件 + rename + 0600
  -> transport.setConnections
  -> registry.replace
```

这保证并发 UI 操作不会互相覆盖，且派生查找与持久化状态同步。

### 10.3 创建、移动与删除

- 创建工作区：校验目标在 `connection.rootPath` 下且不存在或为空 → SSH 创建目录 → 可选 ensure container → 可选安装工具 → 上传 rg → 写状态 → 注册 DSH Workspace。新建连接默认 `rootPath = /home/<user>/workspace`，用户名字段变化时同步，手动编辑后由 `rootPathManual` 固定。
- 移动/复制本地→远程：远程路径先预填 `rootPath`，项目名输入后自动跟随为 `rootPath/项目名`，手动编辑后固定；先校验根目录约束与空目标 → 创建目标工作区 → 本地 tar 流 → 远端 `tar -xf -` → 可选克隆/移动 Session → 移动时删除源。
- 移动/复制远程→本地：校验目标为空 → 远端 tar 流 → 本地解包 → 可选克隆 Session → 移动时删除源。
- 移动默认删除源工作区、源目录和源会话；复制保留源。源会话在目标克隆完成后直接删除，避免留下孤儿会话和本地日志。
- 删除工作区默认只移除登记；可选永久删除其会话、删除远端目录、删除容器。目录删除在会话文件删除前执行，失败则保留登记；`/` 和 HOME 被拒绝。
- `session.delete` 停止运行中的工作，解除 workspace/pin/archive 引用，并删除 JSONL session 目录（含历史 generation 与 lock），不先归档。

## 11. 安全设计

### 11.1 信任边界

- 浏览器只通过受认证的 same-origin RPC 访问 Host；descriptors 过滤秘密。
- Host 持有 SSH 认证信息和 Git Token。
- SSH 主机密钥首次连接时由 `ssh-keyscan` 学习并写入 `known_hosts/<connectionId>.known_hosts`，之后 `StrictHostKeyChecking=yes`。
- Docker 容器与 SSH 主机共享同一远端目录；容器内进程不应被视为比 SSH 用户更可信。

### 11.2 秘密处理

| 秘密 | 存储 | 暴露面 |
|---|---|---|
| SSH 密码/口令 | `state.json` 0600（用户选择保存时） | 仅通过 `SSH_ASKPASS` 环境传给 ssh 子进程 |
| Git Token | `state.json` 0600 | 仅写入临时 0600 凭据文件；helper 通过路径读取 |
| 主机密钥 | `known_hosts/<id>.known_hosts` 0600 | 仅 ssh 客户端读取 |
| 运行时 token | 临时文件 / `/dev/shm` | 命令/终端结束时清理；watchdog 兜底 |

关键规则：

- Git Token 不进入 argv、环境变量、工作区、日志或浏览器。
- 临时凭据目录优先 `/dev/shm`，不可写时回退系统临时目录。
- 本地 detached watchdog 在 DSH 崩溃时清理；远端命令/终端有父 shell watchdog；24h sweep 只做最后兜底。
- 不允许在文档、测试记录或 issue 中贴 secret；见 [SECURITY.md](../SECURITY.md)。

### 11.3 沙箱

- 远程命令需要 `workspace-write` 或 `danger-full-access`；`read-only` 直接拒绝。
- 远程路径的写策略以连接 `rootPath` 为边界；browse、mkdir、workspace.create 都拒绝根目录外路径，避免本机 root 与实际目标不一致。
- 插件不提供额外权限提升；它继承 DSH 的权限模型和 SSH 用户权限。

## 12. 客户端设计

### 12.1 目录

```text
src/client/
  plugin.js                 slot/tab/命令注册（组合根）
  core/                     RPC、locale、jsx、路径地址、文件类型、偏好、storage
  components/               icons / primitives / Styles（ui.jsx 为 barrel）
  features/files/           编辑器、文件树、搜索、预览、Monaco、tab 状态
  features/git/             Source Control、提交图、diff、branch 控件
  features/settings/        Settings、连接表单、Git provider、移动/复制对话框、删除对话框
  features/workspace/       工作区对话框、右键菜单入口、移动/复制 host、图标、hover
  features/session/         Session/Files/Environment 徽标
  styles/                   01-foundation … 08-overrides + index.js 聚合
```

### 12.2 Slot 与数据流

- `plugin.js` 将组件注册到 DSH slots；feature 组件通过 props 拿到 `sessions`、`sessionId`、`useTabInfo` 等。
- RPC 描述符（connections/workspaces/gitProviders/images）在 `core/api.js` 中缓存，多个 badge/dialog/settings 共享同一 promise；变更后 `invalidateDescriptors`。
- 跨组件通信使用轻量 DOM CustomEvent，而不是引入全局 store：
  - `dsh-remote-git-changed`：Git 状态变化，刷新 SCM/graph/branch。
  - `dsh-remote-open-address`：文件链接路由到 Files tab。
  - `dsh-remote-open-search` / `dsh-remote-focus-search`：打开搜索。
  - `dsh-remote-explorer-action` / `dsh-remote-search-action`：section header 操作。
  - `dsh-remote-scm-info` / `dsh-remote-scm-refresh`：Source Control 元数据。
- 持久化使用 `localStorage`，key 前缀 `dsh-remote-workspaces:`；内容按 workspace path 隔离。
- Markdown tab 默认进入预览，工具栏可在预览/Monaco 编辑之间切换。
- 浮动 Files 面板的页面内全屏是 presentation-only：CSS 类覆盖 dockkit 的浮窗变量，不修改布局记录；全屏期间跳过浮窗矩形持久化，拖拽/调整大小前先移除全屏类。
- Files 左侧面板折叠状态是 per-workspace 的客户端内存 store，由 title 按钮和编辑器共享。
- 所有确认、输入和错误提示走 `core/dialogs.jsx` 的 `DialogHost`，底层是 DSH 原生 `Modal`；不使用浏览器 `alert`/`confirm`/`prompt`，也不自绘遮罩/焦点管理。

### 12.3 文件打开路径

1. DSH 渲染 `dsh-resource://file/**` 资源 tab。
2. `FileOpenTitle` 解析地址，`queueFileOpen` 写入 one-slot 队列，并调用 `tab.actions.openTab('files', { params: { openPath } })`。
3. Files tab 挂载时消费队列；如果已经挂载，通过 `dsh-remote-open-address` 事件消费。
4. `WorkspaceEditor` 解析地址为绝对路径，打开/激活内部 tab。

## 13. 可靠性与故障处理

| 故障 | 行为 |
|---|---|
| SSH 不可达/认证失败 | 抛出明确错误；不回退本地 |
| 主机密钥变化 | 严格校验失败，要求用户重新验证连接 |
| 远端命令取消/超时 | supervisor TERM→KILL；返回取消/超时错误 |
| Docker 容器停止 | `ensureContainer` 复用并 `docker start` |
| inotify 不可用 | 回退版本轮询 |
| WebSocket 断开 | 下一次 RPC 重连；失败后 HTTP 回退 |
| RPC 路由未加载 | HTTP fallback |
| state 损坏 | 加载时尽量容错；初始化失败只记录错误，保留本地能力 |
| 移动/复制失败 | 已创建的目标工作区保留，源不删除 |

## 14. 扩展点

### 14.1 新增文件操作

1. 在 `lib/features/files.js` 加方法（或 `search.js` 处理搜索类）。
2. 在 `lib/api/rpc.js` 加唯一 endpoint。
3. 在 client 的 `rpc()` 调用处使用；补 `test/endpoints.test.js` 的覆盖。
4. 更新 [DETAIL](DETAIL.md) 的 RPC 表和 CHANGELOG。

### 14.2 新增执行能力

- 如果能力有现成 DSH seam（fs/shell/subprocess/lsp/terminal），优先实现 provider/adapter，不要在工具层复制路径判断。
- 需要远端进程时，复用 `processToken`/`supervise*`/`killScript`，保证取消和清理语义。
- 需要 Docker 时，用 `transport` + `docker exec`，不要把容器名拼进 argv 而不转义；统一 `shellQuote`。

### 14.3 新增 UI 面板

1. 在 `src/client/features/<area>/` 建组件。
2. 在 `plugin.js` 用 `register()` 或 tab type 注册。
3. 样式加到合适的 `src/client/styles/NN-*.css`，遵循 `drw-` 前缀和 token。
4. 所有用户可见字符串加到 `locale/zh.json` 与 `locale/en.json`，key 两边一致。
5. 涉及持久化时使用 `dsh-remote-workspaces:` 前缀并按 workspace 隔离。

### 14.4 新增镜像预设/LSP server

- 镜像预设：`lib/transport/docker.js` 的 `IMAGE_PRESETS`；插件配置 `imagePresets` 非空时整体替换内置预设。
- LSP server：`DEFAULT_LSP_SERVERS` 增加 `{ id, command, args, extensions }`；必要时更新 README/DETAIL 的安装前提。

## 15. 设计取舍

| 备选方案 | 未采用原因 |
|---|---|
| 本地 mirror + 双向同步 | 路径漂移、监听复杂、断线期间状态不一致；用户明确要 remote-only |
| 为每个工具单独加 remote 分支 | 新增 DSH 工具时容易漏；seam 替换更完整 |
| 把 token 放进 Git 命令环境变量 | 进程环境可被 `ps`/日志/子进程观察；改用 0600 文件路径 |
| CDN 加载 Monaco | 企业网络/反向代理/离线环境不可靠；改为同源托管 |
| 用 HTTP 长轮询代替 WebSocket | 并发请求关联和延迟更差；保留 HTTP 仅作回退 |
| Docker 自定义挂载路径 | 会让文件工具看到的路径与容器内不一致；当前固定同路径 |

## 16. 不变量清单

评审时至少确认：

- 远端路径不被本地 `stat`/`mkdir` 误处理。
- 没有本地 mirror 或 `/tmp` 占位目录。
- 任一 provider 对本地路径仍调用 `super`。
- 所有持久化写入经过 `manager.mutate`。
- `descriptors`/RPC 不返回 secret/token。
- 远程执行前检查权限模式，`read-only` 明确失败。
- Git 网络命令的 token 不进入 argv/env/日志。
- 远端进程可取消/可清理，watch 可停止。
- RPC endpoint 唯一；client 调用都有 dispatch。
- 客户端构建无 warning，`client.js` 已重新生成。
- 所有弹窗复用 DSH 原生 Modal；浏览器 `alert`/`confirm`/`prompt` 为 0 处。

## 17. 未来方向

见 [ROADMAP](ROADMAP.md)。设计变更应先更新本文的决策/不变量，再改实现。
