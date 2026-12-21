# Vue3 管理端 %{#admin}%

管理端是莂源前端的基准实现，采用 wujie 微前端拆成宿主 `by-demo-main` 与子应用 `by-demo-member-management`。两者共享 `packages/by-ui`（组件库）、`packages/by-core`（核心逻辑）与 `packages/by-build`（构建插件），接口类型来自 `spec/` 契约。

## 目录与启动 %{#start}%

```
apps/bieyuan_admin/
├── by-demo-main/                  宿主：路由、布局、系统管理页面，开发端口 5173
│   ├── src/main.ts                应用入口（setupBy / setupI18n / setupStore / setupRouter）
│   ├── src/router/index.ts        静态路由表（前端路由模式，不走后端 getRouters）
│   ├── src/permissions.ts         全局路由守卫（登录拦截）
│   ├── src/utils/request.ts       独立 axios 实例（对接莂源后端）
│   ├── src/api/                   接口模块（RuoYi 迁移模块 + 契约生成模块）
│   ├── src/components/            本地公共组件（自动注册）
│   └── src/views/                 页面：system / log / monitor / tool / login / register / error / index / redirect
└── by-demo-member-management/     子应用：wujie 微前端，开发端口 5174，部署到 /by-demo-member-management/
```

常用命令（在仓库根执行）：

```bash
# 安装（只装管理端及其依赖，避免 uniapp 版本导致失败）
pnpm install --filter "by-demo-main..." --filter "by-demo-member-management..."

# 开发
pnpm dev:m          # 宿主，http://localhost:5173
pnpm dev:pm         # 子应用，http://localhost:5174
pnpm dev:all        # 两者并行

# 构建
pnpm build:m:pro    # 宿主生产构建 → dist/by-demo-main/
pnpm build:pm:pro   # 子应用生产构建 → dist/by-demo-member-management/
pnpm build:m:test   # 测试环境构建

# 质量检查
pnpm type-check     # 全仓类型检查
pnpm lint           # 全仓 eslint
```

子应用内另有 `build:dev` / `build:test` / `build:fast` / `preview` / `lint:eslint` / `lint:prettier` / `lint:stylelint` 等脚本，可直接 `pnpm --filter by-demo-main <script>` 调用。

## 环境变量与代理 %{#env}%

`apps/bieyuan_admin/by-demo-main/.env.development`：

```bash
VITE_APP_BASE_URL = 'http://localhost:8080'    # 莂源网关地址
VITE_APP_WUJIE_HOST = 'http://localhost:5173'  # 无界模块调用地址（仅开发环境有效）
```

请求层另有可选变量 `VITE_APP_BY_BASE_API`（默认 `/dev-api`），用于指定 axios 的 `baseURL`。开发服务器代理（`vite.config.ts`）已配置：

| 前缀 | 目标 | 处理 |
| --- | --- | --- |
| `/dev-api` | `VITE_APP_BASE_URL` | 去掉 `/dev-api` 前缀后转发到网关 |
| `/file/preview/` | `VITE_APP_BASE_URL` | 文件预览 |
| `/v3/api-docs`、`/bieyuan-system/v3/api-docs` | `VITE_APP_BASE_URL` | SpringDoc 接口文档 iframe |

:::tip
生产环境不经过 Vite 代理，需由 nginx 把前端站点的 `/dev-api` 反代到网关 8080（`deploy.mjs` 在配置 `domain` 时会生成对应配置）。
:::

## 初始化流程 %{#bootstrap}%

`src/main.ts` 的执行顺序：

1. `createApp(App)`；
2. 注册 `v-hasPermi` 权限指令，注册 Element Plus 图标为全局组件；
3. 挂载全局属性：`$WujieVue`（wujie）、`parseTime`（RuoYi 迁移页面使用）；
4. `setupBy(app)`：Element Plus（中文语言包）、vueuse/head、VxeUI + VXETable、自动装载 `by-ui/plugins`；
5. `setupI18n(app)`、`setupStore(app)`、`setupRouter(app)`；
6. `useRoutesStore().setRoutes(enableRoleControl ? 'role' : 'none')`：**前端静态路由模式**，不请求后端 `getRouters`；
7. `app.use(WujieVue).use(JsonViewer).mount('#app')`。

