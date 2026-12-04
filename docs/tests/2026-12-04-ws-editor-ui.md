# 2026-12-04 — WebSocket RPC + editor UI 交互测试记录

- 日期：2026-12-04（Asia/Shanghai）
- DSH：`0.2.3-alpha.3`，profile `web`
- 插件：`dsh-remote-workspaces`，工作树版本 `1.2.1`，对应未发布 `1.3.0` 变更
- 浏览器：内置 Chromium 156，GUI `http://127.0.0.1:3080/`（公网入口为 `https://dsh.rose-b.v6.rocks/web/ui/`）
- 测试工作区：`/workspace/test/dsh-remote-workspaces`（本地 Git 工作区，`origin` 为 GitHub）
- 结论：功能性测试通过；有一个宿主级 `session-controller React #185` 控制台告警，见 `HOST-01`

## 1. WebSocket

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| WS-01 | 在已登录页面打开 `new WebSocket(<document-relative>/api/dsh-remote-workspaces/ws)` | 握手成功 | `state=open`，路径正确 | PASS | `browser-checks.json` 的 `wsOpen` |
| WS-02 | 点击 Graph Refresh，抓取 `Network.webSocketFrameSent/Received` | `git.info` 以 WS 帧发送并按 id 收到响应 | 收到 `{"id":79,"endpoint":"git.info",...}` 和 `{"id":79,"ok":true,...}` | PASS | `ws-rpc-frames.json` |
| WS-03 | Host 尚未加载 WS 路由时打开页面 | 插件 UI 可正常启动，HTTP RPC 回退 | 分支、文件树和 Graph 正常，后续随 Host 重载切换 WS | PASS | 手工观察 |
| WS-04 | 主动断开/重连并验证心跳 | 25s ping、断线后下一次调用重连 | 本轮未主动破坏连接，只验证了已建立连接与请求关联 | NOT RUN | 代码审查：`src/client/api.js`、`lib/ws-rpc.js` |

## 2. Editor tabs

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| TAB-01 | 打开两个 editor tab，把第二个拖到第一个之前 | 顺序变为拖拽后的顺序 | `["Commit graph","README.md"]` → `["README.md","Commit graph"]` | PASS | `browser-checks.json` 的 `tabOrderBefore/After`、`tabDrag` |
| TAB-02 | 打开多个 tab 后检查 active tab | active tab 自动滚入可见区域 | 4 个 tab 时 `scrollLeft=73`，active `index.js` 位于 strip 右端（1px 容差内可见） | PASS | `tab-scroll.json` |
| TAB-03 | 打开 tab 后刷新页面 | tab 列表、active path 从 `localStorage` 恢复 | `Commit graph`、`README.md` 刷新后恢复，`README.md` 仍 active | PASS | 手工观察；实现见 `WorkspaceEditor.jsx` 的 `restoredRef` |

## 3. 文件拖拽与链接

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| DRAG-01 | 指针在文件上按下并完成后，把文件拖到 composer | 文件作为附件出现 | composer 出现 `README.md` 文件卡 | PASS | 手工观察，测试后移除附件 |
| DRAG-02 | 不预取文件，直接触发 `dragstart` + `drop` | 插件读取远程字节并合成 File drop | composer 出现 `README.md`，`dataTransfer.files=0` 仍成功 | PASS | 手工观察，测试后移除附件 |
| DRAG-03 | 拖到 composer 上方 | 显示拖放反馈 | `body[data-drw-file-drop=true]`，composer 2px 高亮 | PASS | 手工 DOM 检查 |
| LINK-01 | Files tab 已打开时点击聊天历史文件链接 | 在 Files editor 打开目标文件 | `git-shared.js` 进入 editor tab 并 active，无错误 | PASS | `file-link-open.json` |
| LINK-02 | 关闭 Files tab 后点击聊天历史文件链接 | 重新创建 Files tab 并打开目标文件 | `git-shared.js` 打开且 active，无 slot crash | PASS | 手工观察 |
| LINK-03 | 使用 session-absolute 地址打开 | 不再重复拼接 workspace cwd | `resolveFileAddress` 识别前导 `/`，目标路径正确 | PASS | 代码审查 + LINK-01/02 |

## 4. 面包屑

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| CRUMB-01 | 正常宽度打开 `src/client/api.js` | 面包屑居左，显示完整相对路径 | `src › client › api.js` 左对齐 | PASS | 手工观察 |
| CRUMB-02 | 把 editor 压到 120px 后打开 `src/client/GitGraphPanel.jsx` | 收起左侧，保留文件名 | 显示 `… › GitGraphPa…`；文件名保留，文件名额内省略 | PASS | `breadcrumb-narrow.png` |

