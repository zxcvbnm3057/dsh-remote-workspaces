# 2026-12-05 — 工作区删除统一走插件

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：所有工作区使用同一 `workspace.remove`；“删除文件”开关；本地/远程路径来源与删除实现
- 结论：Host 删除路径测试、构建和静态检查通过；浏览器删除流程待走查。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| WSDEL-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [unified-workspace-delete.log](evidence/2026-12-05/unified-workspace-delete.log) |
| WSDEL-02 | `npm run build:client` | 构建通过、无 warning | 通过 | PASS | 同上 |
| WSDEL-03 | 本地删除测试 | 默认保留目录；勾选后删除目录和会话 | 通过 | PASS | `test/workspace-delete.test.js` |
| WSDEL-04 | 嵌套工作区测试 | 勾选删除文件时，若目标内含同一 SSH server 的其他工作区则拒绝并保留目录/登记 | 通过 | PASS | `test/workspace-delete.test.js`, `test/workspace-nested-remote.test.js` |
| WSDEL-05 | 浏览器手工走查 | 本地/远程删除开关、路径显示、Docker 选项 | 未执行 | NOT RUN | — |

## 删除路径来源

- 远程工作区：`manager.state.workspaces` 的 `record.remotePath`；连接取 `record.connectionId`；删除通过 `removeRemoteTree` 走 SSH/Docker 宿主路径。
- 本地工作区：DSH Workspace 实体的 `workspace.path`；删除通过 `removeLocalTree` 在本机执行。
- 会话：`workspace.sessionIds`。

## 行为

- “同时删除工作区文件（不可恢复）”默认不勾选：
  - 不勾选只移除 DSH 登记；
  - 勾选才删除本地目录或远端目录。
- 本地工作区不显示 Docker 容器选项；远程工作区有容器时显示。
- 删除顺序：可选容器 → 可选文件 → 可选会话 → 移除 DSH 登记。
- 本地文件删除拒绝 `/`、HOME 和 HOME 的祖先目录。
- 勾选“删除文件”时，用 DSH registry + 插件 remote record 的已跟踪路径检查目标内是否有其他工作区；远程工作区只在同一 SSH 连接内匹配。有则拒绝整个删除请求，保留文件和登记。
- 远程目标与嵌套 workspace 的 connectionId 不一致时不会误拦截；相同绝对路径可存在于不同 SSH server。
- 本地工作区不再调用 `workspaces.delete` 作为特殊分支；统一走 `workspace.remove`。

## 未验证 / 已知问题

- 未在浏览器中实际点击删除开关；本地文件删除由临时目录单测覆盖，远程删除沿用既有 SSH 逻辑。
- 删除本地目录使用 `rm -rf` 语义，勾选后不可恢复。

## 复跑

```bash
npm test
npm run build:client
```
