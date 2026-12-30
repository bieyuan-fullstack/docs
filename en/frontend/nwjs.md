# NW.js Desktop %{#nwjs}%

The desktop app lives in `apps/bieyuan-nwjs/`. NW.js provides the shell and Vue3 + TypeScript implements the renderer; the pages are the same movie app used by `bieyuan-electron` and `bieyuan-tauri` (home, collection, favorites, profile, login, movie detail, playlist detail) and the admin UI is not loaded.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| NW.js version | 0.96 (`devDependencies.nw`); nw-builder 4.28 fetches the runtime for the same version |
| Main entry | `main: "src/main.js"` in `package.json`, with `single-instance: true` and `node-remote: "http://127.0.0.1:*"` |
| Window | 1280×800, minimum 1024×720, centered, resizable, title 「莂源」, icon `src/assets/icon.png` |
| Routing | Hash mode (`createWebHashHistory`), so refreshes and deep links always land on `index.html` under the local server |
| Page host | Dev loads the Vite dev server (`127.0.0.1:5173`); in production the main process starts a local HTTP server that only serves `dist/`, and pages run at `http://127.0.0.1:<random port>/index.html` |
| API | Direct to the gateway by default (`VITE_APP_BASE_URL` in `.env`, currently `https://api.bieyuan.cc`); when unset the frontend falls back to the relative path `/dev-api`, forwarded by the main process (same gateway by default, overridable with `NW_GATEWAY`) |
| Theme | Light / dark palettes are written into `--by-*` CSS variables, mirrored on `html[data-theme]`, and the preference is persisted locally |
| Packaging | `scripts/package.mjs`: clean stage → nw-builder runtime → electron-builder NSIS installer, all under `release/` |
| Deployment | Desktop installers bypass `ship`; the same renderer also ships as an H5 demo site (`dist-h5`) via `ship:nwjs:h5` |

Pages deliberately avoid `file://`: ESM, fonts and cross-origin requests are all unreliable under `file://`. A local static server plus main-process forwarding solves resource loading, and the page origin (`127.0.0.1`) is already inside the `node-remote` allow-list, so the context menu can reach the `nw` object.

## Structure %{#structure}%

The project is split by responsibility, with the shell and the business code kept apart (top-level directories only; subdirectories and files are grouped by layer):

```
bieyuan-nwjs/
├── src/                 Renderer and main process: pages, router, theme, window and local static server
├── public/              Static assets: icons, styles and placeholders, copied as-is on build
├── scripts/             Packaging script: stages the runtime directory and builds the installer
└── build & packaging    Base path, dev port and installer targets
```

The main process shares the top-level directory with the renderer and picks the page source based on whether a dev address was supplied:

```js
// src/main.js (excerpt)
const devUrl = getDevUrl()   // reads --url= first, then NW_DEV_URL
if (devUrl) {
  openWindow(devUrl)          // dev: load the vite dev server directly
} else {
  startServerAndOpenWindow()  // prod: serve dist/ and proxy /dev-api to the gateway
}
```

## Running %{#run}%

```bash
# Desktop dev: start vite (5173) and nw . in parallel
pnpm --dir apps/bieyuan-nwjs dev:nwjs

# Page work in the browser only (H5 form)
pnpm --dir apps/bieyuan-nwjs dev:h5
```

`dev:nwjs` uses `concurrently` to run `vite` and `wait-on tcp:127.0.0.1:5173 && cross-env NW_DEV_URL=http://127.0.0.1:5173/ nw .` at once; the dev server port is pinned to 5173 (`strictPort`) so that `wait-on` works. `nw . --url=<address>` also works — the main process prefers the command-line argument over the environment variable. The monorepo root exposes the same entry as `pnpm dev:nwjs` (`scripts/clients.mjs` forwards to this app).

Choosing “Inspect” from the page context menu or pressing F12 requests the local debug channel `127.0.0.1:25811/__devtools`; the main process then calls `showDevTools()`. It works in both dev and production.

## Components %{#components}%

