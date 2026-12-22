# 组件级别 %{#components}%

本页是 [Vue3 管理端](/frontend/admin.html) 的下一级，逐个说明前端业务组件的职责、使用方式与 API。所有条目均对照 `packages/by-ui/components/` 与 `apps/bieyuan_admin/by-demo-main/src/components/` 源码整理。

## 组件分层 %{#layers}%

| 层级 | 位置 | 说明 |
| --- | --- | --- |
| 共享组件库 | `packages/by-ui/components/` | 跨应用复用，含布局骨架、表格、搜索、弹窗、查看器等；医疗业务选择器（`by-data-selector`、`by-select-dialog`、`by-select-site`）也在其中 |
| 共享布局 | `packages/by-ui/layouts/` | 分栏 / 纵向 / 横向 / 综合 / 错落五种整体布局，按 `theme.layoutMode` 动态挂载 |
| 应用本地公共组件 | `apps/bieyuan_admin/by-demo-main/src/components/` | 管理端加壳组件：`Pagination`、`RightToolbar`、`DictTag`、`ExcelImportDialog`、`IconSelect`、`ImagePreview`、`TreePanel`、`NoticeCenter`、`DetailView`、`ParentView` |
| 页面私有组件 | `src/views/**/components/` | 仅服务单个页面的片段，不注册为公共组件 |

**选型优先级**：先查共享组件库，再查本地公共组件，都没有才用 `el-xxx` 原生组件。项目内不允许绕过已封装能力重复实现（例如直接写 `el-dialog`、`vxe-table`）。

## 自动注册与命名 %{#register}%

组件由 `unplugin-vue-components` 扫描注册，配置位于 `packages/by-build/unplugin/index.ts`：

```ts
Components({
  dirs: [`${ByUi}/components`, 'src/plugins', 'src/components', 'src/**/components'],
  resolvers: [],
  dts: path.join(appRoot, 'build/unplugin/components.d.ts'),
  extensions: ['vue', 'ts'],
})
```

规则：

- 目录名即组件名，`byTable/index.vue` → `<by-table>`，`Pagination/index.vue` → `<Pagination>`；
- 目录下的非 `index` 文件按文件名注册，如 `NoticeDetailView/DetailView.vue` → `<DetailView>`；
- 类型声明生成在 `build/unplugin/components.d.ts`，可据此确认某个标签是否真的存在；
- 模板中直接使用标签，无需 `import`；`<script>` 内需要组件实例时仍需显式引入。

:::tip 空目录不代表有组件
`src/components/` 下若出现空目录（历史上曾有 `TreeV2`、`SvgIcon`），`components.d.ts` 不会生成对应条目，模板里写标签会渲染失败。判断标准以 `components.d.ts` 为准。
:::

## 布局骨架组件 %{#layout}%

