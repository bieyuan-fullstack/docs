# 组件级别 %{#index}%

本目录对应若依文档「前端手册 / 前端组件」的位置，按莂源管理端的实际代码分章整理，每章一页：

| 页面 | 内容 |
| --- | --- |
| [数据展示组件](/frontend/admin/data.html) | `by-table`、`by-table-v2`、`by-pager`、`by-tree`、`by-panel`、`by-steps` 等 |
| [搜索与表单组件](/frontend/admin/form.html) | `by-search` 及 `searchList` 配置、选择器、编辑器 |
| [弹层与反馈组件](/frontend/admin/overlay.html) | `by-modal`、`by-confirm`、查看器与通知类 |
| [工具与增强组件](/frontend/admin/utils.html) | `by-icon`、`by-reload`、`by-tool-dock`、主题类组件 |
| [应用本地公共组件](/frontend/admin/local.html) | `Pagination`、`RightToolbar`、`DictTag`、`ExcelImportDialog` 等 |
| [公共方法](/frontend/admin/methods.html) | `$modal`、`download`、`useDict`、工具函数速查 |
| [弹层使用](/frontend/admin/overlay-usage.html) | 三种「弹」的选型与代码写法 |
| [权限使用](/frontend/admin/permission.html) | 菜单 / 按钮 / 函数 / 搜索栏按钮四层权限 |
| [字典使用](/frontend/admin/dict.html) | `useDict`、`DictTag`、缓存与多值 |
| [参数使用](/frontend/admin/config.html) | 参数设置 `getConfigKey` |
| [图标使用](/frontend/admin/icon.html) | remixicon / Element Plus / 本地 SVG |
| [表单校验](/frontend/admin/validate.html) | 默认规则、自定义校验器、tooltip 提示 |
| [页面范式](/frontend/admin/patterns.html) | 列表页、弹窗表单、导入导出与开发约定 |

## 组件分层 %{#layers}%

| 层级 | 位置 | 说明 |
| --- | --- | --- |
| 共享组件库 | `packages/by-ui/components/` | 跨应用复用，含表格、搜索、弹窗、查看器等；医疗业务选择器（`by-data-selector`、`by-select-dialog`、`by-select-site`）也在其中 |
| 共享布局 | `packages/by-ui/layouts/` | 分栏 / 纵向 / 横向 / 综合 / 错落五种整体布局，按 `theme.layoutMode` 动态挂载 |
| 应用本地公共组件 | `apps/bieyuan-admin/by-demo-main/src/components/` | 管理端加壳组件：`Pagination`、`RightToolbar`、`DictTag`、`ExcelImportDialog`、`IconSelect`、`ImagePreview`、`TreePanel`、`NoticeCenter`、`DetailView`、`ParentView` |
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

- 目录名即组件名：`byTable/index.vue` → `<by-table>`，`Pagination/index.vue` → `<pagination>`；
- 目录下的非 `index` 文件按文件名注册，如 `NoticeDetailView/DetailView.vue` → `<detail-view>`；
- 是否真的存在某组件，以生成的 `build/unplugin/components.d.ts` 为准；
- 模板里直接用标签，无需 `import`；`<script>` 中需要组件实例时仍需显式引入。

:::tip 空目录不代表有组件
`src/components/` 下历史上曾有空目录（`TreeV2`、`SvgIcon`），`components.d.ts` 里没有条目，写标签会渲染失败。
:::

## 组件总表 %{#catalog}%

### 数据展示 %{#catalog-data}%

| 名称 | 标签 | 介绍 |
| --- | --- | --- |
| byTable | `<by-table>` | 基于 vxe-table 的表格，内置列设置、虚拟滚动、空态与列宽缓存 |
| byTableV2 | `<by-table-v2>` | 基于 `el-table-v2` 的虚拟表格，适合大数据量 |
| byPager | `<by-pager>` | 分页，透传 `ElPagination` 并覆写默认布局 |
| byTree | `<by-tree>` | 基于 `el-tree` 的树，支持自定义标签与仅子节点点击 |
| byTreeV2 | `<by-tree-v2>` | 基于 `el-tree-v2` 的虚拟树，只做高亮联动 |
| byPanel | `<by-panel>` | `ElCard` 增强：统一卡片外观 + 骨架屏 |
| byToneCard | `<by-tone-card>` | 渐变背景统计卡片 |
| byCounter | `<by-counter>` | 数字滚动动画 |
| bySteps | `<by-steps>` | 步骤条，支持点击切换与自动定位 |
| bySeamlessScroll | `<by-seamless-scroll>` | 列表无缝滚动 |
| byGraph | `<by-graph>` | ECharts 封装（`vue-echarts`） |
| byTooltip | `<by-tooltip>` | 带标题的文本气泡 |
| byTooltipText | `<by-tooltip-text>` | 溢出时才显示 tooltip 的省略文本 |
| byMetrics | `<by-metrics>` | 预留占位组件（空实现） |

