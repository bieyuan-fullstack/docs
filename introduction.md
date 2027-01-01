# 简介 %{#introduction}%

<MasteringPiniaLink
  href="https://play.gumlet.io/embed/6b367b99ac5491fa4d2e7e9d"
  mp-link="https://www.bilibili.com/video/BV19i2YzSENr/?vd_source=8808d7384bb07b5d200d074c44f6ca73"
  title="莂源 · 契约驱动的 AI 原生全栈架构"
/>

**莂源 · 契约驱动的 AI 原生全栈架构**：一底座（契约工程底座）+ 双引擎（研发 AI / 业务 AI）+ 全链路治理

> 一叶知源，一契合验
> 草木萌发，活水长流

以 **OpenAPI 契约为唯一事实来源** 的多端电影平台，业务实例对齐豆瓣电影首页。

**莂**（bié），古时契约剖分合验之信物——大书中央，中破别之，双方各执其半，合则为信。以此命名，取"一份契约、各端剖分、履约合验"之意。英文名 **Bieyuan Full-Stack Architecture**，代码前缀 `bieyuan_`。

## 一、核心理念 %{#core-idea}%

以 `spec/` 下的 OpenAPI YAML 作为唯一事实来源（Single Source of Truth），前后端及所有客户端（Web、Electron、React Native、Flutter、UniApp、KMP(Kotlin+Swift)）的接口类型与客户端代码均从契约生成。人工只维护契约与业务实现，不手写接口类型，不手动同步前后端。

## 二、前后端融合 %{#fusion}%

莂源架构中的"融合"，不是把前端与后端代码塞进同一个文件，而是发生在**契约层**：前后端在实现上独立演进，在接口边界上由同一份机器可读的契约强制对齐。

**契约层** `spec/video/openapi/*.yaml` 是唯一事实来源，前后端共同评审；向下生成 **服务层**（Java Spring Cloud 微服务 + Node / Python / Go / PHP / Rust / .NET 多语言服务，openapi-generator 生成接口与 DTO，Controller 实现），向上为 **前端**（Vue3 Admin）与 **多端**（Electron、RN、Flutter、UniApp、KMP(Kotlin+Swift)）提供按需生成的契约客户端，字段语义全端一致。

```
契约层   spec/video/openapi/*.yaml — 唯一事实来源，前后端共同评审
   ↓ 生成 ↓
服务层   Java Spring Cloud 微服务（services/java）+ Node/Python/Go/PHP/Rust/.NET 多语言服务 · openapi-generator 生成接口与 DTO · Controller 实现
前端     Vue3 Admin · openapi-generator 生成 TS 客户端（generated/clients/ts，按需生成）· 页面走手写请求层
多端     Electron · RN · Flutter · UniApp · KMP(Kotlin+Swift) — 字段语义与契约一致，各自手写请求适配
```

| 效果 | 传统模式 | 契约融合后 |
| --- | --- | --- |
| 类型对齐 | 两端各自手写，靠人自觉保持一致 | 两端从同一份 YAML 生成，天然一致 |
| 变更传播 | 改字段 → 通知 → 手改 → 联调 | 改 spec → 重新生成 → 两端编译同时报错 |
| 多端一致 | N 个端 N 份定义 | 各端从同一 spec 生成（TS / Dart / Kotlin） |

融合不等于边界消失：服务侧依然要写业务逻辑、事务、鉴权；前端依然要写页面、交互、状态管理。契约负责"什么是对的"，各端负责"把它实现出来"。

## 三、传统开发模式 vs 契约驱动全栈式开发 %{#comparison}%

| 维度 | 传统开发模式 | 契约驱动全栈式开发 |
| --- | --- | --- |
| 接口定义载体 | Controller 代码 + 手写 Swagger 注解，容易漂移 | `spec/` 下的 OpenAPI YAML，唯一、机器可读 |
| 前后端对齐时机 | 联调阶段，问题暴露在后期 | 契约评审通过即对齐，可并行开发 |
| 类型一致性 | 人工维护 interface / DTO | 同源生成，编译期校验 |
| 变更传播 | 人工沟通，遗漏即事故 | 编译器强制执行，CI 检测漂移 |
| 文档状态 | 常与代码不同步 | 文档即契约，永远一致 |
| 多端消费 | 每端手写请求层和类型 | 一份 spec 生成多端类型 |
| 回归风险 | 运行时才暴露 | 风险左移到编译期 |
| 适用规模 | 单人项目、小团队 | 多团队、多端、接口频繁演进 |