布局组件由 `packages/by-ui/layouts/index.vue` 组合，业务页面一般不直接使用，仅在与框架交互（如自定义 header 插槽）时涉及。

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-root` | 应用最外层包装：注入 Element Plus 语言包、渲染 `router-view`，PWA 开启时挂载 `by-updater` | 无 props |
| `by-sider` | 纵向侧边菜单：`el-menu` 承载路由菜单树，底部悬浮 `by-collapse` 折叠手柄，折叠态子菜单以 popper 弹出 | `layout`（默认 `vertical`） |
| `by-top-bar` | 横向布局头部：左侧 Logo、中间横向一级菜单（仅 `horizontal` 渲染，悬停展开下拉）、右侧工具区 | `layout`（默认 `horizontal`） |
| `by-navigator` | 顶部导航：综合布局下把一级路由渲染为横向标签，右侧为工具区，支持面包屑与错落布局折叠 | `layout` |
| `by-column-strip` | `column`（分栏）布局专属侧边栏，分两层展示 | 内部组件 |
| `by-fall-bar` | 错落（fall）布局顶部条：Logo + 一级菜单，有子级时悬停/点击在右侧展开悬浮面板 | 内部组件 |
| `by-tabset` | 以 `el-tabs` 渲染已打开页面（`visitedRoutes`），含切换、关闭、刷新、关闭左右/全部与右键菜单 | `layout` |
| `by-main` | 布局中间内容区，内部渲染 `by-route-outlet`，并把路由同步到标签与激活菜单 | 无 props |
| `by-route-outlet` | 主路由出口：`router-view`、`keep-alive`、页面过渡、wujie 实例管理与无感刷新 | 无 props |
| `by-menu-panel` | 递归渲染菜单树每一层，有可见子级则渲染 `by-sub-menu`，否则渲染叶子项（子组件经 `import.meta.glob` 异步加载） | `item`（菜单节点）、`layout` |
| `by-menu-context` | 右键菜单上下文，包装 `@imengyu/vue3-context-menu` | 导出 `ByMenuContext` / `ByContextMenuGroup` / `ByContextMenuItem` / `ByContextMenuSeparator` |
| `by-path` | 面包屑：按当前路由与路由表计算链路，过滤 `breadcrumbHidden` 节点 | 无 props |
| `by-split` / `by-split-pane` | 可拖拽分割布局（左右或上下），内部用 `ResizeObserver` 与 document 拖拽监听测量尺寸 | 见下文 |
| `by-separator` | 分隔线：透传 `el-divider`，并扩展引用块（`blockquote`）与字段集（`fieldset`）两种形态 | 见下文 |
| `by-full-view` | 导航栏右侧全屏图标，基于 VueUse `useFullscreen` | 无 props |
| `by-bottom-bar` | 布局底部版权信息（Copyright + 年份 + 站点标题） | 无 props |
| `by-brand` | 左上角站点标识：Logo 图片 + 分隔线 + 站点标题，点击回首页 | 无 props |

### by-split 分割容器 %{#by-split}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Number | `0.5` | 分割位置，`0~1` 表示百分比 |
| `initPosition` | Number | `0` | 起始位置 |
| `mode` | String | `'horizontal'` | `horizontal` / `vertical` |
| `min` | Number | `50` | 最小宽/高（px） |
| `type` | String | `'block'` | 分割条样式 |
| `verticalSingle` | Boolean | `false` | 纵向单一分割 |

事件：`update:modelValue`、`getPosition`；暴露方法：`init()`。`by-split-pane` 接收 `horizontal`（默认 `false`）与 `ratio`。

### by-separator 分隔线 %{#by-separator}%

透传 `ElDivider.props`，并追加：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `blockquote` | Boolean | `false` | 渲染为带左侧色条的引用块 |
| `fieldset` | Boolean | `false` | 渲染为 `fieldset` + `legend` |
| `type` | String | `'primary'` | 引用块色条：`primary` / `success` / `warning` / `danger` / `info` |
| `isBorder` | Boolean | `false` | 引用块形态下显示上/右/下边框 |
| `title` | String | `''` | 字段集形态下 `legend` 的标题 |

优先级：`blockquote` > `fieldset` > 默认 `el-divider`。

## 数据展示组件 %{#data}%

### by-table 表格 %{#by-table}%

基于 vxe-table 封装，内置列设置、虚拟滚动、空数据占位与列宽/显隐缓存。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tableData` | Array | `[]` | 表格数据 |
| `columns` | Array | `[]` | 列配置 |
| `tableName` | String | 必填 | 表格标识，用于列宽与列显隐缓存 |
| `height` | Number / String | `'100%'` | 表格高度 |
| `maxHeight` | Number | `0` | 最大高度 |
| `autoHeight` | Boolean | `false` | 自动撑开高度（源码默认值键名拼写为 `defalut`，未显式传入时按 `false` 处理） |
| `isShowTableSet` | Boolean | `true` | 是否显示列设置入口 |
| `isVirtuallyScroll` | Boolean | `true` | 是否开启虚拟滚动 |
| `isCustomLoading` | Boolean | `false` | 自定义 loading |
| `isEmpty` | Boolean | `true` | 空数据占位 |
| `customEmpty` | Boolean | `false` | 使用自定义空状态 |
| `showOverflow` | Boolean / Number | `true` | `true` 单行省略；数字为最大显示行数 |
| `remoteHeader` | Boolean | `true` | 表头是否异步获取（`false` 时取 `columns`） |

列配置字段：`field`、`type`、`title`、`width`、`show`、`fixed`、`align`、`sortable`、`render`、`isRenderHeader`、`isRenderFooter`、`isExpand`、`colgroupList`。

