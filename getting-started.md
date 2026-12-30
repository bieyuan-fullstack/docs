# 开始使用 %{#jianyi}%

莂源是面向多语言多端 Monorepo 的契约驱动全栈交付体系：`spec/` 中的 OpenAPI 契约是唯一事实来源，`apps/` 存放多端应用，`services/` 按语言组织多语言服务端，`packages/` 为跨应用共享包。

## 环境要求 %{#requirements}%

- 系统：Windows 11 / macOS（Apple Silicon 推荐），16G 内存以上
- 编辑器：VS Code 或 WebStorm
- 浏览器：Chrome / Edge 99+

**必备软件**

- Git
- Node.js 20 以上 + pnpm
- JDK 17 + Maven 3.9+（Java 微服务）
- Docker（启动 Nacos / Redis）
- MySQL 8（本地或远程库均可）

**可选运行时（按需，多语言服务使用）**

- Python 3.15 + uv（`services/python`：Django + DRF / FastAPI）
- Go（`services/go`：Gin）
- PHP + Composer（`services/php`：Laravel）
- Rust + Cargo（`services/rust`：Axum）
- .NET 8 SDK（`services/dotnet`：ASP.NET Core）

**VS Code 推荐插件**

- Vue - Official（必须）
- ESLint（必须）
- Stylelint（必须）
- Auto Import（必须）
- Auto Close Tag / Auto Rename Tag（推荐）
- Import Cost / Git History（可选）

## 仓库结构速览 %{#repo-overview}%

```
apps/          多端应用：bieyuan-admin（by-demo-main 宿主 + by-demo-video-management 子应用）
               bieyuan-electron / bieyuan-reactnative / bieyuan-flutter / bieyuan-uniapp / bieyuan-uniappx / bieyuan-harmony / bieyuan-kmp
services/      多语言服务端：java（Spring Cloud）/ python / go / node / php / rust / dotnet
packages/      共享包：by-ui（组件库）/ by-core（核心逻辑）/ by-build（构建插件）
spec/          OpenAPI 契约：chart / collection / movie / review / tv / _shared
deploy/        部署配置：bt（宝塔一键部署模板与脚本）
scripts/       契约生成与部署编排：gen-backend.sh / gen-frontend.sh / deploy.mjs
```

## 快速开始 %{#quick-start}%

```bash
# 1. 克隆仓库
git clone https://github.com/bieyuan-fullstack/bieyuan.git
cd bieyuan

# 2. 启动基础设施（Nacos / Redis；MySQL 使用环境变量指向的数据库）
docker compose up -d

# 3. 安装前端依赖（只装管理端及其依赖，避免 uniapp 等非 npm 版本导致失败）
pnpm install --filter "by-demo-main..." --filter "by-demo-video-management..."

# 4. 后端契约生成（Java 接口与 DTO）
./scripts/gen-backend.sh

# 5. 前端与多端契约生成（orval / dart / kotlin）
./scripts/gen-frontend.sh

# 6. 启动 Web 主应用（宿主，默认端口 5173）
pnpm dev:m
```

启动后访问 `http://localhost:5173`，默认管理员账号 `admin`，密码以你初始化数据库时设置为准。

:::tip
数据库连接通过环境变量注入：`MYSQL_HOST / MYSQL_PORT / MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD`，使用本地 `.env` 配置，地址与密码不写入仓库。
:::

## 前端多端应用 %{#frontend}%

前端统一放在 `apps/` 下，管理端采用 wujie 微前端架构，共享组件与逻辑抽到 `packages/`，接口类型由 orval 从 `spec/` 契约生成。

| 应用 | 目录 | 技术栈 | 说明 |
| --- | --- | --- | --- |
| 管理端宿主 | `apps/bieyuan-admin/by-demo-main/` | Vue3 + Vite + Pinia + TS + Element Plus | 路由、布局、系统管理页面，默认开发端口 5173 |
| 管理端子应用 | `apps/bieyuan-admin/by-demo-video-management/` | Vue3 + wujie | 视频管理子应用，部署到 `/by-demo-video-management/` |
| 桌面端 | `apps/bieyuan-electron/` | Electron 33 | 复用 admin 页面，入口 `src-electron/main.js` |
| 移动端 | `apps/bieyuan-reactnative/` | React Native 0.74 + Expo 51 | 引用共享契约类型，支持 Android / iOS |
| Flutter 端 | `apps/bieyuan-flutter/` | Flutter 3.4+ | `lib/api` 由 openapi-generator 的 dart-dio 模板生成 |
| 跨端 / 小程序 | `apps/bieyuan-uniapp/` | UniApp（Vue3 语法） | 可编译为微信小程序 / H5 / App，含 `legacy-wechat` 原小程序 |
| UniApp X | `apps/bieyuan-uniappx/` | UniApp X（uts） | 用 HBuilderX 5.41+ 运行与发行 |
| HarmonyOS | `apps/bieyuan-harmony/` | ArkTS | DevEco Studio 打开 `apps/bieyuan-harmony` 运行 |
| KMP 端 | `apps/bieyuan-kmp/` | Kotlin Multiplatform | `androidApp / iosApp / shared`，共享网络层 |

**共享包** `packages/`：

- `by-ui`：组件库（71 个 `by-*` 组件、5 套布局、暗黑主题）
- `by-core`：核心逻辑（config / store / i18n / hooks / utils / types）
- `by-build`：构建与插件封装（unplugin 自动注册、pwa-stub 等）