契约模式不是银弹：它解决的是接口边界的一致性与协调成本，不减少业务实现工作量。契约本身设计草率，生成的只是一致但错误的代码。

## 四、业务域映射（豆瓣电影首页为例） %{#domains}%

| 首页区块 | 契约模块 | 微服务 | 关键接口 | 领域实体 | 前端页面 |
| --- | --- | --- | --- | --- | --- |
| 正在热映 / 即将上映 / 分类 Tab | `spec/movie`、`spec/tv` | `bieyuan-video`（:9210） | `GET /video/type/list`、`GET /video/info/list` | `VideoType`、`VideoInfo` | UniApp `pages/index/index`、Flutter `lib/pages/home_page.dart`、RN `src/views/(tabs)/home` |
| 影片详情 | `spec/movie` | `bieyuan-video`（:9210） | `GET /video/info/{vodId}` | `VideoInfo` | UniApp `pages/movie/detail.vue`、Flutter `lib/pages/movie_detail_page.dart`、RN `src/views/movie` |
| 年度榜单 | `spec/chart` | `bieyuan-chart`（:9203） | `GET /charts/now_playing`、`GET /charts/coming_soon`、`GET /charts/annual_{year}` | `ChartPage`、`ChartEntry` | 未实现 |
| 最受欢迎的影评 | `spec/review` | `bieyuan-review`（:9205） | `GET /reviews/best` | `Review`、`Author` | 未实现 |
| 用户想看 / 看过 | `spec/collection` | `bieyuan-collection`（:9207） | `GET /me/collections` | `CollectionItem` | 未实现 |

> 「领域实体」列是各服务 `domain` 包下的 Java 类，不是数据库表。视频域已接入 MySQL（`services/java/sql/by_video_demo.sql`，栏目分类 + 视频信息 + 250 条演示数据，表前缀 `by_`），`bieyuan-system` 亦已接入 MySQL/MyBatis；chart / review / collection 仍为内存 store（`ConcurrentHashMap` / `CopyOnWriteArrayList`），尚无业务表 DDL。各客户端（UniApp / Flutter / RN）与管理端子应用 `by-demo-video-management` 当前实际消费的是 `bieyuan-video` 的 `/video/*` 接口；chart / review / collection 契约与服务已就绪，页面尚未接入。

## 五、核心目录结构 %{#structure}%

```
apps/                                          ✅ 所有可独立运行的应用
├── bieyuan-admin/                             Vue3 + Vite 管理端
│   ├── by-demo-main/                          主应用（宿主）
│   └── by-demo-video-management/              子应用（wujie 微前端，视频管理）
├── bieyuan-electron/                          Electron 桌面端（复用 admin 页面）
├── bieyuan-reactnative/                       React Native（Expo）
├── bieyuan-flutter/                           Flutter（lib/api 由 dart 模板生成）
├── bieyuan-uniapp/                            UniApp 跨端（含 legacy-wechat 原小程序）
├── bieyuan-uniappx/                           UniApp X（uts，HBuilderX 5.41+）
├── bieyuan-harmony/                           HarmonyOS（ArkTS，DevEco Studio）
└── bieyuan-kmp/                               Kotlin Multiplatform（androidApp / iosApp / shared）

services/                                      ✅ 多语言服务端
├── java/                                      Spring Cloud 微服务（bieyuan-Cloud 结构，纯 Boot3 体系）
│   ├── bieyuan-gateway/                       网关 8080：路由前缀与各契约 servers.url 对齐
│   ├── bieyuan-auth/                          认证 9200（/login /captchaImage /getInfo /getRouters，RuoYi 风格）
│   ├── bieyuan-api/                           Feign 远程接口
│   ├── bieyuan-common/                        公共响应/工具
│   ├── bieyuan-modules/
│   │   ├── bieyuan-system/                    9206 用户/角色/菜单（接入 MySQL/MyBatis，RuoYi 风格）
│   │   ├── bieyuan-video/                     9210 视频管理 Demo（栏目分类 + 视频信息，表前缀 by_）
│   │   ├── bieyuan-chart/                     9203 榜单（内存 store）
│   │   ├── bieyuan-review/                    9205 影评（内存 store）
│   │   └── bieyuan-collection/                9207 想看/看过（内存 store）
│   ├── bieyuan-visual/
│   └── sql/                                   ry_*.sql 系统表 + by_video_demo.sql 视频演示数据
├── python/                                    Python 服务端（uv workspace，Python 3.15）
│   ├── pyproject.toml                         uv workspace 根（统一管理依赖与成员）
│   ├── shared/bieyuan_contract/               纯 Python 共享契约模型与校验工具
│   ├── bieyuan-report/                        Django + DRF 报表后台（config/settings、core、apps、tests）
│   └── bieyuan-ai-agent/                      FastAPI AI Agent（app/main.py、app/api、app/core、tests）
├── go/                                        Go 服务端（Gin，预留骨架）
├── node/                                      Node 服务端（NestJS，预留骨架）
├── php/                                       PHP 服务端（Laravel，预留骨架）
├── rust/                                      Rust 服务端（Axum，高性能 / 边缘服务，预留骨架）
└── dotnet/                                    .NET 服务端（ASP.NET Core .NET 8，bieyuan-admin 骨架）
```

