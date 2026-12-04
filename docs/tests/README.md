# 测试记录

本目录保存可复用的测试记录，而不只保留一次性结论。每次修改插件后，至少更新单元/静态测试结果；涉及远端行为时新增一份记录。

## 测试分层

| 层级 | 命令/方式 | 依赖 | 适用范围 |
|---|---|---|---|
| 单元/静态 | `npm test`（`node --test test/*.test.js`） | 本地 Node | paths、validation、state、RPC 路由、凭据、文本编辑、manager 装配 |
| 构建 | `npm run build:client` | esbuild/lucide-static | client bundle、CSS partials、图标 |
| 语法/导入 | `node --check`、动态 import 所有 host 模块 | 本地 Node | Host 模块完整性 |
| 远端集成 | `node scripts/plugin-test.mjs` 等 | SSH 主机，Docker 可选 | fs/shell/Git/watch/LSP/terminal/转换 |
| 手工 UI | DSH GUI | 浏览器 + profile | 布局、快捷键、菜单、主题、可访问性 |

### 不要裸跑 `node --test`

Node 会把 `scripts/*-test.mjs` 也当作测试文件，可能触发会创建 Docker 容器的集成测试。使用：

```bash
npm test
# 或
node --test test/*.test.js
```

## 远端集成环境

`scripts/plugin-test.mjs` 目前默认连接 `192.168.137.50`、用户 `dsh`、私钥 `/home/node/.dsh/dsh`；环境不同时修改脚本顶部常量。其他 harness 的可配置项以脚本顶部为准；例如 `dev-test.mjs` 支持 `TEST_HOST`、`TEST_PORT`、`TEST_USER`、`TEST_KEY`：

```bash
TEST_HOST=192.168.137.50 \
TEST_PORT=22 \
TEST_USER=dsh \
TEST_KEY=/home/node/.dsh/dsh \
node scripts/dev-test.mjs
```

- 会创建远端目录；`plugin-test.mjs` 还会创建 Docker 容器。脚本的 `finally` 会清理，异常中断可能需要手工清理。
- 需要 PTY 能力的测试（terminal selftest）在部分容器/内核会失败，属于环境限制。
- 不要使用生产 token；测试凭据使用示例值。
- 集成脚本大多被 `.gitignore` 忽略；需要私密环境时在本地保留。

## 命名与证据

- 运行记录：`YYYY-MM-DD-<scope>.md`，例如 `2026-12-04-refactor.md`。
- 证据目录：`evidence/YYYY-MM-DD/`。
- 证据优先文本/JSON；截图只保留能证明布局/焦点的关键帧。
- 大文件不要提交；把关键日志裁剪后保存。

## 每条记录至少包含

1. 日期、时区、DSH 版本、插件版本/工作树状态。
2. 运行环境（浏览器、GUI URL、工作区路径、远端 OS/SSH、Docker）。
3. 测试矩阵：ID、前置条件、步骤、预期、实际、状态、证据。
4. 未验证项与已知问题（不能用 `PASS` 代替未执行）。
5. 复跑命令或手工步骤。
6. 清理结果（容器/远端临时目录）。

## 状态

- `PASS`：按预期完成。
- `FAIL`：与实际结果不符，附最小复现。
- `BLOCKED`：环境缺失，说明阻塞点。
- `NOT RUN`：本轮未执行，不能写成 `PASS`。
- `OPEN`：已知问题，记录影响范围。

## 索引

| 日期 | 范围 | 记录 |
|---|---|---|
| 2026-12-05 | Web UI 实操检查（115 / test） | [2026-12-05-web-ui-practical.md](2026-12-05-web-ui-practical.md) |
| 2026-12-05 | 移动对话框提前关闭与目标新会话锁定 | [2026-12-05-async-move-guard.md](2026-12-05-async-move-guard.md) |
| 2026-12-05 | 删除 Session 的 NFS silly-rename 处理 | [2026-12-05-session-delete-nfs.md](2026-12-05-session-delete-nfs.md) |
| 2026-12-05 | v1.3.0 发布前检查 | [2026-12-05-release-review.md](2026-12-05-release-review.md) |
| 2026-12-05 | 工作区删除统一走插件 | [2026-12-05-unified-workspace-delete.md](2026-12-05-unified-workspace-delete.md) |
| 2026-12-05 | 工作区选择器面包屑与渲染抖动 | [2026-12-05-workspace-picker-breadcrumbs.md](2026-12-05-workspace-picker-breadcrumbs.md) |
| 2026-12-05 | 原生工作区删除入口替换 | [2026-12-05-native-delete-replacement.md](2026-12-05-native-delete-replacement.md) |
| 2026-12-05 | Files 右键菜单、移动工作区图标 | [2026-12-05-files-context-menus.md](2026-12-05-files-context-menus.md) |
| 2026-12-05 | SSH 根工作区、远程移动路径、Session 菜单样式 | [2026-12-05-connection-root-move.md](2026-12-05-connection-root-move.md) |
| 2026-12-05 | Session 直接删除、工作区移动菜单、Files 标题修复 | [2026-12-05-workspace-menu-direct-delete.md](2026-12-05-workspace-menu-direct-delete.md) |
| 2026-12-04 | Markdown 默认预览、浮动 Files 全屏、左侧面板折叠 | [2026-12-04-files-preview-fullscreen.md](2026-12-04-files-preview-fullscreen.md) |
| 2026-12-04 | 会话/工作区删除、移动/复制、原生 DSH Modal | [2026-12-04-workspace-lifecycle.md](2026-12-04-workspace-lifecycle.md) |
| 2026-12-04 | 文档重写、DESIGN/DEVELOPMENT/CONVENTIONS、开发元文件与 GitHub 模板 | [2026-12-04-docs.md](2026-12-04-docs.md) |
| 2026-12-04 | Host/client 代码质量重构：目录分层、manager 拆分、CSS partials、RPC/凭据/超时修复 | [2026-12-04-refactor.md](2026-12-04-refactor.md) |
| 2026-12-04 | WebSocket RPC、editor tab、文件拖拽/链接、搜索定位、图片缩放/平移、Source Control 状态色、文件树展开记忆、浮窗位置/尺寸、面包屑、快捷键、按钮/图标样式 | [2026-12-04-ws-editor-ui.md](2026-12-04-ws-editor-ui.md) |

## 新记录模板

```markdown
# YYYY-MM-DD — <范围>

- 日期/时区：
- DSH / profile：
- 插件版本或工作树：
- 浏览器 / GUI URL：
- 工作区：
- 远端：OS / SSH / Docker（如有）
- 结论：

| ID | 前置条件 | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|---|
| XXX-01 |  |  |  |  | PASS/FAIL/BLOCKED/NOT RUN | evidence/YYYY-MM-DD/... |

## 未验证 / 已知问题

## 证据索引

## 复跑步骤

## 清理
```
