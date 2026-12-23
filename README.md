<p align="center">
  <img alt="莂源 logo" src="https://www.bieyuan.cc/logo.svg" width="160">
</p>

<p align="center">
  <a href="./README.md">简体中文</a> · <a href="./README_EN.md">English</a>
</p>

<h1 align="center">莂源 · 面向多语言多端 Monorepo 的契约驱动全栈交付体系</h1>

<h3 align="center">一叶知源，一契合验</h3>
<h3 align="center">草木萌发，活水长流</h3>

> 以 **OpenAPI 契约为唯一事实来源** 的多端电影平台，业务实例对齐豆瓣电影首页。
>
> **莂**（bié），古时契约剖分合验之信物——大书中央，中破别之，双方各执其半，合则为信。以此命名，取"一份契约、各端剖分、履约合验"之意。英文名 **Bieyuan Full-Stack Architecture**，代码前缀 `bieyuan_`。

## 一、核心理念

以 `spec/` 下的 OpenAPI YAML 作为唯一事实来源（Single Source of Truth），前后端及所有客户端（Web、Electron、React Native、Flutter、UniApp、KMP）的接口类型与客户端代码均从契约生成。人工只维护契约与业务实现，不手写接口类型，不手动同步前后端。

```
spec/{module}/openapi/*.yaml
  → openapi-generator（服务层）
  + orval / dart / kotlin 生成（前端与多端）
  → 编译期类型校验
```

## 架构流程图

```mermaid
flowchart TB
    SPEC{{"📜 契约层 spec/<br/>OpenAPI YAML · 唯一事实源 · 人工维护"}}

    subgraph GEN["⚙️ 契约生成层"]
        direction LR
        GJ["openapi-generator<br/>Java 接口 + DTO"]
        GP["bieyuan-contract<br/>Python 共享契约模型"]
        GT["orval<br/>vue-query + TS 类型"]
        GD["Dart 模板<br/>Flutter 客户端"]
        GK["Kotlin 模板<br/>KMP 共享层"]
    end

    subgraph SVC["☕ 服务层 services/ · 多语言服务端"]
        direction LR
        GW["bieyuan-gateway<br/>:8080 统一路由"]
        JAV["java · Spring Cloud<br/>auth :9200 / system :9206<br/>movie :9202 / tv :9204 / chart :9203<br/>review :9205 / collection :9207"]
        PY["python · uv workspace<br/>Django + DRF / FastAPI<br/>bieyuan-report :9210 / ai-agent :9216"]
        NODE["node · NestJS<br/>示例 web :9211"]
        GO["go · Gin<br/>示例 core :9212"]
        PHP["php · Laravel<br/>示例 admin :9213"]
        RUST["rust · Axum<br/>示例 edge :9214"]
        DOTNET["dotnet · ASP.NET Core<br/>bieyuan-admin :9217"]
        ORCH["scripts/deploy.mjs<br/>本地启动 / 远程部署编排"]
    end

    subgraph APP["🖥️ 应用层 apps/ · 多端统一"]
        direction LR
        ADM["Vue3 管理端<br/>+ Electron 桌面"]
        MOB["React Native / UniApp"]
        XPL["Flutter / KMP"]
    end

    subgraph GATE["🤖 AI 测试与部署门禁"]
        direction LR
        T["契约一致性 + 断言强度<br/>+ 人工高风险裁定"]
        D["Canary 灰度<br/>+ 自动回滚"]
    end

    SHIP(["🚀 生产发布 · 人工签核"])

    SPEC ==>|"契约审查"| GEN
    GJ --> JAV
    GP --> PY
    SPEC -.->|"同一份契约"| NODE
    SPEC -.->|"同一份契约"| GO
    SPEC -.->|"同一份契约"| PHP
    SPEC -.->|"同一份契约"| RUST
    SPEC -.->|"同一份契约"| DOTNET
    GW --> JAV
    GW --> PY
    GW --> NODE
    GW --> GO
    GW --> PHP
    GW --> RUST
    GW --> DOTNET
    ORCH -.->|"构建 / 启动 / 健康检查"| GW
    GT --> ADM
    GT -.-> MOB
    GD --> XPL
    GK --> XPL
    SVC ==>|"REST · 网关路由"| APP
    APP ==> T
    T --> D
    D ==> SHIP

    style SPEC fill:#eaf6e0,stroke:#27876c,stroke-width:2px,color:#27876c
    style SHIP fill:#27876c,stroke:#27876c,color:#ffffff
    style GEN fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style SVC fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style APP fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style GATE fill:#faf6ea,stroke:#d4a855,stroke-dasharray: 6 4
```

