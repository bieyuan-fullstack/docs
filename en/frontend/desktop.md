# Electron Desktop %{#desktop}%

The desktop app lives in `apps/bieyuan-electron/`. Its purpose is to wrap the admin UI in an Electron shell and reuse `by-demo-main` pages and components instead of reimplementing UI.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Electron version | 33; packaging uses electron-builder 26 (Windows NSIS installer) |
| Process model | Single-instance lock in the main process; external links always open in the system browser |
| Page host | Dev loads the host dev server (`ELECTRON_RENDERER_URL`, i.e. the admin `by-demo-main`); production loads the admin electron-mode build output |
| Theme | Follows the admin dark / light theme tokens — no second style system |
| API contract | Same as the admin: unified response envelope + generated contract types, no hand-written duplicates |
| Deployment | Not part of the `ship` flow; the installer is written to `release/` |

The shell already runs and packages. Only the Windows target is configured today; macOS / Linux targets are not declared yet.

## Structure %{#structure}%

The project is organised by responsibility rather than by copying pages (top-level directories only; subdirectories and files are grouped by layer):

```
bieyuan-electron/
├── src-electron/        Main process and preload: window, single-instance lock, external-link interception, controlled native APIs
├── src/                 Renderer: reuses admin pages, router and component library — no business implementations
└── build & packaging    App id, icon, installer targets and output directory
```

The main process picks the load source per environment; everything else is regular window configuration:

```js
// main process (excerpt)
const rendererUrl = process.env.ELECTRON_RENDERER_URL
if (rendererUrl) {
  mainWindow.loadURL(rendererUrl)
} else {
  mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
}
```

## Running %{#run}%

```bash
# dev: start the host dev server (5173) in parallel, wait for it, then open the Electron window
pnpm --dir apps/bieyuan-electron dev

# production mode: build the admin in electron mode first, then start Electron
pnpm --dir apps/bieyuan-electron start
```

`dev` runs the host dev server and `electron .` through `concurrently`; `start` builds the admin electron-mode output first and then launches the window.

## Components %{#components}%

The desktop app keeps no component library of its own — component usage is identical to the admin:

- pages reuse the admin `views/` and the `by-*` components from `packages/by-ui`;
- auto registration, `setupBy` initialisation and the `by-search` / `by-table` / `by-modal` APIs are covered in [Component levels](/en/frontend/admin.html);
- when the shell needs a new native capability (window controls, local files, tray), expose a constrained API through the preload bridge and call only those whitelisted methods — do not enable `nodeIntegration`.

## API and requests %{#api}%

- The page layer reuses the admin request wrapper; the gateway address is still driven by `VITE_APP_BY_BASE_API` / `VITE_APP_BASE_URL`;
- there is no Vite dev proxy inside the desktop shell: when pages load from `file://` or `app://`, point the gateway at a full origin (e.g. `http://localhost:8080`) and make sure the backend CORS allows that origin;
- responses are parsed through the unified envelope (`code` / `msg` / `data`), and errors go through the same interceptor;
- the single source of truth for the API contract is `spec/video/openapi/`; when strongly typed clients are needed, `scripts/gen-frontend.sh` emits them into `generated/clients/ts` (not committed), while the admin keeps its hand-written request wrapper with field mapping.

## Packaging %{#package}%

The installer is driven by the builder config (app id `cc.bieyuan.desktop`, product name “莂源”, Windows NSIS x64, output in `release/`):

```bash
# clean release/ → build the admin in electron mode → electron-builder
pnpm --dir apps/bieyuan-electron build:e

# build only the admin page (electron mode) or the web output
pnpm --dir apps/bieyuan-electron build
pnpm --dir apps/bieyuan-electron build:web
```

The release version comes from `package.json` `version`; publishing does not go through `pnpm ship:be:*` / `ship:fe:*`. Add macOS / Linux targets in the builder config if you need them.
