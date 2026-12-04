# 文档索引

本目录是 `dsh-remote-workspaces` 的技术文档入口。面向用户、部署者和贡献者，分别从不同路径阅读。

## 我该读什么

| 角色 | 建议阅读顺序 |
|---|---|
| 第一次使用 | [README](../README.md) → [DETAIL](DETAIL.md) |
| 部署/运维 | [README](../README.md) → [DETAIL](DETAIL.md) → [SECURITY](../SECURITY.md) |
| 了解设计 | [DESIGN](DESIGN.md) → [DETAIL](DETAIL.md) |
| 参与开发 | [CONTRIBUTING](../CONTRIBUTING.md) → [DEVELOPMENT](DEVELOPMENT.md) → [CONVENTIONS](CONVENTIONS.md) → [DESIGN](DESIGN.md) |
| 排查问题 | [DETAIL](DETAIL.md) → [DEVELOPMENT](DEVELOPMENT.md) → [测试记录](tests/README.md) |
| 查阅历史 | [CHANGELOG](../CHANGELOG.md) → [发布记录](releases/README.md) |

## 文档地图

| 文件 | 内容 | 维护方式 |
|---|---|---|
| [README](../README.md) | 项目定位、功能、安装、快速开始、限制和文档入口 | 每次用户可见行为变化时更新 |
| [DESIGN](DESIGN.md) | 架构、核心决策、执行路由、安全模型、扩展点和设计取舍 | 架构或边界变化时更新 |
| [DETAIL](DETAIL.md) | 行为与运维参考：路径语义、RPC、文件/终端/Git 细节、故障处理 | 实现契约变化时更新 |
| [DEVELOPMENT](DEVELOPMENT.md) | 开发环境、构建、测试、调试、发布流程 | 工具链或流程变化时更新 |
| [CONVENTIONS](CONVENTIONS.md) | 目录边界、代码风格、错误处理、安全规则、测试与提交规范 | 评审标准变化时更新 |
| [ROADMAP](ROADMAP.md) | 未来方向和当前不做的事情 | 每个发布周期审视 |
| [SECURITY](../SECURITY.md) | 安全模型、秘密处理、漏洞报告 | 安全边界变化时更新 |
| [CONTRIBUTING](../CONTRIBUTING.md) | 贡献入口和完成标准 | 流程变化时更新 |
| [CODE_OF_CONDUCT](../CODE_OF_CONDUCT.md) | 社区行为准则 | 社区规则变化时更新 |
| [THIRD_PARTY](THIRD_PARTY.md) | 内置/捆绑第三方组件和许可 | 依赖或 vendored 资源变化时更新 |
| [测试记录](tests/README.md) | 测试分层、模板和证据索引 | 每次验证后新增记录 |
| [发布记录](releases/README.md) | 版本历史说明索引 | 发布时新增，历史记录不改写 |

## 文档约定

- 当前事实以 `README.md`、`docs/DESIGN.md`、`docs/DETAIL.md` 和代码为准。
- `docs/releases/*` 与 `docs/tests/*` 是历史记录：已发布的记录保持事实，不随新实现回填或重写；需要更正时新增“勘误”说明。
- 文档中的路径、命令、RPC 端点、配置项必须能从代码或 `package.json` 找到依据。
- 不在文档中写入真实 token、私钥、密码、主机指纹对应的私钥内容或内部地址。
- 新增用户可见功能时，至少更新 README 的功能/限制和 CHANGELOG；涉及架构边界时同时更新 DESIGN。