## 5. 快捷键

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| KEY-01 | editor 有 active tab、焦点在 editor 内，按 Ctrl+W | 关闭 editor tab，不关闭浏览器页面 | tab 从列表中消失，浏览器标签页保留 | PASS | 手工观察 |
| KEY-02 | 焦点移到 composer 后按 Ctrl+W（Files 面板可见） | 仍由 editor 接管，不关闭浏览器 | 浏览器页面保留，active editor tab 关闭 | PASS | 手工观察 |
| KEY-03 | 焦点在 editor 内按 Ctrl+Tab | 切到下一个 editor tab | active 从 `WorkspaceEditor.jsx` 变为 `Commit graph` | PASS | 手工观察 |
| KEY-04 | 有未保存 tab 时触发页面卸载 | 浏览器离开确认 | `beforeunload` 已注册 | PASS | 代码审查；未在真实关闭窗口上强制验证 |

## 6. 视觉与布局

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| UI-01 | 检查 Graph 工具栏 3 个按钮 | 26×26、6px 圆角、不被压缩 | 3 个按钮均 `26×26`，`padding=0`，`flex=0 0 auto` | PASS | `ui-control-metrics.json` |
| UI-02 | 检查 Explorer/Search/SCM header 图标按钮 | 统一 24×24、无文字溢出 | 7 个可见按钮均 `24×24`、`padding=0` | PASS | `ui-control-metrics.json` |
| UI-03 | 窄侧栏（约 377px）打开 Graph | 工具按钮全部可达 | 动作组整体换到第二行，Remotes/Fetch/Refresh 均可见 | PASS | `graph-toolbar-refs.png` |
| UI-04 | 提交带 3 个 ref 的行 | 保留 commit subject | ref 截断为 2 个 + `+1`，subject 仍显示 | PASS | `graph-toolbar-refs.png` |
| UI-05 | 检查 Graph 表头与 body | 列对齐、可横向滚动 | sticky header 与 body 共用滚动容器，列头不重叠 | PASS | `graph-toolbar-refs.png` |
| UI-06 | 打开 Add workspace 对话框 | 焦点在路径输入框 | 直接检查返回 `INPUT.drw-input`，值为 `/workspace` | PASS | `browser-checks.json` 的 `dialog` 备注 |
| UI-07 | 查看 branch menu | Remote · origin、origin/main、当前分支 check | SVG branch/check 正常，remote ref 显示 | PASS | `branch-menu.png` |
| UI-08 | 明暗主题徽章/状态色 | 使用主题 token，不依赖浅色硬编码 | ref/status/search preview 已切到 `--dsw-alias-*` | PARTIAL | 代码审查；暗色截图未验证（THEME-01） |
| UI-09 | 检查 Settings 远端页按钮 | 文本不溢出，主/次按钮有明确层级 | `+ Add connection` 30px 高、`padding: 0 12px`；`Test/Edit/Delete` 26px 高、`padding: 0 8px`，`scrollWidth<=clientWidth` | PASS | 手工 DOM 计算 |
| UI-10 | 检查 Files 左侧 Explorer/Search/Source Control 字号 | 导航文字可读，标题不截断 | header 13px、树行 13px/26px、SCM 标题 12px 且未 clip、搜索框 13px | PASS | `left-nav-fonts.png` |

## 7. 回归项（本轮之前的同一工作树验证）

| ID | 步骤 | 结果 | 状态 |
|---|---|---|---|
| REMOTE-01 | Git Graph → Remotes → `+ New remote`，填写 name/URL 保存 | 列表与 `git remote -v` 出现临时 remote，测试后删除 | PASS |
| REMOTE-02 | 输入非法名称/重复名称 | 原位错误提示，不写入 Git 配置 | PASS |
| REMOTE-03 | 分支管理器显示远程分支 | `Remote · origin`、`origin/main` 和绿色 check 可见 | PASS |

## 8. 构建与静态检查

| ID | 命令 | 结果 | 状态 | 证据 |
|---|---|---|---|---|
| BUILD-01 | `npm run build:client` | `client.js 350342 bytes` | PASS | `build-client.log` |
| STATIC-01 | `node --check index.js lib/rpc.js lib/ws-rpc.js`，解析 `locale/en.json`、`locale/zh.json` | 全部通过 | PASS | `static-checks.log` |

