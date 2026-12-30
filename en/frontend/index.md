# Frontend %{#frontend}%

All Bieyuan frontends live under `apps/`, managed as a pnpm workspace monorepo. The admin application is a wujie micro-frontend (host + sub-application); shared components and core logic live in `packages/`; API types and clients are generated from the `spec/` contracts. Frontend and backend are fully independent implementations, aligned only through the gateway (8080) and the same contract set.

- Repository: `github.com/bieyuan-fullstack/bieyuan`. All paths below are relative to the repository root.
- This section is split per application: one page per app covering its structure, component usage and public APIs.

## Applications %{#apps}%

| App | Directory | Stack | Dev command | Build / output |
| --- | --- | --- | --- | --- |
| Admin host | `apps/bieyuan-admin/by-demo-main/` | Vue3 + Vite 6 + Pinia + TS + Element Plus + vxe-table | `pnpm dev:m` (5173) | `pnpm build:m:pro` → `dist/by-demo-main/` |
| Admin sub-app | `apps/bieyuan-admin/by-demo-video-management/` | Vue3 + wujie (video management demo) | `pnpm dev:pm` (5174) | `pnpm build:pm:pro` → `dist/by-demo-video-management/` |
| Desktop | `apps/bieyuan-electron/` | Electron 33 + electron-builder (reuses admin pages) | `pnpm --dir apps/bieyuan-electron dev` | `pnpm --dir apps/bieyuan-electron build:e` → `release/` |
| Desktop (NW.js) | `apps/bieyuan-nwjs/` | NW.js 0.96 + Vue3 (movie app pages) | `pnpm --dir apps/bieyuan-nwjs dev:nwjs` | `pnpm --dir apps/bieyuan-nwjs build:nwjs` → `release/` |
| Desktop (Tauri) | `apps/bieyuan-tauri/` | Tauri 2 + Vue3 (movie app pages) | `pnpm --dir apps/bieyuan-tauri dev:tauri` | `pnpm --dir apps/bieyuan-tauri build:tauri` → `release/` |
| Mobile | `apps/bieyuan-reactnative/` | React Native + Expo (expo-router) | `pnpm --dir apps/bieyuan-reactnative dev` | `pnpm --dir apps/bieyuan-reactnative build:h5`; native builds via Expo |
| Flutter | `apps/bieyuan-flutter/` | Flutter 3.4+ | `cd apps/bieyuan-flutter && flutter run` | `flutter build apk` / `flutter build ios` |
| Cross-platform / mini program | `apps/bieyuan-uniapp/` | UniApp (Vue3 syntax) | `cd apps/bieyuan-uniapp && pnpm dev:mp-weixin` | `pnpm build:mp-weixin` / `build:h5` |
| UniApp X | `apps/bieyuan-uniappx/` | UniApp X (uvue / uts) | Open in HBuilderX and run | Built in HBuilderX |
| HarmonyOS | `apps/bieyuan-harmony/` | ArkTS / DevEco Studio | Open in DevEco Studio | DevEco Studio build |
| KMP | `apps/bieyuan-kmp/` | Kotlin Multiplatform | Run `androidApp` / `iosApp` in Android Studio / Xcode | `assembleDebug` / Xcode Archive |

> `apps/bieyuan-uniapp` is excluded from `pnpm-workspace.yaml` (`!apps/bieyuan-uniapp`) because its pinned `@dcloudio` versions are no longer on the npm registry; install and run it inside its own directory. `apps/bieyuan-uniappx` is also excluded (`!apps/bieyuan-uniappx`) — it is an HBuilderX project without npm dependencies.

## Shared packages %{#packages}%

| Package | Directory | Responsibility | Key exports |
| --- | --- | --- | --- |
| `@by/ui` | `packages/by-ui` | Component library: 71 `by-*` components, 5 layouts, dark theme, style bridges | `setupBy(app)`, `components/*`, `layouts/*` |
| `@by/core` | `packages/by-core` | Core logic: config, stores, i18n, hooks, utilities, type declarations | `config/{app,build,http,theme}`, `store/modules/*`, `hooks`, `utils/*` |
| `@by/build` | `packages/by-build` | Build toolkit: Vite plugin factory, unplugin auto-import/registration, precompression, PWA stub | `createBuildKit(appRoot, config)` |

`by-core` hooks are injected globally by unplugin-auto-import, so pages can use them without imports:

