# Frontend %{#frontend}%

All Bieyuan frontends live under `apps/`, managed as a pnpm workspace monorepo. The admin application is a wujie micro-frontend (host + sub-application); shared components and core logic live in `packages/`; API types and clients are generated from the `spec/` contracts. Frontend and backend are fully independent implementations, aligned only through the gateway (8080) and the same contract set.

- Repository: `github.com/bieyuan-fullstack/bieyuan`. All paths below are relative to the repository root.
- This section is split per application: one page per app covering its structure, component usage and public APIs.

## Applications %{#apps}%

| App | Directory | Stack | Dev command | Build / output |
| --- | --- | --- | --- | --- |
| Admin host | `apps/bieyuan_admin/by-demo-main/` | Vue3 + Vite 6 + Pinia + TS + Element Plus + vxe-table | `pnpm dev:m` (5173) | `pnpm build:m:pro` → `dist/by-demo-main/` |
| Admin sub-app | `apps/bieyuan_admin/by-demo-member-management/` | Vue3 + wujie | `pnpm dev:pm` (5174) | `pnpm build:pm:pro` → `dist/by-demo-member-management/` |
| Desktop | `apps/bieyuan_desktop/` | Electron 33 (reuses admin pages) | `pnpm --dir apps/bieyuan_desktop dev` | Reuses admin output; no installer yet |
| Mobile | `apps/bieyuan_reactNative/` | React Native 0.74 + Expo 51 | `pnpm --dir apps/bieyuan_reactNative start` | Packaged by Expo (Android / iOS) |
| Flutter | `apps/bieyuan_flutter/` | Flutter 3.4+ | `cd apps/bieyuan_flutter && flutter run` | `flutter build apk` / `flutter build ios` |
| Cross-platform / mini program | `apps/bieyuan_uniapp/` | UniApp (Vue3 syntax) | `cd apps/bieyuan_uniapp && pnpm dev:mp-weixin` | `pnpm build:mp-weixin` / `build:h5` |
| KMP | `apps/bieyuan_kmp/` | Kotlin Multiplatform | Run `androidApp` / `iosApp` in Android Studio / Xcode | `assembleDebug` / Xcode Archive |

> `apps/bieyuan_uniapp` is excluded from `pnpm-workspace.yaml` (`!apps/bieyuan_uniapp`) because its pinned `@dcloudio` versions are no longer on the npm registry; install and run it inside its own directory.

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

`spec/{module}/openapi/*.yaml` is the single source of truth; frontend types are never written by hand:

```bash
./scripts/gen-frontend.sh
```

The script runs three steps:

1. `redocly lint` validates the five contracts (movie / tv / chart / review / collection);
2. orval generates `vue-query` composables and TS types (to `packages/contract`, shared by Web / Electron / UniApp);
3. `openapi-generator` uses the `dart-dio` template for `apps/bieyuan_flutter/lib/api` and the `kotlin` template for `apps/bieyuan_kmp/shared`.

:::warning
Never edit generated directories: `packages/contract/`, the generated parts of `apps/bieyuan_admin/by-demo-main/src/api/`, `apps/bieyuan_flutter/lib/api/`, and `apps/bieyuan_kmp/shared/src/commonMain/kotlin/`. Regeneration overwrites them.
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
| [React Native](/en/frontend/react-native.html) | Expo project, request API, contract types |
| [Flutter](/en/frontend/flutter.html) | Routes and pages, generated client, build commands |
| [UniApp](/en/frontend/uniapp.html) | Pages and request wrapper, mini program / H5 builds |
| [KMP](/en/frontend/kmp.html) | Shared models and network layer, host apps, generation |