> `services/` 下禁止混入 RuoYi-Vue 单体源码/旧模块（如 `ruoyi-modules`）；业务实现参考若依但不引入其代码。

## 六、各端契约消费方式 %{#consumption}%

| 端 | 方式 |
| --- | --- |
| Spring Cloud 服务 | `openapi-generator-maven-plugin` 从 `spec/` 生成接口与 DTO，Controller 实现生成的接口，契约变更后 Java 编译立即报错 |
| Python 服务 | 通过 uv workspace 依赖 `shared/bieyuan_contract`（包名 `bieyuan-contract`），共享契约模型与校验工具，不重复手写 DTO |
| 其他多语言服务 | Node / Go / PHP / Rust / .NET 沿用同一原则：从 `spec/` 生成或共享类型，不手写第二份接口定义 |
| Vue3 Web / Electron / UniApp | 契约真源为 `spec/video/openapi/`；需要强类型客户端时用 `scripts/gen-frontend.sh` 生成到 `generated/clients/ts`，当前运行实现仍是手写请求封装 |
| React Native | 同样按 `spec/` 手写类型与请求层（fetch / axios），不依赖额外的共享 TS 包 |
| Flutter | `openapi-generator` 的 Dart 模板输出到 `generated/clients/flutter`，`lib` 下仍是手写模型与客户端 |
| Kotlin Multiplatform | Kotlin 模板输出到 `generated/clients/kotlin`，`shared` 仍手写网络层与模型，Android / iOS / Web 宿主复用 |
| 公共护栏 | `redocly` 做契约 lint，CI 检测生成物漂移，不一致即流水线失败 |

## 七、自动化 AI 测试 %{#ai-test}%

AI 测试的定位：**以契约为真值基准，把测试生成从手工劳动变成可审查的流水线工序**。AI 负责产能，契约负责正确性，人负责对不确定的部分做出裁决。

AI 生成的测试存在"假通过"风险（覆盖率高但断言空洞、oracle 幻觉）。契约恰好提供 AI 缺失的东西：一份机器可读的、经过评审的"正确答案"。

**四层测试体系中 AI 的分工**：

| 层级 | AI 的角色 | 契约如何参与 | 人做什么 |
| --- | --- | --- | --- |
| 契约层 | 不适用（人维护） | `redocly lint` + `oasdiff` 破坏性变更检测 | 评审契约变更 |
| 服务端 | 从 spec 生成契约一致性测试和单测草稿 | `swagger-request-validator` 用 spec 校验响应 | 审查断言覆盖，补边界场景 |
| 前端 | 从 spec + 组件描述生成组件测试和 E2E | 契约生成的 mock 与接口定义同源 | 剔除"假通过"场景 |
| 端到端 | 从用户故事 + 契约生成 Playwright 场景 | `operationId` 和状态码作为断言锚点 | 抽检高风险流程 |

**质量门禁（三道）**：

1. **契约一致性** — 断言必须以 spec 中的 Schema / 状态码 / operationId 为依据，偏离即拒绝合入。
2. **断言强度** — 只调用不断言、变异测试得分低于阈值（参考 0.79）的标记为弱断言，要求补充。
3. **人审裁决** — 高风险路径（支付、权限、数据删除）必须指定人员签字，未签字不可合入。

工作流：改 `spec/` → AI 生成测试草稿（落在 `apps/*/ai-tests/`）→ 质量门禁过滤 → 人审高风险用例 → 移入正式测试目录，CI 全量运行。**契约驱动、AI 加速、人兜底**。

## 八、自动化 AI 部署 %{#ai-deploy}%

