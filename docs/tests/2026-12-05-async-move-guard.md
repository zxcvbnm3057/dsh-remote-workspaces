# 2026-12-05 — 移动对话框提前关闭与目标新会话锁定

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：`workspace.convert` 请求发出后立即关闭移动对话框；目标工作区的 New Session 在转换完成前禁用
- 结论：静态接线、构建和单元测试通过；真实浏览器并发操作待走查。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| MOVE-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [async-move-guard.log](evidence/2026-12-05/async-move-guard.log) |
| MOVE-02 | `npm run build:client` | 构建通过 | 通过 | PASS | 同上 |
| MOVE-03 | 静态检查 | begin/onClose/end、guard、插件安装 | 通过 | PASS | `test/ui-contract.test.js` |
| MOVE-04 | 浏览器手工走查 | 提交后立即消失；目标新会话被提示/阻止；完成后恢复 | 未执行 | NOT RUN | — |

## 实现

- `WorkspaceMoveDialog` 发起 `workspace.convert` 后立即调用 `onClose()`。
- `beginMove(target)` 记录目标路径；`endMove` 在转换 settle 后释放。
- 包装 `ctx.uiWorkspace.startSession`：
  - 目标 workspace id 的路径命中 pending target 时阻止；
  - 无 workspaceId 的快捷新建在 pending 期间也阻止，避免绕过；
  - 提示“目标工作区正在建立，请等待移动完成”。
- 失败时用 native alert 显示错误，然后释放 guard。

## 未验证 / 已知问题

- 依赖 `ctx.uiWorkspace.startSession` 可被外部插件包装；若 DSH 改为只读 service，需要改用宿主级 session gate。
- 只拦截当前客户端的新建会话；其它浏览器页签/客户端仍可能直接创建 Session，Host 仍会接受。
- 未执行真实浏览器并发点击验证。

## 复跑

```bash
npm test
npm run build:client
```