插槽：以 `field` 命名的列插槽、`{field}Header`、`{field}Footer`、`expandContent`、`empty`、`loading`。事件未单独定义，沿用 vxe-table 契约（`@checkbox-change` 等）。暴露方法：`tableMethods(name, ...params)`，透传 vxe-table 方法（`doLayout` 被忽略）。

列显隐与列宽缓存在 `localStorage`，键为 `tableColumns{userId}@{tableName}`。

### by-table-v2 虚拟表格 %{#by-table-v2}%

基于 `el-auto-resizer` + `el-table-v2`，适合大数据量；列设置与缓存逻辑与 `by-table` 独立。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tableData` / `columns` | Array | `[]` | 数据与列配置（`el-table-v2` 原生列结构） |
| `tableName` | String | 必填 | 缓存标识 |
| `height` / `maxHeight` / `autoHeight` | Number / String / Boolean | `'100%'` / `0` / `false` | 尺寸控制 |
| `isShowTableSet` / `isCustomLoading` / `isEmpty` / `customEmpty` / `showOverflow` | Boolean | `true` / `false` / `true` / `false` / `true` | 同 `by-table`（`showOverflow` 仅支持 Boolean） |

空态为内置 `el-empty`，无对外具名插槽；暴露 `tableMethods`；缓存键 `tableColumns@{tableName}`。

### by-pager 分页 %{#by-pager}%

透传 `ElPagination` 全部 props，仅覆写两个默认值：`layout`（`'total, sizes, prev, pager, next, jumper'`）与 `background`（`true`）。事件与原生一致（`size-change` / `current-change` 等）。

### by-tree / by-tree-v2 树 %{#by-tree}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `defaultProps` | Object | `{ label: 'label', children: 'children' }` | 字段映射 |
| `nodeKey` | String | `''` | 节点唯一键 |
| `width` | Number | `200`（V2 为 `0`） | 树宽度 |
| `label` / `children` | String | `'label'` / `'children'` | 标签 / 子节点字段 |
| `showIcon` | Boolean | `false` | 是否显示图标 |
| `onlySubClick` | Boolean | `false` | 仅子节点可点击 |
| `customLabel` | Object | `{}` | 自定义拼接字段 |
| `customLabelJoin` | String | `'、'` | 拼接分隔符 |
| `rows` | Number | `0` | 标签行数限制 |
| `hight`（V1） | Boolean | `true` | 是否高亮当前节点 |
| `disableActive`（V2） | Boolean | `false` | 禁用高亮联动 |

差异：`by-tree` 基于 `el-tree`，抛出 `node-click(currentNode.data, currentNode)`；`by-tree-v2` 基于 `el-tree-v2` + `el-auto-resizer`，只做高亮联动、不对外抛 `node-click`。两者均暴露 `handleNodeClick`、`methods(name, ...args)`（透传树方法）、`clear()`（清除高亮）。

### by-panel 卡片 %{#by-panel}%

透传 `ElCard.props`，追加 `shadow`（默认 `'never'`）、`skeleton`（`false`）、`skeletonRows`（`5`）、`title`（`''`）；插槽 `default` / `header` / `footer`。`skeleton` 开启时先渲染骨架屏，500ms 后切到内容。

### by-steps 步骤条 %{#by-steps}%

透传 `ElSteps.props`，追加：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Number | `0` | 当前步骤索引 |
| `stepList` | Object | `[]` | 步骤数组，项字段 `title` / `description` / `disabled` |
| `disabled` | Boolean | `false` | 全部禁用 |
| `isView` | Boolean | `false` | 只读展示 |
| `width` | String | `'auto'` | 步骤宽度 |
| `mode` | String | `'normal'` | 展示模式 |
| `simpleSmall` | Boolean | `false` | 紧凑样式 |

事件：`update:modelValue`、`click({ step, node })`；插槽 `title(item, index)`、`description(item, index)`；选中变化会自动 `scrollIntoView` 定位。

### 统计与滚动展示 %{#data-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-tone-card` | `ElCard` 增强：彩色渐变背景卡片，常用于统计摘要入口 | `shadow`（默认 `never`）、`colorFrom` / `colorTo`、`title`、`icon`；插槽 `header` / 默认 |
| `by-counter` | 数字滚动动画 | `startValue`（`0`）、`endValue`（`20`）、`duration`（`3000` ms）、`autoplay`（`true`）、`decimals`、`decimal`、`separator`、`prefix` / `suffix`、`useEasing`、`easingFn` |
| `by-seamless-scroll` | 列表无缝滚动，悬停暂停 | `speed`（px/s，默认 `180`）、`direction`（`up` / `down`）；暴露 `reset()` |
| `by-graph` | ECharts 封装（`vue-echarts`），内置按需注册与主题注入 | `option`（ChartOption）、`autoresize`（`true`）、`renderer`（`'CanvasRenderer'`），其余属性透传 |
| `by-tooltip` | 带标题的文本气泡 | `name`、`bold`、`effect`（`'dark'`）、`content`、`lines`（`1`）、`teleported` |
| `by-tooltip-text` | 单/多行省略文本，仅在真正溢出时用 `el-tooltip` 展示全文 | `text`、`lines`（`2`）、`className`、`tooltipMaxWidth`（`'400px'`）、`tooltipMaxHeight`（`'300px'`）、`placement`（`'top'`）；插槽 `content` / 默认 |
| `by-metrics` | 预留占位组件（空实现），不要依赖其渲染结果 | 无 props |