AI 部署回答的是"敢不敢发"。前提是 **AI 的自主性被约束在明确的治理边界内**——没有边界的 AI 部署，加速的是事故，不是交付。

**契约是 AI 部署的"运行边界"**：部署流水线从 `spec/` 的 diff 中推导哪些服务需要重新部署、哪些端需要重新打包、是否存在破坏性变更。契约变更本身，就是部署计划的起点。

**部署 Agent 分层（自主权随风险升高而递减）**：

| 层级 | AI 做什么 | 自主程度 |
| --- | --- | --- |
| 变更分析 | 读 spec diff，识别受影响服务/客户端，标记破坏性变更 | 全自主 |
| 部署计划 | 生成部署顺序、金丝雀策略、回滚预案与影响报告 | 全自主，计划需人审 |
| 执行与观察 | staging 金丝雀发布，监控指标越界自动回滚 | 有界自主（金丝雀窗口内） |
| 生产发布 | 生成发布建议与证据链 | 仅建议，**人执行最终批准** |

**部署门禁（四道）**：契约漂移（spec 与生成物/运行时契约一致）、策略合规（OPA / Kyverno）、金丝雀阈值（错误率 / P99 / 契约测试通过率）、人审签字（生产发布、数据迁移、权限变更）。

多端部署：AI 从契约 diff 判断"哪些端需要重新构建"，生成各端流水线配置（Electron 三平台 / RN Android+iOS / Flutter / UniApp），产物就绪后协调发布顺序，最终以 GitOps（Argo CD / Kargo）作为执行与审计层。

## 九、后端多语言开发功能 %{#multilang}%

后端不绑定单一语言：所有服务按 `services/<语言>/<服务名>/` 分目录组织，对外统一由网关（8080）按路径前缀路由，对内各自独立进程与端口；本地启动与远程部署都由 `scripts/deploy.mjs` 统一编排。同一份 `spec/` 契约仍然是唯一事实来源，语言只是实现手段。

### 9.1 支持的语言与约定

| 语言 | 目录 | 技术栈 | 构建 | 启动 | 端口示例 |
| --- | --- | --- | --- | --- | --- |
| `java` | `services/java/` | Spring Boot 3.2.10 + Spring Cloud Alibaba（JDK 17） | `mvn package` | `java -jar target/bieyuan-<name>-1.0.0.jar` | gateway 8080、auth 9200、system 9206、chart 9203、review 9205、collection 9207、video 9210 |
| `node` | `services/node/` | NestJS | `pnpm build` | `node dist/main.js` | 示例 `web` 9211 |
| `python` | `services/python/` | uv workspace：Django + DRF / FastAPI（Python 3.15） | `python -m compileall ...` | `gunicorn config.wsgi:application` / `uvicorn app.main:app` | `bieyuan-report` 9210、`bieyuan-ai-agent` 9216 |
| `go` | `services/go/` | Gin | `go build -o bin/<name> .` | `./bin/<name>` | 示例 `core` 9212 |
| `php` | `services/php/` | Laravel | `composer install --no-dev --optimize-autoloader` | `php artisan serve` | 示例 `admin` 9213 |
| `rust` | `services/rust/` | Axum（仅高性能/边缘服务） | `cargo build --release` | `./target/release/<name>` | 示例 `edge` 9214 |
| `dotnet` | `services/dotnet/` | ASP.NET Core（.NET 8） | `dotnet publish -c Release -o out` | `dotnet out/<dll>` | `bieyuan-admin` 9217 |

当前落地情况：Java 已运行完整微服务；Python 已有 `bieyuan-report`（Django + DRF 报表后台）、`bieyuan-ai-agent`（FastAPI AI Agent）与 `shared/bieyuan_contract`（纯 Python 共享契约模型）；Node / Go / PHP / Rust / .NET 目录已预留骨架，按需在 `serviceDefs` 中声明后即可接入。

### 9.2 契约驱动

- Java 服务由 `openapi-generator-maven-plugin` 从 `spec/<module>/openapi/*.yaml` 生成接口与 DTO（`./scripts/gen-backend.sh`），Controller 实现生成接口，契约变更后编译期即报错。
- Python 服务通过 uv workspace 依赖 `shared/bieyuan_contract`（包名 `bieyuan-contract`），共享契约模型与校验工具，不重复手写 DTO。
- 其他语言接入时沿用同一原则：从 `spec/` 生成或共享类型，不手写第二份接口定义。

### 9.3 新增一个多语言服务

