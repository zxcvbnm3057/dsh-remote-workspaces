# 2026-12-04 — Markdown 默认预览、浮窗全屏、左侧面板折叠

- 日期/时区：2026-12-04 / Asia/Shanghai
- 范围：Files 编辑器的 Markdown 默认预览、浮动 Files 面板双击全屏/拖拽恢复、标题栏左侧面板折叠按钮
- 结论：静态构建和浮窗行为单测通过；浏览器视觉走查待执行。

## 验证矩阵

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| FILES-01 | `npm test` | 全部通过 | 50 pass / 0 fail | PASS | [files-preview-fullscreen.log](evidence/2026-12-04/files-preview-fullscreen.log) |
| FILES-02 | `npm run build:client` | 构建通过、无 warning | 通过 | PASS | 同上 |
| FILES-03 | `test/float-fullscreen.test.js` | 双击切换全屏；拖拽移动 >3px 恢复 | 通过 | PASS | 同上 |
| FILES-04 | 静态扫描 | 无浏览器原生弹窗 | 仅 native dialog host | PASS | 同上 |
| FILES-05 | 浏览器手工走查 | Markdown 默认预览、全屏/恢复、折叠/恢复 | 未执行 | NOT RUN | — |

## 行为说明

- Markdown 文件打开/切换时默认进入预览；工具栏可切回编辑。
- 浮动 Files 面板：双击顶部拖动条切换“页面内全屏”；再次双击恢复原矩形。
- 全屏状态下开始拖动或拖拽右下角调整大小，会先移除全屏并立即按原矩形跟随。
- 全屏不会写入 `localStorage` 的浮窗矩形，恢复后位置/尺寸保持原值。
- Files 标题栏新增左侧面板按钮：折叠 Explorer/Search/Source Control 列，让 editor 填满；再次点击恢复，状态按 workspace 隔离。

## 未验证 / 已知问题

- 未在浏览器中实际执行双击/拖拽/折叠；浮窗逻辑有单测，但视觉与真实子像素位置需发布前走查。
- 浮窗全屏使用 `100vw/100dvh` 覆盖 dockkit 的 CSS 变量；若宿主改变 dockkit 的浮窗变量命名，需要同步更新 `src/client/features/files/float-fullscreen.js` 与 `07-workspace.css`。
- 左侧折叠状态只在当前页面内存中按 workspace 保留，不写入 `localStorage`。

## 复跑

```bash
npm test
npm run build:client
```
