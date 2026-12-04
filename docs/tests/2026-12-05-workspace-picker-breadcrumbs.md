# 2026-12-05 — 工作区选择器面包屑与渲染抖动

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：新建工作区对话框的本地/远程面包屑、根目录边界、渲染抖动
- 结论：静态检查、构建与测试通过；浏览器视觉走查待执行。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| PICK-01 | `npm test` | 全部通过 | 46 pass / 0 fail | PASS | [workspace-picker-breadcrumbs.log](evidence/2026-12-05/workspace-picker-breadcrumbs.log) |
| PICK-02 | `npm run build:client` | 构建通过、无 warning | 通过 | PASS | 同上 |
| PICK-03 | 面包屑静态检查 | 本地 home / 远程 root 合并为单个完整路径 crumb | 通过 | PASS | `test/ui-contract.test.js` |
| PICK-04 | 抖动修复静态检查 | loader 依赖稳定、对话框 body 有最小高度 | 通过 | PASS | `WorkspaceDialog.jsx` |
| PICK-05 | 浏览器手工走查 | 新工作区窗口切换目录、面包屑点击、无抖动 | 未执行 | NOT RUN | — |

## 行为说明

- 本地选择器优先以 `home` 为根；面包屑第一项显示完整 home 路径（如 `/home/node`），点击回到 home，而不是 `/`。若路径在 home 之外，则合并到第一个顶层目录。
- 远程选择器以连接 `rootPath` 为根；面包屑第一项显示完整根路径，而不是仅文件夹名。
- 根 crumb 之前的层级被合并掉。
- 修复 `loadRemote` 依赖 `remote.listing.rootPath` 导致 open effect 反复重置的循环；根路径改为 ref 读取。
- WorkspaceDialog 的 body 增加 `min-height`，减少列表加载时的高度抖动。

## 未验证 / 已知问题

- 未在浏览器中实际打开新建工作区窗口观察抖动；静态检查只能确认依赖与结构。
- 本地路径若被手动输入到 home 之外，会把系统根级合并为第一个顶层目录 crumb，不再暴露可点击的 `/`；根路径 `/` 本身除外。

## 复跑

```bash
npm test
npm run build:client
```