## 请求层 API %{#request}%

`src/utils/request.ts` 导出一个独立的 axios 实例（与 `by-core` 的加密请求实例隔离，直接对接 `{ code, msg, data|rows, total }` 格式的莂源后端）。

```ts
import request, { download, BY_BASE_API } from '/@/utils/request'

// 常规请求：code=200 时返回 res.data
const res = await request({ url: '/system/user/list', method: 'get', params: query })

// 静默请求：失败不弹提示（用于后端未实现的页面）
await request({ url: '/system/config/list', method: 'get', silent: true })

// 下载：POST 表单 + blob
await download('/system/user/export', queryParams, `user_${Date.now()}.xlsx`)
```

| 配置项 | 说明 |
| --- | --- |
| `baseURL` | `VITE_APP_BY_BASE_API`，默认 `/dev-api` |
| `timeout` | 10000 ms |
| `headers` | `Content-Type: application/json;charset=utf-8` |

**请求拦截**

- 从 `useUserStore().token` 读取 token，注入 `Authorization: Bearer <token>`；请求头设置 `isToken: false` 可跳过；
- GET 请求的 `params` 用 `tansParams` 序列化到 URL；
- POST / PUT 默认防重复提交（1 秒内同 URL 同数据直接拒绝，可用 `repeatSubmit: false` 关闭，`interval` 可调）。

**响应拦截**

| code | 行为 |
| --- | --- |
| `401` | 清除登录态，提示“登录状态已过期”，跳转登录页并带 `redirect` |
| `500` | 弹错误提示；文案为“演示模式，不允许操作”时改用 `ElMessageBox.alert` |
| `601` | 警告提示 |
| 其他非 200 | `ElNotification.error` 提示并 reject |
| `200` | resolve `res.data` |

`res.request.responseType` 为 `blob` / `arraybuffer` 时直接返回原始数据。请求配置带 `silent: true` 时不弹任何提示。

## 路由与权限 %{#router}%

- 路由模式：`useHashRouter = true`（hash），`base = /by-demo-main/`；由 `by-core/config/app.ts` 统一配置。
- 静态路由 `constantRoutes`：`/index`、`/system/{user,role,menu,dept,post,dict,config,notice}`、`/log/{logininfor,operlog}`、`/monitor/{online,job,druid,server,cache}`、`/tool/{build,gen,swagger}`、`/login`、`/register`、`/redirect`、`/403`、`/404`、`/system/dict-data/:dictId`（隐藏）。
- 路由守卫 `src/permissions.ts`：白名单 `/login`、`/register`、`/thirdPartyLogin`；已登录用户首次进入会拉取一次 `userInfo`（否则昵称头像为空、`v-hasPermi` 会隐藏全部按钮）；401 时清态并跳转登录页。

**权限指令**

```vue
<!-- 无权限时节点直接从 DOM 移除 -->
<el-button v-hasPermi="['system:user:add']" type="primary" @click="handleAdd">新增</el-button>
```

```ts
// 指令无法作用于不渲染根元素的组件，这类场景用函数式判断
import { checkPermi } from '/@/directives/auth'

const canEdit = checkPermi(['system:user:edit'])
```

判定规则：`aclStore.admin` 直接放行；否则权限集合命中 `*:*:*` 或与传入值精确相等即通过。

## 页面清单 %{#views}%

| 目录 | 页面 |
| --- | --- |
| `views/index` | 首页仪表盘 |
| `views/system` | 用户、角色、菜单、部门、岗位、字典（含字典数据）、参数设置、通知公告 |
| `views/log` | 登录日志、操作日志 |
| `views/monitor` | 在线用户、定时任务、数据监控（Druid）、服务监控、缓存监控 |
| `views/tool` | 表单构建、代码生成、系统接口（Swagger） |
| `views/login`、`views/register` | 登录、注册（含 `components/byLoginLogo.vue`） |
| `views/error` | 403 / 404 / 500 / 503 |
| `views/redirect` | 刷新中转页 |

