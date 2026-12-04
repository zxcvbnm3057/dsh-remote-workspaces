# 开发规范

本文定义 `dsh-remote-workspaces` 的目录边界、代码风格、错误/安全规则和评审标准。修改代码前先读 [DESIGN](DESIGN.md) 与 [DEVELOPMENT](DEVELOPMENT.md)。

## 1. 基本原则

1. **本地优先不受影响**：任何远端能力都必须保留本地路径回退。
2. **边界优先于复用**：宁可多一个小模块，也不让 transport 依赖 feature 或 UI 依赖 Host 实现。
3. **秘密不落地**：token/密码/口令不进入日志、argv、工作区、浏览器响应和测试记录。
4. **可取消、可清理**：远端命令、watch、终端和凭据文件都必须有结束路径。
5. **行为有文档**：用户可见行为变化同时更新 README/DETAIL/CHANGELOG。
6. **测试跟着逻辑走**：纯逻辑加单元测试，跨远端行为加集成/手工记录。

## 2. 语言与命名

- 代码、注释、变量、提交信息用英文；用户文档用中文，命令/路径/endpoint 保持英文。
- 文件名：
  - Host：`kebab-case.js`（`workspace-adapters.js`、`fs-ops.js`）。
  - Client：组件 `PascalCase.jsx`（`WorkspaceEditor.jsx`），非组件 `kebab-case.js`（`file-kinds.js`）。
  - 样式：`NN-feature.css`，编号体现 cascade 顺序。
- 类/构造函数：`PascalCase`；函数/变量：`camelCase`；常量：`UPPER_SNAKE_CASE`。
- RPC endpoint：`domain.action`，全小写，例如 `workspace.entry.create`、`git.diffWorking`。
- CSS class：统一 `drw-` 前缀；状态类用 `is-*`（`is-active`、`is-open`）。
- localStorage key：`dsh-remote-workspaces:<area>[:<workspace>]`。
- DOM CustomEvent：`dsh-remote-<event>`。
- 测试文件：`test/<module>.test.js`。

## 3. Host 目录边界

```text
core/       不得依赖 transport/providers/features/api
transport/  只依赖 core + Node 标准库；不得依赖 features
providers/  可依赖 core/transport；通过 runtime.registry 解析路径，并通过 runtime.manager.connection/record 查表
features/   通过构造注入的 manager 访问 state/transport/其他 service；不得依赖 api
api/        依赖 features/manager；是唯一 RPC/tool 适配层
index.js    只做 Cordis 装配
```

规则：

- provider 不得 import `features/*`。
- transport 不得 import `providers/*` 或 `features/*`。
- feature service 之间通过 manager 查找，不互相 import 具体类。
- `manager.state` 只能通过 `manager.mutate` 持久化；不要直接写 `state.json`。
- 共享校验放 `core/validate.js`；共享错误消息放 `core/errors.js`。
- 路径/哈希/registry 放 `core/paths.js`，不要在各模块重复实现。
- 新能力优先复用现有 seam；不要在 `api/tool.js` 里写业务逻辑。

## 4. Client 目录边界

```text
core/        无业务 UI；RPC、locale、地址解析、文件类型、偏好
components/  通用图标/控件；feature 可依赖 components，反过来不行
features/    按领域组织；跨 feature 优先用 props/core，公共展示组件可单向引用（如 files → git），不得形成环
styles/      只放 CSS 和聚合器；组件不直接 import 任意 partial
plugin.js    slot/tab/命令注册；只做装配
```

规则：

- `core/` 不 import `features/` 或 `components/`（`core/jsx.js` 除外，它是 React 适配）。
- `components/` 不 import `features/`。
- feature 内部拆分以可读性为准；单个组件超过约 400 行时优先提取展示子组件或 hook。
- 不引入新的全局状态库；跨组件状态优先用 props、RPC descriptors 缓存或已有 CustomEvent。
- 样式必须走 `styles/index.js`；新增 partial 时保持编号顺序，不要把覆盖规则随意插到 08 之前。
- 所有用户可见字符串走 `t('key')`，`locale/zh.json` 与 `locale/en.json` 的 key 必须一致。
- 所有确认、输入、警告和错误弹窗使用 `src/client/core/dialogs.jsx`（底层是 DSH 原生 `Modal`），不得新增 `window.alert/confirm/prompt` 或自绘遮罩。
- 不直接手改 `client.js`；DSH 的 `@deepseek-ai/dsh-client-ui-primitives` 是 baseline external，可经模块表使用但不要打进 bundle。