## 9. 图片预览

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| IMG-01 | 打开 `docs/screenshots/files-remote.png` | Fit 模式完整显示图片 | 图片在 stage 内 fit，工具条显示 `Fit` | PASS | `image-zoom-check.json` |
| IMG-02 | 在图片中心滚轮向上 | 滚轮放大图片且不滚动页面 | `WheelEvent.defaultPrevented=true`；逐次滚轮从 Fit 放大到 `93%`/`130%`，stage 宽度保持，页面不滚动 | PASS | `image-zoom-check.json` |
| IMG-03 | 放大后检查四边 | 可滚到图片左、右、上、下边缘 | 130% 时图片 1866×981、stage 372×592；`maxScrollLeft=1530`、`maxScrollTop=425`；0/0 时左上可见，最大滚动时右下可见 | PASS | `image-zoom-check.json` |
| IMG-04 | 放大后按住图片拖动 | 拖动可平移，滚轮位置保持 | 拖动后 `scrollLeft=200`、`scrollTop=425` | PASS | `image-pan.json` |
| IMG-05 | Fit / 1:1 / +/- 按钮 | Fit 归位，1:1 回到自然尺寸，按钮相对当前 fit 比例缩放 | 点 1:1 后进度显示 `100%`；点 Fit 后显示 `Fit` 并归位 | PASS | 手工观察 |

## 10. 搜索定位

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| SEARCH-01 | 搜索 `revealLine`，点击 `src/client/WorkspaceEditor.jsx` 的结果 | 打开对应文件并定位到命中行 | active `WorkspaceEditor.jsx`，Monaco position `line 742 / column 17`，scrollTop 14397 | PASS | `search-reveal.json` |
| SEARCH-02 | 先把 editor 滚到顶部，再点击同一条结果 | 同一个目标行仍能重新定位 | position 仍为 742/17，scrollTop 回到 14397 | PASS | `search-reveal.json` |

## 11. Source Control / Explorer

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| SCM-01 | 打开 Source Control | 不再显示 Changes 行；Staged/Unstaged 可折叠 | `hasChangesRow=false`；两组 `aria-expanded=true`；折叠 Staged 后仅剩 37 行，折叠 Unstaged 后仅剩 1 行 | PASS | `scm-checks.json` |
| SCM-02 | 点击 headerbar 的树状/平铺切换 | 在 headerbar 切换，不再占用 body 行 | header 动作 `["Toggle tree/flat","Commit graph"]`；tree view 下有 4 个目录、7 个可见文件，切回 flat 为 38 行 | PASS | `scm-checks.json`、`scm-redesign.png` |
| SCM-03 | 切到 tree 后刷新；再切回 flat 后刷新 | 视图模式按工作区记忆 | tree 刷新后仍为 tree（4 目录/7 文件）；flat 刷新后仍为 flat（38 行）；localStorage 值为 `tree`/`flat` | PASS | `scm-view-persist.json` |
| SCM-04 | 检查变更列表右侧滚动条与 A/M/D 标记 | 标记不被滚动条覆盖 | 行 `border-box`、右侧 padding 8px；标记右边 1027，滚动条区从约 1043 开始，间隙 16px | PASS | `scm-marker-clearance.png` |
| SCM-05 | 检查 M/U/D 状态色 | 修改/未跟踪/删除分别用警告、成功、错误色 | M `rgb(245,158,11)`、U `rgb(34,197,94)`、D `rgb(236,19,19)`；D 通过临时删 LICENSE 验证后已恢复 | PASS | `scm-status-colors.json`、`scm-status-colors.png` |
| TREE-01 | 展开 `src`、`src/client` 后刷新页面 | 展开状态保持 | `localStorage` 记录三个路径；刷新后 `src/client/api.js` 仍可见 | PASS | 手工观察 |
| CRUMB-03 | 打开面包屑目录菜单 | 裸文件不显示 `·` | 文件条目 icon 文本为空；目录仍显示 `▸` | PASS | 手工观察 |
| EDGE-01 | Windows Edge 中按 Ctrl+W / Ctrl+Tab | 由插件接管 | Edge 在页面收到 keydown 前处理保留快捷键，无法可靠阻止；用户已接受“修不了就算了” | NOT FIXED | 用户实机反馈 |

## 12. Files 悬浮窗