| Identifier | Purpose |
| --- | --- |
| `$w` | Business utilities (`utils` + `patient` + `permission`) |
| `$l` | Common lodash-es helpers (cloneDeep / debounce / throttle / uniqBy …) |
| `$sm4e` / `$sm4d` | SM4 encryption / decryption (CBC, hex output) |
| `$be` / `$bd` / `$7be` / `$7bd` | Base64 helpers (with and without random prefix) |
| `$baseLoading` / `$baseMessage` / `$baseAlert` / `$baseNotify` / `$baseConfirm` | Unified UI feedback |
| `$pub` / `$sub` / `$unsub` | Global event bus |
| `$moment` | Time helper (dayjs wrapper) |

## Contract pipeline %{#contract}%

`spec/video/openapi/video-public.yaml` is the single source of truth (`spec/movie`, `spec/tv` and `spec/chart` are archived contracts and are not part of generation):

```bash
./scripts/gen-frontend.sh
```

The script runs three steps:

1. `redocly lint` validates the source contract plus its companions (video admin / review / collection / user / search / bff);
2. the `typescript-axios` template generates into `generated/clients/ts`;
3. the `dart-dio` and `kotlin` templates generate into `generated/clients/flutter` and `generated/clients/kotlin`.

:::warning
Generated output always lands under `generated/` at the repo root — it is never written into hand-written client folders and is not committed by default. Every client still ships a hand-written request layer today; migrating to the generated clients is a separate follow-up step.
:::

## Component usage (Vue3 apps) %{#usage}%

Admin host and sub-app share one component system. Three steps are enough to use `by-*` components.

**1. Bootstrap** (`src/main.ts`)

```ts
import { setupBy } from '@by/ui'

setupBy(app) // registers Element Plus (zh-CN), vueuse/head, VxeUI + VXETable, then loads plugins
```

`setupBy` registers `ElementPlus → createHead → VxeUI → VXETable`, then loads `packages/by-ui/plugins/*.ts` in filename order (`directive` / `errorLog` / `appRuntime` / `startupNotice`).

**2. Auto import and registration** (`packages/by-build/unplugin`)

- `AutoImport`: injects `vue` / `pinia` / `vue-i18n` / `vue-router` / `@vueuse/core` / `axios` plus hooks (local `src/hooks` first, otherwise `@by/core/hooks`);
- `Components`: scans `packages/by-ui/components`, `src/plugins`, `src/components`, `src/**/components`, so `<by-xxx>` works without importing.

**3. Page example**

```vue
<template>
  <by-search
    ref="refSearch"
    v-model="queryParams"
    :search-data="searchData"
    search-name="system-logininfor"
    :searching="loading"
    @search="handleQuery"
  />

  <by-table
    ref="refTable"
    table-name="system-logininfor-table"
    :tableData="logininforList"
    :columns="columns"
    :loading="loading"
    @checkbox-change="handleSelectionChange"
  />

  <pagination
    :total="total"
    v-model:page="queryParams.pageNum"
    v-model:limit="queryParams.pageSize"
    @pagination="getList"
  />
</template>
```

## Per-application docs %{#apps-docs}%

| Document | Contents |
| --- | --- |
| [Vue3 Admin](/en/frontend/admin.html) | Host and sub-app, request layer, routing/permissions, local components, `by-ui` API, build and deploy |
| [Electron Desktop](/en/frontend/desktop.html) | Shell status, page reuse, run and packaging |
| [NW.js Desktop](/en/frontend/nwjs.html) | Local static server, main-process API proxy, devtools channel, packaging |
| [Tauri Desktop](/en/frontend/tauri.html) | WebView2 host, Rust commands and permissions, NSIS packaging |
| [React Native](/en/frontend/react-native.html) | Expo project, request API, contract types |
| [Flutter](/en/frontend/flutter.html) | Routes and pages, generated client, build commands |
| [UniApp](/en/frontend/uniapp.html) | Pages and request wrapper, mini program / H5 builds |
| [UniAppX](/en/frontend/uniappx.html) | UVUE pages and easycom, HBuilderX runs, H5 post-processing |
| [KMP](/en/frontend/kmp.html) | Shared models and network layer, host apps, generation |
| [HarmonyOS](/en/frontend/harmony.html) | ArkTS project structure, network layer and models, DevEco run and release |
