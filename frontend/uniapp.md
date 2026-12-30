# UniApp 跨端 %{#uniapp}%

`apps/bieyuan-uniapp/` 用 UniApp（Vue 3 + Pinia）维护一套代码，可编译为 H5、微信小程序与 App。页面与应用清单写在根目录的 `pages.config.ts` / `manifest.config.ts`，由 `@uni-helper` 插件生成 `src/pages.json` / `src/manifest.json`；请求层基于 `uni.request` 封装在 `src/utils/request.ts`，页面统一按网关的 `{ code, msg, data }` 取数。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 框架 | `@dcloudio/uni-app` 全家桶 `3.0.0-alpha-5040120261223001`、`vue 3.4.21`、`pinia 2.1.7`、`vite 5.2.8`（均为锁定版本） |
| 依赖声明 | 无 workspace 依赖；`MovieItem` / `VideoTypeItem` / `PlaylistItem` 等页面契约直接写在 `src/api/`，未引用 `@BieYuan/contract` |
| workspace | 被 `pnpm-workspace.yaml` 排除（`!apps/bieyuan-uniapp`）：`@dcloudio` 官方 CLI 强绑定自身的 Vite / Vue 版本，纳入 workspace 会与根依赖冲突，因此在应用目录内独立 `npm install`（仓库带 `package-lock.json`） |
| 配置生成 | `manifest.config.ts`、`pages.config.ts` 是唯一配置源；`src/manifest.json`、`src/pages.json` 为生成物，不手改 |
| 页面 | 7 个页面：首页 / 盘点 / 收藏 / 我的（tabBar 四页）+ 影片详情、影单详情、登录 |
| 接口 | 网关 C 端 `/api/app/video/**`、`/api/app/collection/**`，加 `/login`、`/getInfo`、`/logout` |
| 产物 | H5 `dist/build/h5`；微信小程序 `dist/dev/mp-weixin`、`dist/build/mp-weixin` |

## 目录与页面 %{#structure}%

工程按职责分层，页面只负责组合下面几层（只列一级目录，子目录与文件按层归并）：

```
bieyuan-uniapp/
├── src/                 页面、组件、接口、状态、主题与多语言
├── legacy-wechat/       原微信小程序，只作迁移参考
└── 配置与构建            页面清单、应用配置、环境变量与构建脚本
```

新功能一律写在 `src/` 下；`legacy-wechat/` 只读，不再演进。

tabBar 四项为首页 / 盘点 / 收藏 / 我的，文案与图标在 `pages.config.ts` 中登记（图标位于 `src/static/tabbar/`），暗黑模式下由 `useAppChrome` 重设配色与文案。

## 请求层 API %{#api}%

`src/utils/request.ts` 只有一个出口：

```ts
export interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, any>   // GET 作 query，其他方法作 body
  header?: Record<string, string>
  showError?: boolean          // 业务失败是否自动提示，默认 true
}

export function request<T = any>(options: RequestOptions): Promise<any>
```

| 项 | 说明 |
| --- | --- |
| 基座 | `API_CONFIG.baseURL` 取 `VITE_APP_BASE_URL`，默认 `https://api.bieyuan.cc`；超时 15s |
| 代理解除 | 请求地址由 `resolveUrl` 直接拼网关，`vite.config.ts` 不再声明 `server.proxy`；`.env.development` 里的 `VITE_APP_PROXY` / `VITE_APP_PROXY_TARGET` 属历史配置，已不生效（H5 也直连网关，依赖后端 CORS 放行） |
| 请求头 | `Content-Type: application/json`；有 token 时带 `Authorization: Bearer <token>`，并额外带 `X-User-Id`（网关对 `/api/app/**` 放行，用该头标识用户） |
| 成功 | HTTP 2xx，且响应体无 `code`（契约驱动的裸 JSON）或 `code` 为 200 / 0 时 resolve 原始响应，字段映射交给 `src/api/` |
| 失败 | 状态码或 `code` 为 401 时清 token 并 reject；其余按 `msg` / `message` / 状态码文案提示后 reject（`showError: false` 的接口静默） |

接口层职责：

| 文件 | 函数与接口 |
| --- | --- |
| `src/api/movie.ts` | `getVideoTypes()` → `GET /api/app/video/types`（模块级缓存，`force` 可刷新）；`getMovieList({ category, page, pageSize, typeId, keyword })` → `GET /api/app/video/videos`（`category` 映射为 `sort`：`hot` / `latest` / `rating`，`default` 由客户端洗牌，`keyword` 前端按标题过滤，返回 `{ list, total, page, pageSize, hasMore }`）；`getMovieDetail(id)` → `GET /api/app/video/videos/{id}`（补 `language` / `state` / `version` / `playUrl` / `ratingCount`）；`getHomeSlides()` 取推荐前 5 部拼首页轮播 |
| `src/api/playlist.ts` | `getPlaylistList({ page, pageSize, scope, creatorId })` → `GET /api/app/collection/playlists`（`scope` 为 `public` 浏览 / `mine` 我的影单）；`getPlaylistDetail(id)` → `GET /api/app/collection/playlists/{id}`（带影片列表）；`getRelatedPlaylists(limit)` 取公开影单前 N 条，异常时返回空数组 |
| `src/api/user.ts` | `login()` → `POST /login`、`getInfo()` → `GET /getInfo`、`logout()` → `DELETE /logout` |

登录态与守卫：`App.vue` 启动时 `checkAuth` 恢复本地登录态，未登录按游客浏览首页、不强制登录；页面内写操作（收藏、加入影单等）统一走 `src/hooks/permissions.ts` 的 `useLoginGuard().ensureLogin()`，未登录 `reLaunch` 到登录页。

