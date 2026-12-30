# Vue3 Admin %{#admin}%

The admin application is the reference frontend implementation. It is split into a wujie host `by-demo-main` and a sub-application `by-demo-video-management` (video management demo). Both share `packages/by-ui` (components), `packages/by-core` (core logic) and `packages/by-build` (build plugins); API types come from the `spec/` contracts.

## Structure and commands %{#start}%

```
apps/bieyuan-admin/
├── by-demo-main/                  Host: routing, layout, system pages, dev port 5173
│   ├── src/main.ts                Bootstrap (setupBy / setupI18n / setupStore / setupRouter)
│   ├── src/router/index.ts        Static route table (frontend routing mode)
│   ├── src/permissions.ts         Global route guard (login interception)
│   ├── src/utils/request.ts       Dedicated axios instance for the Bieyuan backend
│   ├── src/api/                   API modules (RuoYi-migrated + contract-generated)
│   ├── src/components/            Local shared components (auto-registered)
│   └── src/views/                 Pages: system / log / monitor / tool / video / login / register / error / index / redirect
└── by-demo-video-management/      Sub-app: wujie micro-frontend (video management demo), dev port 5174, served at /by-demo-video-management/
```

Run from the repository root:

```bash
# Install only the admin apps and their deps (avoids failing uniapp versions)
pnpm install --filter "by-demo-main..." --filter "by-demo-video-management..."

# Development
pnpm dev:m          # host, http://localhost:5173
pnpm dev:pm         # sub-app, http://localhost:5174
pnpm dev:all        # both in parallel

# Build
pnpm build:m:pro    # host production build → dist/by-demo-main/
pnpm build:pm:pro   # sub-app production build → dist/by-demo-video-management/
pnpm build:m:test   # test-mode build

# Quality
pnpm type-check     # workspace-wide type check
pnpm lint           # workspace-wide eslint
```

## Environment and proxy %{#env}%

`apps/bieyuan-admin/by-demo-main/.env.development`:

```bash
VITE_APP_BASE_URL = 'http://localhost:8080'    # Bieyuan gateway
VITE_APP_WUJIE_HOST = 'http://localhost:5173'  # wujie module host (development only)
```

The request layer also reads the optional `VITE_APP_BY_BASE_API` (default `/dev-api`) as the axios `baseURL`. Dev-server proxy rules (`vite.config.ts`):

| Prefix | Target | Handling |
| --- | --- | --- |
| `/dev-api` | `VITE_APP_BASE_URL` | Strips `/dev-api` then forwards to the gateway |
| `/file/preview/` | `VITE_APP_BASE_URL` | File preview |
| `/v3/api-docs`, `/bieyuan-system/v3/api-docs` | `VITE_APP_BASE_URL` | SpringDoc iframe |

:::tip
Production does not use the Vite proxy; nginx must reverse-proxy `/dev-api` to gateway 8080. `deploy.mjs` generates this config when `domain` is set.
:::

## Bootstrap %{#bootstrap}%

`src/main.ts` order:

1. `createApp(App)`;
2. register the `v-hasPermi` directive and Element Plus icons as global components;
3. attach `$WujieVue` and `parseTime` to global properties (RuoYi-migrated pages use them);
4. `setupBy(app)`: Element Plus (zh-CN), vueuse/head, VxeUI + VXETable, auto-loaded `by-ui/plugins`;
5. `setupI18n(app)`, `setupStore(app)`, `setupRouter(app)`;
6. `useRoutesStore().setRoutes(enableRoleControl ? 'role' : 'none')` — **static frontend routing**, no backend `getRouters`;
7. `app.use(WujieVue).use(JsonViewer).mount('#app')`.

## Request layer API %{#request}%

`src/utils/request.ts` exports a dedicated axios instance (isolated from the encrypted `by-core` client; talks to the `{ code, msg, data|rows, total }` backend).

```ts
import request, { download, BY_BASE_API } from '/@/utils/request'

// Normal request: returns res.data when code = 200
const res = await request({ url: '/system/user/list', method: 'get', params: query })

// Silent request: no error toast (for pages whose backend is not ready)
await request({ url: '/system/config/list', method: 'get', silent: true })

// Download: POST form + blob
await download('/system/user/export', queryParams, `user_${Date.now()}.xlsx`)
```

| Option | Description |
| --- | --- |
| `baseURL` | `VITE_APP_BY_BASE_API`, default `/dev-api` |
| `timeout` | 10000 ms |
| `headers` | `Content-Type: application/json;charset=utf-8` |

**Request interceptor**