## 搜索与表单组件 %{#form}%

### by-search 搜索栏 %{#by-search}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Object | — | 搜索表单对象，含分页字段，双向同步 |
| `searchData` | Object | — | 搜索项配置：`searchList`、`otherSearchList`、`rightSearchList`、`searchListButtons` |
| `searchName` | String | `''` | 缓存键后缀，条件存于 `localStorage` 的 `searchParams@{searchName}` |
| `searching` | Boolean | `false` | 查询中，控制按钮 loading 与防重复查询 |
| `autoLoad` | Boolean | `true` | 初始化时自动查询一次 |
| `isCache` | Boolean | `true` | 是否缓存搜索条件 |
| `showResult` | Boolean | `true` | 是否显示条件回显条（可删除单项 / 一键清空） |
| `border` / `padding` | Boolean | `true` | 底部灰线 / 默认内边距 |
| `labelWidth` | String | `'90px'` | 筛选弹窗内表单标签宽度 |
| `popoverWidth` | Number | `350` | 筛选弹窗宽度 |
| `popoverFixed` | Boolean | `false` | 筛选弹窗 fixed 定位（修复 wujie 偏移） |
| `otherSearchPlacement` | String | `'bottom-end'` | 筛选弹窗位置 |
| `specClass` | Boolean | `false` | 特殊布局（左移 24px） |
| `isFullscreen` | Boolean | `false` | 全屏模式下下拉定位修正 |

事件：`update:modelValue`、`search`、`reset`；暴露方法：`search()`（父级主动触发查询）。

```ts
const searchData = computed(() => ({
  searchListButtons: [
    { label: translate('搜索'), attrs: { type: 'primary' }, events: { click: _search } },
    { label: translate('重置'), events: { click: resetQuery } },
  ],
  searchList: [
    { type: 'input', field: 'ipaddr', label: translate('登录地址'), attrs: { clearable: true } },
    { type: 'select', field: 'status', label: translate('登录状态'), options: sys_common_status.value },
  ],
}))
```

搜索项按 `searchItem.type` 分发（`ifComponent.vue`），除 Element Plus 基础控件外还内置业务控件：科室维控（`deptSelect`）、树选择（`treeSelect`）、药品属性级联（`drugAttributeCascader`）、数值区间（`numRange`）、年龄区间（`ageRange`）、日期区间（`selectDatepicker` / `yearMonthDayDatepicker`）、报表周期（`reportTimeRange`）。配套工具 `useSearchMixin`（`bySearch/search.ts`）提供 `initResultList`、`removeResult`，用于条件回显与删除条件后重查。

