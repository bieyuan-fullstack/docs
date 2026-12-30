# UniAppX 跨端 %{#uniappx}%

跨端工程位于 `apps/bieyuan-uniappx/`，是 uni-app x（UVUE + UTS）工程，页面结构与 React Native 客户端保持一致，用 HBuilderX 打开运行与发行。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 技术栈 | uni-app x：`pages/*.uvue` 页面 + `main.uts` 入口 + `App.uvue` 生命周期 + `uni.scss` 品牌变量；`manifest.json` 开启蒸汽模式（`vapor: true`、`vapor-render-target: bytecode`、`styleIsolationVersion: "2"`） |
| 工程形态 | HBuilderX 工程，不在 pnpm workspace 内（`pnpm-workspace.yaml` 排除 `!apps/bieyuan-uniappx`），没有 npm 运行时依赖 |
| 应用标识 | `appid: __UNI__11F2BB8`、`versionName: 1.0.0`、`versionCode: 100` |
| 页面清单 | 底部 Tab 四页（首页 / 盘点 / 收藏 / 我的）+ 登录、影片详情、片单详情，全部 `navigationStyle: custom` |
| 路由配置 | `pages.json` 注册 7 个页面与 `tabBar`；`easycom.autoscan: true` 自动扫描 `components/` |
| 运行方式 | HBuilderX「运行到浏览器」（Web 需 5.41+）/「运行到手机或模拟器」（Android 需 5.21+） |
| 发行方式 | 「发行 → 网站-PC Web」出 H5；「发行 → 原生 App-云打包」出 Android / iOS（`manifest.json` 已声明双端配置） |
| 权限与方向 | 仅 `android.permission.INTERNET`，`screenOrientation` 固定 `portrait-primary` |

`package.json` 里的 `dev` / `dev:h5` / `dev:app` / `build:app` 只打印 HBuilderX 操作提示，真正的编译在 HBuilderX 内完成；只有 `build:h5` 是真实脚本，转调仓库的 `scripts/build-uniappx-h5.mjs`。

## 目录与页面 %{#structure}%

工程按职责分层，页面本身只负责编排，业务能力都落在下面的层里（只列一级目录，子目录与文件按层归并）：

```
bieyuan-uniappx/
├── pages/                  页面与路由：底部四 Tab 加登录、影片与片单详情
├── components/             跨页复用 UI：海报墙、横滑影片行、片单卡片堆叠
├── api/ 与 utils/          接口与请求封装：按域接口、统一请求与本地存储
├── store/ 与 config/       状态与常量：登录态、收藏、设置，路由与网关
├── theme/、i18n/、static/  主题色板、中英词典与静态资源
└── unpackage/              HBuilderX 发行产物（H5 / App），不参与编译
```

入口、全局生命周期与品牌样式变量留在工程根目录；`unpackage/` 是 HBuilderX 发行产物，仓库脚本只做校验与网关、路径加工，不参与编译。

## 请求层 API %{#api}%

- 所有请求经 `utils/request.uts`：拼接 `config/` 里的网关常量（`API_BASE_URL`，默认 `https://api.bieyuan.cc`），超时 15 秒，登录后自动带 `Authorization: Bearer <token>`；登录态存在时再补 `X-User-Id`，因为网关对 `/api/app/**` 放行，收藏 / 影单这类按用户区分的接口靠该请求头标识身份（与 `bieyuan-uniapp` 的做法一致）。
- 响应按统一 envelope（`{ code, msg, data }`）读取：影片与影单接口在 `api/` 层取 `data`，分页取 `data.items` / `data.total` / `data.page` / `data.pageSize`；登录与 `/getInfo` 仍是 RuoYi 风格的 `{ code, msg, token }` 与 `{ code, msg, user, roles, permissions }`，由 `checkApiCode` 判定（`200` / `0` 视为成功，`401` 直接清掉本地 token）。
- HTTP 状态码做兜底：非 2xx 抛错并弹 toast，`401` 提示登录状态失效；单条接口可以传 `showError: false` 自行决定是否提示（首屏取数、轮播分组等都走静默模式）。
- H5 产物挂在 admin 站点的 `/bieyuan-uniappx-h5/` 子路径下，接口**不走**站点 `/prod-api` 同源反代，直接打 `https://api.bieyuan.cc`，因此需要后端 CORS 放行该来源。
- 契约以 `spec/_shared/openapi/envelope.yaml` 与 `spec/video/openapi/video-public.yaml` 为准，UTS 侧按字段手写类型与映射（`VideoView` → 页面模型），没有代码生成，改契约时需要同步 `api/` 里的类型。
- 盘点与影单：盘点 Tab 用的是工程内置的 6 个片单定义（按排序语义与页码去拉真实影片，拼出封面堆叠与片单影片），`getRelatedPlaylists` 供影片详情页的「相关影单」区块使用；后端 `bieyuan-collection` 的影单接口目前在鸿蒙端接入，本工程尚未切过去。