> **图例**：绿色实线主链路 = 契约 → 生成 → 服务/应用 → 门禁 → 发布；虚线分组 = 各层边界；金色 = AI 门禁层；深绿终点 = 人工签核后发布。多语言服务端统一由网关 8080 路由，Java / Python / Node / Go / PHP / Rust / .NET 共用同一份契约，本地启动与远程部署由 `scripts/deploy.mjs` 统一编排。

## 二、前后端融合

莂源架构中的"融合"，不是把 Java 和 TypeScript 塞进同一个文件，而是发生在**契约层**：前后端在实现上独立演进，在接口边界上由同一份机器可读的契约强制对齐。

```
契约层   spec/{module}/openapi/*.yaml — 唯一事实来源，前后端共同评审
   ↓ 生成 ↓
服务层   Spring Cloud 微服务 · openapi-generator 生成接口与 DTO · Controller 实现
前端     Vue3 Admin · orval 生成 vue-query 客户端 · 页面消费 composable
多端     Electron · RN · Flutter · UniApp · KMP — 共享同一契约类型
```

| 效果 | 传统模式 | 契约融合后 |
| --- | --- | --- |
| 类型对齐 | 两端各自手写，靠人自觉保持一致 | 两端从同一份 YAML 生成，天然一致 |
| 变更传播 | 改字段 → 通知 → 手改 → 联调 | 改 spec → 重新生成 → 两端编译同时报错 |
| 多端一致 | N 个端 N 份定义 | 各端从同一 spec 生成（TS / Dart / Kotlin） |

融合不等于边界消失：服务侧依然要写业务逻辑、事务、鉴权；前端依然要写页面、交互、状态管理。契约负责"什么是对的"，各端负责"把它实现出来"。

## 三、传统开发模式 vs 契约驱动全栈式开发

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

以"给电影条目增加 `doubanScore` 字段"为例——

- 传统模式：改 DTO → 更新注解（可能忘）→ 通知前端 → 手改 interface → 联调发现字段名写错 → 再改 → 各端再改一遍。
- 契约模式：改 `spec/movie/openapi/movie.yaml` → 重新生成 → Java / TS 编译报错 → 按错误提示适配 → CI 校验生成物 → 提交，无联调环节。

契约模式不是银弹：它解决的是接口边界的一致性与协调成本，不减少业务实现工作量。契约本身设计草率，生成的只是一致但错误的代码。

## 四、业界实践与落地案例

契约优先（Contract-First）与规范驱动开发（SDD）不是纸面概念，国内外一线团队已经把它跑成了标准生产流程。

### 4.1 国外企业的生产实践

国外大厂主要通过 API 契约优先（Contract-First）和消费者驱动契约测试来落地这一理念。

| 企业 | 实践 |
| --- | --- |
| Cisco（思科） | 在 Cisco IQ 平台中，将 OpenAPI 3.2 定义为系统的绝对边界，要求开发者看到的 API 文档、底层数据库字段、索引层以及向 AI Agent 暴露的数据全部保持严格一致。 |
| Netflix | 在跨团队 API 演进中，通过基于 Pact 的消费者驱动契约测试，在 CI 中持续验证上下游服务契约，避免团队间形成繁琐的审批门槛。 |
| GitLab | 在架构决策记录中明确要求，其模块化 HTTP API 必须随发布附带达到质量基准的 OpenAPI 规范，并作为平台治理标准。 |
| Shopify | 被公开资料列为采用规范驱动开发（SDD）与工程化工具的代表企业之一，强调在定义阶段做足约束以保证后续交付可靠性。 |