### 其它表单组件 %{#form-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-filter-form` | 查询区最外层 `el-row` 容器，配合 `by-query-form-top-panel` / `left-panel` / `right-panel` / `bottom-panel` 布局 | 无 props |
| `by-search-function` | 功能快捷搜索：`el-tree-select` 渲染路由菜单树，选中即跳转（受 `theme.enableSearch` 控制） | `isHorizontal`（`false`） |
| `by-icon-picker` | 图标选择器：图标集搜索 + 本地分页 + 选中回传 | `iconList`（`[]`，字符串或 `{ name, value }`）；事件 `handle-icon` |
| `by-city-picker` | 城市选择：按省份 / 按城市两种分组，hover 弹出 | `v-model`；事件 `update:modelValue` |
| `by-select-dialog` | 数据选择弹窗触发器：选中结果以标签展示，内部打开 `by-data-selector` | `v-model`（数组）、`selectorType`（`2`）、`max`（`10`）、`hospForm`、`spotObj`；事件 `change` / `formChange` |
| `by-data-selector` | 通用数据选择器弹窗：按 `selectorType` 渲染不同搜索表单与左右表格，支持选择 / 排除 | `selectorType` 决定数据源与展示字段，配置集中在 `byDataSelector/constants.ts` |
| `by-select-site` | 机构切换下拉：切换后调用 `switchHospital` 并刷新用户信息与公共数据 | 无 props（数据来自 user store） |
| `by-editor` | 富文本编辑器 | `v-model`、`simple`、`enable`、`disabled`、`minHeight`、`height`、`bucketCode`、`isOpenAi`、`ai`、`allowImage`、`allowTable`、`placeholder`、`draggable`、`unifyFontSize`、`unifyFontFamily`、`unifyFontColor` |
| `by-md-editor` | Markdown 编辑器，包装 `md-editor-v3` 的 `MdEditor` | `v-model` + 全部属性透传 |
| `by-palette-picker` | 主题色取色器：选择后写入设置 store 并触发全局换肤 | 无 props |

`by-select-dialog` 的标签字段按 `selectorType` 映射：`2`/`26`/`36` → `deptName`，`4`/`9` → `nickName`，`5` → `generalName`，`28` → `hosClsName`，`29`/`30` → 剂型字段，`31`/`37` → `saveTitle`。

## 弹层与反馈组件 %{#overlay}%

### by-modal 弹窗 %{#by-modal}%

透传 `ElDialog` 全部 props（`width`、`append-to-body`、`header` / `footer` 插槽不变），并增强：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Boolean | `false` | 显示状态 |
| `showFullscreen` | Boolean | `true` | 标题栏全屏按钮（双击标题同效） |
| `loading` | Boolean | `false` | 内容区 loading 遮罩 |
| `animated` | Boolean | `true` | 弹窗过渡动画 |
| `draggable` | Boolean | `true` | 可拖拽，双击复位位置 |
| `alignCenter` | Boolean | `true` | 水平垂直居中 |
| `overflow` | Boolean | `true` | 内容超高时内部滚动 |
| `closeOnClickModal` | Boolean | `false` | 点击遮罩关闭（默认关闭，防误触丢表单） |
| `closeOnPressEscape` | Boolean | `false` | ESC 关闭 |
| `theme` | String | `''` | 外观：`default` / `plain` / `primary` |

事件：`update:modelValue`。

:::tip 项目约定
新增、修改、删除、导入、导出、详情等二级功能统一用 `by-modal`（`append-to-body`）实现，不写独立页、不直接手写 `el-dialog`；子组件暴露 `open(row)` 供父页面 `ref.open(...)` 调用，成功后 `emit('success')` 让父页面刷新列表。
:::