## 组件使用方法 %{#components}%

- 组件放在 `components/`，`easycom` 自动扫描，页面里直接写 `<HomeHero />`、`<MovieSection />` 即可，无需 import 与手动注册；
- uni-app x 只支持 UVUE 组件（`<view>` / `<text>` / `<image>` / `<scroll-view>` 等），不支持 Vue 的 DOM 组件，也无法复用管理端的 `by-*` 组件库；
- 组件不接收主题对象，内部按 `settingsState` 取 `getTheme()` 的色板；与页面交互只走 props 与事件（如影片行抛出选中事件，由页面统一跳详情）；
- 与 React Native、HarmonyOS 保持同一套页面结构与交互，改动时三端对齐；
- 当前工程没有使用条件编译分支，Web 与 App 共用同一份实现；确需平台差异时再用 uni-app x 的 `#ifdef` 条件编译。

## 运行与构建 %{#run}%

```bash
# 单工程：校验并加工 H5 产物（需要先用 HBuilderX 发行出产物）
pnpm --dir apps/bieyuan-uniappx build:h5

# 仓库根：构建 + 部署到 demo 站点的子路径
pnpm build:uniappx:h5
pnpm ship:h5:uniappx:prod
```

`scripts/build-uniappx-h5.mjs` 做三件事：

1. 若设置了 `HBUILDERX_CLI`，先调用 HBuilderX CLI（`publish --platform h5 --project apps/bieyuan-uniappx`）发行 H5；否则只校验已有产物并打印手工步骤；
2. 校验 `unpackage/dist/build/web/index.html` 是否存在，缺失直接退出；
3. 产物适配：`manifest.json` 的 `web.router.base` 已让 HBuilderX 生成带 `/bieyuan-uniappx-h5` 前缀的资源路径，脚本只在检测不到前缀时兜底补前缀；同时把产物 JS 里的网关换成直连地址（`VITE_APP_BASE_URL` 优先，默认 `https://api.bieyuan.cc`），并把残留的 `/prod-api` 同源反代一并替换掉。

`pnpm dev:uniappx` 只是打印 HBuilderX 打开路径的提示；App 发行（云打包 / 本地打包）完全在 HBuilderX 内完成，产物不经过仓库脚本，也没有配置小程序平台。

## 契约与历史资产 %{#contract}%

- 接口契约来自 `spec/`，本工程消费的是契约语义而非生成物：UTS 侧手写请求类型与字段映射，改契约时要同步 `api/` 的 `VideoView` 与列表 / 详情响应类型；
- 与 `apps/bieyuan-uniapp`（Vue3 语法的 uni-app）是两套工程：`uniapp` 走 pnpm 依赖，`uniappx` 走 HBuilderX，页面结构对齐但语法不同（`.vue` vs `.uvue`）；
- H5 产物统一落在 `unpackage/dist/build/web`，部署时只上传该目录，部署目标为 admin 站点的 `bieyuan-uniappx-h5` 子路径。