### 4.2 国内大厂的规模化落地

国内大厂（尤其是电商与互联网核心业务）近几年都在把 Spec-Driven Development（SDD，规范驱动开发）作为 AI 编码与工程提效的标准动作。

| 企业 | 实践 |
| --- | --- |
| 阿里巴巴（天猫/淘特） | 天猫百亿补贴团队在服务端 AI Coding 中采用 Spec-Driven 配合 Copilot，直接交付历史遗留项目的新需求；淘特团队也明确将 SDD 作为「以规格为唯一真理源，驱动代码、测试、文档自动生成」的演进方向。 |
| 百度 | 通过 Rules 固化工程范围避免 AI 跑偏，并将「统一环境 + 规格驱动 + 工程化工具」作为让 AI 可靠写代码的核心手段。 |
| 得物 | 公开了基于 Harness + SDD + 多仓管理的全栈开发实践，探索同时产出前端与后端规格来约束全栈交付。 |
| 腾讯 | 在 CodeBuddy 等体系中将契约与规约作为底层基建，推进开发流程的标准化与自动化。 |
| 小红书 | 内部 AI 代码占比达到 85% 后，对 SDD 进行了适配调整，将其融入实际工作流中。 |

## 五、业务域映射（豆瓣电影首页为例）

| 首页区块 | 契约模块 | 微服务 | 关键接口 | 领域实体 | 前端页面 |
| --- | --- | --- | --- | --- | --- |
| 正在热映 / 即将上映 | `spec/chart` | `bieyuan-chart` | `GET /charts/now_playing`、`GET /charts/coming_soon` | `ChartPage`、`ChartEntry` | UniApp `pages/index/index`、Flutter `lib/pages/home_page.dart` |
| 最近热门电影（分类 Tab） | `spec/movie` | `bieyuan-movie` | `GET /movies?category=&region=&sort=` | `Movie`、`PagedMovies`、`Rating` | 详情：UniApp `pages/movie/detail.vue`、Flutter `lib/pages/movie_detail_page.dart`；列表页未实现 |
| 最近热门电视剧（分类 Tab） | `spec/tv` | `bieyuan-tv` | `GET /tv?category=&sort=` | `TvSeries` | 未实现 |
| 最受欢迎的影评 | `spec/review` | `bieyuan-review` | `GET /reviews/best` | `Review`、`Author` | 未实现 |
| 年度榜单 | `spec/chart` | `bieyuan-chart` | `GET /charts/annual_{year}` | `ChartPage`、`ChartEntry` | UniApp `pages/chart/list`、Flutter `lib/pages/chart_page.dart` |
| 用户想看 / 看过 | `spec/collection` | `bieyuan-collection` | `GET /me/collections?status=` | `CollectionItem` | 未实现 |

> 「领域实体」列是各服务 `domain` 包下的 Java 类，不是数据库表：业务服务当前均为内存 store（`ConcurrentHashMap` / `CopyOnWriteArrayList` / 硬编码种子数据），`services/java/sql/` 只有 RuoYi 系统表，**尚无业务表 DDL**。Vue 管理端（`apps/bieyuan_admin`）仅含系统管理页，电影业务界面落在 UniApp 与 Flutter；React Native 只有请求层（`src/api`），页面未实现。

## 六、核心目录结构

