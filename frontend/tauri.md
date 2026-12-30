# Tauri 桌面端 %{#tauri}%

桌面端位于 `apps/bieyuan-tauri/`，Tauri 2 做外壳、WebView2 承载页面；页面与 `bieyuan-electron`、`bieyuan-nwjs` 共用同一套电影 App（首页、盘点、收藏、我的、登录、影片详情、片单详情）。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| Tauri 版本 | 2.x（`devDependencies.@tauri-apps/cli` 为 2.13，Rust 侧 `tauri = 2` 并开启 `devtools` 特性） |
| 应用标识 | `identifier: cc.bieyuan.desktop.tauri`、`productName: bieyuan`、`mainBinaryName: bieyuan` |
| 窗口 | 单个 `main` 窗口，标题「莂源」，1280×800、最小 1024×720、居中、可缩放 |
| 路由 | hash 模式（`createWebHashHistory`），自定义协议下刷新与深链都落在 `index.html` |
| 页面载体 | dev 用 `build.devUrl`（`http://127.0.0.1:5173/`）；生产加载 `build.frontendDist: ../dist`，vite 产物直接打进安装包 |
| 接口 | 前端直连网关（`.env` 的 `VITE_APP_BASE_URL`，当前 `https://api.bieyuan.cc`），工程内没有 Vite 代理；Rust 侧关闭 WebView2 同源校验与系统代理 |
| 主题 | 浅色 / 暗黑两套色板写成 `--by-*` CSS 变量，`html[data-theme]` 同步，偏好本地持久化 |
| 打包 | `tauri build`（NSIS）+ `scripts/package.mjs` 整理成与其他桌面端一致的 `release/` 结构 |
| 部署 | 桌面安装包不走 `ship`；同一套渲染层另出 H5 演示站（`dist-h5`），走 `ship:tauri:h5` |

Rust 侧只做三件事：外链交给系统浏览器（`opener` 插件）、暴露一个 `open_devtools` 命令、设置 WebView2 启动参数；业务逻辑全在渲染层。

## 目录 %{#structure}%

工程按职责分层，Rust 壳层只管窗口与权限，业务逻辑全在渲染层（只列一级目录，子目录与文件按层归并）：

```
bieyuan-tauri/
├── src/                 渲染层：页面、路由、组件与请求封装，业务逻辑全在这里
├── src-tauri/           Rust 壳层：插件注册、调试命令、WebView2 参数与权限
├── public/              静态资源：图标、样式与占位图，构建时原样拷贝
├── scripts/             打包脚本：把构建产物整理成统一 release/ 形状
└── 构建与打包配置        基路径、开发端口与 NSIS 包形态
```

WebView2 参数（仅 Windows 生效）：

```rust
// src-tauri/src/lib.rs（节选）
std::env::set_var(
    "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
    "--disable-web-security --no-proxy-server",
);
```

`--disable-web-security` 是因为生产态页面跑在 tauri 自定义协议下、而网关不返回 CORS 头；`--no-proxy-server` 避免本机代理（Clash 等）接管请求后转发失败。

## 运行 %{#run}%

```bash
# 桌面端开发：并行起 vite(5173) 与 tauri dev
pnpm --dir apps/bieyuan-tauri dev:tauri

# 只在浏览器里调页面（H5 形态）
pnpm --dir apps/bieyuan-tauri dev:h5
```

`dev:tauri` 用 `concurrently` 同时跑 `vite` 与 `wait-on tcp:127.0.0.1:5173 && tauri dev`；dev server 端口固定 5173（`strictPort`），因为 `tauri.conf.json` 的 `devUrl` 就是该地址。仓库根另有等价入口 `pnpm dev:tauri`（`scripts/clients.mjs` 转发到本工程）。

首次运行需要本机已安装 Rust 工具链与 WebView2 运行时；`tauri dev` 会在 `src-tauri/target/` 下编译 Rust 侧，首次编译较慢。页面内右键「检查」或按 F12（也支持 `Ctrl+Shift+I`）通过 `window.__TAURI__.core.invoke('open_devtools')` 打开 DevTools。

## 组件使用方法 %{#components}%