`src/api/` 按业务域分目录：`system/*`（用户、角色、菜单、部门、岗位、字典、参数、公告、日志）、`monitor/*`、`tool/gen`、`fileUpload`、`login`、`publicKey`、`refreshToken` 等；契约生成模块与手写 RuoYi 迁移模块分目录存放，生成物禁止手改。

## 本地公共组件 API %{#local-components}%

`src/components/` 下的组件由 unplugin 自动注册，模板中直接使用。

| 组件 | 用途 | 主要 API |
| --- | --- | --- |
| `Pagination` | 分页（对 `el-pagination` 的封装，切换后自动回到列表顶部） | props：`total`（必填）、`page`、`limit`、`pageSizes`、`pagerCount`、`layout`、`background`、`autoScroll`、`hidden`；emits：`update:page`、`update:limit`、`pagination({ page, limit })` |
| `RightToolbar` | 表格右上工具条：显隐搜索、刷新、显隐列 | props：`showSearch`、`columns`、`search`、`showColumnsType`（`checkbox` / `transfer`）、`gutter`、`storageKey`；emits：`update:showSearch`、`queryTable` |
| `DictTag` | 字典值渲染为标签 | 配合 `useDict` 的 `options` 与行数据 `value` 使用 |
| `ExcelImportDialog` | Excel 导入弹窗 | 由页面通过 ref 打开并接收导入结果 |
| `IconSelect` | 图标选择器（Element Plus 图标 + 本地 SVG） | `v-model` 绑定图标名 |
| `ImagePreview` | 图片预览 | 传入图片地址列表 |
| `NoticeCenter` / `NoticeDetailView` | 通知中心与详情 | 通知列表、详情展示 |
| `SvgIcon` | 本地 SVG 雪碧图图标 | `icon-class` 等 |
| `TreePanel` / `TreeV2` | 左右树 + 内容区布局 | 树数据与节点点击回调 |

## 共享组件库 by-ui 使用与 API %{#by-ui}%

组件源码在 `packages/by-ui/components/`，命名统一为 `byXxx` 目录 + `<by-xxx>` 标签，模板中无需 import。

**组件分类**

- 布局与导航：`bySider`、`byTopBar`、`byColumnStrip`、`byFallBar`、`byTabset`、`byMain`、`byNavigator`、`byMenuPanel`、`byMenuContext`、`byPath`、`byRouteOutlet`、`byRoot`、`bySeparator`、`bySplit`、`bySplitPane`、`byFullView`、`byFullScreenProgress`
- 数据展示：`byTable`、`byTableV2`、`byPager`、`byTree`、`byTreeV2`、`byMetrics`、`byCounter`、`byToneCard`、`byPortrait`、`byGraph`、`bySteps`、`byTooltip`、`byTooltipText`、`bySeamlessScroll`、`byCollapse`、`byPanel`
- 表单与选择：`bySearch`、`bySearchFunction`、`byFilterForm`、`byDesignForm`、`byDataSelector`、`bySelectDialog`、`bySelectSite`、`byCityPicker`、`byIconPicker`、`byPalettePicker`、`bySkin`、`byDimMode`、`byLocaleSwitch`、`byEditor`、`byMdEditor`、`byPrinter`
- 弹层与反馈：`byModal`、`byConfirm`、`byMessage`、`byResultNotify`、`byLocker`、`byFaultLog`、`byPrescReminder`、`byAnchor`、`byToolDock`、`byBottomBar`、`byZoomer`、`byImageViewer`、`byPdfViewer`、`byQrView`、`byLottiePlayer`
- 工具与增强：`byIcon`、`byReload`、`byUpdater`、`byMount`、`byDraggable`、`byBrand`、`byDeepseekIcon`