1. **建目录**：按约定放在 `services/<语言>/<服务名>/`（如 `services/node/bieyuan-web/`）。
2. **声明服务**：在 `deploy/bt/deploy.config.js` 的 `serviceDefs` 中登记（模板见 `deploy.config.example.js`），配置 `type`、`port`、`build`、`install`、`start`、`artifact`、`upload` 等。
3. **端口与路由**：分配独立端口（避开 8080 与 9200-9217 已占用段），在网关配置对应前缀路由，保证前端/多端通过 8080 访问。
4. **本地开发**：

   ```bash
   pnpm dev:be:dev python                        # 启动全部 Python 服务
   pnpm dev:be:dev python bieyuan-report         # 只启动指定服务
   pnpm dev:be:dev node                          # Node（go / php / rust / dotnet 同理）
   ```

5. **远程部署**：

   ```bash
   pnpm ship:be:prod python bieyuan-report       # 只部署某个多语言服务
   pnpm ship:be:prod python                      # 部署该语言下全部服务
   SKIP_BUILD=1 pnpm ship:be:prod node           # 跳过构建，直接用已有产物
   ```

### 9.4 注意事项

- 命令必须显式带语言参数（`java / node / python / go / php / rust / dotnet`），只传服务名会报错；`all` 仅用于 `fe|be|all` 混搭段。
- 新增服务需同步在 `deploy.config.js` 的 `services` 或 `serviceDefs` 中声明，否则不会参与全量部署。
- 远端服务器需准备对应运行时（Node / Python / PHP / .NET Runtime 等；Go / Rust 上传编译产物即可）。
- `services/` 下禁止混入 RuoYi-Vue 单体源码（如 `ruoyi-modules`），业务实现"参考若依"但不引入其代码。
- 桌面端与 App 不走 `ship` 部署，保持各自打包方式。

## 十、快速开始 %{#quick-start}%

```bash
# 1. 启动基础设施（Nacos / Redis；MySQL 使用环境变量指向的数据库）
docker compose up -d

# 2. 安装前端依赖（只装管理端及其依赖）
pnpm install --filter "by-demo-main..." --filter "by-demo-video-management..."

# 3. 后端契约生成（Java 接口与 DTO）
./scripts/gen-backend.sh

# 4. 前端与多端契约生成（TS / dart / kotlin → generated/clients）
./scripts/gen-frontend.sh

# 5. 启动 Web 主应用（宿主，默认端口 5173）
pnpm dev:m
```

数据库连接通过环境变量注入（`MYSQL_HOST / MYSQL_PORT / MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD`），使用本地 `.env` 配置，地址与密码不写入仓库。默认管理员账号 `admin`，密码在初始化数据库时自行设置。更详细的环境要求与常用命令见 [开始使用](/getting-started.html)。

## 十一、前端与后端文档导航 %{#docs-map}%

前端与后端分开维护文档：前端按 `apps/` 下各语言脚手架分页，后端按 `services/<语言>/` 分页。下表给出每端的组件体系、构建打包、测试与部署入口，组件属性、事件、方法与请求 API 的完整说明见对应页面。

### 11.1 前端各语言脚手架

| 应用 | 技术栈 | 组件体系与 API | 详细文档 |
| --- | --- | --- | --- |
| Vue3 管理端（宿主 + 子应用） | Vue3 + Vite 6 + Element Plus + vxe-table | `by-ui` 的 71 个 `by-*` 组件（`by-search` / `by-table` / `by-pager` / `by-modal` / `by-icon` / `by-tree` 等）+ `src/components` 本地组件；请求层 `utils/request.ts` | [Vue3 管理端](/frontend/admin.html) |
| Electron 桌面端 | Electron 33（复用管理端页面） | 组件与管理端一致；原生能力经 preload 暴露为 `window.desktopApi.*` | [Electron 桌面端](/frontend/desktop.html) |
| React Native 移动端 | React Native 0.74 + Expo 51 | RN 原生组件（`View` / `Text` / `Image` / `FlatList` / `Pressable`）；`src/api/client.ts` 暴露 `api.*` 请求方法 | [React Native 移动端](/frontend/react-native.html) |
| Flutter 端 | Flutter 3.4+ | Material Widget（`Scaffold` / `AppBar` / `ListView`）；`lib/api` 为生成的 API 客户端 | [Flutter 端](/frontend/flutter.html) |
| UniApp 跨端 | UniApp（Vue3 语法） | 小程序标签（`view` / `text` / `image`）+ `uni.*` API；`src/api/index.ts` 请求封装 | [UniApp 跨端](/frontend/uniapp.html) |
| KMP 端 | Kotlin Multiplatform | `shared` 共享契约模型与网络层；UI 由 Android / iOS 宿主各自实现 | [KMP 端](/frontend/kmp.html) |

