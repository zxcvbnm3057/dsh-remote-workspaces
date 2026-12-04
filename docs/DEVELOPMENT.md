# 开发指南

本文面向修改本插件的开发者。编码与目录规范见 [CONVENTIONS](CONVENTIONS.md)；架构决策见 [DESIGN](DESIGN.md)；运行时行为见 [DETAIL](DETAIL.md)。

## 1. 前置条件

- Node.js `>=24.9.0`（`package.json` 的 `engines.node`）。
- DSH `>=0.2.3-alpha.3 <0.3.0-0`，web profile。
- 一个可 SSH 登录的 Linux 主机（集成测试需要）；Docker 可选。
- 本机可读的 SSH 私钥；集成测试默认使用 `/home/node/.dsh/dsh`，可通过环境变量覆盖。

## 2. 仓库结构

```text
index.js                  Host 插件入口（Cordis 装配）
client.js                 构建产物，不要手改
cordis.patch.yml          bundle patch：替换 fs/shell、挂载终端组
lib/
  manager.js              组合根
  core/                   paths / runtime / state / validation / errors
  transport/              ssh / process / fs-ops / docker / credentials / transfer
  providers/              ctx.fs / ctx.shell / ctx.subprocess / ctx.lsp / adapters
  features/               connections / workspaces / files / search / git / sessions / conversion / selftest
  api/                    rpc / ws-rpc / monaco-assets / tools
src/client/
  core/                   RPC、locale、地址解析、文件类型、偏好
  components/             图标、通用控件、样式注入
  features/               files / git / settings / workspace / session
  styles/                 编号 CSS partials
scripts/
  build-client.mjs        构建 client.js
  inotify-watch.py        远端 watcher（构建/运行时会使用）
  *-test.mjs              本地/远端集成 harness（多数被 .gitignore 忽略，需私密环境）
test/                     node:test 单元测试
docs/                     设计、行为、开发、规范、测试与发布记录
assets/monaco/            vendored Monaco（同源提供）
locale/                   中英文字典
```

## 3. 初始化

```bash
pnpm install --ignore-scripts
npm test
npm run build:client
```

`lucide-static` 和 `esbuild` 是 devDependencies；构建时把图标 SVG/CSS/Monaco 资源路径写入 bundle，运行时不需要额外图标包。

## 4. 常用命令

| 命令 | 用途 |
|---|---|
| `npm test` | 运行 `test/` 下的 node:test 单元/静态测试 |
| `npm run build:client` | 重新生成 `client.js` |
| `node --check index.js` | Host 入口语法检查 |
| `find lib -name '*.js' -print0 \| xargs -0 -n1 node --check` | Host 模块语法检查 |
| `node scripts/plugin-test.mjs` | SSH/Docker 集成测试（需要环境） |
| `node scripts/service-test.mjs` | 远端 fs/shell provider 测试 |
| `node scripts/watch-test.mjs` | 远端 watch 测试 |
| `node scripts/dev-test.mjs` | 远端 POSIX 文件原语测试 |
| `node scripts/git-test.mjs` | 远端 Git 测试 |
| `node scripts/service-terminal-test.mjs` | 远端 PTY 测试（需要 PTY 能力） |
| `node scripts/dev-docker-test.mjs` | Docker 开发环境测试 |

> 不要直接运行裸 `node --test`。Node 会把 `scripts/*-test.mjs` 也当作测试文件，可能触发会创建 Docker 容器的集成测试。使用 `npm test` 或 `node --test test/*.test.js`。

## 5. 开发循环

### 5.1 Host 改动

修改 `index.js`、`lib/`、`cordis.patch.yml` 后：

1. `npm test` + Host 语法检查。
2. 重新加载/重启 DSH（安装方式取决于 profile）。
3. 在 GUI 中验证 slot、RPC、provider 行为。

Host 改动**不能**只靠刷新页面生效。

### 5.2 Client 改动

修改 `src/client/` 后：

1. `npm run build:client`。
2. 刷新页面（或使用 DSH 的客户端热更新流程，如果当前环境启用了它）。

`client.js` 是生成文件；任何手改都会在下次构建时丢失。提交前必须重新构建，确保 bundle 与源码一致。

### 5.3 安装到 profile

```bash
dsh plugin --profile web add /absolute/path/to/dsh-remote-workspaces
```

或使用 `link:` 开发安装：

```bash
cd ~/.dsh/profiles/web
pnpm add link:/absolute/path/to/dsh-remote-workspaces
```

不要在正在运行本插件的 agent 会话里调用 `install_bundle` / `set_plugin`，那会等待该 agent 结束并造成死锁。