| ID | 步骤 | 预期 | 实际 | 状态 | 证据 |
|---|---|---|---|---|---|
| FLOAT-01 | 标题栏 Files 按钮：预先记录 200,150 / 500×400 后点击 | 直接浮出并使用记忆位置/尺寸 | 浮窗 200,150 / 500×400；按钮变为 `Dock panel` | PASS | `float-title-toggle.json`、`files-title-button.png` |
| FLOAT-02 | 拖动右下角 resize handle 到 580×440 | 调整后的尺寸写回记忆 | 浮窗 580×440，`localStorage` 同步更新 | PASS | `float-title-toggle.json` |
| FLOAT-03 | 浮动状态点标题栏按钮 dock；再点一次浮动 | 按钮切换 dock/float，恢复位置/尺寸 | 第一次 dock 后 floats=0；再次浮动恢复 300,230 / 580×440 | PASS | `float-title-toggle.json` |
| FLOAT-04 | 直接拖 Files tab 到侧栏外 | 不再触发浮窗，保持 docked | 拖出后 `floats=0`，Files tab 仍在侧栏 | PASS | `float-drag-block.json` |
| FLOAT-05 | 移动浮窗 header 到 300,230 | 位置写回记忆，dock/refloat 后恢复 | `localStorage` 同步为 300,230；refloat 后仍为 300,230 | PASS | `float-title-toggle.json` |

## 13. 未验证 / 已知问题

- `THEME-01` 暗色主题截图：内部浏览器当前为浅色，未完成真实暗色截图；只能确认 token 替换和代码审查。
- `HOST-01` 宿主 `session-controller` 的 `React #185`：在 Session 流式更新期间偶发（约 1 次/数秒），插件 slot 没有 `slot entry crashed`，WS RPC 仍正常。该告警此前版本日志中也存在，本轮未修改宿主 session-controller。详见 `known-host-react185.txt`。
- `WS-04` 断线重连/心跳：未主动断网验证。
- `EDGE-01` Windows Edge 的 Ctrl+W / Ctrl+Tab：属于浏览器保留快捷键，页面收不到可取消的 keydown；用户确认“修不了就算了”。

## 14. 证据索引

全部位于 `docs/tests/evidence/2026-12-04/`：

- `ws-rpc-frames.json` — WS 请求/响应帧
- `browser-checks.json` — WS 打开、tab 拖拽顺序、tab 滚动、dialog 备注
- `tab-scroll.json` — 多 tab 溢出时 active tab 的滚动位置
- `file-link-open.json` — 聊天历史文件链接打开后的 active/tab 列表
- `image-zoom-check.json` — 滚轮缩放、左右边界、stage 尺寸
- `image-pan.json` — 放大后拖动平移的 scrollLeft/scrollTop
- `image-zoom-edges.png` — 放大后滚到右边缘的视觉证据
- `search-reveal.json` — 搜索结果打开文件、目标行位置与重复点击后的 scrollTop
- `scm-checks.json` — SCM header 动作、分组折叠、tree/flat 行数
- `scm-view-persist.json` — SCM tree/flat 模式刷新后的 localStorage 与行数
- `scm-marker-clearance.png` — 变更列表标记与滚动条的间距
- `scm-status-colors.json` / `scm-status-colors.png` — M/U/D 标记颜色
- `float-title-toggle.json` — 标题栏按钮浮动/停靠、位置与尺寸记忆
- `float-drag-block.json` — 拖 Files tab 出栏不再产生浮窗
- `files-title-button.png` — Files 标题栏按钮外观
- `left-nav-fonts.png` — Files 左侧导航放大后的 Explorer/Search/SCM 视觉
- `scm-redesign.png` — Source Control 重做后的布局
- `ui-control-metrics.json` — 按钮尺寸/内边距/圆角
- `graph-toolbar-refs.png` — 窄栏 Graph 工具栏、ref 截断、表头
- `breadcrumb-narrow.png` — 面包屑收起后保留文件名
- `branch-menu.png` — Remote · origin / origin/main
- `build-client.log`、`static-checks.log` — 构建与静态检查
- `known-host-react185.txt` — 宿主告警记录

## 15. 复跑提示

1. 重新构建：`npm run build:client`
2. 刷新 GUI 页面，确认 Host 已加载 `/api/dsh-remote-workspaces/ws`
3. 按上面 ID 逐项复跑；WS 帧用浏览器 DevTools 的 Network → WS，或 `Network.webSocketFrameSent/Received` 抓取
4. 修改样式后优先重跑 `UI-01`、`UI-02`、`UI-03`、`CRUMB-02`
5. 修改文件打开逻辑后优先重跑 `LINK-01`、`LINK-02`、`TAB-03`
6. 修改图片预览后优先重跑 `IMG-01` 到 `IMG-04`
7. 修改搜索结果点击逻辑后优先重跑 `SEARCH-01`、`SEARCH-02`
8. 修改 Source Control/文件树后优先重跑 `SCM-01`、`SCM-02`、`TREE-01`
9. 修改 Files 浮动窗口后优先重跑 `FLOAT-01` 到 `FLOAT-05`