## 组件使用方法 %{#components}%

页面统一 Vue 3 `<script setup>` + 小程序原生标签（`view` / `text` / `image`）；`onLoad` / `onShow` / `onPullDownRefresh` 等生命周期由 `unplugin-auto-import` 的 `uni-app` preset 自动导入，`src/hooks` 同样自动导入，`@/` 指向 `src/`。

```vue
<script setup lang="ts">
import { getMovieList } from '@/api/movie'
import type { MovieItem } from '@/api/movie'

const themeVars = useThemeVars()
const recent = ref<MovieItem[]>([])

onLoad(async () => {
  const res = await getMovieList({ category: 'new', page: 1, pageSize: 10 })
  recent.value = res.data.list
})
</script>

<template>
  <view class="page" :style="themeVars">
    <MovieSection title="近期上线" :movies="recent" @select="openMovie" />
  </view>
</template>
```

可复用组件（自动注册，无需 import）：

| 组件 | 用途 |
| --- | --- |
| `MoviePosterCard` | 海报卡片（106:149，`width` / `tag` / `light` / `previewable` 及若干 `show*` 开关） |
| `MovieSection` | 横滑影片区块，可传 `movies` 或按 `typeId` 自行拉取，`showRefresh` 出「换一批」 |
| `MovieCardSlider` / `MovieCardStack` | 首页海报墙轮播与海报堆叠卡片（片单封面复用同一套堆叠样式） |
| `PlaylistCard` | 片单卡片：封面海报墙 + 标题 / 作者 / 影片数 |
| `RatingStars` / `RatingDisplay` | 星级评分与大号评分展示 |
| `CommentList` / `EmptyState` / `Skeleton` | 评论列表、空态、加载骨架 |

样式以 `rpx` 为单位，配色取 `theme/index.ts` 的 `useThemeVars()` 生成的 `--by-*` 变量，文案取 `useI18n()` 的 `t()`；影片简介缺失时由 `src/utils/movieIntro.ts` 兜底补全。

## 运行与构建 %{#run}%

```bash
cd apps/bieyuan-uniapp
npm install                  # 该目录独立安装（不在 workspace 内）

npm run dev:h5               # H5 开发（端口取 VITE_APP_PORT，默认 9001）
npm run dev:mp-weixin        # 微信小程序开发 → dist/dev/mp-weixin

npm run build:h5             # H5 生产构建
npm run build:mp-weixin      # 小程序生产构建 → dist/build/mp-weixin
npm run build:h5:demo        # 演示站 H5：注入 /bieyuan-uniapp-h5/ 前缀与网关地址
npm run build:app            # App 资源构建（原生打包仍需 HBuilderX）
npm run type-check           # vue-tsc --noEmit
```

- **小程序**：用微信开发者工具打开 `dist/dev/mp-weixin`（或 `dist/build/mp-weixin`），AppID 取 `.env` 的 `VITE_WX_APPID`；`mp-weixin.setting.urlCheck` 为 `false`，本地调试不受合法域名限制。
- **H5**：路由 base 取 `VITE_APP_PUBLIC_BASE`、静态资源前缀取 `VITE_APP_BASE`，两者为空时按相对路径打包；开发与生产都直连网关，需要后端 CORS 放行来源。
- **App**：`build:app` 只产出资源，安装包用 HBuilderX / uni-app 云打包，应用标识取 `.env` 的 `VITE_UNI_APPID`（`__UNI__2A0A1AC`）。
- **演示站**：根目录 `pnpm build:uniapp:h5`（等价于 `scripts/build-uniapp-h5-demo.mjs`）以 `VITE_APP_BASE=/bieyuan-uniapp-h5/`、`VITE_APP_PUBLIC_BASE=/bieyuan-uniapp-h5/` 重新构建，产物挂到 admin 站点子路径 `/bieyuan-uniapp-h5/`，文档站的 `/demo-uniapp.html` 直接内嵌该路径；发布用 `pnpm ship:h5:uniapp:prod`。
- 根目录 `pnpm dev:c uniapp`（`scripts/clients.mjs`）是统一入口：默认起 H5 开发，加 `weixin` 变体起小程序开发，`pnpm build:c uniapp` 打小程序。

## 契约与历史资产 %{#contract}%

- 响应契约统一为 `{ code, msg, data }`：C 端视频 / 影单接口是 `{ code, msg, data }`（列表分页在 `data.items` / `data.total` / `data.page` / `data.pageSize`），详情接口本身就是裸对象，`request` 对无 `code` 的响应直接视为成功；契约文件见 `spec/video/openapi/video-public.yaml`、`spec/collection/openapi/collection.yaml`。
- 字段口径：视频域库表列沿用 MacCMS 的 `vod_*` 命名（`vod_name` / `vod_pic` / `vod_class` / `vod_state` / `vod_version` / `vod_area` / `vod_lang` / `vod_director` / `vod_actor` / `vod_play_url` / `vod_content` / `vod_score`），C 端只暴露 camelCase 公开字段（`posterUrl` / `countries` / `content`，`vodState` / `vodVersion` / `playUrl` 保留原名）；`mapVideoItem` 负责这层映射（评分 ≤ 0 视为无评分、`year` 为 `0` 置空、`vodState` 作 `remarks`、`content` 去 HTML）。
- 类型不走契约包：`MovieItem` / `VideoTypeItem` / `PlaylistItem` / `ApiResponse` 分别定义在 `src/api/*` 与 `src/utils/request.ts`，各端自维护；需要跨端一致时以 `spec/` 的 OpenAPI 为准。
- `legacy-wechat/` 是迁移来源，保留 `token` 约定与页面结构参考；新功能一律写在 `src/` 下，不再改动 `legacy-wechat/`。