### 搜索与表单 %{#catalog-form}%

| 名称 | 标签 | 介绍 |
| --- | --- | --- |
| bySearch | `<by-search>` | 列表页通用搜索栏：搜索项渲染、参数同步、条件回显与缓存 |
| bySearchFunction | `<by-search-function>` | 功能快捷搜索（路由菜单树选择即跳转） |
| byFilterForm | `<by-filter-form>` | 查询区栅格容器，配合四个 Panel 子组件 |
| byDataSelector | `<by-data-selector>` | 通用数据选择弹窗（选择 / 排除） |
| bySelectDialog | `<by-select-dialog>` | 选择弹窗触发器 + 已选标签展示 |
| bySelectSite | `<by-select-site>` | 机构切换下拉 |
| byCityPicker | `<by-city-picker>` | 城市选择（按省份 / 按城市） |
| byIconPicker | `<by-icon-picker>` | 图标选择器（搜索 + 分页） |
| byEditor | `<by-editor>` | 富文本编辑器 |
| byMdEditor | `<by-md-editor>` | Markdown 编辑器（包装 `md-editor-v3`） |
| byDraggable | `<by-draggable>` | 拖拽排序容器 |

### 弹层与反馈 %{#catalog-overlay}%

| 名称 | 标签 | 介绍 |
| --- | --- | --- |
| byModal | `<by-modal>` | `ElDialog` 增强：全屏、拖拽、居中、内容滚动 |
| byConfirm | `<by-confirm>` | 带图标的结果确认弹窗 |
| byResultNotify | `<by-result-notify>` | 右上角导入结果通知 |
| byMessage | `<by-message>` | 导航栏消息铃铛与通知面板 |
| byFaultLog | `<by-fault-log>` | 前端错误日志入口与详情 |
| byImageViewer | `<by-image-viewer>` | 图片查看：缩放 / 旋转 / 拖拽 / 翻页 |
| byPdfViewer | `<by-pdf-viewer>` | PDF 预览（pdfjs-dist） |
| byZoomer | `<by-zoomer>` | 图片放大镜 |
| byQrView | `<by-qr-view>` | 二维码（直接导出 `vue-qr`） |
| byLottiePlayer | `<by-lottie-player>` | Lottie 动画播放 |
| byFullScreenProgress | `<by-full-screen-progress>` | 整屏导入进度 |
| byLocker | `<by-locker>` | 锁屏 |

### 工具与增强 %{#catalog-utils}%

| 名称 | 标签 | 介绍 |
| --- | --- | --- |
| byIcon | `<by-icon>` | 统一图标渲染（SVG / Element / remixicon 字体） |
| byReload | `<by-reload>` | 刷新当前页面（无感刷新 + 旋转动画） |
| byUpdater | `<by-updater>` | PWA 版本更新弹窗 |
| byLocaleSwitch | `<by-locale-switch>` | 多语言切换下拉 |
| byDimMode | `<by-dim-mode>` | 明暗模式开关 |
| byPalettePicker | `<by-palette-picker>` | 主题色取色器 |
| bySkin | `<by-skin>` | 主题设置抽屉入口 |
| byPortrait | `<by-portrait>` | 用户头像下拉（改密 / 退出） |
| byToolDock | `<by-tool-dock>` | 导航栏右侧工具区聚合 |
| byAnchor | `<by-anchor>` | 外链 / 内链统一跳转 |
| byDeepseekIcon | `<by-deepseek-icon>` | AI 助手入口（Lottie 动画 + 弹窗） |

### 应用本地公共组件 %{#catalog-local}%

| 名称 | 标签 | 介绍 |
| --- | --- | --- |
| Pagination | `<pagination>` | 分页，配合 `v-model:page` / `v-model:limit` 与 `pagination` 事件 |
| RightToolbar | `<right-toolbar>` | 表格右上工具条：显隐搜索、刷新、显隐列 |
| DictTag | `<dict-tag>` | 字典值渲染为标签 |
| ExcelImportDialog | `<excel-import-dialog>` | Excel 导入弹窗（上传 + 模板下载 + 覆盖更新） |
| IconSelect | `<icon-select>` | 图标选择器（Element Plus + remixicon） |
| ImagePreview | `<image-preview>` | 图片预览，相对路径自动拼后端地址 |
| TreePanel | `<tree-panel>` | 左侧可拖拽调宽的树面板 |
| NoticeCenter | `<notice-center>` | 通知铃铛与面板 |
| DetailView | `<detail-view>` | 通知详情抽屉（文件为 `NoticeDetailView/DetailView.vue`） |
| ParentView | `<parent-view>` | 仅渲染 `<router-view />`，用于菜单层级占位 |

各组件属性、事件、插槽与示例见上方对应章节页面。