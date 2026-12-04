# 2026-12-04 — 会话/工作区删除与移动

- 日期/时区：2026-12-04 / Asia/Shanghai
- 范围：删除会话（二次确认）、删除工作区（可选会话/目录/容器）、本地↔远程移动/复制、原生 DSH Modal
- 环境：DSH 0.2.3-alpha.3、远端 SSH 主机 `192.168.137.50`、Node 24
- 结论：Host 移动/删除路径可用；客户端构建通过；原生 Modal 接入完成。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| LIFE-01 | `npm test` | 单元/静态测试通过 | 28 pass / 0 fail | PASS | [workspace-lifecycle.log](evidence/2026-12-04/workspace-lifecycle.log) |
| LIFE-02 | `npm run build:client` | 生成 client.js 且无 warning | 构建通过，无 warning | PASS | 同上 |
| LIFE-03 | 本地→远程移动 | 目标有文件，源目录/登记删除 | 通过 | PASS | 同上 |
| LIFE-04 | 远程→本地复制 | 目标有文件，源保留 | 通过 | PASS | 同上 |
| LIFE-05 | 删除工作区 `deleteDirectory` | 返回 `directoryDeleted:true`，远端目录消失 | 通过 | PASS | 同上 |
| LIFE-06 | `session.delete` 路由/`archiveMany` | 调用 registry archive，逐会话收集失败 | 单元测试通过 | PASS | `test/session.test.js` |
| LIFE-07 | 浏览器弹窗扫描 | 无 `window.alert/confirm/prompt`、`<dialog>`、`showModal` | 仅 `core/dialogs.jsx` 注释提及 | PASS | 同上 |
| LIFE-08 | 原生 Modal 构建 | bundle 走 baseline external，不重复打包 | `require("@deepseek-ai/dsh-client-ui-primitives")` | PASS | `client.js` |

## 未验证 / 已知问题

- 未在浏览器中实际点击新对话框；本轮已完成构建、单元和 Host 集成验证，发布前建议在明暗主题下走查 WorkspaceDialog、移动/复制、删除工作区、Session 删除确认。
- 删除工作区的 Docker 容器选项未在专门用例中执行（当前聚焦测试使用普通 SSH 工作区）；容器删除仍复用已有 `removeContainer` 路径。
- 真实 Session 的删除确认未在集成测试中执行；Host archive 路径由 `test/session.test.js` 覆盖。
- 原生 Modal 依赖 DSH 0.2.3-alpha.3 的 `@deepseek-ai/dsh-client-ui-primitives` baseline；更低版本不在 `engines.dsh` 支持范围内。

## 复跑

```bash
npm test
npm run build:client
```

Host 集成脚本需要可 SSH 登录的测试主机；本轮聚焦脚本临时放在 `.tmp/`，未提交。远端临时目录和测试工作区已清理。