### 反馈与查看器 %{#overlay-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-confirm` | 结果确认弹窗：按 `theme` 渲染对应图标与标题 | 透传 `ElDialog.props`，追加 `modelValue`（`false`）、`theme`（`'success'`，可选 `error` / `pending`）、`title`、`content`；事件 `update:modelValue`；插槽 `footer` |
| `by-result-notify` | 固定在右上角的导入结果通知（成功 / 失败条数） | `modelValue`（`false`）、`success`（`0`）、`error`（`0`）；事件 `update:modelValue` |
| `by-message` | 导航栏消息铃铛与通知面板，按消息类型分页签；受 `theme.enableNotice` 控制，挂载时注册 socket | 无 props |
| `by-fault-log` | 导航栏错误日志入口：错误 store 有记录时显示角标，点击弹窗展示报错路由与错误信息 | 无 props |
| `by-image-viewer` | 图片查看器：缩放 / 旋转 / 拖拽 / 翻页 | `urlList`（`[]`）、`width`（`'100%'`）、`height`（`'100%'`） |
| `by-pdf-viewer` | PDF 预览（`pdfjs-dist` 渲染，支持打印与下载） | `pdfUrl`（`''`）、`pdfName`（`''`）、`border`（`false`） |
| `by-zoomer` | 图片放大镜：跟随鼠标绘制选区，可在右侧/外部展示放大视图 | `url`、`highUrl`、`width`（`168`）、`height`（`-1`）、`type`（`'square'` / `circle`）、`scale`（`2`）、`selector`、`outZoomer`、`pointer`、`baseline`、`mask`、`maskColor` 等；事件 `mousemove` / `mouseenter` / `mouseleave` / `created`；插槽 `zoomer` / `outZoomer` / 默认；暴露 `reset()` |
| `by-qr-view` | 二维码，直接导出 `vue-qr` 组件 | 透传 `text` / `size` / `logoSrc` / `margin` 等 |
| `by-full-screen-progress` | 导入类长任务的整屏遮罩 + 进度条 | `tip`；暴露 `start()` / `stop()` / `error()` |
| `by-locker` | 锁屏入口与解锁流程（锁屏壁纸、手势/密码解锁） | 无 props |

## 工具与增强组件 %{#utils}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-icon` | 统一图标渲染，按值自动判别渲染方式 | `icon`（必填）、`isCustomSvg`（`false`）、`className`、`size` |
| `by-reload` | 刷新按钮：发布 `reload-router-view` 全局消息触发当前页面重渲染，并播放旋转动画 | 无 props |
| `by-updater` | PWA 版本更新弹窗（版本号、更新说明、刷新按钮） | 无 props，由 `by-root` 在 PWA 开启时挂载 |
| `by-collapse` | 侧边栏折叠/展开手柄，读写设置 store 的 `collapse` | 无 props |
| `by-locale-switch` | 多语言下拉（中文简体 / English），切换后同步 i18n 并持久化 | 无 props |
| `by-dim-mode` | 明暗模式开关（`plain` 主题与海报设计页隐藏），支持 View Transitions 过渡 | 无 props |
| `by-skin` | 主题皮肤入口图标，点击广播 `by-open-theme` 打开主题抽屉 | 无 props |
| `by-portrait` | 用户头像/昵称下拉：修改密码、退出登录；内置三步式改密弹窗 | 无 props |
| `by-tool-dock` | 聚合导航栏右侧功能入口：站点选择、全局搜索、主题色、皮肤、锁屏、语言、全屏、消息、头像；挂载时通过 socket 上报用户与院区 | `isHorizontal`（`false`） |
| `by-anchor` | 链接跳转：外链渲染 `<a>`，内链渲染 `router-link` | `to`（必填）、`target` |
| `by-brand` | 站点标识（Logo + 标题），见布局骨架 | 无 props |

`by-icon` 判别规则：`isCustomSvg` → SVG 雪碧图；`ri-` 前缀 → remixicon 字体图标；首字母大写 → Element Plus 图标组件；其余 → 本地 SVG 雪碧图。

`by-printer` 不是组件，而是 `packages/by-ui/components/byPrinter/index.ts` 导出的打印函数 `Print(dom, options)`（默认排除 `.no-print` 节点）。

## 应用本地公共组件 %{#local}%

`src/components/` 下组件同样自动注册，模板中直接使用。

### Pagination 分页 %{#pagination}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `total` | Number | 必填 | 总条数 |
| `page` | Number | `1` | 当前页，配合 `update:page` |
| `limit` | Number | `20` | 每页条数，配合 `update:limit` |
| `pageSizes` | Array | `[10, 20, 30, 50]` | 每页条数候选 |
| `pagerCount` | Number | 宽度 < 992 时 `5`，否则 `7` | 页码按钮数量 |
| `layout` | String | `'total, sizes, prev, pager, next, jumper'` | 布局 |
| `background` | Boolean | `true` | 按钮背景 |
| `autoScroll` | Boolean | `true` | 切换后自动回到列表顶部 |
| `hidden` | Boolean | `false` | 隐藏分页 |

事件：`update:page`、`update:limit`、`pagination({ page, limit })`。

