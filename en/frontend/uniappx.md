# UniAppX Cross-platform %{#uniappx}%

The cross-platform project lives in `apps/bieyuan-uniappx/`. It is a uni-app x (UVUE + UTS) project whose pages stay aligned with the React Native client; open it with HBuilderX to run and publish.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Tech stack | uni-app x: `pages/*.uvue` pages + `main.uts` entry + `App.uvue` lifecycle + `uni.scss` brand variables; `manifest.json` enables vapor mode (`vapor: true`, `vapor-render-target: bytecode`, `styleIsolationVersion: "2"`) |
| Project type | HBuilderX project, outside the pnpm workspace (`pnpm-workspace.yaml` excludes `!apps/bieyuan-uniappx`); no npm runtime dependencies |
| App identity | `appid: __UNI__11F2BB8`, `versionName: 1.0.0`, `versionCode: 100` |
| Pages | Four bottom tabs (home / collection / favorites / profile) plus login, movie detail and playlist detail, all with `navigationStyle: custom` |
| Route config | `pages.json` registers seven pages and the `tabBar`; `easycom.autoscan: true` scans `components/` |
| Running | HBuilderX “Run to browser” (Web needs 5.41+) / “Run to phone or emulator” (Android needs 5.21+) |
| Publishing | “Publish → Website-PC Web” for H5; “Publish → Native App-Cloud packaging” for Android / iOS (`manifest.json` declares both) |
| Permissions and orientation | Only `android.permission.INTERNET`; `screenOrientation` is fixed to `portrait-primary` |

The `dev` / `dev:h5` / `dev:app` / `build:app` scripts in `package.json` only print HBuilderX instructions — compilation happens inside HBuilderX. Only `build:h5` is a real script and it delegates to `scripts/build-uniappx-h5.mjs`.

## Structure and pages %{#structure}%

The project is layered by responsibility; pages only orchestrate, and the real capabilities live in the layers below (top-level directories only; subdirectories and files are grouped by layer):

```
bieyuan-uniappx/
├── pages/                  Pages and routing: four bottom tabs plus login, movie and playlist detail
├── components/             UI shared across pages: poster wall, movie rows, stacked playlist cards
├── api/ + utils/           API modules by domain, plus the shared request wrapper and local storage
├── store/ + config/        State and constants: session, favorites, settings, routes and gateway
├── theme/, i18n/, static/  Light/dark palettes, Chinese/English copy and static assets
└── unpackage/              HBuilderX build output (H5 / App); never compiled by the repo
```

The entry, global lifecycle and brand style variables stay in the project root; `unpackage/` is HBuilderX build output, and the repo script only validates and post-processes it — it never compiles.

## Request layer API %{#api}%

- Every request goes through `utils/request.uts`: it prefixes the gateway constant from `config/` (`API_BASE_URL`, default `https://api.bieyuan.cc`), uses a 15 s timeout and adds `Authorization: Bearer <token>` once logged in. When a session exists it also sends `X-User-Id`, because the gateway leaves `/api/app/**` open and user-scoped endpoints (favorites, playlists) identify the caller through that header — the same convention as `bieyuan-uniapp`.
- Responses are read through the shared envelope (`{ code, msg, data }`): the video and playlist modules take `data` in the `api/` layer and paging from `data.items` / `data.total` / `data.page` / `data.pageSize`. Login and `/getInfo` keep the RuoYi shape `{ code, msg, token }` and `{ code, msg, user, roles, permissions }`, validated by `checkApiCode` (`200` / `0` is success, `401` clears the stored token).
- HTTP status codes are still enforced: a non-2xx response throws and shows a toast, `401` reports an expired session, and individual calls can pass `showError: false` to stay silent (first-screen loads and the hero groups do this).
- The H5 build is served from the `/bieyuan-uniappx-h5/` sub-path of the admin site, and its requests **bypass** the site's `/prod-api` reverse proxy to hit `https://api.bieyuan.cc` directly, so the backend must allow that origin via CORS.
- Contracts are defined by `spec/_shared/openapi/envelope.yaml` and `spec/video/openapi/video-public.yaml`. The UTS side hand-writes the types and mapping (`VideoView` → page model) with no code generation, so contract changes must be mirrored in `api/`.
- Collection and playlists: the collection tab uses six playlist definitions built into the project (each one pulls real movies by sort semantics and page to compose the stacked covers and movie list), and `getRelatedPlaylists` feeds the “related playlists” block on the movie detail page. The backend `bieyuan-collection` playlist API is already wired up on HarmonyOS but not yet consumed here.

## Components %{#components}%

- Components live in `components/` and are auto-scanned by `easycom`; a page can write `<HomeHero />` or `<MovieSection />` directly with no import or manual registration;
- uni-app x only accepts UVUE components (`<view>` / `<text>` / `<image>` / `<scroll-view>` and so on); it cannot use Vue DOM components or the admin `by-*` library;
- Components do not receive a theme object — they read `getTheme()` from `settingsState` themselves — and interact with pages purely through props and events (a movie row emits a select event and the page performs the navigation);
- Page structure and interactions stay aligned with the React Native and HarmonyOS clients, so keep all three in sync when changing them;
- The project currently has no conditional-compilation branches: Web and App share one implementation. Use uni-app x `#ifdef` blocks only if a real platform difference appears.

## Running and building %{#run}%

```bash
# Single project: validate and post-process the H5 output (publish it from HBuilderX first)
pnpm --dir apps/bieyuan-uniappx build:h5

# Repo root: build and deploy to the demo site sub-path
pnpm build:uniappx:h5
pnpm ship:h5:uniappx:prod
```

`scripts/build-uniappx-h5.mjs` does three things:

1. If `HBUILDERX_CLI` is set, it first runs the HBuilderX CLI (`publish --platform h5 --project apps/bieyuan-uniappx`); otherwise it only validates the existing output and prints the manual steps;
2. It checks that `unpackage/dist/build/web/index.html` exists and exits if it does not;
3. It adapts the output: `manifest.json` `web.router.base` already makes HBuilderX emit asset paths prefixed with `/bieyuan-uniappx-h5`, so the script only adds the prefix as a fallback when it is missing; it also rewrites the gateway in the JS bundles to a direct address (`VITE_APP_BASE_URL` if set, otherwise `https://api.bieyuan.cc`) and replaces any leftover `/prod-api` reverse-proxy prefix with it.

`pnpm dev:uniappx` merely prints the HBuilderX project path. App publishing (cloud or local packaging) happens entirely inside HBuilderX, bypasses the repo scripts, and no mini-program platform is configured.

## Contract and legacy assets %{#contract}%

- Contracts come from `spec/`, but this project consumes their semantics rather than generated code: the UTS side hand-writes request types and field mapping, so `VideoView` and the list / detail response types in `api/` must follow contract changes;
- It is a separate project from `apps/bieyuan-uniapp` (uni-app with Vue3 syntax): `uniapp` uses pnpm dependencies while `uniappx` is driven by HBuilderX; the page structure is aligned but the syntax differs (`.vue` vs `.uvue`);
- H5 output always lands in `unpackage/dist/build/web`, and deployment uploads only that directory to the `bieyuan-uniappx-h5` sub-path of the admin site.