```
apps/                                          ✅ 所有可独立运行的应用
├── bieyuan_admin/                             Vue3 + Vite 管理端
│   ├── by-demo-main/                          主应用（宿主）
│   └── by-demo-member-management/             子应用（微前端）
├── bieyuan_desktop/                           Electron 桌面端（复用 admin 页面）
├── bieyuan_reactNative/                       React Native（Expo）
├── bieyuan_flutter/                           Flutter（lib/api 由 dart 模板生成）
├── bieyuan_uniapp/                            UniApp 跨端（含 legacy-wechat 原小程序）
└── bieyuan_kmp/                               Kotlin Multiplatform（androidApp / iosApp / shared）

services/                                      ✅ 多语言服务端
├── java/                                      Spring Cloud 微服务（bieyuan-Cloud 结构，纯 Boot3 体系）
│   ├── bieyuan-gateway/                       网关 8080：路由前缀与各契约 servers.url 对齐
│   ├── bieyuan-auth/                          认证 9200（/login /captchaImage /getInfo /getRouters，RuoYi 风格）
│   ├── bieyuan-api/                           Feign 远程接口
│   ├── bieyuan-common/                        公共响应/工具
│   ├── bieyuan-modules/
│   │   ├── bieyuan-system/                    用户/角色/菜单
│   │   ├── bieyuan-gen/  bieyuan-job/  bieyuan-file/
│   │   └── bieyuan-movie/  bieyuan-review/  bieyuan-chart/  bieyuan-tv/  bieyuan-collection/
│   ├── bieyuan-visual/
│   └── sql/
├── python/                                    Python 服务端（uv workspace，Python 3.15）
│   ├── pyproject.toml                         uv workspace 根（统一管理依赖与成员）
│   ├── shared/bieyuan_contract/               纯 Python 共享契约模型与校验工具
│   ├── bieyuan-report/                        Django + DRF 报表后台（config/settings、core、apps、tests）
│   └── bieyuan-ai-agent/                      FastAPI AI Agent（app/main.py、app/api、app/core、tests）
├── go/                                        Go 服务端（预留）
├── node/                                      Node 服务端（预留）
├── php/                                       PHP 服务端（预留）
├── rust/                                      Rust 服务端（预留）
└── dotnet/                                    .NET 服务端（预留）
```

> ✅ 人工维护　❌ 由契约生成（禁止手改）　🤖 AI 生成 / 门禁　★ 新增模块

## 七、各端契约消费方式

| 端 | 方式 |
| --- | --- |
| Spring Cloud 服务 | `openapi-generator-maven-plugin` 从 `spec/` 生成接口与 DTO，Controller 实现生成的接口，契约变更后 Java 编译立即报错 |
| Vue3 Web / Electron / UniApp | `orval` 生成 `vue-query` composables 与 TS 类型，类型输出至 `packages/contract` 共享包 |
| React Native | 直接依赖 `@bieyuan/contract` 的 TS 类型，请求层自行封装（fetch / axios） |
| Flutter | `openapi-generator` 的 Dart 模板从同一份 `spec/` 生成模型与客户端至 `lib/api/` |
| Kotlin Multiplatform | Kotlin 模板生成共享网络层至 `shared/commonMain`，Android/iOS 宿主复用 |
| 公共护栏 | `redocly` 做契约 lint，CI 检测生成物漂移，不一致即流水线失败 |

## 八、自动化 AI 测试

AI 测试的定位：**以契约为真值基准，把测试生成从手工劳动变成可审查的流水线工序**。AI 负责产能，契约负责正确性，人负责对不确定的部分做出裁决。

AI 生成的测试存在"假通过"风险（覆盖率高但断言空洞、oracle 幻觉）。契约恰好提供 AI 缺失的东西：一份机器可读的、经过评审的"正确答案"。

**四层测试体系中 AI 的分工**：

| 层级 | AI 的角色 | 契约如何参与 | 人做什么 |
| --- | --- | --- | --- |
| 契约层 | 不适用（人维护） | `redocly lint` + `oasdiff` 破坏性变更检测 | 评审契约变更 |
| 服务端 | 从 spec 生成契约一致性测试和单测草稿 | `swagger-request-validator` 用 spec 校验响应 | 审查断言覆盖，补边界场景 |
| 前端 | 从 spec + 组件描述生成组件测试和 E2E | orval 生成的 MSW mock 与契约同源 | 剔除"假通过"场景 |
| 端到端 | 从用户故事 + 契约生成 Playwright 场景 | `operationId` 和状态码作为断言锚点 | 抽检高风险流程 |

**质量门禁（三道）**：

