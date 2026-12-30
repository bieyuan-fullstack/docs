# Vue3 管理端 %{#admin}%

管理端是莂源前端的基准实现，采用 wujie 微前端拆成宿主 `by-demo-main` 与子应用 `by-demo-video-management`（视频管理）。两者共享 `packages/by-ui`（组件库）、`packages/by-core`（核心逻辑）与 `packages/by-build`（构建插件），接口类型来自 `spec/` 契约。

## 目录与启动 %{#start}%

```
apps/bieyuan-admin/
├── by-demo-main/                  宿主：路由、布局、系统管理页面，开发端口 5173
│   ├── src/main.ts                应用入口（setupBy / setupI18n / setupStore / setupRouter）
│   ├── src/router/index.ts        静态路由表（前端路由模式，不走后端 getRouters）
│   ├── src/permissions.ts         全局路由守卫（登录拦截）
│   ├── src/utils/request.ts       独立 axios 实例（对接莂源后端）
│   ├── src/api/                   接口模块（RuoYi 迁移模块 + 契约生成模块）
│   ├── src/components/            本地公共组件（自动注册）
│   └── src/views/                 页面：system / log / monitor / tool / video / login / register / error / index / redirect
└── by-demo-video-management/      子应用：视频管理，wujie 微前端，开发端口 5174，部署到 /by-demo-video-management/
```

常用命令（在仓库根执行）：

```bash
# 安装（只装管理端及其依赖，避免 uniapp 版本导致失败）
pnpm install --filter "by-demo-main..." --filter "by-demo-video-management..."

# 开发
pnpm dev:m          # 宿主，http://localhost:5173
pnpm dev:pm         # 子应用，http://localhost:5174
pnpm dev:all        # 两者并行

# 构建
pnpm build:m:pro    # 宿主生产构建 → dist/by-demo-main/
pnpm build:pm:pro   # 子应用生产构建 → dist/by-demo-video-management/
pnpm build:m:test   # 测试环境构建

# 质量检查
pnpm type-check     # 全仓类型检查
pnpm lint           # 全仓 eslint
```

子应用内另有 `build:dev` / `build:test` / `build:fast` / `preview` / `lint:eslint` / `lint:prettier` / `lint:stylelint` 等脚本，可直接 `pnpm --filter by-demo-video-management <script>` 调用。

## 环境变量与代理 %{#env}%

`apps/bieyuan-admin/by-demo-main/.env.development`：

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
| `views/video` | 视频管理：栏目分类（type）与视频信息（info） |
| `views/login`、`views/register` | 登录、注册（含 `components/byLoginLogo.vue`） |
| `views/error` | 403 / 404 / 500 / 503 |
| `views/redirect` | 刷新中转页 |

`src/api/` 按业务域分目录：`system/*`（用户、角色、菜单、部门、岗位、字典、参数、公告、日志）、`monitor/*`、`tool/gen`、`fileUpload`、`login`、`publicKey`、`refreshToken` 等；契约生成模块与手写 RuoYi 迁移模块分目录存放，生成物禁止手改。

## 组件总览 %{#local-components}%

管理端组件分三层：`packages/by-ui/components/`（共享组件库）、`src/components/`（本地公共组件）、`views/**/components/`（页面私有）。三者均由 unplugin 自动注册，模板中直接使用标签，无需 import。

每个组件的职责、属性 / 事件 / 插槽、公共方法（`$modal`、`download`、`useDict`）与列表页 / 弹窗表单范式见下一级目录 **[组件级别](/frontend/admin/index.html)**。

本地公共组件：`Pagination`、`RightToolbar`、`DictTag`、`ExcelImportDialog`、`IconSelect`、`ImagePreview`、`TreePanel`、`NoticeCenter`、`DetailView`、`ParentView`。

## 共享组件库 by-ui 使用与 API %{#by-ui}%

