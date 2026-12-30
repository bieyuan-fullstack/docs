# NW.js 桌面端 %{#nwjs}%

桌面端位于 `apps/bieyuan-nwjs/`，NW.js 做外壳、Vue3 + TypeScript 写渲染层；页面与 `bieyuan-electron`、`bieyuan-tauri` 共用同一套电影 App（首页、盘点、收藏、我的、登录、影片详情、片单详情），不加载管理端界面。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| NW.js 版本 | 0.96（`devDependencies.nw`），打包时 nw-builder 4.28 按同一版本取运行时 |
| 主进程入口 | `package.json` 的 `main: "src/main.js"`，并声明 `single-instance: true`、`node-remote: "http://127.0.0.1:*"` |
| 窗口 | 1280×800、最小 1024×720、居中、可缩放，标题「莂源」，图标 `src/assets/icon.png` |
| 路由 | hash 模式（`createWebHashHistory`），本地服务下的刷新与深链都落在 `index.html` |
| 页面载体 | dev 加载 Vite dev server（`127.0.0.1:5173`）；生产由主进程起一个只服务 `dist/` 的本地 HTTP 服务，页面跑在 `http://127.0.0.1:<随机端口>/index.html` |
| 接口 | 默认直连网关（`.env` 的 `VITE_APP_BASE_URL`，当前 `https://api.bieyuan.cc`）；未配置时前端回落到相对路径 `/dev-api`，由主进程转发（默认同一网关，`NW_GATEWAY` 可覆盖） |
| 主题 | 浅色 / 暗黑两套色板写成 `--by-*` CSS 变量，`html[data-theme]` 同步，偏好本地持久化 |
| 打包 | `scripts/package.mjs`：stage 出干净运行目录 → nw-builder 出运行时 → electron-builder 出 NSIS 安装包，统一落在 `release/` |
| 部署 | 桌面安装包不走 `ship`；同一套渲染层另出 H5 演示站（`dist-h5`），走 `ship:nwjs:h5` |

页面刻意不走 `file://`：ESM、字体与跨域在 `file://` 下都不可靠，本地静态服务 + 主进程转发可以同时解决资源加载与接口来源问题；页面来源又是 `127.0.0.1`，正好落在 `node-remote` 白名单内，右键菜单能拿到 `nw` 对象。

## 目录 %{#structure}%

工程按职责分层，壳层与业务代码各归其位（只列一级目录，子目录与文件按层归并）：

```
bieyuan-nwjs/
├── src/                 渲染层与主进程：页面、路由、主题，窗口与本地静态服务
├── public/              静态资源：图标、样式与占位图，构建时原样拷贝
├── scripts/             打包脚本：整理 stage 运行目录并产出运行时与安装包
└── 构建与打包配置        基路径、开发端口与安装包目标
```

主进程与渲染层同在一级目录下，靠是否拿到开发地址区分加载来源：

```js
// src/main.js（节选）
const devUrl = getDevUrl()   // 先读 --url= 参数，再读 NW_DEV_URL
if (devUrl) {
  openWindow(devUrl)          // dev：直接加载 vite dev server
} else {
  startServerAndOpenWindow()  // prod：服务 dist/ 并把 /dev-api 转发到网关
}
```

## 运行 %{#run}%

```bash
# 桌面端开发：并行起 vite(5173) 与 nw .
pnpm --dir apps/bieyuan-nwjs dev:nwjs

# 只在浏览器里调页面（H5 形态）
pnpm --dir apps/bieyuan-nwjs dev:h5
```

`dev:nwjs` 用 `concurrently` 同时跑 `vite` 与 `wait-on tcp:127.0.0.1:5173 && cross-env NW_DEV_URL=http://127.0.0.1:5173/ nw .`；dev server 端口固定 5173（`strictPort`）以便 `wait-on` 生效。也可以用 `nw . --url=<地址>` 显式指定页面地址，主进程优先取命令行参数。仓库根另有等价入口 `pnpm dev:nwjs`（`scripts/clients.mjs` 转发到本工程）。

页面内右键选「检查」或按 F12 会请求本机调试通道 `127.0.0.1:25811/__devtools`，由主进程调 `showDevTools()` 打开开发者工具，dev / 生产两种形态都可用。

## 组件使用方法 %{#components}%