## 6. 测试策略

### 6.1 单元/静态测试

`npm test` 覆盖：

- 路径归一化、最深匹配、target key。
- 输入校验（remotePath、branch、hash、remote name）。
- state 持久化、0600 权限、秘密过滤。
- RPC endpoint 唯一性、client 调用与 dispatch 一致性。
- Git 凭据 fallback 和 payload 格式。
- 文件文本编辑 helper。
- manager 服务的最小装配与 Git provider 持久化。

新增纯逻辑时优先加 `test/*.test.js`，不要依赖 SSH/Docker。

### 6.2 远端集成测试

集成脚本需要一个可 SSH 登录的 Linux 主机。`scripts/plugin-test.mjs` 目前默认连接 `192.168.137.50`、用户 `dsh`、私钥 `/home/node/.dsh/dsh`；环境不同时修改脚本顶部的常量。其他 harness 的可配置项以脚本顶部为准；例如 `dev-test.mjs` 支持 `TEST_HOST`、`TEST_PORT`、`TEST_USER`、`TEST_KEY`：

```bash
TEST_HOST=192.168.137.50 \
TEST_PORT=22 \
TEST_USER=dsh \
TEST_KEY=/home/node/.dsh/dsh \
node scripts/dev-test.mjs
```

注意：

- 会连接 SSH 主机、创建远端目录；`plugin-test.mjs` 还会创建 Docker 容器。脚本的 `finally` 会清理，但异常中断可能需要手工清理。
- `plugin-test.mjs` 会拉取/复用 Python 镜像并安装开发工具，耗时取决于网络和镜像缓存。
- 需要 PTY 的环境才能通过 terminal selftest；部分容器/内核会报 `forkpty(3) failed`，这属于环境限制。
- 不要把真实 token、密码、私钥写入测试脚本或测试记录。

### 6.3 手工 UI 走查

至少覆盖：

1. Settings 添加/测试/编辑/删除连接；添加/删除 Git provider。
2. 添加本地工作区和远程 SSH 工作区；可选 Docker 创建。
3. Files：打开文本、编辑保存、未保存关闭确认、Markdown 预览、图片缩放、二进制 hex。
4. Search：大小写/全词/正则/包含排除/替换排除。
5. Source Control：暂存/取消暂存、提交、树/平铺、折叠。
6. Git Graph：分支过滤、提交搜索、详情、文件 diff、remote 表格。
7. 分支 pill：切换/新建/rebase/merge/fetch。
8. Terminal：打开远端 PTY，执行 `hostname; pwd`。
9. 明暗主题下的按钮、输入框、菜单、悬浮卡。

测试记录按 [docs/tests/README.md](tests/README.md) 的模板新增。

## 7. 常见开发任务

### 7.1 新增 RPC endpoint

1. 在对应 feature service 实现方法（files/search/git/workspaces/connections/sessions）。
2. 在 `lib/api/rpc.js` 加唯一 `case 'domain.action'`。
3. 在 client 通过 `rpc('domain.action', payload)` 调用。
4. 更新 `test/endpoints.test.js` 覆盖（如果调用方在 client）。
5. 更新 [DETAIL](DETAIL.md) 的 endpoint 表和 CHANGELOG。
6. 如果涉及秘密，确认 `descriptors`/响应过滤。

### 7.2 新增文件操作

- 放在 `lib/features/files.js`（搜索/替换放 `search.js`）。
- 使用 `policyFor(path)` 解析 sandbox；不要自己拼 `workspaceRoot`。
- 需要版本守卫时使用 `replaceIfVersion`。
- 加单元测试（如果可纯逻辑）或集成测试（需要远端）。

### 7.3 新增 provider/adapter

- 选择正确的 seam：`ctx.fs`、`ctx.shell`、`ctx.subprocess`、`ctx.lsp`、terminal。
- 本地路径必须继续调用 `super` 或原实现。
- 远端进程复用 `processToken`/`supervise*`/`killScript`。
- 所有远端 argv 使用 `shellQuote`；不要拼接未转义的用户输入。
- 在 `index.js` 按启动顺序安装；不要制造 inject 循环依赖。

### 7.4 新增 UI 面板/控件

- 组件放 `src/client/features/<area>/`。
- 通过 `plugin.js` 的 `register()` 或 tab type 注册 slot。
- 用户可见文本加到 `locale/zh.json` 与 `locale/en.json`，key 一致。
- 样式放对应的 `styles/NN-*.css`，必须保持 `styles/index.js` 的顺序；新增样式尽量追加到合适的 partial，不要随意改 08 之前的 cascade。
- 持久化 key 使用 `dsh-remote-workspaces:` 前缀，并按 workspace path 隔离。
- 确认/输入/错误弹窗调用 `src/client/core/dialogs.jsx` 的 `confirmDialog`/`promptDialog`/`alertDialog`；不要使用浏览器弹窗或自绘 `<dialog>`。

