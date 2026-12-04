# 2026-12-05 — 原生工作区删除入口替换

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：所有工作区隐藏 DSH 原生“删除工作区”菜单行，统一使用插件删除行和删除选项对话框；本地工作区不显示远端目录/容器
- 结论：静态接线、构建和 RPC 测试通过；真实右键点击待浏览器走查。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| DELREP-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [native-delete-replacement.log](evidence/2026-12-05/native-delete-replacement.log) |
| DELREP-02 | `npm run build:client` | 构建通过、无 warning | 通过 | PASS | 同上 |
| DELREP-03 | 静态接线 | 统一注册插件删除行/图标、隐藏 native 行、点击打开 `WorkspaceDeleteHost` | 通过 | PASS | `test/ui-contract.test.js` |
| DELREP-04 | 浏览器手工走查 | 右键工作区 → 删除工作区，弹插件删除对话框 | 未执行 | NOT RUN | — |

## 实现说明

- 注册插件自己的 `remote-workspaces.delete` 菜单行（“删除工作区…”，带 Trash 图标，order 300），所有 workspace 都显示。
- MutationObserver 在插件删除行出现时隐藏原生“删除工作区”行；所有 workspace 统一走插件删除。
- 保留 document capture 兜底：若原生行在隐藏前被点击，读取 `contextMenus.active` 阻止原生 action 并打开插件对话框。
- 删除行直接打开插件 `WorkspaceDeleteDialog`。
- 删除对话框支持会话复选框、远端目录、Docker 容器；本地 workspace 只显示会话复选框。
- Host `workspace.remove` 支持没有 remote record 的本地 workspace 登记删除。
- 若找不到 workspace，显示 native alert 后关闭。

## 未验证 / 已知问题

- 未在真实浏览器中点击菜单项；行隐藏依赖 DSH 菜单 DOM 结构和 zh/en 文案。本地工作区只显示会话删除选项，不显示远端目录/容器。
- Native 行通过 DOM `display:none` 隐藏，不是 Registry 级删除；若 DSH 改变菜单结构/类名/role，需要同步调整 hider。
- 其它语言没有配置 `settings.delete.menuLabel`，原生行不会被隐藏；插件行仍会出现。

## 复跑

```bash
npm test
npm run build:client
```