### 11.2 后端各语言

| 语言 | 构建打包 | 测试 | 部署 | 详细文档 |
| --- | --- | --- | --- | --- |
| Java | `mvn clean package`，产物 `target/bieyuan-<name>-1.0.0.jar` | `mvn test`；当前主要依靠契约编译期校验 | `pnpm ship:be:prod java [服务名]` | [Java（Spring Cloud）](/backend/java.html) |
| Python | `uv sync` + `python -m compileall` | `manage.py test` / `uv run pytest` | `pnpm ship:be:prod python [服务名]` | [Python（Django + FastAPI）](/backend/python.html) |
| Node | `pnpm build`，产物 `dist/` | `pnpm test` / `pnpm test:e2e` | `pnpm ship:be:prod node [服务名]` | [Node（NestJS）](/backend/node.html) |
| Go | `go build -o bin/<name> .` | `go test ./...` / `go vet ./...` | `pnpm ship:be:prod go [服务名]` | [Go（Gin）](/backend/go.html) |
| PHP | `composer install --no-dev --optimize-autoloader` | `php artisan test` | `pnpm ship:be:prod php [服务名]` | [PHP（Laravel）](/backend/php.html) |
| Rust | `cargo build --release` | `cargo test` / `cargo clippy` | `pnpm ship:be:prod rust [服务名]` | [Rust（Axum）](/backend/rust.html) |
| .NET | `dotnet publish -c Release -o out` | `dotnet test` | `pnpm ship:be:prod dotnet [服务名]` | [.NET（ASP.NET Core）](/backend/dotnet.html) |

> 后端所有服务的本地启动与远程部署统一由 `scripts/deploy.mjs` 编排（`pnpm dev:be:*` / `pnpm ship:be:*`）；桌面端与 App 不走 `ship`，按各自平台打包。前端总览见 [前端](/frontend/index.html)，后端总览见 [后端](/backend/index.html)。

## 十二、图例说明 %{#legend}%

### 12.1 符号约定

| 符号 | 含义 | 说明 |
| --- | --- | --- |
| ✅ | 人工编辑 | 由开发者手工维护的文件或模块，如业务 Controller / Service、页面、部署配置 |
| ❌ | 自动生成 | 由契约生成，禁止手改（如 `src/api/`、`generated/clients/`），重新生成会直接覆盖 |
| ★ | 新增模块 | 相对若依底座新增的契约模块或业务服务（如 video / chart / review / collection） |
| 🤖 | AI 生成 / AI 门禁 | AI 生成的测试草稿、部署计划，或 AI 测试质量门禁与部署门禁 |
| 📜 | 契约层 | `spec/` 下的 OpenAPI YAML，唯一事实来源 |
| ☕ | 服务层 | `services/` 下的多语言后端服务，由网关 8080 统一路由 |
| 🖥️ | 应用层 | `apps/` 下的多端应用（Web / Electron / RN / Flutter / UniApp / KMP(Kotlin+Swift)） |

### 12.2 文档与目录约定

| 约定 | 说明 |
| --- | --- |
| 契约路径 | `spec/{module}/openapi/*.yaml`，按业务模块拆分，前后端共同评审 |
| 服务目录 | `services/<语言>/<服务名>/`，语言取 `java / node / python / go / php / rust / dotnet` |
| 端口规划 | 网关 8080；Java 业务服务 9200-9210（auth 9200 / chart 9203 / review 9205 / system 9206 / collection 9207 / video 9210）；Python / Node / Go / PHP / Rust / .NET 示例端口 9211-9217 |
| 部署入口 | `pnpm ship:fe:*` 部署前端，`pnpm ship:be:* <语言> [服务名]` 部署后端；桌面端与 App 不走 ship 部署 |
| 变更流程 | 改 `spec/` → 重新生成 → 编译期报错 → 按错误适配 → CI 校验生成物漂移 |

---

> **底座来源声明**：本项目前端基于 **若依（RuoYi）** 系列开源框架二次开发，后端微服务底座同样源自 **若依（RuoYi）** 开源项目，遵循其原开源协议（详见对应官网/仓库 LICENSE）。在此向原作者致谢。本项目在其基础上重构为契约驱动架构，与原项目的差异部分版权归本项目所有。
