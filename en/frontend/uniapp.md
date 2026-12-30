# UniApp %{#uniapp}%

`apps/bieyuan-uniapp/` is a UniApp (Vue 3 + Pinia) app that compiles to H5, WeChat mini program and App from one code base. Pages and the app manifest are declared in `pages.config.ts` / `manifest.config.ts` at the app root and generated into `src/pages.json` / `src/manifest.json` by the `@uni-helper` plugins; HTTP goes through a `uni.request` wrapper in `src/utils/request.ts`, and every page reads the gateway envelope `{ code, msg, data }`.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Framework | `@dcloudio/uni-app` suite `3.0.0-alpha-5040120261223001`, Vue `3.4.21`, Pinia `2.1.7`, Vite `5.2.8` (all pinned) |
| Type declarations | No workspace dependencies; `MovieItem` / `VideoTypeItem` / `PlaylistItem` are declared inside `src/api/`, `@BieYuan/contract` is not used |
| Workspace | Excluded from `pnpm-workspace.yaml` (`!apps/bieyuan-uniapp`): the `@dcloudio` CLI pins its own Vite / Vue versions, so the app installs inside its own directory (`package-lock.json` is committed) |
| Config generation | `manifest.config.ts` / `pages.config.ts` are the only sources; `src/manifest.json` / `src/pages.json` are generated and never edited by hand |
| Pages | Seven pages: home / collection / favorites / profile (four tab bar entries) plus movie detail, playlist detail and login |
| Endpoints | Gateway C-side `/api/app/video/**` and `/api/app/collection/**`, plus `/login`, `/getInfo`, `/logout` |
| Output | H5 `dist/build/h5`; mini program `dist/dev/mp-weixin`, `dist/build/mp-weixin` |

## Structure and pages %{#structure}%

The app is organised by responsibility; pages only compose the layers below (top-level directories only, subdirectories and files are grouped by layer):

```
bieyuan-uniapp/
├── src/                 Pages, components, API, state, theme and i18n
├── legacy-wechat/       Original WeChat mini program, kept for reference only
└── Config & build       Page manifest, app config, env files and build scripts
```

New work goes under `src/`; `legacy-wechat/` is read-only and no longer evolves.

The tab bar has four entries (home / collection / favorites / profile) declared in `pages.config.ts` with icons in `src/static/tabbar/`; in dark mode `useAppChrome` re-applies both colours and labels.

## Request API %{#api}%

`src/utils/request.ts` exposes a single entry point:

```ts
export interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, any>   // query for GET, body otherwise
  header?: Record<string, string>
  showError?: boolean          // toast on business failure, default true
}

export function request<T = any>(options: RequestOptions): Promise<any>
```

| Item | Description |
| --- | --- |
| Base URL | `API_CONFIG.baseURL` from `VITE_APP_BASE_URL`, default `https://api.bieyuan.cc`; timeout 15 s |
| No proxy | `resolveUrl` concatenates the gateway directly and `vite.config.ts` no longer declares `server.proxy`; the `VITE_APP_PROXY` / `VITE_APP_PROXY_TARGET` entries in `.env.development` are leftovers and have no effect (H5 calls the gateway directly and relies on backend CORS) |
| Headers | `Content-Type: application/json`; with a token it sends `Authorization: Bearer <token>` plus `X-User-Id` (the gateway lets `/api/app/**` through and uses that header to identify the user) |
| Success | HTTP 2xx and either no `code` (bare contract JSON) or `code` equal to 200 / 0; the raw body is returned and `src/api/` maps the fields |
| Failure | `401` (HTTP status or `code`) clears the stored token and rejects; everything else toasts `msg` / `message` / a status-code text and rejects (`showError: false` stays silent) |

What the API layer covers:

| File | Functions and endpoints |
| --- | --- |
| `src/api/movie.ts` | `getVideoTypes()` → `GET /api/app/video/types` (module-level cache, `force` refreshes); `getMovieList({ category, page, pageSize, typeId, keyword })` → `GET /api/app/video/videos` (`category` maps to `sort` `hot` / `latest` / `rating`, `default` is shuffled client-side, `keyword` filters titles locally, returns `{ list, total, page, pageSize, hasMore }`); `getMovieDetail(id)` → `GET /api/app/video/videos/{id}` (adds `language` / `state` / `version` / `playUrl` / `ratingCount`); `getHomeSlides()` builds the home carousel from the first five recommended movies |
| `src/api/playlist.ts` | `getPlaylistList({ page, pageSize, scope, creatorId })` → `GET /api/app/collection/playlists` (`scope` `public` to browse, `mine` for own playlists); `getPlaylistDetail(id)` → `GET /api/app/collection/playlists/{id}` (includes the movies); `getRelatedPlaylists(limit)` returns the first public playlists and an empty array on failure |
| `src/api/user.ts` | `login()` → `POST /login`, `getInfo()` → `GET /getInfo`, `logout()` → `DELETE /logout` |