- reads `useUserStore().token` and injects `Authorization: Bearer <token>` (`isToken: false` skips it);
- serializes GET `params` into the URL via `tansParams`;
- rejects duplicate POST/PUT submissions within 1s (disable with `repeatSubmit: false`, tune with `interval`).

**Response interceptor**

| code | Behavior |
| --- | --- |
| `401` | Clears login state, warns, redirects to login with `redirect` |
| `500` | Error toast; the text “演示模式，不允许操作” uses `ElMessageBox.alert` |
| `601` | Warning toast |
| Other non-200 | `ElNotification.error` and reject |
| `200` | Resolves `res.data` |

`blob` / `arraybuffer` responses are returned raw. `silent: true` disables all toasts.

## Routing and permissions %{#router}%

- Mode: `useHashRouter = true` (hash), `base = /by-demo-main/`, configured in `by-core/config/app.ts`.
- `constantRoutes`: `/index`, `/system/{user,role,menu,dept,post,dict,config,notice}`, `/log/{logininfor,operlog}`, `/monitor/{online,job,druid,server,cache}`, `/tool/{build,gen,swagger}`, `/login`, `/register`, `/redirect`, `/403`, `/404`, `/system/dict-data/:dictId` (hidden).
- Guard `src/permissions.ts`: whitelist `/login`, `/register`, `/thirdPartyLogin`; fetches `userInfo` once after login (otherwise nickname/avatar are empty and `v-hasPermi` hides every action); on 401 clears state and redirects.

**Permission directive**

```vue
<el-button v-hasPermi="['system:user:add']" type="primary" @click="handleAdd">Add</el-button>
```

```ts
// Components without a rendered root cannot use the directive
import { checkPermi } from '/@/directives/auth'

const canEdit = checkPermi(['system:user:edit'])
```

Rules: `aclStore.admin` always passes; otherwise the permission set must contain `*:*:*` or the exact value.

## Pages %{#views}%

| Directory | Pages |
| --- | --- |
| `views/index` | Dashboard |
| `views/system` | Users, roles, menus, departments, posts, dictionaries (incl. dict data), parameters, notices |
| `views/log` | Login log, operation log |
| `views/monitor` | Online users, scheduled jobs, Druid, server, cache |
| `views/tool` | Form builder, code generator, Swagger |
| `views/video` | Video management demo: categories (`type`) and video items (`info`) |
| `views/login`, `views/register` | Login / registration |
| `views/error` | 403 / 404 / 500 / 503 |
| `views/redirect` | Refresh relay page |

`src/api/` is grouped by domain: `system/*` (user, role, menu, dept, post, dict, config, notice, logs), `monitor/*`, `tool/gen`, `fileUpload`, `login`, `publicKey`, `refreshToken`. Generated modules and hand-written RuoYi-migrated modules are kept in separate directories; never edit generated code.

## Local component APIs %{#local-components}%

Components under `src/components/` are auto-registered.

| Component | Purpose | Main API |
| --- | --- | --- |
| `Pagination` | Pagination wrapper (scrolls list to top after change) | props: `total` (required), `page`, `limit`, `pageSizes`, `pagerCount`, `layout`, `background`, `autoScroll`, `hidden`; emits: `update:page`, `update:limit`, `pagination({ page, limit })` |
| `RightToolbar` | Table toolbar: toggle search, refresh, column visibility | props: `showSearch`, `columns`, `search`, `showColumnsType` (`checkbox` / `transfer`), `gutter`, `storageKey`; emits: `update:showSearch`, `queryTable` |
| `DictTag` | Renders dict values as tags | use with `useDict` options and row values |
| `ExcelImportDialog` | Excel import dialog | opened via `ref`, returns imported result |
| `IconSelect` | Icon picker (Element Plus + local SVG) | `v-model` icon name |
| `ImagePreview` | Image preview | image URL list |
| `NoticeCenter` / `NoticeDetailView` | Notice center and detail | notice list / detail |
| `SvgIcon` | Local SVG sprite icon | `icon-class` etc. |
| `TreePanel` / `TreeV2` | Tree + content layout | tree data and node click callbacks |

## Shared component library (by-ui) %{#by-ui}%

Sources live in `packages/by-ui/components/`, each directory `byXxx` maps to a `<by-xxx>` tag; no imports needed in templates.

**Categories**

