# 布局骨架组件 %{#layout}%

布局组件由 `packages/by-ui/layouts/index.vue` 组合，业务页面一般不直接使用，仅在与框架交互（如自定义 header 插槽）时涉及。

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-root` | 应用最外层包装：注入语言包、渲染 `router-view`，PWA 开启时挂载 `by-updater` | 无 props |
| `by-sider` | 纵向侧边菜单：`el-menu` 承载路由菜单树，底部悬浮 `by-collapse` 折叠手柄，折叠态子菜单以 popper 弹出 | `layout`（默认 `vertical`） |
| `by-top-bar` | 横向布局头部：左侧 Logo、中间横向一级菜单（仅 `horizontal` 渲染，悬停展开下拉）、右侧工具区 | `layout`（默认 `horizontal`） |
| `by-navigator` | 顶部导航：综合布局下把一级路由渲染为横向标签，右侧为工具区，支持面包屑与错落布局折叠 | `layout` |
| `by-column-strip` | `column`（分栏）布局专属侧边栏，分两层展示 | 内部组件 |
| `by-fall-bar` | 错落（fall）布局顶部条：Logo + 一级菜单，有子级时悬停/点击在右侧展开悬浮面板 | 内部组件 |
| `by-tabset` | 以 `el-tabs` 渲染已打开页面（`visitedRoutes`），含切换、关闭、刷新、关闭左右/全部与右键菜单 | `layout` |
| `by-main` | 布局中间内容区，内部渲染 `by-route-outlet`，并把路由同步到标签与激活菜单 | 无 props |
| `by-route-outlet` | 主路由出口：`router-view`、`keep-alive`、页面过渡、wujie 实例管理与无感刷新 | 无 props |
| `by-menu-panel` | 递归渲染菜单树每一层，有可见子级则渲染 `by-sub-menu`，否则渲染叶子项 | `item`（菜单节点）、`layout` |
| `by-menu-context` | 右键菜单上下文，包装 `@imengyu/vue3-context-menu` | 导出 `ByMenuContext` / `ByContextMenuGroup` / `ByContextMenuItem` / `ByContextMenuSeparator` |
| `by-path` | 面包屑：按当前路由与路由表计算链路，过滤 `breadcrumbHidden` 节点 | 无 props |
| `by-full-view` | 导航栏右侧全屏图标，基于 VueUse `useFullscreen` | 无 props |
| `by-bottom-bar` | 底部版权信息（Copyright + 年份 + 站点标题） | 无 props |
| `by-brand` | 左上角站点标识：Logo 图片 + 分隔线 + 站点标题，点击回首页 | 无 props |
| `by-collapse` | 侧边栏折叠/展开手柄，读写设置 store 的 `collapse` | 无 props |

## by-split 分割容器 %{#by-split}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Number | `0.5` | 分割位置，`0~1` 表示百分比 |
| `initPosition` | Number | `0` | 起始位置 |
| `mode` | String | `'horizontal'` | `horizontal` / `vertical` |
| `min` | Number | `50` | 最小宽/高（px） |
| `type` | String | `'block'` | 分割条样式 |
| `verticalSingle` | Boolean | `false` | 纵向单一分割 |

事件：`update:modelValue`、`getPosition`；暴露方法：`init()`。`by-split-pane` 接收 `horizontal`（默认 `false`）与 `ratio`。

## by-separator 分隔线 %{#by-separator}%

透传 `ElDivider.props`，并追加：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `blockquote` | Boolean | `false` | 渲染为带左侧色条的引用块 |
| `fieldset` | Boolean | `false` | 渲染为 `fieldset` + `legend` |
| `type` | String | `'primary'` | 引用块色条：`primary` / `success` / `warning` / `danger` / `info` |
| `isBorder` | Boolean | `false` | 引用块形态下显示上/右/下边框 |
| `title` | String | `''` | 字段集形态下 `legend` 的标题 |

优先级：`blockquote` > `fieldset` > 默认 `el-divider`。