**共享布局**（`packages/by-ui/layouts/`）：`byColumnLayout`（分栏，默认）、`byVerticalLayout`（纵向）、`byHorizontalLayout`（横向）、`byMixedLayout`（综合）、`byFallLayout`（错落）。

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

### by-table 表格 %{#by-table}%

基于 vxe-table 封装，内置列设置、虚拟滚动、空数据占位与列宽缓存。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tableData` | Array | `[]` | 表格数据 |
| `columns` | Array | `[]` | 列配置（`field` / `title` / `width` / `align` / `type` / `render` 等） |
| `tableName` | String | 必填 | 表格标识，用于列宽、列显隐缓存 |
| `height` | Number / String | `'100%'` | 表格高度 |
| `maxHeight` | Number | `0` | 最大高度 |
| `autoHeight` | Boolean | `false` | 自动撑开高度 |
| `isShowTableSet` | Boolean | `true` | 是否显示表头设置入口 |
| `isVirtuallyScroll` | Boolean | `true` | 是否开启虚拟滚动 |
| `isCustomLoading` | Boolean | `false` | 自定义 loading |
| `isEmpty` / `customEmpty` | Boolean | `true` / `false` | 空数据占位 / 自定义空状态 |
| `showOverflow` | Boolean / Number | `true` | `true` 单行省略；数字为最大显示行数 |
| `remoteHeader` | Boolean | `true` | 表头是否异步获取（`false` 时取 `columns`） |

表格事件与插槽沿用 vxe-table 契约（如 `@checkbox-change`），列插槽通过 `columns[].slots` 或模板具名插槽渲染。

### by-pager 分页 %{#by-pager}%

透传 `ElPagination` 全部 props，仅覆写两个默认值：`layout`（`'total, sizes, prev, pager, next, jumper'`）与 `background`（`true`）。事件与原生一致（`size-change` / `current-change` 等）。

### by-modal 弹窗 %{#by-modal}%

透传 `ElDialog` 全部 props（`v-model`、`title`、`width`、`append-to-body`、`header` / `footer` 插槽不变），并增强：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showFullscreen` | Boolean | `true` | 标题栏全屏按钮（双击标题同效） |
| `loading` | Boolean | `false` | 内容区 loading 遮罩 |
| `draggable` | Boolean | `true` | 可拖拽，双击弹窗复位位置 |
| `alignCenter` | Boolean | `true` | 水平垂直居中 |
| `overflow` | Boolean | `true` | 内容超高时内部滚动 |
| `closeOnClickModal` | Boolean | `false` | 点击遮罩关闭（默认关闭，防误触丢表单） |
| `closeOnPressEscape` | Boolean | `false` | ESC 关闭 |
| `theme` | String | `''` | 外观：`default` / `plain` / `primary` |

事件：`update:modelValue`（`v-model`）。

:::tip 项目约定
新增、修改、删除、导入、导出、详情等二级功能统一用 `by-modal`（`append-to-body`）实现，不写独立页、不直接手写 `el-dialog`；子组件暴露 `open(row)` 供父页面 `ref.open(...)` 调用，成功后 `emit('success')` 让父页面刷新列表。
:::

### by-icon 图标 %{#by-icon}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | String | 必填 | 图标名，渲染方式自动判别 |
| `isCustomSvg` | Boolean | `false` | 强制按 SVG 雪碧图渲染 |
| `className` | String | `''` | 附加类名 |
| `size` | String | `''` | 字号（px） |

判别规则：`isCustomSvg` → SVG；`ri-` 前缀 → remixicon 字体；首字母大写 → Element Plus 图标组件；其余 → 本地 SVG 雪碧图。