- Layout & navigation: `bySider`, `byTopBar`, `byColumnStrip`, `byFallBar`, `byTabset`, `byMain`, `byNavigator`, `byMenuPanel`, `byMenuContext`, `byPath`, `byRouteOutlet`, `byRoot`, `bySeparator`, `bySplit`, `bySplitPane`, `byFullView`, `byFullScreenProgress`
- Data display: `byTable`, `byTableV2`, `byPager`, `byTree`, `byTreeV2`, `byMetrics`, `byCounter`, `byToneCard`, `byPortrait`, `byGraph`, `bySteps`, `byTooltip`, `byTooltipText`, `bySeamlessScroll`, `byCollapse`, `byPanel`
- Forms & selection: `bySearch`, `bySearchFunction`, `byFilterForm`, `byDesignForm`, `byDataSelector`, `bySelectDialog`, `bySelectSite`, `byCityPicker`, `byIconPicker`, `byPalettePicker`, `bySkin`, `byDimMode`, `byLocaleSwitch`, `byEditor`, `byMdEditor`, `byPrinter`
- Overlays & feedback: `byModal`, `byConfirm`, `byMessage`, `byResultNotify`, `byLocker`, `byFaultLog`, `byPrescReminder`, `byAnchor`, `byToolDock`, `byBottomBar`, `byZoomer`, `byImageViewer`, `byPdfViewer`, `byQrView`, `byLottiePlayer`
- Utilities: `byIcon`, `byReload`, `byUpdater`, `byMount`, `byDraggable`, `byBrand`, `byDeepseekIcon`

**Shared layouts** (`packages/by-ui/layouts/`): `byColumnLayout` (default), `byVerticalLayout`, `byHorizontalLayout`, `byMixedLayout`, `byFallLayout`.

### by-search %{#by-search}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` (`modelValue`) | Object | — | Search form incl. pagination fields, two-way bound |
| `searchData` | Object | — | Config: `searchList`, `otherSearchList`, `rightSearchList`, `searchListButtons` |
| `searchName` | String | `''` | Cache key suffix; conditions stored at `searchParams@{searchName}` |
| `searching` | Boolean | `false` | Query in progress; controls button loading and duplicates |
| `autoLoad` | Boolean | `true` | Run an initial query |
| `isCache` | Boolean | `true` | Cache search conditions |
| `showResult` | Boolean | `true` | Show the active-condition bar |
| `border` / `padding` | Boolean | `true` | Bottom border / default padding |
| `labelWidth` | String | `'90px'` | Label width in the filter popover |
| `popoverWidth` | Number | `350` | Filter popover width |
| `popoverFixed` | Boolean | `false` | Fixed positioning (fixes wujie offset) |
| `otherSearchPlacement` | String | `'bottom-end'` | Popover placement |
| `specClass` | Boolean | `false` | Special layout (shift left 24px) |
| `isFullscreen` | Boolean | `false` | Dropdown positioning in fullscreen |

Events: `update:modelValue`, `search`, `reset`; exposes `search()`.

```ts
const searchData = computed(() => ({
  searchListButtons: [
    { label: translate('Search'), attrs: { type: 'primary' }, events: { click: _search } },
    { label: translate('Reset'), events: { click: resetQuery } },
  ],
  searchList: [
    { type: 'input', field: 'ipaddr', label: translate('Login address'), attrs: { clearable: true } },
    { type: 'select', field: 'status', label: translate('Status'), options: sys_common_status.value },
  ],
}))
```

### by-table %{#by-table}%

Built on vxe-table with column settings, virtual scrolling, empty states and column-width caching.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tableData` | Array | `[]` | Rows |
| `columns` | Array | `[]` | Column config (`field` / `title` / `width` / `align` / `type` / `render` …) |
| `tableName` | String | required | Table id for column width/visibility cache |
| `height` | Number / String | `'100%'` | Height |
| `maxHeight` | Number | `0` | Max height |
| `autoHeight` | Boolean | `false` | Grow automatically |
| `isShowTableSet` | Boolean | `true` | Show header settings entry |
| `isVirtuallyScroll` | Boolean | `true` | Virtual scrolling |
| `isCustomLoading` | Boolean | `false` | Custom loading |
| `isEmpty` / `customEmpty` | Boolean | `true` / `false` | Empty placeholder / custom empty state |
| `showOverflow` | Boolean / Number | `true` | `true` = single-line ellipsis; number = max lines |
| `remoteHeader` | Boolean | `true` | Fetch header asynchronously (`false` uses `columns`) |

Table events and slots follow vxe-table (e.g. `@checkbox-change`).

### by-pager %{#by-pager}%

Passes through all `ElPagination` props, overriding `layout` (`'total, sizes, prev, pager, next, jumper'`) and `background` (`true`). Events are identical to the native component.

### by-modal %{#by-modal}%

Passes through all `ElDialog` props (`v-model`, `title`, `width`, `append-to-body`, `header` / `footer` slots unchanged) and adds:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showFullscreen` | Boolean | `true` | Fullscreen toggle (double-click title too) |
| `loading` | Boolean | `false` | Content loading mask |
| `draggable` | Boolean | `true` | Draggable; double-click resets position |
| `alignCenter` | Boolean | `true` | Centered |
| `overflow` | Boolean | `true` | Internal scroll when content overflows |
| `closeOnClickModal` | Boolean | `false` | Close on overlay click |
| `closeOnPressEscape` | Boolean | `false` | Close on ESC |
| `theme` | String | `''` | `default` / `plain` / `primary` |