### RightToolbar 表格工具条 %{#right-toolbar}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showSearch` | Boolean | `true` | 是否显示搜索区（配合 `update:showSearch`） |
| `columns` | Array / Object | `{}` | 列显隐数据，项含 `key`、`label`、`visible` |
| `search` | Boolean | `true` | 是否显示搜索图标 |
| `showColumnsType` | String | `'checkbox'` | 显隐列交互：`checkbox` / `transfer` |
| `gutter` | Number | `10` | 右外边距（取一半生效） |
| `storageKey` | String | `''` | 列显隐记忆的 `localStorage` 键，传入即启用记忆 |

事件：`update:showSearch`、`queryTable`。

### DictTag 字典标签 %{#dict-tag}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | Array | `null` | 字典项，字段 `label` / `value` / `elTagType` / `elTagClass` |
| `value` | String / Number / Array | — | 待渲染的字典值，支持分隔符分隔的多值 |
| `showValue` | Boolean | `true` | 未匹配到字典项时是否原样显示值 |
| `separator` | String | `','` | 多值分隔符 |

### ExcelImportDialog 导入弹窗 %{#excel-import}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `action` | String | 必填 | 上传接口地址（自动拼 `BY_BASE_API` 与 `updateSupport`） |
| `title` | String | `'数据导入'` | 弹窗标题 |
| `width` | String | `'400px'` | 弹窗宽度 |
| `templateAction` | String | `''` | 模板下载接口，不传则不显示下载入口 |
| `templateFileName` | String | `'template'` | 模板文件名前缀 |
| `updateSupportLabel` | String | `'是否更新已经存在的数据'` | 覆盖更新勾选文案 |

事件：`success`；暴露方法：`open()`（父页面通过 `ref` 调用，内部会重置勾选与上传状态）。

### 其它本地组件 %{#local-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `IconSelect` | 图标选择器：Element Plus 图标 + remixicon，大小写忽略检索 | `activeIcon`；事件 `selected`；暴露 `reset()` |
| `ImagePreview` | 图片预览：相对路径自动拼 `BY_BASE_API`，支持多图预览 | `src`（逗号分隔）、`width`、`height` |
| `TreePanel` | 左侧可拖拽调宽/折叠的树面板：标题、搜索、展开全部、刷新 | `treeData`、`title`、`titleIcon`、`showSearch`、`searchPlaceholder`、`defaultCollapsed`、`treeProps`、`nodeKey`、`expandOnClickNode`、`showCheckbox`、`checkStrictly`、`defaultExpandAll`、`defaultExpandedKeys`、`defaultWidth`（`220`）、`collapsedWidth`（`20`）、`minWidth`（`180`）、`maxWidth`（`400`）、`storageKey`、`enableStorage`、`filterMethod`；事件 `collapsed-change` / `expanded-all-change` / `refresh` / `node-click` / `check` / `node-expand` / `node-collapse` / `search`；插槽 `actions` / `node`；暴露 `setCurrentKey`、`getCurrentNode`、`getCurrentKey`、`setCheckedKeys` 等 |
| `NoticeCenter` | 导航栏通知铃铛与面板：未读角标、已读标记、全部已读、详情弹窗、跳转通知列表 | 无 props |
| `DetailView` | 通知详情抽屉：按 `noticeId` 拉取详情，也可直接传入带 `noticeContent` 的对象 | 暴露 `open(id \| payload)` |
| `ParentView` | 仅渲染 `<router-view />`，用于菜单层级占位 | 无 props |

## 使用约定 %{#conventions}%

1. **列表页四件套**：`by-search` + `RightToolbar` + `by-table` + `Pagination`，查询走 `search` 事件、分页走 `pagination` 事件，条件缓存交给 `by-search`。
2. **弹窗**：统一 `by-modal`，子组件 `defineExpose({ open })`，成功后 `emit('success')`。
3. **图标**：统一 `by-icon`，不要混用 `<el-icon><component :is="..." /></el-icon>`；新图标优先取 remixicon（`ri-` 前缀）。
4. **字典值**：列表列用 `DictTag` 渲染，避免在模板里手写 `v-if` 映射。
5. **权限**：组件内部不判断权限，按钮级权限由 `v-hasPermi` 或 `checkPermi` 在页面层控制。
6. **样式**：组件样式为 `scoped`，跨组件覆写用全局 `popper-class` / `modal-class` 约定类名，不要用 `!important` 深度穿透。