# Electron 桌面端 %{#desktop}%

桌面端位于 `apps/bieyuan_desktop/`，定位是给管理端套一层 Electron 外壳，页面与组件直接复用 `by-demo-main`，不重复实现业务界面。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| Electron 版本 | 33（`devDependencies.electron`） |
| 主进程入口 | `package.json` 的 `main: "src-electron/main.js"`（**文件尚未提交**） |
| 页面载体 | `src/index.html`（占位页，提示先构建管理端并复制产物） |
| 打包工具 | 未配置 electron-builder / electron-forge，暂无可分发安装包 |
| 部署方式 | 不走 `ship` 流程，保持桌面端自身打包方式 |

也就是说，目前它是可执行的壳工程骨架：命令与目录约定已就位，主进程窗口逻辑与安装包配置还需要补齐。

## 目录 %{#structure}%

```
apps/bieyuan_desktop/
├── package.json              name: BieYuan-electron，main: src-electron/main.js
└── src/
    └── index.html            页面入口（生产模式由脚本复制管理端 dist 产物到本目录）
```

约定中的 `src-electron/main.js`（主进程）与 `src-electron/preload.js`（预加载脚本）需按 Electron 33 的写法自行补全，例如：

```js
// src-electron/main.js（示意，当前仓库未包含）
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

## 运行 %{#run}%

```bash
# 开发：直接用 Electron 加载当前 src/index.html
pnpm --dir apps/bieyuan_desktop dev

# 先构建管理端，再启动
pnpm --dir apps/bieyuan_desktop start
```

`start` 脚本会先执行 `pnpm --filter BieYuan-admin build`（历史命名，对应管理端构建），再 `electron .`。由于管理端当前包名是 `by-demo-main`，实际使用时建议改为：

```bash
pnpm --filter by-demo-main build:pro
# 再将 apps/bieyuan_admin/by-demo-main/dist/by-demo-main 复制到 apps/bieyuan_desktop/src/
```

## 组件使用方法 %{#components}%

桌面端不维护独立组件库，组件使用方式与管理端完全一致：

- 页面直接复用 `by-demo-main` 的 `views/` 与 `packages/by-ui` 的 `by-*` 组件；
- 组件自动注册、`setupBy` 初始化、`by-search` / `by-table` / `by-modal` 等 API 见 [组件级别](/frontend/admin-components.html)；
- 若在桌面壳内新增原生能力（窗口控制、本地文件、托盘），通过 preload 暴露受控 API，页面侧用 `window.desktopApi.*` 调用，避免直接开启 `nodeIntegration`。

## API 与请求 %{#api}%

- 页面层复用管理端的 `src/utils/request.ts`，网关地址同样由 `VITE_APP_BY_BASE_API` / `VITE_APP_BASE_URL` 控制；
- 桌面端没有 Vite 开发代理，若以 `file://` 或 `app://` 加载页面，需要把 `baseURL` 指向完整网关地址（如 `http://localhost:8080`），并确认后端 CORS 允许该来源；
- 契约类型与请求客户端仍来自 `packages/contract`，不手写第二份接口定义。

## 打包与发布 %{#package}%

当前没有安装包配置。接入建议：

1. 在 `apps/bieyuan_desktop` 增加 `electron-builder`，配置 `win` / `mac` / `linux` 三平台 target；
2. 把管理端构建产物复制到壳工程目录（或配置 `extraResources`）；
3. 产物命名与版本走 `package.json` 的 `version`，发布不经过 `pnpm ship:be:*` / `ship:fe:*`。

```bash
# 安装 electron-builder 后
pnpm --dir apps/bieyuan_desktop exec electron-builder --win nsis
pnpm --dir apps/bieyuan_desktop exec electron-builder --mac dmg
```