1. **契约一致性** — 断言必须以 spec 中的 Schema / 状态码 / operationId 为依据，偏离即拒绝合入。
2. **断言强度** — 只调用不断言、变异测试得分低于阈值（参考 0.79）的标记为弱断言，要求补充。
3. **人审裁决** — 高风险路径（支付、权限、数据删除）必须指定人员签字，未签字不可合入。

工作流：改 `spec/` → `ai-test-generate.sh` 生成草稿（落在 `apps/*/ai-tests/`）→ `ai-test-gate.sh` 过滤 → 人审高风险用例 → 移入正式测试目录，CI 全量运行。**契约驱动、AI 加速、人兜底**。

## 九、自动化 AI 部署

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

## 十、快速开始

```bash
# 1. 启动基础设施（nacos / redis；MySQL 使用远程库，地址见环境变量）
docker compose up -d

# 2. 安装前端依赖（pnpm workspace）
pnpm install --filter "BieYuan-admin" --filter "@BieYuan/contract" --filter "@BieYuan/ui"

# 3. 后端契约生成 + 编译
./scripts/gen-services.sh

# 4. 前端与多端契约生成
./scripts/gen-frontend.sh

# 5. 启动 Web 主应用
pnpm --filter BieYuan-admin dev
```

数据库连接通过环境变量注入（`MYSQL_HOST / MYSQL_PORT / MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD`），地址与密码不写入仓库，使用本地 `.env` 配置。数据库执行 ry.sql 初始化表结构（RuoYi 全套 sys_* 表）。

### 本机联调补充（Windows）

- 依赖环境：Maven 3.8+、JDK 17、Nacos（standalone 8848）、Redis（6379）。
- PowerShell 5 注意：`-D` JVM/Maven 参数需加引号；不支持 `&&`。
- 网关路由改动后需重新 `mvn package` 并重启（jar 内打包的是旧配置）。### 一键部署与本地起服务（scripts/deploy.mjs）

统一入口 `scripts/deploy.mjs`，同时负责**本地起后端**（`dev:be:*`）与**远程部署**（`ship:fe:*` / `ship:be:*`）。部署段（fe/be）从 pnpm 的 `npm_lifecycle_event`（即 script 名 `ship:fe:prod` 等）自动解析，命令只传环境名：

```bash
# ── 本地起后端（连对应环境的 nacos/redis，只启动本地 jar）──
pnpm dev:be:dev        # 本地开发环境：本地 Redis/Nacos + 本地 jar（不连远程）
pnpm dev:be:test
pnpm dev:be:prod

# ── 部署后端（be）──
pnpm ship:be:dev       # 开发环境全部 11 个后端服务
pnpm ship:be:test
pnpm ship:be:prod      # 生产环境全部后端
pnpm ship:be:prod system        # 生产环境只部署 system
pnpm ship:be:prod gateway auth  # 生产环境指定服务

# ── 部署前端（fe）──
pnpm ship:fe:prod                   # 全部前端（by-demo-main + member，自动先子应用后宿主）
pnpm ship:fe:prod by-demo-main      # 只部署宿主前端

# ── 跳过构建（产物已存在，秒级部署）──
$env:SKIP_BUILD='1'; pnpm ship:be:prod system    # PowerShell
SKIP_BUILD=1 pnpm ship:fe:prod by-demo-main      # bash
```