各应用的目录、组件使用方法与 API 见 [前端文档](/frontend/index.html)。

```bash
# 管理端开发
pnpm dev:m          # 只启动宿主 by-demo-main（http://localhost:5173）
pnpm dev:pm         # 只启动子应用 by-demo-video-management
pnpm dev:all        # 同时启动宿主与子应用

# 管理端构建
pnpm build:m:pro    # 宿主生产构建，产物 dist/by-demo-main/
pnpm build:pm:pro   # 子应用生产构建

# 其他端（各自目录内执行）
pnpm --dir apps/bieyuan-electron dev            # Electron 桌面端
pnpm --dir apps/bieyuan-reactnative start       # React Native（Expo）
cd apps/bieyuan-uniapp && pnpm dev:mp-weixin    # UniApp 微信小程序
cd apps/bieyuan-flutter && flutter run          # Flutter
```

:::tip
前端开发使用 `VITE_APP_BASE_URL` 指定后端网关地址，使用 `VITE_APP_WUJIE_HOST` 指定无界模块调用地址（仅开发环境有效），两者都配置在对应应用的 `.env.development` 中。
:::

## 启动后端服务 %{#backend}%

后端命令必须显式带语言参数（`java / node / python / go / php / rust / dotnet`），只传服务名会报错：

```bash
# Java：本地 Redis/Nacos + 全部 Java 微服务
pnpm dev:be:dev java

# Java：只启动核心三项
pnpm dev:be:dev java system auth gateway

# Python：启动全部或指定服务
pnpm dev:be:dev python
pnpm dev:be:dev python bieyuan-report

# 其他语言同理
pnpm dev:be:dev node
pnpm dev:be:dev go
```

## 多语言服务栈 %{#multilang}%

| 语言 | 目录 | 技术栈 | 构建 | 启动 | 端口示例 |
| --- | --- | --- | --- | --- | --- |
| java | `services/java/` | Spring Boot 3.2.10 + Spring Cloud Alibaba（JDK 17） | `mvn package` | `java -jar target/bieyuan-<name>-1.0.0.jar` | gateway 8080、auth 9200、system 9206、chart 9203、review 9205、collection 9207、video 9210 |
| node | `services/node/` | NestJS | `pnpm build` | `node dist/main.js` | 示例 web 9211 |
| python | `services/python/` | uv workspace：Django + DRF / FastAPI | `python -m compileall ...` | `gunicorn config.wsgi:application` / `uvicorn app.main:app` | bieyuan-report 9210、bieyuan-ai-agent 9216 |
| go | `services/go/` | Gin | `go build -o bin/<name> .` | `./bin/<name>` | 示例 core 9212 |
| php | `services/php/` | Laravel | `composer install --no-dev --optimize-autoloader` | `php artisan serve` | 示例 admin 9213 |
| rust | `services/rust/` | Axum（高性能 / 边缘服务） | `cargo build --release` | `./target/release/<name>` | 示例 edge 9214 |
| dotnet | `services/dotnet/` | ASP.NET Core（.NET 8） | `dotnet publish -c Release -o out` | `dotnet out/<dll>` | bieyuan-admin 9217 |

所有服务对外统一由网关（8080）按路径前缀路由，对内各自独立进程与端口；本地启动与远程部署都由 `scripts/deploy.mjs` 统一编排。当前 Java 已运行完整微服务，Python 已落地 `bieyuan-report`、`bieyuan-ai-agent` 与共享契约包 `shared/bieyuan_contract`，Node / Go / PHP / Rust / .NET 目录已预留骨架。

各语言的构建打包、测试与部署细节见 [后端文档](/backend/index.html)。

## 常用命令 %{#commands}%

```bash
# 前端开发
pnpm dev:m          # 只启动宿主 by-demo-main
pnpm dev:pm         # 只启动子应用 by-demo-video-management
pnpm dev:all        # 同时启动宿主与子应用

# 前端构建
pnpm build:m:pro    # 宿主生产构建
pnpm build:pm:pro   # 子应用生产构建
pnpm type-check     # 全仓类型检查
pnpm lint           # 全仓代码检查

# 部署（需先配置 deploy/bt/deploy.config.js，模板见 deploy.config.example.js）
pnpm ship:fe:prod                       # 全部前端（先子应用后宿主）
pnpm ship:be:prod java                  # 生产环境全部 Java 服务
pnpm ship:be:prod python bieyuan-report # 只部署指定多语言服务
```

:::tip
本地调试微前端子应用时，在 `apps/bieyuan-admin/by-demo-main/.env.development` 中配置：

```bash
VITE_APP_BASE_URL = 'http://localhost:8080'   # 后端网关地址
VITE_APP_WUJIE_HOST = 'http://localhost:5173' # 无界模块调用地址（仅开发环境有效）
```
:::

## 注意事项 %{#notes}%

- `deploy/bt/deploy.config.js`、`env.sh`、`jars/`、`artifacts/` 已 gitignore，凭据严禁入库
- Windows PowerShell 5 下 JVM / Maven 的 `-D` 参数需加引号，且不支持 `&&`
- 网关路由改动后需重新 `mvn package` 并重启服务
- `services/` 下禁止混入 RuoYi-Vue 单体源码，业务实现参考若依但不引入其代码
- 新增非 Java 服务需在 `deploy/bt/deploy.config.js` 的 `serviceDefs` 中声明类型、端口、build / start 等
