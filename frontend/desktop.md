# Electron 桌面端 %{#desktop}%

桌面端位于 `apps/bieyuan-electron/`，定位是给管理端套一层 Electron 外壳，页面与组件直接复用 `by-demo-main`，不重复实现业务界面。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| Electron 版本 | 33，打包用 electron-builder 26（Windows NSIS 安装包） |
| 运行方式 | 主进程单实例锁，外链统一交给系统浏览器打开 |
| 页面载体 | 开发加载宿主 dev server（`ELECTRON_RENDERER_URL`，即管理端 `by-demo-main`）；生产加载管理端 electron 模式的构建产物 |
| 主题 | 跟随管理端的暗黑 / 浅色主题变量，不做第二套样式 |
| 接口契约 | 与管理端一致：统一响应 envelope + 契约生成类型，不手写第二份接口定义 |
| 部署方式 | 不走 `ship` 流程，安装包输出到 `release/` |

壳工程已可直接运行与打包，目前只配置了 Windows 目标，macOS / Linux 的 target 尚未声明。

## 目录 %{#structure}%

工程按职责分层，不是按页面复制一套（只列一级目录，子目录与文件按层归并）：

```
bieyuan-electron/
├── src-electron/        主进程与预加载：窗口、单实例锁、外链拦截、受控原生 API
├── src/                 渲染层：复用管理端页面、路由与组件库，不含业务实现
└── 构建与打包配置        应用标识、图标、安装包目标与产物目录
```

主进程按环境切换加载来源，其余是常规窗口配置：

```js
// 主进程（节选）
const rendererUrl = process.env.ELECTRON_RENDERER_URL
if (rendererUrl) {
  mainWindow.loadURL(rendererUrl)
} else {
  mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
}
```

## 运行 %{#run}%

```bash
# 开发：并行启动宿主 dev server（5173）并用 wait-on 等待后打开 Electron 窗口
pnpm --dir apps/bieyuan-electron dev

# 生产模式：先用 electron 模式构建管理端，再启动 Electron
pnpm --dir apps/bieyuan-electron start
```

`dev` 脚本通过 `concurrently` 同时执行宿主 dev server 与 `electron .`；`start` 脚本先构建管理端 electron 模式产物，再启动窗口。

## 组件使用方法 %{#components}%

桌面端不维护独立组件库，组件使用方式与管理端完全一致：

- 页面直接复用管理端的 `views/` 与 `packages/by-ui` 的 `by-*` 组件；
- 组件自动注册、`setupBy` 初始化、`by-search` / `by-table` / `by-modal` 等 API 见 [组件级别](/frontend/admin/index.html)；
- 若在桌面壳内新增原生能力（窗口控制、本地文件、托盘），通过预加载脚本暴露受控 API，页面侧只调用白名单方法，避免直接开启 `nodeIntegration`。

## API 与请求 %{#api}%

- 页面层复用管理端的请求封装，网关地址同样由 `VITE_APP_BY_BASE_API` / `VITE_APP_BASE_URL` 控制；
- 桌面端没有 Vite 开发代理，若以 `file://` 或 `app://` 加载页面，需要把网关地址配成完整域名（如 `http://localhost:8080`），并确认后端 CORS 允许该来源；
- 响应体按统一 envelope 解析（`code` / `msg` / `data`），错误提示走同一套拦截器；
- 接口契约的唯一真源是 `spec/video/openapi/`，需要强类型客户端时用 `scripts/gen-frontend.sh` 生成到 `generated/clients/ts`（不入库），管理端默认仍用手写请求封装 + 同源字段映射。

## 打包与发布 %{#package}%

安装包由 builder 配置驱动（应用标识 `cc.bieyuan.desktop`、产品名「莂源」、Windows NSIS x64、产物输出 `release/`）：

```bash
# 清理 release/ → electron 模式构建管理端 → electron-builder 打包
pnpm --dir apps/bieyuan-electron build:e

# 只构建管理端页面（electron 模式）或 Web 产物
pnpm --dir apps/bieyuan-electron build
pnpm --dir apps/bieyuan-electron build:web
```

产物版本走 `package.json` 的 `version`，发布不经过 `pnpm ship:be:*` / `ship:fe:*`；macOS / Linux 目标需在 builder 配置中自行补充。