组件源码在 `packages/by-ui/components/`，命名统一为 `byXxx` 目录 + `<by-xxx>` 标签，模板中无需 import。各组件的完整 API 见 [组件级别](/frontend/admin/index.html)。

**组件分类**

- 布局与导航：`bySider`、`byTopBar`、`byColumnStrip`、`byFallBar`、`byTabset`、`byMain`、`byNavigator`、`byMenuPanel`、`byMenuContext`、`byPath`、`byRouteOutlet`、`byRoot`、`bySeparator`、`bySplit`、`bySplitPane`、`byFullView`、`byFullScreenProgress`
- 数据展示：`byTable`、`byTableV2`、`byPager`、`byTree`、`byTreeV2`、`byMetrics`、`byCounter`、`byToneCard`、`byPortrait`、`byGraph`、`bySteps`、`byTooltip`、`byTooltipText`、`bySeamlessScroll`、`byCollapse`、`byPanel`
- 表单与选择：`bySearch`、`bySearchFunction`、`byFilterForm`、`byDesignForm`、`byDataSelector`、`bySelectDialog`、`bySelectSite`、`byCityPicker`、`byIconPicker`、`byPalettePicker`、`bySkin`、`byDimMode`、`byLocaleSwitch`、`byEditor`、`byMdEditor`、`byPrinter`
- 弹层与反馈：`byModal`、`byConfirm`、`byMessage`、`byResultNotify`、`byLocker`、`byFaultLog`、`byAnchor`、`byToolDock`、`byBottomBar`、`byZoomer`、`byImageViewer`、`byPdfViewer`、`byQrView`、`byLottiePlayer`
- 工具与增强：`byIcon`、`byReload`、`byUpdater`、`byDraggable`、`byBrand`、`byDeepseekIcon`

**共享布局**（`packages/by-ui/layouts/`）：`byColumnLayout`（分栏，默认）、`byVerticalLayout`（纵向）、`byHorizontalLayout`（横向）、`byMixedLayout`（综合）、`byFallLayout`（错落）。

:::tip 项目约定
新增、修改、删除、导入、导出、详情等二级功能统一用 `by-modal`（`append-to-body`）实现，不写独立页、不直接手写 `el-dialog`；子组件暴露 `open(row)` 供父页面 `ref.open(...)` 调用，成功后 `emit('success')` 让父页面刷新列表。
:::

**组件选型优先级**：先查 `packages/by-ui/components/` 与 `src/components/` 是否已有封装，有则直接用；仅在无对应封装时才使用 `el-xxx` 原生组件。

## 构建与部署 %{#build}%

- 构建产物目录由 `by-core/config/build.ts` 的 `outputDir` 决定：`dist/<应用名>`；`publicBase` 为 `/<应用名>/`，部署在站点同名子路径。
- 生产构建启用 gzip/brotli 预压缩（`.gz` / `.br`），nginx 开启 `gzip_static` / `brotli_static` 可直接返回预压缩文件。
- 依赖按库拆 chunk（element-plus / vxe / echarts / pdf / office / encrypt / editor 等），便于长效缓存。

```bash
pnpm ship:fe:prod                          # 全部前端（先子应用后宿主）
pnpm ship:fe:prod by-demo-main             # 只部署宿主
pnpm ship:fe:prod by-demo-video-management
```

部署目标在 `deploy/bt/deploy.config.js` 的 `apps` 中声明（`dir` / `build` / `dist` / `remoteDir` / `domain`），配置 `domain` 时会生成 nginx 站点配置。

## 测试 %{#test}%

管理端目前未接入单元测试 / E2E 框架（`package.json` 无 vitest / playwright / cypress 依赖），质量手段为：

```bash
pnpm type-check      # vue-tsc 类型检查
pnpm lint            # eslint + prettier + stylelint
```

契约相关回归由生成物漂移检测承担：改 `spec/` 后重新生成，TS 编译报错即暴露不匹配。
