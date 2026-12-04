# 2026-12-05 — Web UI 实操检查（115 / test）

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：工作区菜单、移动对话框、Tab hint、test 工作区删除保留文件、115 移动排查
- 结论：客户端交互与两处渲染问题已修复；实际删除/移动需要重启 Host 后复测。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| WEB-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [web-ui-practical.log](evidence/2026-12-05/web-ui-practical.log) |
| WEB-02 | `npm run build:client` | 构建通过 | 397,232 bytes | PASS | 同上 |
| WEB-03 | 工作区菜单 | 插件 Move/Delete 行出现，原生 Delete 隐藏 | 通过 | PASS | CDP DOM |
| WEB-04 | 移动对话框 + Tab | 115 Local；聚焦不填充；按 Tab 后 hint 变为输入值且保持焦点 | 通过 | PASS | CDP DOM |
| WEB-05 | 移动到本地 + Tab | 远程 115 → 本地；聚焦不填充；按 Tab 后 hint 变为 `/home/user/project` 且保持焦点 | 通过 | PASS | CDP DOM |
| WEB-06 | test 删除对话框 | 本地说明；文件/会话默认不勾选 | 通过 | PASS | CDP DOM |
| WEB-07 | 删除 test 保留文件 | 移除登记，文件保留 | test 已从列表移除，`/workspace/test` 文件仍在；其会话进入 Ungrouped | PASS | 文件系统/UI |
| WEB-08 | 删除新会话 | 确认后行立即消失，当前视图切走 | 新建 Greeting 会话后删除；行消失，无残留会话视图 | PASS | Playwright DOM |
| WEB-09 | 移动 115 | 完成移动 | 远端目标已存在，报 `remote directory is not empty`，源/目标未变 | BLOCKED | UI 错误 |

- 远程路径 hint 只在输入框为空且按下无修饰 Tab 时写入；单纯聚焦/点击不会覆盖用户输入。

- 删除 Session 后客户端调用 `sessions.handleSessionRemoved`，立即从 Session 列表移除；workspace 删除勾选会话时同样按 sessionIds 移除。

## 发现并修复

- Client HMR 重复注册 locale：旧字典占住 namespace，新 key 显示原始键名。改为 `ctx.effect` 生命周期注册。
- 本地 workspace 被当成 remote：`workspace.options` 同时含本地项，删除 Host 只看 id 不看 `remote`。改为只匹配 `entry.remote === true`。
- 移动对话框提交后立即关闭；目标新会话入口在 convert 完成前锁定。
- 移动前探测本地源目录/父目录写权限，避免创建孤儿目标。

## 阻塞

- 运行中的 DSH Host 启动于 14:29，仍是旧 Host 代码；test 删除返回 `unknown remote workspace`。需要重启 DSH 才能加载当前 Host。
- `/workspace/115` 归其他 UID 所有，DSH uid=1001 无法写入/删除；远端 `/home/dsh/projects/115` 已存在且非空。
- 未提交任何删除操作；`/workspace/test` 和当前子目录均保留。

## 未验证

- 重启 Host 后的实际 test 删除（保留文件）。
- 修复 115 权限/清理目标后的实际移动。
- 浏览器中并发点击目标工作区的新会话入口（代码已接线）。

## 复跑

重启 DSH 后：
1. 右键 test → Delete workspace…，只勾选“删除会话”？不，保留会话和文件，点 Delete，确认 `/workspace/test` 仍在。
2. 修复 `/workspace/115` 权限并清理远端目标，再移动 115。