- **模式判断**：script 名以 `dev:` 开头 → 本地起服务模式；`ship:` 开头 → 部署模式。部署段从 script 名里的 `:fe` / `:be` 解析（裸跑 `node scripts/deploy.mjs` 时缺省 `be`，也兼容显式传 `fe|be|all`，`all` 可前后端目标混搭）。dev 模式下环境名为 `dev`（或 `local`）走**本地开发**（本地 Redis/Nacos + 本地 jar），`test`/`prod` 才连对应远程环境的 nacos/redis。
- **环境参数**：命令尾部 `dev/test/prod`；环境缺省 prod。带目标只部署所列目标，不带部署该段全部。后端目标用服务名（gateway/auth/system/movie/tv/chart/review/collection/file/job/gen），前端目标用应用名（`by-demo-main` / `by-demo-member-management`）。
- **配置**：`deploy/bt/deploy.config.js`（gitignore 不入库，模板见 `deploy.config.example.js`）。每个环境独立配置：服务器 IP / SSH 密码 / 部署目录 / 数据库连接 / Nacos / Redis / JVM 内存；前端站点在 `apps` 块配置（构建命令 / 产物目录 / 服务器目录 / 域名）。**桌面端（bieyuan_desktop）与 App 不走 ship 部署**。nacos/redis 填服务器公网 IP（本地 dev:be:prod 可直连，需放行 8848/6379）。
- **自动流程**：后端 = Maven 构建 → 收集 jar → SSH 上传（密码方式走 plink/pscp，需装 PuTTY；配 ssh key 则走原生 ssh/scp）→ 远端生成 env.sh（凭据注入，不落 git）→ 重启 → 逐端口健康检查；前端 = 本地构建 → tar 打包上传解压 → （配了 domain 时）生成静态站 nginx conf 上传，需在宝塔启用并 reload。
- **注意**：`pnpm deploy` 是 pnpm 内置保留字不可用，部署命令为 `pnpm ship`。
- **服务管理方式**：服务以 `nohup` 进程运行，**不注册到宝塔「Java 项目」面板**（避免与脚本 kill/重启逻辑冲突）。状态查看在服务器终端执行 `jps -l | grep bieyuan` 或 `ss -tlnp | grep 8080`，日志在远端部署目录 `logs/<服务名>.log`。

### 服务器手动部署（备用）

把 `deploy/bt/` 下的 `deploy.sh`、`jars/` 上传到服务器（如 `/www/wwwroot/bieyuan-deploy`），并手动创建同目录 `env.sh`（格式参考 `deploy.mjs` 生成逻辑，含 `MYSQL_HOST/PORT/NAME/USER/PASSWORD`、`NACOS_ADDR` 等）：

```bash
cd /www/wwwroot/bieyuan-deploy
chmod +x deploy.sh && chmod 600 env.sh
./deploy.sh                       # 全部服务
./deploy.sh gateway auth system   # 仅指定服务
```

服务器前置条件：JDK 17、Nacos（standalone）、Redis、MySQL。

### 前端部署（宝塔静态站点）

前端采用「同域静态站点 + `/prod-api/` 反代」方案规避 CORS，主应用部署在 `www.bieyuan.cc`：

```bash
pnpm --filter by-demo-main build:pro   # 主应用产物 dist/by-demo-main/
```

**部署结构**（方案 A）：

| 项目 | 值 |
| --- | --- |
| 站点域名 | `bieyuan.cc`（301 → www）+ `www.bieyuan.cc` |
| 宝塔站点根目录 | `/www/wwwroot/www.bieyuan.cc/`（纯静态，上传 `dist/by-demo-main/` 全部内容） |
| 构造产物资源前缀 | `/by-demo-main/`（wujie 微前端约定，构建 base 固定为 `/{应用名}/`，勿改） |
| API 反代 | `location /prod-api/` → `http://127.0.0.1:8080/`（网关，尾斜杠去前缀） |
| WebSocket | `location /prod-api/ws/` → `http://127.0.0.1:8080/ws/`（Upgrade 头） |
| history 回退 | `location / { try_files $uri $uri/ /index.html; }` |
| 子应用（未部署） | 将来放 `/by-demo-member-management/` 子目录，同域名直接访问 |

**环境地址**：改 `apps/bieyuan_admin/by-demo-main/.env.production` 后重新构建即可（`VITE_APP_BASE_URL=http://www.bieyuan.cc/prod-api` 等四项），构建时 `packages/by-build` 的 `createConfig` 会自动生成 `preload.js`（base64 写入 window.g），**不要手改产物里的 preload.js**。

**nginx 配置落点**：

