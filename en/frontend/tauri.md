# Tauri Desktop %{#tauri}%

The desktop app lives in `apps/bieyuan-tauri/`. Tauri 2 provides the shell and WebView2 hosts the pages; the pages are the same movie app used by `bieyuan-electron` and `bieyuan-nwjs` (home, collection, favorites, profile, login, movie detail, playlist detail).

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Tauri version | 2.x (`devDependencies.@tauri-apps/cli` is 2.13; the Rust side uses `tauri = 2` with the `devtools` feature) |
| App identity | `identifier: cc.bieyuan.desktop.tauri`, `productName: bieyuan`, `mainBinaryName: bieyuan` |
| Window | Single `main` window titled 「莂源」, 1280×800, minimum 1024×720, centered, resizable |
| Routing | Hash mode (`createWebHashHistory`), so refreshes and deep links land on `index.html` under the custom protocol |
| Page host | Dev uses `build.devUrl` (`http://127.0.0.1:5173/`); production loads `build.frontendDist: ../dist`, i.e. the vite output is bundled into the installer |
| API | The frontend calls the gateway directly (`VITE_APP_BASE_URL` in `.env`, currently `https://api.bieyuan.cc`); there is no Vite proxy in this app, and the Rust side disables the WebView2 same-origin check and the system proxy |
| Theme | Light / dark palettes are written into `--by-*` CSS variables, mirrored on `html[data-theme]`, and the preference is persisted locally |
| Packaging | `tauri build` (NSIS) plus `scripts/package.mjs` to normalise the output into the shared `release/` layout |
| Deployment | Desktop installers bypass `ship`; the same renderer also ships as an H5 demo site (`dist-h5`) via `ship:tauri:h5` |

The Rust side does only three things: hand external links to the system browser (the `opener` plugin), expose an `open_devtools` command, and set the WebView2 launch arguments. All business logic lives in the renderer.

## Structure %{#structure}%

The project is split by responsibility: the Rust shell only handles the window and permissions, while all business logic lives in the renderer (top-level directories only; subdirectories and files are grouped by layer):

```
bieyuan-tauri/
├── src/                 Renderer: pages, router, components and request layer — all business logic lives here
├── src-tauri/           Rust shell: plugin registration, debug command, WebView2 arguments and permissions
├── public/              Static assets: icons, styles and placeholders, copied as-is on build
├── scripts/             Packaging script: normalises the build output into the shared release/ layout
└── build & packaging    Base path, dev port and the NSIS bundle shape
```

WebView2 arguments (Windows only):

```rust
// src-tauri/src/lib.rs (excerpt)
std::env::set_var(
    "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
    "--disable-web-security --no-proxy-server",
);
```

`--disable-web-security` is needed because in production the pages run under Tauri's custom protocol while the gateway returns no CORS headers; `--no-proxy-server` prevents a local proxy (Clash and friends) from taking over requests and then failing to forward them.

## Running %{#run}%

```bash
# Desktop dev: start vite (5173) and tauri dev in parallel
pnpm --dir apps/bieyuan-tauri dev:tauri

# Page work in the browser only (H5 form)
pnpm --dir apps/bieyuan-tauri dev:h5
```

`dev:tauri` uses `concurrently` to run `vite` and `wait-on tcp:127.0.0.1:5173 && tauri dev`; the dev server port is pinned to 5173 (`strictPort`) because `devUrl` in `tauri.conf.json` points at exactly that address. The monorepo root exposes the same entry as `pnpm dev:tauri` (`scripts/clients.mjs` forwards to this app).

The first run requires a Rust toolchain and the WebView2 runtime on the machine; `tauri dev` compiles the Rust side under `src-tauri/target/`, which is slow the first time. Right-click “Inspect” in the page or press F12 (`Ctrl+Shift+I` works too) to open DevTools through `window.__TAURI__.core.invoke('open_devtools')`.

## Components %{#components}%

