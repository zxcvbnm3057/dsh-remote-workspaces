## 摘要（Summary）

<!-- 这个 PR 做了什么、为什么需要？ -->

## 关联 issue

<!-- 例如：Fixes #123；没有则写“无” -->

## 测试

<!-- 列出执行的命令和结果，例如 npm test、npm run build:client，以及需要真实 SSH/Docker 的手工验证。 -->

- [ ] `npm test` 通过
- [ ] 客户端源码改动后已运行 `npm run build:client` 并提交 `client.js`
- [ ] 需要真实 SSH/Docker 的变更已做手工验证（附步骤或证据）

## 检查清单

- [ ] 一个 PR 只包含一个关注点，diff 已尽量聚焦
- [ ] 文档已更新（README、`docs/`、locale 文案等）
- [ ] 涉及 `src/client/` 时已重新构建 `client.js`
- [ ] 安全敏感变更已标注（SSH、主机指纹、凭据存储、Git Token、Docker 执行等）
- [ ] diff 中没有密码、私钥、Token、真实主机信息、`state.json` 或未脱敏日志
- [ ] 新增/修改的行为有测试覆盖，或在 PR 中说明了已验证方式