### by-tree 树 %{#by-tree}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `defaultProps` | Object | `{ label: 'label', children: 'children' }` | 字段映射 |
| `nodeKey` | String | `''` | 节点唯一键 |
| `width` | Number | `200` | 树宽度 |
| `label` / `children` | String | `'label'` / `'children'` | 标签 / 子节点字段 |
| `showIcon` | Boolean | `false` | 是否显示图标 |
| `onlySubClick` | Boolean | `false` | 仅子节点可点击 |
| `customLabel` | Object | `{}` | 自定义拼接字段 |
| `customLabelJoin` | String | `'、'` | 拼接分隔符 |
| `rows` | Number | `0` | 标签行数限制 |
| `hight` | Boolean | `true` | 是否高亮当前节点 |

事件：`node-click`；暴露方法：`handleNodeClick`、`methods(name, ...args)`（透传 el-tree 方法）、`clear()`（清除高亮）。

### 更多常用组件 %{#by-more}%

| 组件 | 用途 | 主要 API |
| --- | --- | --- |
| `by-tone-card` | 渐变统计卡片（继承 ElCard） | `shadow`（默认 `never`）、`colorFrom` / `colorTo`（渐变起止色）、`title`、`icon`、`style`；插槽 `header` / 默认 |
| `by-counter` | 数字滚动动画 | `startValue`（`0`）、`endValue`（`20`）、`duration`（`3000` ms）、`autoplay`（`true`）、`decimals`（`0`）、`decimal`（`.`）、`separator`（`,`）、`prefix` / `suffix`、`useEasing`、`easingFn` |
| `by-seamless-scroll` | 列表无缝滚动（悬停暂停） | `speed`（px/s，默认 `180`）、`direction`（`up` / `down`）；暴露方法 `reset()` |
| `by-image-viewer` | 图片查看：缩放 / 旋转 / 拖拽 / 翻页 | `urlList`（图片地址数组）、`width`（`100%`）、`height`（`100%`） |
| `by-pdf-viewer` | PDF 预览（pdfjs-dist 渲染） | `pdfUrl`、`pdfName`、`border`（`false`） |
| `by-qr-view` | 二维码 | 直接复用 `vue-qr`，透传 `text` / `size` / `logoSrc` / `margin` 等属性 |
| `by-md-editor` | Markdown 编辑器 | `v-model`（`modelValue`）绑定内容，其余属性透传 `md-editor-v3` 的 `MdEditor` |
| `by-lottie-player` | Lottie 动画 | `jsonLocalData`（本地 JSON）、`jsonRemoteData`（远程地址）、`width` / `height` |
| `by-collapse` | 侧边栏折叠手柄 | 无 props；读取 settings store 的 `collapse`，点击调用 `toggleCollapse` |

**组件选型优先级**：先查 `packages/by-ui/components/` 与 `src/components/` 是否已有封装，有则直接用；仅在无对应封装时才使用 `el-xxx` 原生组件。

## 构建与部署 %{#build}%

- 构建产物目录由 `by-core/config/build.ts` 的 `outputDir` 决定：`dist/<应用名>`；`publicBase` 为 `/<应用名>/`，部署在站点同名子路径。
- 生产构建启用 gzip/brotli 预压缩（`.gz` / `.br`），nginx 开启 `gzip_static` / `brotli_static` 可直接返回预压缩文件。
- 依赖按库拆 chunk（element-plus / vxe / echarts / pdf / office / encrypt / editor 等），便于长效缓存。

```bash
pnpm ship:fe:prod                          # 全部前端（先子应用后宿主）
pnpm ship:fe:prod by-demo-main             # 只部署宿主
pnpm ship:fe:prod by-demo-member-management
```

部署目标在 `deploy/bt/deploy.config.js` 的 `apps` 中声明（`dir` / `build` / `dist` / `remoteDir` / `domain`），配置 `domain` 时会生成 nginx 站点配置。

## 测试 %{#test}%

管理端目前未接入单元测试 / E2E 框架（`package.json` 无 vitest / playwright / cypress 依赖），质量手段为：

```bash
pnpm type-check      # vue-tsc 类型检查
pnpm lint            # eslint + prettier + stylelint
```

契约相关回归由生成物漂移检测承担：改 `spec/` 后重新生成，TS 编译报错即暴露不匹配。