Event: `update:modelValue`.

:::tip Convention
Implement create/edit/delete/import/export/detail as `by-modal` dialogs (`append-to-body`) rather than separate pages or raw `el-dialog`. Child components expose `open(row)` and emit `success` so the parent refreshes the list.
:::

### by-icon %{#by-icon}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | String | required | Icon name; render mode is inferred |
| `isCustomSvg` | Boolean | `false` | Force SVG sprite |
| `className` | String | `''` | Extra class |
| `size` | String | `''` | Font size (px) |

Inference: `isCustomSvg` → SVG; `ri-` → remixicon font; leading uppercase → Element Plus icon; otherwise local SVG sprite.

### by-tree %{#by-tree}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultProps` | Object | `{ label: 'label', children: 'children' }` | Field mapping |
| `nodeKey` | String | `''` | Node key |
| `width` | Number | `200` | Tree width |
| `label` / `children` | String | `'label'` / `'children'` | Field names |
| `showIcon` | Boolean | `false` | Show icons |
| `onlySubClick` | Boolean | `false` | Only leaf nodes clickable |
| `customLabel` | Object | `{}` | Custom label fields |
| `customLabelJoin` | String | `'、'` | Label separator |
| `rows` | Number | `0` | Label line limit |
| `hight` | Boolean | `true` | Highlight active node |

Event: `node-click`; exposes `handleNodeClick`, `methods(name, ...args)`, `clear()`.

### More common components %{#by-more}%

| Component | Purpose | Main API |
| --- | --- | --- |
| `by-tone-card` | Gradient stat card (extends ElCard) | `shadow` (`never`), `colorFrom` / `colorTo`, `title`, `icon`, `style`; slots `header` / default |
| `by-counter` | Animated number counter | `startValue` (`0`), `endValue` (`20`), `duration` (`3000` ms), `autoplay` (`true`), `decimals` (`0`), `decimal` (`.`), `separator` (`,`), `prefix` / `suffix`, `useEasing`, `easingFn` |
| `by-seamless-scroll` | Seamless list scrolling (pauses on hover) | `speed` (px/s, `180`), `direction` (`up` / `down`); exposes `reset()` |
| `by-image-viewer` | Image viewer: zoom / rotate / drag / paging | `urlList`, `width` (`100%`), `height` (`100%`) |
| `by-pdf-viewer` | PDF preview (pdfjs-dist) | `pdfUrl`, `pdfName`, `border` (`false`) |
| `by-qr-view` | QR code | Re-exports `vue-qr`; passes through `text` / `size` / `logoSrc` / `margin` |
| `by-md-editor` | Markdown editor | `v-model` (`modelValue`); other props pass through to `md-editor-v3` `MdEditor` |
| `by-lottie-player` | Lottie animation | `jsonLocalData`, `jsonRemoteData`, `width` / `height` |
| `by-collapse` | Sidebar collapse handle | No props; reads `collapse` from the settings store and calls `toggleCollapse` |

**Selection priority**: check `packages/by-ui/components/` and `src/components/` first; use raw `el-xxx` only when no wrapper exists.

## Build and deploy %{#build}%

- Output comes from `by-core/config/build.ts`: `outputDir = dist/<app>`, `publicBase = /<app>/`.
- Production builds emit gzip/brotli precompressed `.gz` / `.br` files; enable `gzip_static` / `brotli_static` in nginx.
- Dependencies are split into chunks (element-plus, vxe, echarts, pdf, office, encrypt, editor …) for long-term caching.

```bash
pnpm ship:fe:prod                          # all frontends (sub-app first, then host)
pnpm ship:fe:prod by-demo-main             # host only
pnpm ship:fe:prod by-demo-video-management
```

Targets are declared in `deploy/bt/deploy.config.js` under `apps` (`dir` / `build` / `dist` / `remoteDir` / `domain`).

## Testing %{#test}%

No unit or E2E framework is wired up yet (no vitest / playwright / cypress dependency):

```bash
pnpm type-check      # vue-tsc
pnpm lint            # eslint + prettier + stylelint
```

Contract regressions are caught by regeneration: change `spec/`, regenerate, and TS compile errors reveal mismatches.
