# 2026-12-05 — v1.3.0 release review

- 日期/时区：2026-12-05 / Asia/Shanghai
- 范围：未提交重构、文档、测试、客户端 bundle 的提交前检查
- 结论：单元/静态检查通过；远端集成除终端 forkpty 外通过；未做浏览器手工走查。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| REL-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [release-review.log](evidence/2026-12-05/release-review.log) |
| REL-02 | `npm run build:client` | 1.3.0 构建通过 | 397,232 bytes | PASS | 同上 |
| REL-03 | Host 入口动态 import | 无导入错误 | 通过 | PASS | 同上 |
| REL-04 | `npm pack --dry-run` | 包版本/内容正确 | 1.3.0，270 files | PASS | 同上 |
| REL-05 | `scripts/plugin-test.mjs` | 远端集成通过 | 除 selftest terminal forkpty 外全部 PASS | PARTIAL | 同上 |
| REL-06 | 浏览器手工走查 | 菜单/删除/移动/编辑器视觉 | 未执行 | NOT RUN | — |

## 已知问题

- 远端 selftest 的 `terminal` 步骤在当前远端环境报 `forkpty(3) failed`，属于既有环境限制；其它 selftest 步骤通过。
- 没有在真实浏览器中执行右键菜单、删除/移动对话框和浮窗布局走查。
- Windows 本地工作区不做单独验证；实现以 POSIX/Linux 路径为前提。

## 复跑

```bash
npm test
npm run build:client
node scripts/plugin-test.mjs
```