### 7.5 新增 Docker 镜像预设

- 内置预设：`lib/transport/docker.js` 的 `IMAGE_PRESETS`。
- 用户配置：插件 `imagePresets`（非空时替换内置预设）。
- 确认 `label`/`image` 必填；`language` 用于 setup 分支（例如 Python 提示）。

### 7.6 新增 LSP 语言服务器

- 在 `DEFAULT_LSP_SERVERS` 增加 `{ id, command, args, extensions }`。
- 确认服务器在远端可执行；更新 README/DETAIL 的安装前提。
- 如果服务器需要特殊初始化选项，改 `LspClient.start()`。

### 7.7 修改 state schema

- 保持向后兼容的默认值；`loadState` 对缺失集合做空数组回退。
- 新字段写入后要能被旧版本忽略；破坏性变更需要升级说明。
- 所有写入仍通过 `manager.mutate`。
- 更新 DESIGN 的数据模型和 CHANGELOG。

## 8. 调试

### 8.1 本机

| 位置 | 用途 |
|---|---|
| `$DSH_HOME/storages/dsh-remote-workspaces/state.json` | 连接/工作区/Git provider（0600） |
| `$stateDir/known_hosts/<connectionId>.known_hosts` | 固定主机密钥 |
| `/tmp/dsh-remote-workspaces-run/<hash>/` | askpass 和 ControlMaster socket |
| `client.js` | 构建产物；检查是否包含最新源码 |
| 浏览器 Console/Network | RPC 错误、WebSocket 连接、Monaco 加载 |

调试 secret 时只看 `hasSecret`/`hasToken`，不要打印 `state.json` 的完整内容或把 token 贴到日志。

### 8.2 远端

```bash
# 连接
ssh -i <key> -p <port> <user>@<host>

# 容器
docker ps -a --filter label=dsh.remote.path
docker logs <container>
docker exec -it <container> bash

# watcher / rg
ls -l ~/.dsh-remote/bin/
ps -ef | grep dsh-inotify | grep -v grep
```

### 8.3 常见症状

| 症状 | 排查 |
|---|---|
| RPC 404/405 | 反向代理是否转发 `/api/dsh-remote-workspaces/*`；public URL 前缀是否 document-relative |
| WebSocket 不连接 | 代理是否支持 upgrade；浏览器 Network 看 101；回退 HTTP 是否成功 |
| 文件打开空白 | 文件是否二进制/过大；看 RPC 错误和 `FS_NOT_TEXT`/`FS_TOO_LARGE` |
| Git 命令在错误目录 | 检查 `ctx.subprocess` cwd 是否在远端映射内；`sandbox.confine` 是否绕过 |
| 终端无输出 | PTY 是否可用；`ssh -tt`/`docker exec -it` 是否成功 |
| 保存冲突 | 版本守卫返回 `FS_STALE_VERSION`；刷新后重试 |
| 主机密钥失败 | 确认主机身份；删除连接重新固定 |

## 9. 发布流程

1. 确认 `npm test`、`npm run build:client`、Host 语法/导入检查通过。
2. 运行可用的远端集成测试，记录环境、结果和未验证项。
3. 更新 `README.md`、`docs/DETAIL.md`、`docs/DESIGN.md`（如有架构变化）、`docs/CONVENTIONS.md`（如有规则变化）。
4. 新增 `docs/releases/vX.Y.Z.md`，更新 `CHANGELOG.md`；历史发布记录不改写。
5. 需要时更新 `package.json` 的 `version` 和 `dsh.engines`。
6. 在隔离 profile 中安装并做一次 UI 冒烟。
7. 打 tag，发布。

发布前检查：

- [ ] `client.js` 已重新生成且无 warning。
- [ ] 单元/静态测试通过。
- [ ] 文档中的命令、endpoint、路径与实际一致。
- [ ] 没有 secret、私钥、内部地址进入仓库。
- [ ] CHANGELOG 的 Fixed/Changed 与代码一致。
- [ ] 兼容版本范围没有无意扩大/缩小。

## 10. 相关文档

- [DESIGN](DESIGN.md)
- [DETAIL](DETAIL.md)
- [CONVENTIONS](CONVENTIONS.md)
- [测试记录](tests/README.md)
- [发布记录](releases/README.md)
- [SECURITY](../SECURITY.md)
