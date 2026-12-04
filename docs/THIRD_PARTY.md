# 第三方组件与许可

本文列出本仓库**捆绑或随包分发**的第三方组件。通过 DSH 运行时提供的 `@deepseek-ai/*` 包不属于本仓库分发内容，其许可以安装的 DSH 版本为准。

## Monaco Editor

- 组件：Monaco Editor（`assets/monaco/`）
- 许可：MIT
- 分发方式：vendored 静态资源，由 Host 同源路由 `/dsh-remote-workspaces/monaco/*` 提供，不使用 CDN。
- 许可与第三方声明：
  - [assets/monaco/LICENSE](../assets/monaco/LICENSE)
  - [assets/monaco/ThirdPartyNotices.txt](../assets/monaco/ThirdPartyNotices.txt)
- 使用范围：Files 编辑器、diff 编辑器、语法高亮和 Monaco worker。

## Lucide

- 包：`lucide-static` `^1.87.0`（devDependency）
- 许可：ISC
- 使用方式：构建时把 `container`、`square-terminal` 等 SVG 图标内联进 `client.js`，作为远端工作区图标的 CSS mask。运行时不需要安装 Lucide。
- 项目：https://lucide.dev/
- 许可文本随 `lucide-static` 包分发。

## esbuild

- 包：`esbuild` `^0.25.6`（devDependency）
- 许可：MIT
- 使用方式：仅在构建时把 `src/client/` 打包成 `client.js`；不进入运行时依赖。

## DeepSeek Harness 包

插件运行时依赖 DSH 提供的 `@deepseek-ai/*` 服务与包（例如 `@deepseek-ai/dsh-fs`、`@deepseek-ai/dsh-subprocess`、`@deepseek-ai/dsh-tools`）。这些包由 DSH 安装，不在本仓库的 `files` 中重新分发；其许可见对应包。

## 自有脚本

- `scripts/inotify-watch.py`：本仓库 MIT 许可，随插件上传到远端运行。
- `assets/monaco/` 中的第三方声明：见上文 Monaco 条目。

## 更新规则

- 新增 vendored 资源时，在本文件登记：组件、版本（若可知）、许可、分发路径、许可文件位置。
- 升级 Monaco/Lucide/esbuild 时同步检查许可文件和 `docs/THIRD_PARTY.md`。
- 不把第三方资源改为 CDN 加载而不更新本文件和安全/离线约束。
