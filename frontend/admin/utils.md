# 工具与增强组件 %{#utils}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-icon` | 统一图标渲染，按值自动判别渲染方式 | `icon`（必填）、`isCustomSvg`（`false`）、`className`、`size` |
| `by-reload` | 刷新按钮：发布 `reload-router-view` 全局消息触发当前页面重渲染，并播放旋转动画 | 无 props |
| `by-updater` | PWA 版本更新弹窗（版本号、更新说明、刷新按钮） | 无 props，由 `by-root` 在 PWA 开启时挂载 |
| `by-locale-switch` | 多语言下拉（中文简体 / English），切换后同步 i18n 并持久化 | 无 props |
| `by-dim-mode` | 明暗模式开关（`plain` 主题与海报设计页隐藏），支持 View Transitions 过渡 | 无 props |
| `by-skin` | 主题皮肤入口图标，点击广播 `by-open-theme` 打开主题抽屉 | 无 props |
| `by-portrait` | 用户头像/昵称下拉：修改密码、退出登录；内置三步式改密弹窗 | 无 props |
| `by-tool-dock` | 聚合导航栏右侧功能入口：站点选择、全局搜索、主题色、皮肤、锁屏、语言、全屏、消息、头像；挂载时通过 socket 上报用户与院区 | `isHorizontal`（`false`） |
| `by-anchor` | 链接跳转：外链渲染 `<a>`，内链渲染 `router-link` | `to`（必填）、`target` |
| `by-deepseek-icon` | AI 助手入口：Lottie 动画按钮 + 打开助手弹窗 | 无 props |

## by-icon 渲染规则 %{#by-icon}%

| 图标值 | 渲染方式 |
| --- | --- |
| `isCustomSvg = true` | 本地 SVG 雪碧图（`<use xlink:href="#by-icon-{icon}">`） |
| `ri-` 前缀（如 `ri-add-line`） | remixicon 字体图标 |
| 首字母大写（如 `Search`） | Element Plus 图标组件 |
| 其余值 | 本地 SVG 雪碧图 |

完整取值说明见 [图标使用](/frontend/admin/icon.html)。

## 非组件导出 %{#utils-non-component}%

- `by-printer` 不是组件：`packages/by-ui/components/byPrinter/index.ts` 导出打印函数 `Print(dom, options)`，默认排除 `.no-print` 节点；
- `by-metrics` 是空实现占位组件，不要依赖其渲染结果；
- `byDraggable` 以 `index.ts` 形式提供（拖拽排序容器），不属于 `.vue` 模板组件。