Auth: `App.vue` runs `checkAuth` on launch and lets guests browse the home page without forcing login; in-page write actions (favourite, add to playlist, ...) go through `useLoginGuard().ensureLogin()` from `src/hooks/permissions.ts`, which `reLaunch`es to the login page when there is no token.

## Components %{#components}%

Pages use Vue 3 `<script setup>` with mini-program tags (`view` / `text` / `image`). `onLoad` / `onShow` / `onPullDownRefresh` come from the `uni-app` preset of `unplugin-auto-import`, `src/hooks` is auto-imported as well, and `@/` points at `src/`.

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

Auto-registered building blocks:

| Component | Purpose |
| --- | --- |
| `MoviePosterCard` | Poster card (106:149) with `width` / `tag` / `light` / `previewable` and several `show*` switches |
| `MovieSection` | Horizontal movie row; pass `movies` or let it fetch by `typeId`, `showRefresh` renders "another batch" |
| `MovieCardSlider` / `MovieCardStack` | Home poster-wall carousel and stacked poster card (playlist covers reuse the same stack) |
| `PlaylistCard` | Playlist card: poster wall plus title / author / movie count |
| `RatingStars` / `RatingDisplay` | Star rating and large score display |
| `CommentList` / `EmptyState` / `Skeleton` | Comment list, empty state, loading skeleton |

Styling uses `rpx`, colours come from the `--by-*` variables produced by `useThemeVars()` in `theme/index.ts`, copy comes from `useI18n()`'s `t()`, and `src/utils/movieIntro.ts` fills in missing movie synopses.

## Running and building %{#run}%

```bash
cd apps/bieyuan-uniapp
npm install                  # standalone install (outside the pnpm workspace)

npm run dev:h5               # H5 dev server (port from VITE_APP_PORT, default 9001)
npm run dev:mp-weixin        # WeChat mini program dev → dist/dev/mp-weixin

npm run build:h5             # H5 production build
npm run build:mp-weixin      # mini program production build → dist/build/mp-weixin
npm run build:h5:demo        # demo build with the /bieyuan-uniapp-h5/ prefix and gateway
npm run build:app            # App assets (native packaging still needs HBuilderX)
npm run type-check           # vue-tsc --noEmit
```

- **Mini program**: open `dist/dev/mp-weixin` (or `dist/build/mp-weixin`) in WeChat DevTools with the appid from `.env` (`VITE_WX_APPID`); `mp-weixin.setting.urlCheck` is `false`, so no request-domain whitelist is needed locally.
- **H5**: the router base comes from `VITE_APP_PUBLIC_BASE` and the asset prefix from `VITE_APP_BASE`; both empty means relative paths. Dev and production both hit the gateway directly, so the backend must allow the origin via CORS.
- **App**: `build:app` only produces assets — package with HBuilderX / uni-app cloud build using `VITE_UNI_APPID` (`__UNI__2A0A1AC`).
- **Demo site**: the root `pnpm build:uniapp:h5` command (i.e. `scripts/build-uniapp-h5-demo.mjs`) rebuilds with `VITE_APP_BASE=/bieyuan-uniapp-h5/` and `VITE_APP_PUBLIC_BASE=/bieyuan-uniapp-h5/`; the output is mounted on the admin site sub-path `/bieyuan-uniapp-h5/`, which the docs `/demo-uniapp.html` page embeds. Publishing uses `pnpm ship:h5:uniapp:prod`.
- The root `pnpm dev:c uniapp` entry (`scripts/clients.mjs`) starts the H5 dev server by default, the `weixin` variant starts the mini program, and `pnpm build:c uniapp` builds the mini program.

## Contract and legacy assets %{#contract}%

- The response contract is `{ code, msg, data }`: C-side video / playlist endpoints return that envelope (paging under `data.items` / `data.total` / `data.page` / `data.pageSize`), while detail endpoints are bare objects and `request` treats a body without `code` as success. The OpenAPI specs are `spec/video/openapi/video-public.yaml` and `spec/collection/openapi/collection.yaml`.
- Field naming: the video tables keep MacCMS `vod_*` column names (`vod_name`, `vod_pic`, `vod_class`, `vod_state`, `vod_version`, `vod_area`, `vod_lang`, `vod_director`, `vod_actor`, `vod_play_url`, `vod_content`, `vod_score`), while the C-side DTO exposes camelCase fields (`posterUrl`, `countries`, `content`, with `vodState` / `vodVersion` / `playUrl` kept as-is). `mapVideoItem` performs the mapping (rating ≤ 0 means unscored, `year` of `0` becomes empty, `vodState` becomes `remarks`, `content` is stripped of HTML).
- Types do not come from a contract package: `MovieItem` / `VideoTypeItem` / `PlaylistItem` / `ApiResponse` are declared in `src/api/*` and `src/utils/request.ts`; when clients must agree, `spec/` is the source of truth.
- `legacy-wechat/` is the migration source (keeps the `token` convention and page structure); new features go under `src/` and `legacy-wechat/` is left untouched.