- All components come from `src/components/` in this app; they are the same movie app components used by `bieyuan-electron` and `bieyuan-nwjs`, so keep the three in sync when changing them;
- They are not shared with the `by-*` component library of the Vue3 admin; for admin components see [Vue3 Admin](/en/frontend/admin.html);
- `vue` / `pinia` / `vue-router` APIs are auto-imported by `unplugin-auto-import`, and the `/@/` alias is used for imports;
- Never hard-code colours: read the `--by-*` variables, and let the settings store call `applyThemeVars` to refresh the root variables and `data-theme` when dark mode toggles; UI copy goes through `src/i18n` (Chinese / English);
- When native capabilities are needed, write a `#[tauri::command]` in `src-tauri`, grant it with the minimum permission in `capabilities/default.json`, and call it from the page with `window.__TAURI__.core.invoke`; `withGlobalTauri: true` means no extra `@tauri-apps/api` import is required.

## API and requests %{#api}%

- The request layer `src/utils/request.ts` is built on axios: `baseURL` comes from `VITE_APP_BASE_URL`, the timeout is 15s and the request interceptor attaches `Authorization: Bearer <token>`;
- Responses use the unified envelope `{ code, msg, data }`: `200` / `0` count as success, `401` clears the token and asks the user to sign in again, anything else is surfaced with the backend `msg` and rejected; HTTP failures have a status-code message table as a fallback;
- There is no Vite proxy inside Tauri, so production calls the gateway directly and CORS is opened by the WebView2 arguments (see above); switching to `@tauri-apps/plugin-http` for Rust-side requests requires adding `http:default` and the allowed URL scopes to the capabilities;
- APIs are split by domain under `src/api/` (movie, playlist, user) and return a local `ApiResponse { code, message, data }`; gateway fields are mapped into the page contract (`posterUrl` → `poster`, `vodState` → `remarks`, `content` rich text flattened to plain text, `actors` / `directors` / `genres` split on commas and slashes);
- Movie data keeps MacCMS `vod_*` semantics (`vodState` for update state, `vodVersion` for version); public fields follow `spec/video/openapi/video-public.yaml` and pagination is `data.items` / `data.total`. This app does not import `packages/contract` and keeps only this thin adapter;
- `bieyuan` has no playlist API yet: the collection view and playlist detail use client-side demo definitions combined with real movie calls, and favorites are stored locally (`localStorage`) instead of being pushed upstream.

## Packaging and release %{#package}%

```bash
# Desktop: vite build (base './') → tauri build (NSIS) → normalise release/
pnpm --dir apps/bieyuan-tauri build:tauri

# H5 demo site: output dist-h5, base /bieyuan-tauri-h5/
pnpm build:tauri:h5
# Build and upload to the admin site sub-path /www/wwwroot/bieyuan-admin/bieyuan-tauri-h5
pnpm ship:tauri:h5
```

`build:tauri` builds to `dist/` (the `frontendDist`) with `--mode production`, runs `tauri build` to produce the NSIS installer, then `scripts/package.mjs` empties `release/` and lays the artifacts out in the shared shape. The bundle is fixed to Simplified Chinese, hides the language selector and installs per user (`installMode: currentUser` in `bundle.windows.nsis`).

The output layout matches the other desktop apps:

```
release/
├── win-unpacked/bieyuan.exe                  Portable executable (from src-tauri/target/release)
└── bieyuan-<version>-tauri-Setup.exe         NSIS installer (renamed from tauri's *-setup.exe)
```

The H5 form is built with `--mode h5` into `dist-h5/` (so it never overwrites the desktop `dist/`), with a base path of `/bieyuan-tauri-h5/` by default (override via `VITE_H5_BASE`). `ship:tauri:h5` rebuilds and uploads it to a same-origin sub-path of the admin site, so no separate domain or nginx config is needed. `bundle.targets` currently only lists `nsis`; macOS / Linux have to be added explicitly.
