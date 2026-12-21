# Electron Desktop %{#desktop}%

The desktop app lives in `apps/bieyuan_desktop/`. Its purpose is to wrap the admin UI in an Electron shell and reuse `by-demo-main` pages and components instead of reimplementing UI.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Electron version | 33 (`devDependencies.electron`) |
| Main entry | `package.json` `main: "src-electron/main.js"` (**file not committed yet**) |
| Page host | `src/index.html` (placeholder telling you to build the admin app first) |
| Packaging | No electron-builder / electron-forge configured |
| Deployment | Not part of `ship`; packaged on its own |

In short: it is a runnable shell skeleton — commands and conventions exist, while the main-process window logic and installer config still need to be added.

## Structure %{#structure}%

```
apps/bieyuan_desktop/
├── package.json              name: BieYuan-electron，main: src-electron/main.js
└── src/
    └── index.html            Page entry (production copies the admin dist output here)
```

The conventional `src-electron/main.js` (main process) and `src-electron/preload.js` must be written for Electron 33, for example:

```js
// src-electron/main.js (illustrative, not yet in the repo)
const { app, BrowserWindow } = require('electron')
const path = require('node:path')

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  win.loadFile(path.join(__dirname, '../src/index.html'))
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit())
```

## Running %{#run}%

```bash
# Development: load the current src/index.html
pnpm --dir apps/bieyuan_desktop dev

# Build the admin app, then start
pnpm --dir apps/bieyuan_desktop start
```

`start` runs `pnpm --filter BieYuan-admin build` (legacy name) before `electron .`. The admin package is now `by-demo-main`, so in practice:

```bash
pnpm --filter by-demo-main build:pro
# Copy apps/bieyuan_admin/by-demo-main/dist/by-demo-main into apps/bieyuan_desktop/src/
```

## Components %{#components}%

No separate component library: component usage equals the admin app.

- Reuse `by-demo-main` `views/` and `packages/by-ui` `by-*` components;
- Auto registration, `setupBy`, and the `by-search` / `by-table` / `by-modal` APIs are documented in [Vue3 Admin](/en/frontend/admin.html#by-ui);
- Desktop-only capabilities (window controls, local files, tray) should be exposed through preload as `window.desktopApi.*` instead of enabling `nodeIntegration`.

## API and requests %{#api}%

- Pages reuse the admin `src/utils/request.ts`; the gateway comes from `VITE_APP_BY_BASE_API` / `VITE_APP_BASE_URL`;
- There is no Vite dev proxy in the shell, so when loading from `file://` or `app://` point `baseURL` at the full gateway (e.g. `http://localhost:8080`) and make sure CORS allows the origin;
- Contract types and clients still come from `packages/contract`.

## Packaging %{#package}%

No installer config yet. Suggested steps:

1. Add `electron-builder` to `apps/bieyuan_desktop` with `win` / `mac` / `linux` targets;
2. Copy the admin build output into the shell (or configure `extraResources`);
3. Use `package.json` `version` for releases; publishing bypasses `pnpm ship:*`.

```bash
pnpm --dir apps/bieyuan_desktop exec electron-builder --win nsis
pnpm --dir apps/bieyuan_desktop exec electron-builder --mac dmg
```