- 站点主配置：宝塔面板生成的 vhost 配置（server_name 只留 `www.bieyuan.cc`）
- nginx conf 由 `scripts/deploy.mjs` 按 `deploy/bt/deploy.config.js` 的 `domain` 字段自动生成并上传（前端静态站 + `/prod-api/` 反代网关 8080），在宝塔 vhost 目录启用即可
- ⚠️ 宝塔默认的正则 `\.js$` 缓存规则会抢占静态资源，`/by-demo-main/` 映射必须用 `location ^~` 提升优先级，否则 JS 请求 404 兜底成 HTML 报 MIME 错误
- ⚠️ PWA 已关闭（`packages/by-core/config/build.ts` `enablePwa: false`）：http 部署下 Service Worker 无法注册，且 vite.config 未把 enablePwa 透传给 VitePWA 插件会产生 `virtual:pwa-register` 裸导入线上报错



- `deploy.config.js`、`env.sh`、`jars/`、`bieyuan-deploy.zip` 均已 gitignore，严禁入库
- 开源前务必更换服务器 SSH 密码与数据库密码
- 前端生产 API 地址：修改 `public/preload.js` 中 base64 编码的 baseURL 指向网关地址

## 十一、图例说明

### 11.1 符号约定

| 符号 | 含义 | 说明 |
| --- | --- | --- |
| ✅ | 人工编辑 | 开发者手工维护的部分：业务 Controller / Service、页面组件、部署配置，可放心修改 |
| ❌ | 自动生成 | 由 `spec/` 契约生成，禁止手改（`src/api/`、`packages/contract/`、`lib/api/`），重新生成会直接覆盖 |
| ★ | 新增模块 | 相对若依底座新增的契约模块或业务服务，如 movie / tv / chart / review / collection |
| 🤖 | AI 生成 / AI 门禁 | AI 生成的测试草稿与部署计划，以及 AI 测试质量门禁、部署门禁 |
| ⚠️ | 风险提示 | 构建或部署中容易踩坑的配置，如宝塔 `\.js$` 缓存规则、PWA 已关闭 |
| 📜 | 契约层 | `spec/` 下的 OpenAPI YAML，唯一事实来源，前后端共同评审 |
| ☕ | 服务层 | `services/` 下的多语言后端服务，统一由网关 8080 路由 |
| 🖥️ | 应用层 | `apps/` 下的多端应用（Web / Electron / RN / Flutter / UniApp / KMP） |

### 11.2 架构图图例

| 图元 | 含义 |
| --- | --- |
| 绿色实线箭头 | 主链路：契约 → 生成 → 服务 / 应用 → 门禁 → 发布 |
| 虚线箭头 | 同源引用关系，如 Node / Go / PHP / Rust / .NET 直接消费同一份契约 |
| 虚线分组框 | 层级边界：生成层、服务层、应用层、门禁层 |
| 金色分组框 | AI 测试与部署门禁层，自主权随风险递减 |
| 深绿终点 | 人工签核后的生产发布 |

### 11.3 目录与文档约定

| 约定 | 说明 |
| --- | --- |
| 契约路径 | `spec/{module}/openapi/*.yaml`，按业务模块拆分，前后端共同评审 |
| 服务目录 | `services/<语言>/<服务名>/`，语言取 `java / node / python / go / php / rust / dotnet` |
| 端口规划 | 网关 8080；Java 业务服务占用 9200-9209；其他语言示例端口 9210-9217 |
| 部署入口 | `pnpm ship:fe:*` 部署前端，`pnpm ship:be:*` 部署后端；桌面端与 App 不走 ship |
| 变更流程 | 改 `spec/` → 重新生成 → 编译期报错 → 按错误适配 → CI 校验生成物漂移 |

> 图例与文档结构保持一致：同一符号在 README、目录树与架构图中含义相同；若新增符号，需同步更新本节与 [简介 / 图例说明](/introduction.html#legend)。

---

> **底座来源声明**：本项目前端基于 **若依（RuoYi）** 系列开源框架二次开发，后端微服务底座同样源自 **若依（RuoYi）** 开源项目，遵循其原开源协议（详见对应官网/仓库 LICENSE）。在此向原作者致谢。本项目在其基础上重构为契约驱动架构，与原项目的差异部分版权归本项目所有。