## 5. JavaScript / React 风格

- ESM，`import`/`export`；不使用 CommonJS（测试和构建脚本除外，构建脚本也是 ESM）。
- 2 空格缩进；单引号；行尾不加分号；多行对象/数组保留尾逗号。
- 优先 `const`；避免不必要的类字段/全局变量。
- 使用 `node:` 前缀导入 Node 内置模块（`node:fs/promises`、`node:path`）。
- 异步代码使用 `async/await`；错误不要吞掉，除非是明确的 best-effort（要写注释说明）。
- JSDoc 用于公共函数、service 方法、复杂参数；不要为显然的局部变量写噪音注释。
- React 使用函数组件 + hooks；hook 依赖数组要完整，确实需要时写注释解释 eslint-disable。
- 不在渲染期间做副作用；订阅/定时器/事件必须在 cleanup 中释放。
- 可访问性：交互元素用 `button`/`input`/`role`；图标加 `aria-hidden` 或 `aria-label`；菜单支持 `Esc`。

## 6. 错误处理

- 用户可见错误使用简短、可操作的英文句子（现有 RPC 风格）；例如 `remote directory does not exist: /x`。
- RPC/FS 错误带稳定 `code`（`REMOTE_*`、`FS_*`），不要只依赖 message。
- 不把原始 secret、完整 token、私钥内容或完整 state.json 放进错误/日志。
- 可恢复的 best-effort（清理、sweep、撤销）可以 catch，但必须注释为什么安全。
- 远端失败不得回退到本地执行；本地未映射路径才走本地实现。
- 异步操作接受并传递 `AbortSignal`；长命令/终端/watch 必须响应取消。
- 状态 mutation 必须串行；不要绕过 `manager.mutate`。

## 7. 安全规则

- Git token 只允许出现在：
  - `state.json`（0600）；
  - 临时 0600 凭据文件；
  - 远端凭据文件。
- 禁止：token 出现在 argv、环境变量值、日志、错误 message、工作区文件、浏览器响应、测试 fixture。
- 临时凭据目录优先 `/dev/shm`，不可写时回退系统临时目录；清理失败要有 watchdog/sweep 兜底。
- SSH 主机密钥必须固定；不得为方便而关闭 `StrictHostKeyChecking`。
- 新增 RPC 时检查返回字段；`descriptors` 只返回 `hasSecret`/`hasToken`。
- 新增文件操作时使用 `policyFor(path)`；不要自己构造 sandboxPolicy。
- 不要在文档/测试记录中写真实主机、私钥路径、token；用示例值。
- 安全敏感改动在 PR 中显式标记，并参考 [SECURITY](../SECURITY.md)。

## 8. RPC 规范

- endpoint 唯一；新增后跑 `npm test`（包含重复/缺失检测）。
- 请求 payload 在 service 内校验；不要信任浏览器输入。
- 返回值必须可 JSON 序列化；不要返回 Error 实例、Buffer 大对象或秘密。
- 读操作幂等；写操作明确副作用。
- 长操作接受 `signal`；web 端统一 120 s 超时，服务端不要把超时错误伪装成成功。
- 失败时抛 `Error` 或带 `code` 的错误；HTTP/WS 会统一包装。
- `workspace.create` 与 `workspace.entry.create` 不可混用：前者创建工作区，后者创建文件/目录。

## 9. 状态与持久化

