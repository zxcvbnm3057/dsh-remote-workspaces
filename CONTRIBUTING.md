# 贡献指南

感谢你改进 `dsh-remote-workspaces`。开始之前请先阅读：

- [架构与设计](docs/DESIGN.md)
- [开发指南](docs/DEVELOPMENT.md)
- [代码与文档约定](docs/CONVENTIONS.md)

行为准则见 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。安全问题请按 [SECURITY.md](SECURITY.md) 私下报告，不要开公开 issue。

## 环境与安装

- Node.js `>=24.9`、pnpm
- 验证 Host 侧行为需要 DSH `>=0.2.3-alpha.3 <0.3.0-0`

```bash
pnpm install --ignore-scripts
npm test
npm run build:client
```

`pnpm install --ignore-scripts` 安装 esbuild、lucide-static 等构建依赖，但不执行依赖的安装脚本。`npm test` 运行不依赖远端的单元/静态测试；需要真实 SSH/Docker 的集成验证请按 [开发指南](docs/DEVELOPMENT.md) 准备环境，不要把私有主机或凭据提交进仓库。

## 分支、提交与 PR

- 从最新的主分支创建分支，使用 `feat/<short>`、`fix/<short>`、`docs/<short>`、`refactor/<short>` 等前缀；一个 PR 只解决一个问题，不要把格式化、重构和功能修复混在一起。
- 提交信息使用 Conventional Commits 风格，例如 `feat: ...`、`fix: ...`、`docs: ...`、`refactor: ...`、`test: ...`、`chore: ...`；必要时加 scope，如 `fix(credentials): ...`。
- 保持 diff 聚焦，避免无关的生成文件或大段格式变动；不要提交 `node_modules/`、本地测试产物或含私有主机的脚本。
- PR 描述使用仓库模板，说明动机、行为变化、测试方式和风险。

## 完成标准

- `npm test` 通过；新增行为有对应测试，或在 PR 中说明为何难以测试以及如何验证。
- 文档同步更新：README、`docs/`、locale 文案按需修改。
- 客户端源码（`src/client/`、样式等）有改动时重新运行 `npm run build:client`，并提交更新后的 `client.js`。
- diff 中不含密码、私钥、Token、真实主机信息、`state.json` 或未脱敏日志。
- 安全相关改动（SSH、主机指纹、凭据存储、Git Token 临时文件、Docker 执行）在 PR 中明确标注并说明影响。
- 涉及远程执行、取消、清理的改动，确认失败路径不会留下远端进程或临时凭据文件。

更完整的本地验证、调试、测试环境与发布流程见 [开发指南](docs/DEVELOPMENT.md)，这里不重复。

## 报告问题

- 缺陷和功能请求请使用 `.github/ISSUE_TEMPLATE/` 中的表单。
- 安全漏洞请走私密渠道，详见 [SECURITY.md](SECURITY.md)。
- 参与讨论和评审时请遵守 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。