- 组件全部来自本工程 `src/components/`，与 `bieyuan-electron`、`bieyuan-nwjs` 是同一套电影 App 组件，改动时三端保持一致；
- 与 Vue3 管理端的 `by-*` 组件库不共用，管理端组件见 [组件级别](/frontend/admin/index.html)；
- 页面里 `vue` / `pinia` / `vue-router` 的 API 由 `unplugin-auto-import` 自动导入，路径别名统一用 `/@/`；
- 主题不要写死颜色：从 `--by-*` 变量取值，切换暗黑模式由设置 store 调 `applyThemeVars` 统一刷新根节点变量与 `data-theme`；界面文案走 `src/i18n`（中 / 英）；
- 需要原生能力时在 `src-tauri` 里写 `#[tauri::command]`，在 `capabilities/default.json` 里按最小权限授予，页面用 `window.__TAURI__.core.invoke` 调用；`withGlobalTauri: true` 已开启，无需额外引入 `@tauri-apps/api`。

## API 与请求 %{#api}%

- 请求层 `src/utils/request.ts` 基于 axios：`baseURL` 取 `VITE_APP_BASE_URL`，超时 15s，请求拦截器自动带上 `Authorization: Bearer <token>`；
- 响应按统一 envelope `{ code, msg, data }` 解包：`200` / `0` 视为成功，`401` 清 token 后提示重新登录，其余按后端 `msg` 提示并 reject；HTTP 异常另有一张状态码文案表兜底；
- Tauri 内没有 Vite 代理，生产态直连网关，跨域由 WebView2 参数放开（见上文）；若改用 `@tauri-apps/plugin-http` 走 Rust 侧请求，需在 capabilities 中追加 `http:default` 与允许的 URL 范围；
- 接口按域拆在本工程 `src/api/`（影片、片单、用户），对外统一返回本地 `ApiResponse { code, message, data }`；网关字段在映射层转成页面契约（`posterUrl` → `poster`、`vodState` → `remarks`、`content` 富文本转纯文本、`actors` / `directors` / `genres` 按逗号与斜杠拆分）；
- 影片数据沿用 MacCMS `vod_*` 语义（`vodState` 更新状态、`vodVersion` 版本），公开字段以 `spec/video/openapi/video-public.yaml` 为准，分页结构为 `data.items` / `data.total`；本工程不引用 `packages/contract`，只保留这层薄适配；
- `bieyuan` 暂无片单接口，盘点与片单详情用客户端演示定义 + 真实影片接口拼装，收藏存在本地（`localStorage`），不上行到后端。

## 打包与发布 %{#package}%

```bash
# 桌面端：vite build（base './'）→ tauri build（NSIS）→ 整理 release/
pnpm --dir apps/bieyuan-tauri build:tauri

# H5 演示站：产物 dist-h5，base /bieyuan-tauri-h5/
pnpm build:tauri:h5
# 构建并上传到 admin 站点子路径 /www/wwwroot/bieyuan-admin/bieyuan-tauri-h5
pnpm ship:tauri:h5
```

`build:tauri` 先以 `--mode production` 构建到 `dist/`（即 `frontendDist`），再 `tauri build` 出 NSIS 安装包，最后由 `scripts/package.mjs` 清空 `release/` 并按统一形状摆放产物。包配置固定简体中文、关闭语言选择器、按当前用户安装（`bundle.windows.nsis` 的 `installMode: currentUser`）。

产物结构与其他桌面端一致：

```
release/
├── win-unpacked/bieyuan.exe                  免安装可运行程序（取自 src-tauri/target/release）
└── bieyuan-<version>-tauri-Setup.exe         NSIS 安装包（由 tauri 的 *-setup.exe 重命名）
```

H5 形态用 `--mode h5` 构建，产物单独输出到 `dist-h5/`（不覆盖桌面端 `dist/`），基路径 `VITE_H5_BASE` 默认 `/bieyuan-tauri-h5/`；`ship:tauri:h5` 会重新构建并上传到 admin 站点同域子路径，不需要单独域名与 nginx 配置。`bundle.targets` 目前只有 `nsis`，macOS / Linux 需自行补充。