- 组件全部来自本工程 `src/components/`，与 `bieyuan-electron`、`bieyuan-tauri` 是同一套电影 App 组件，改动时三端保持一致；
- 与 Vue3 管理端的 `by-*` 组件库不共用（电影 App 是独立 UI 实现），管理端组件见 [组件级别](/frontend/admin/index.html)；
- 页面里 `vue` / `pinia` / `vue-router` 的 API 由 `unplugin-auto-import` 自动导入，路径别名统一用 `/@/`（构建时转成 POSIX 路径，避免 Windows 反斜杠解析失败）；
- 主题不要写死颜色：从 `--by-*` 变量取值，切换暗黑模式由设置 store 调 `applyThemeVars` 统一刷新根节点变量与 `data-theme`；界面文案走 `src/i18n`（中 / 英）；
- 需要原生能力（窗口、文件、托盘）时用 NW.js 的 `nw.*` API，页面已在 `node-remote` 白名单内；不要把 `node-integration` 放宽到任意远程页面。

## API 与请求 %{#api}%

- 请求层 `src/utils/request.ts` 基于 axios：`baseURL` 取 `VITE_APP_BASE_URL`，未配置时回落 `/dev-api`；超时 15s，请求拦截器自动带上 `Authorization: Bearer <token>`；
- 响应按统一 envelope `{ code, msg, data }` 解包：`200` / `0` 视为成功，`401` 清 token 后提示重新登录，其余按后端 `msg` 提示并 reject；HTTP 异常另有一张状态码文案表兜底；
- 接口按域拆在本工程 `src/api/`（影片、片单、用户），对外统一返回本地 `ApiResponse { code, message, data }`；网关字段在映射层转成页面契约（`posterUrl` → `poster`、`vodState` → `remarks`、`content` 富文本转纯文本、`actors` / `directors` / `genres` 按逗号与斜杠拆分）；
- 影片数据沿用 MacCMS `vod_*` 语义（`vodState` 更新状态、`vodVersion` 版本），公开字段以 `spec/video/openapi/video-public.yaml` 为准，分页结构为 `data.items` / `data.total`；本工程不引用 `packages/contract`，只保留这层薄适配，避免与网关字段耦合；
- `bieyuan` 暂无片单接口，盘点与片单详情用客户端演示定义 + 真实影片接口拼装，收藏存在本地（`localStorage`），不上行到后端。

## 打包与发布 %{#package}%

```bash
# 桌面端：清 release → vite build（base './'）→ stage → nw-builder 运行时 + NSIS 安装包
pnpm --dir apps/bieyuan-nwjs build:nwjs

# H5 演示站：产物 dist-h5，base /bieyuan-nwjs-h5/
pnpm build:nwjs:h5
# 构建并上传到 admin 站点子路径 /www/wwwroot/bieyuan-admin/bieyuan-nwjs-h5
pnpm ship:nwjs:h5
```

`build:nwjs` 先 `rimraf release`，再以 `--mode production` 构建到 `dist/`，最后交给 `scripts/package.mjs`：把主进程脚本、窗口图标、`dist` 与精简后的 manifest 复制到 `.stage`，用 nw-builder（`win` / `x64`，版本取自 `node_modules/nw`，缓存目录 `node_modules/.cache/nw`，下载源默认 npmmirror，可用 `NWJS_URLBASE` 覆盖）产出运行时目录，再把可执行文件重命名为 `bieyuan.exe`，最后以 electron-builder 的 `prepackaged` 模式生成安装包（`appId` `cc.bieyuan.nwjs`、按机器安装、可选安装目录、桌面与开始菜单快捷方式）。

产物结构与其他桌面端一致：

```
release/
├── win-unpacked/                        免安装运行目录（运行时 + package.nw + bieyuan.exe）
└── bieyuan-<version>-nwjs-Setup.exe     NSIS 安装包
```

H5 形态用 `--mode h5` 构建，产物单独输出到 `dist-h5/`（不覆盖桌面端 `dist/`），基路径 `VITE_H5_BASE` 默认 `/bieyuan-nwjs-h5/`；`ship:nwjs:h5` 会重新构建并上传到 admin 站点同域子路径，因此不需要单独域名与 nginx 配置。安装目录、可执行文件与快捷方式统一用拉丁名 `bieyuan`，中文品牌名只出现在窗口标题与界面里。