- All components come from `src/components/` in this app; they are the same movie app components used by `bieyuan-electron` and `bieyuan-tauri`, so keep the three in sync when changing them;
- They are not shared with the `by-*` component library of the Vue3 admin (the movie app has its own UI implementation); for admin components see [Vue3 Admin](/en/frontend/admin.html);
- `vue` / `pinia` / `vue-router` APIs are auto-imported by `unplugin-auto-import`, and the `/@/` alias is normalised to a POSIX path during build to avoid Windows backslash resolution failures;
- Never hard-code colours: read the `--by-*` variables, and let the settings store call `applyThemeVars` to refresh the root variables and `data-theme` when dark mode toggles; UI copy goes through `src/i18n` (Chinese / English);
- Native capabilities (window, files, tray) use the NW.js `nw.*` APIs, and the page is already inside the `node-remote` allow-list; do not widen `node-integration` to arbitrary remote pages.

## API and requests %{#api}%

- The request layer `src/utils/request.ts` is built on axios: `baseURL` comes from `VITE_APP_BASE_URL` and falls back to `/dev-api`; the timeout is 15s and the request interceptor attaches `Authorization: Bearer <token>`;
- Responses use the unified envelope `{ code, msg, data }`: `200` / `0` count as success, `401` clears the token and asks the user to sign in again, anything else is surfaced with the backend `msg` and rejected; HTTP failures have a status-code message table as a fallback;
- APIs are split by domain under `src/api/` (movie, playlist, user) and return a local `ApiResponse { code, message, data }`; gateway fields are mapped into the page contract (`posterUrl` → `poster`, `vodState` → `remarks`, `content` rich text flattened to plain text, `actors` / `directors` / `genres` split on commas and slashes);
- Movie data keeps MacCMS `vod_*` semantics (`vodState` for update state, `vodVersion` for version); public fields follow `spec/video/openapi/video-public.yaml` and pagination is `data.items` / `data.total`. This app does not import `packages/contract` — it keeps only this thin adapter so it stays decoupled from gateway fields;
- `bieyuan` has no playlist API yet: the collection view and playlist detail use client-side demo definitions combined with real movie calls, and favorites are stored locally (`localStorage`) instead of being pushed upstream.

## Packaging and release %{#package}%

```bash
# Desktop: clean release → vite build (base './') → stage → nw-builder runtime + NSIS installer
pnpm --dir apps/bieyuan-nwjs build:nwjs

# H5 demo site: output dist-h5, base /bieyuan-nwjs-h5/
pnpm build:nwjs:h5
# Build and upload to the admin site sub-path /www/wwwroot/bieyuan-admin/bieyuan-nwjs-h5
pnpm ship:nwjs:h5
```

`build:nwjs` runs `rimraf release`, builds to `dist/` with `--mode production`, then hands over to `scripts/package.mjs`: the main-process script, window icon, `dist` and the trimmed manifest are copied into `.stage`, nw-builder produces the runtime directory (`win` / `x64`, version read from `node_modules/nw`, cache in `node_modules/.cache/nw`, download source defaulting to npmmirror and overridable with `NWJS_URLBASE`), the executable is renamed to `bieyuan.exe`, and electron-builder finally emits the installer in `prepackaged` mode (`appId` `cc.bieyuan.nwjs`, per-machine install, selectable install directory, desktop and start-menu shortcuts).

The output layout matches the other desktop apps:

```
release/
├── win-unpacked/                        Portable run directory (runtime + package.nw + bieyuan.exe)
└── bieyuan-<version>-nwjs-Setup.exe     NSIS installer
```

The H5 form is built with `--mode h5` into `dist-h5/` (so it never overwrites the desktop `dist/`), with a base path of `/bieyuan-nwjs-h5/` by default (override via `VITE_H5_BASE`). `ship:nwjs:h5` rebuilds and uploads it to a same-origin sub-path of the admin site, so no separate domain or nginx config is needed. The install directory, executable and shortcut all use the Latin name `bieyuan`; the Chinese brand name only appears in the window title and UI.