- `state.json` 版本保持 `version: 1`；新增字段要能向后兼容。
- 集合字段读取时做数组回退（`loadState`）。
- 所有写入使用 `manager.mutate`；它负责串行、原子替换、0600 和派生快照刷新。
- ID 使用 `randomUUID()`；时间使用 ISO 字符串。
- 不持久化派生值（可由 record 计算的环境名、容器 ID 展示等）除非确有必要。

## 10. CSS 规范

- 只使用主题 token（`--dsw-alias-*`），不要硬编码颜色；确需固定色（语义状态）要确保明暗主题可读。
- 新样式加到对应 partial：
  - `01-foundation.css`：tokens、dialog、控件、布局。
  - `02-editor.css`：Monaco host、树、基础提交行。
  - `03-preview.css`：预览/图片/hex。
  - `04-search.css`：面包屑、搜索。
  - `05-git.css`：提交图、diff。
  - `06-tabs.css`：tab、文件标题、图片控制。
  - `07-workspace.css`：左右栏、SCM、分支菜单、remote。
  - `08-overrides.css`：最终控制尺寸/主题修正，保持最后。
- 不要在组件里写大段内联样式；动态定位/尺寸除外。
- 不新增无前缀的全局选择器；不要覆盖 DSH 原生类，除非有明确注释和限定作用域。
- 删除组件时同步删除独占 CSS；无法确认时先在 PR 说明并保留。

## 11. 测试规范

- 纯函数/校验/解析/格式化：必须有 `test/*.test.js`。
- RPC 路由变化：更新 `test/rpc.test.js` 与 `test/endpoints.test.js`。
- 安全/凭据/权限：至少一个单元测试或集成记录。
- 远端行为：用 `scripts/plugin-test.mjs` 或对应 harness，并在 `docs/tests/` 留记录（环境、步骤、结果、证据、未验证项）。
- 测试不能依赖真实生产秘密；使用临时目录和示例 token。
- 不把 `node --test` 裸跑（会误发现 `scripts/*-test.mjs`）；用 `npm test`。
- 修 bug 优先加回归测试；不能自动化时在测试记录中写复现步骤。

## 12. 文档规范

- 用户可见功能：README 功能/限制 + CHANGELOG + 必要时 DETAIL。
- 架构/边界变化：DESIGN + CONVENTIONS（如规则变化）。
- 开发流程/命令变化：DEVELOPMENT。
- 安全边界变化：SECURITY + DESIGN 的安全章节。
- 发布：新增 `docs/releases/vX.Y.Z.md`，更新 `docs/releases/README.md` 索引；历史记录不改写。
- 文档中的 endpoint/路径/命令必须能从代码验证；示例值不要用真实秘密。
- 链接使用相对路径；新增文档要在 `docs/README.md` 登记。

## 13. Git 与 PR

- 分支名：`feat/<short>`、`fix/<short>`、`docs/<short>`、`refactor/<short>`。
- 提交信息使用 Conventional Commits：
  - `feat: ...`
  - `fix: ...`
  - `docs: ...`
  - `refactor: ...`
  - `test: ...`
  - `chore: ...`
- 一个 PR 聚焦一个关注点；重构与行为变更尽量分开。
- PR 描述写：问题、方案、测试、风险、截图/录屏（UI 变化）、文档更新。
- 不提交 `node_modules/`、临时 state、测试容器输出、真实 secret。
- 改变 `client.js` 的 PR 必须同时包含 `src/client/` 源码改动和重新构建的 `client.js`。

## 14. 评审清单

- [ ] 本地路径仍然走原实现。
- [ ] 远端路径没有本机 `stat`/`mkdir`。
- [ ] 新增/修改 endpoint 唯一，client 调用有 dispatch。
- [ ] 秘密不进入 argv/env/日志/浏览器。
- [ ] 异步操作有取消/清理路径。
- [ ] 状态写入经过 `manager.mutate`。
- [ ] 用户可见文本有中英 key。
- [ ] 样式在正确的 partial，未破坏 cascade。
- [ ] 单元/静态测试通过；远端行为有记录。
- [ ] `client.js` 已重建（如果改了 client）。
- [ ] README/DETAIL/CHANGELOG 已同步。
