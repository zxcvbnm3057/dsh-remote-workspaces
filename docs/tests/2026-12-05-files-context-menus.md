# 2026-12-05 — Files 右键菜单与移动工作区图标

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：Explorer、Source Control、Editor tabs 的右键菜单；移动工作区菜单图标
- 结论：构建与 RPC/UI 静态测试通过；真实浏览器右键交互待走查。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| MENU-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [files-context-menus.log](evidence/2026-12-05/files-context-menus.log) |
| MENU-02 | `npm run build:client` | 构建通过、无 warning | 通过 | PASS | 同上 |
| MENU-03 | RPC 路由测试 | 新增 entry/git restore 调用都有 dispatch case | 通过 | PASS | 同上 |
| MENU-04 | UI 静态检查 | 三处 `openContextMenu` 与 move icon 已接线 | 通过 | PASS | `test/ui-contract.test.js` |
| MENU-05 | 浏览器手工走查 | 右键文件/文件夹/tab/SCM 行，菜单项执行 | 未执行 | NOT RUN | — |

## 行为说明

- Explorer：新建文件/文件夹、重命名、复制一份、删除、复制路径/相对路径、刷新、全部折叠。
- Editor tab：关闭、关闭其他、关闭左右、关闭已保存、全部关闭、保存、复制路径/相对路径。
- Source Control：打开差异（文件）、暂存/取消暂存（文件或文件夹）、还原文件/文件夹、复制路径、刷新。
- 删除/还原/关闭 dirty tab 都走原生确认框。
- 移动工作区的 `...` 菜单新增 MoveWorkspaceIcon。
- 文件/目录重命名和删除通过 `dsh-remote-file-renamed` / `dsh-remote-file-deleted` 同步 editor tabs。

## 未验证 / 已知问题

- 未在真实浏览器中右键点击这些元素；菜单注册、目标绑定和执行路径由构建/静态测试覆盖。
- 目录删除和重命名通过远端 subprocess 执行 `rm -rf` / `mv`，需要远端 shell 可用。
- 源码管理还原未跟踪文件时使用 `git clean -f -- <paths>` 作为回退。

## 复跑

```bash
npm test
npm run build:client
```
