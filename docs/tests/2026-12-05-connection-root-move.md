# 2026-12-05 — SSH 根工作区、远程移动路径、菜单样式

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：连接根工作区目录、远程路径约束、移动/复制对话框的项目名/预填路径、目标冲突检查、Session 菜单样式
- 结论：Host 路径约束与移动对话框静态检查、构建通过；浏览器交互待走查。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| ROOT-01 | `npm test` | 全部通过 | 46 pass / 0 fail | PASS | [connection-root-move.log](evidence/2026-12-05/connection-root-move.log) |
| ROOT-02 | `npm run build:client` | 构建通过、无 warning | 通过 | PASS | 同上 |
| ROOT-03 | `connection-root.test.js` | browse/mkdir 拒绝根目录外路径 | 通过 | PASS | 同上 |
| ROOT-04 | `workspace-root.test.js` | 新建拒绝根目录外路径和非空目标 | 通过 | PASS | 同上 |
| ROOT-05 | 移动对话框静态检查 | 连接 → 项目名 → 预填路径；默认移动 Session；复制可选 | 通过 | PASS | `WorkspaceMoveDialog.jsx` |
| ROOT-06 | 浏览器手工走查 | 连接配置根目录、远程浏览/移动/复制/新建、Session 菜单字体 | 未执行 | NOT RUN | — |

## 行为说明

- SSH 连接新增 `rootPath`，新建默认 `/home/<user>/workspace` 并跟随用户名，手动编辑后固定；旧连接没有该字段时回退 `HOME`，`/` 被拒绝。
- `browse` 默认根目录，并拒绝根目录外的路径；`mkdir`、`workspace.create` 同样限制。
- 远程新建默认浏览根目录；目标必须不存在或为空目录。
- 移动对话框：先选 SSH 连接，再输入项目名；远程路径先预填根工作区，项目名输入后自动等于 `根工作区/项目名`，手动编辑路径后固定。移动默认，复制是可选勾选。
- 移动/复制/新建在 Host 端先检查目标路径，再开始复制或创建 Docker。
- Session 删除菜单行使用与 DSH 原生菜单一致的 13px/20px 字号、6px/8px 内边距、14px 图标和 danger 悬停色。

## 未验证 / 已知问题

- 未在浏览器中实际操作连接编辑、远程路径浏览和移动对话框；路径约束由 Host 单测覆盖，UI 预填由静态检查覆盖。
- 远程目录非空检查会拒绝包括隐藏文件在内的任何条目。
- 新建远程工作区仍然通过“浏览并选择目录”而非单独项目名输入；根目录下需先有或新建项目目录。

## 复跑

```bash
npm test
npm run build:client
```
