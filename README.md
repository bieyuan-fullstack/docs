<p align="center">
  <img alt="莂源 logo" src="https://www.bieyuan.cc/logo.svg" width="160">
</p>

<p align="center">
  <a href="./README.md">简体中文</a> · <a href="./README_EN.md">English</a>
</p>

<h1 align="center">莂源 · 企业 AI 落地底座</h1>

<h3 align="center">一底座 + 双引擎 + 全链路治理 · 契约驱动的 AI 原生全栈架构</h3>

<h3 align="center">一叶知源，一契合验</h3>
<h3 align="center">草木萌发，活水长流</h3>

> 以 **OpenAPI 契约为统一边界** 的全栈底座：**研发 AI** 在契约内写代码、同步多端与多语言；**业务 AI** 通过 **模型网关 + RAG + MCP 工具化** 接入现有业务。一份契约同时约束两个引擎——能写代码、能接业务，但不乱改、不乱调、不泄密。
>
> 不抢模型训练、数据中台与通用大模型平台的活，只做 AI 落地最缺的那层：契约边界、工程接入、治理底座。面向内容型产品的多端框架是其工程基座，影视（豆瓣首页形态）是参考实现（Demo）。
>
> **莂**（bié），古时契约剖分合验之信物——大书中央，中破别之，双方各执其半，合则为信。以此命名，取"一份契约、各端剖分、履约合验"之意。英文名 **Bieyuan AI-Native Full-Stack Architecture**，代码前缀 `bieyuan_`。

## 在线演示

各端演示站均可直接点击访问：

| 类别 | 演示入口 |
| --- | --- |
| 管理后台 | <a href="http://demo.bieyuan.cc/" target="_blank" rel="noopener">管理后台演示</a> |
| 移动端 | <a href="https://www.bieyuan.cc/demo-reactnative.html" target="_blank" rel="noopener">React Native</a> · <a href="https://www.bieyuan.cc/demo-flutter.html" target="_blank" rel="noopener">Flutter</a> · <a href="https://www.bieyuan.cc/demo-uniapp.html" target="_blank" rel="noopener">UniApp</a> · <a href="https://www.bieyuan.cc/demo-uniappx.html" target="_blank" rel="noopener">UniApp X</a> · <a href="https://www.bieyuan.cc/demo-kmp.html" target="_blank" rel="noopener">KMP(Kotlin+Swift)</a> |
| 桌面端 | <a href="https://www.bieyuan.cc/demo-electron.html" target="_blank" rel="noopener">Electron</a> · <a href="https://www.bieyuan.cc/demo-nwjs.html" target="_blank" rel="noopener">NW.js</a> · <a href="https://www.bieyuan.cc/demo-tauri.html" target="_blank" rel="noopener">Tauri</a> |

> 文档站：<a href="https://www.bieyuan.cc/introduction.html" target="_blank" rel="noopener">开始使用</a> ｜ 架构与报价：<a href="https://www.bieyuan.cc/pricing.html" target="_blank" rel="noopener">获取莂源全栈架构</a> ｜ 视频介绍：<a href="https://www.bilibili.com/video/BV19i2YzSENr/?vd_source=8808d7384bb07b5d200d074c44f6ca73" target="_blank" rel="noopener">B 站</a>

## 一、核心理念

以 `spec/` 下的 OpenAPI YAML 作为唯一事实来源（Single Source of Truth），服务层接口与 DTO 由 openapi-generator 生成，各客户端（Web、Electron、React Native、Flutter、UniApp、KMP(Kotlin+Swift)）消费 `generated/clients` 生成物，并在手写请求层完成业务字段映射。人工只维护契约与业务实现，不手写契约类型、不手动同步前后端字段。

```
spec/{module}/openapi/*.yaml
  → openapi-generator（服务层）
  + openapi-generator（ts / dart / kotlin → generated/clients）
  → 编译期类型校验
```

同一份契约也是两个 AI 引擎的边界：

- **研发 AI**：只改实现层，不碰契约。契约改一处，服务端 DTO 与 TS / Dart / Kotlin 客户端同步生成；编译、契约漂移、测试与发布门禁拦住"乱改"。
- **业务 AI**：只经模型网关与 MCP 工具调接口，不直连数据库。哪些接口能被 Agent 调用写在契约里（`/tools` 白名单），身份、租户、限流、审计统一收口。
- **全链路治理**：不泄密、不乱改、不乱调，可审计、可回滚、可评测。

## 架构流程图

```mermaid
flowchart TB
    SPEC{{"📜 契约层 spec/<br/>OpenAPI YAML · 唯一事实源 · 人工维护"}}

    subgraph GEN["⚙️ 契约生成层"]
        direction LR
        GJ["openapi-generator<br/>Java 接口 + DTO"]
        GP["bieyuan-contract<br/>Python 共享契约模型"]
        GT["openapi-generator<br/>TS 客户端 + 类型"]
        GD["Dart 模板<br/>Flutter 客户端"]
        GK["Kotlin 模板<br/>KMP 共享层"]
    end

    subgraph RAI["🧑‍💻 研发 AI 引擎 · 契约内写实现"]
        direction LR
        COD["只改实现层<br/>不碰契约"]
        SYN["全端类型同步<br/>TS / Dart / Kotlin"]
        TST["测试草稿<br/>编译 · 漂移 · 发布门禁"]
    end

    subgraph SVC["☕ 服务层 services/ · 多语言服务端"]
        direction LR
        GW["bieyuan-gateway<br/>:8080 统一路由"]
        JAV["java · Spring Cloud<br/>auth :9200 / system :9206<br/>review :9205 / collection :9207<br/>video :9210 / search · bff"]
        PY["python · uv workspace<br/>Django + DRF / FastAPI<br/>bieyuan-report / ai-agent :9216"]
        NODE["node · NestJS<br/>示例 web :9211"]
        GO["go · Gin<br/>示例 core :9212"]
        PHP["php · Laravel<br/>示例 admin :9213"]
        RUST["rust · Axum<br/>示例 edge :9214"]
        DOTNET["dotnet · ASP.NET Core<br/>bieyuan-admin :9217"]
        INFRA["缓存 · 搜索 · BFF · MQ<br/>底座中间件 · 各服务共用"]
        ORCH["scripts/deploy.mjs<br/>本地启动 / 远程部署编排"]
    end

    subgraph APP["🖥️ 应用层 apps/ · 多端统一"]
        direction LR
        ADM["Vue3 管理端<br/>+ Electron 桌面"]
        MOB["React Native / UniApp"]
        XPL["Flutter / KMP(Kotlin+Swift)"]
    end

    subgraph BIZAI["🧠 业务 AI 引擎 services/java/enterprise · 9220-9225"]
        direction LR
        AIGW["bieyuan-ai-gateway :9220<br/>模型注册 · 路由降级 · 配额记账"]
        RAG["bieyuan-ai-rag :9221<br/>知识库切块与检索"]
        AGT["bieyuan-ai-agent :9222<br/>MCP 工具编排"]
        BI["bieyuan-ai-bi :9223<br/>问数 Text2SQL"]
        CS["bieyuan-ai-customer :9224<br/>智能客服"]
        MKT["bieyuan-ai-marketing :9225<br/>营销内容"]
    end

    LLM["🌐 外部模型供应商"]

    GOV["🛡️ 全链路治理<br/>鉴权 · 租户隔离 · 脱敏 · 审计 · 评测"]

    subgraph GATE["🤖 AI 测试与部署门禁"]
        direction LR
        T["契约一致性 + 断言强度<br/>+ 人工高风险裁定"]
        D["Canary 灰度<br/>+ 自动回滚"]
    end

    SHIP(["🚀 生产发布 · 人工签核"])

    SPEC ==>|"契约审查"| GEN
    SPEC -.->|"契约边界"| RAI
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
    RAI -.->|"按契约写实现"| SVC
    RAI -.->|"按契约写页面"| APP
    RAI --> T
    GT --> ADM
    GT -.-> MOB
    GD --> XPL
    GK --> XPL
    SVC ==>|"REST · 网关路由"| APP
    GW --> AIGW
    GW --> RAG
    GW --> AGT
    GW --> BI
    GW --> CS
    GW --> MKT
    SPEC -.->|"OpenAPI → MCP 白名单"| AGT
    RAG -.->|"模型调用"| AIGW
    AGT -.->|"模型调用"| AIGW
    BI -.-> AIGW
    CS -.-> AIGW
    MKT -.-> AIGW
    AIGW ==>|"统一出口"| LLM
    AGT -.->|"契约内工具调用"| GW
    BIZAI -.-> GOV
    RAI -.-> GOV
    GW -.-> GOV
    APP ==> T
    T --> D
    D ==> SHIP

    style SPEC fill:#eaf6e0,stroke:#27876c,stroke-width:2px,color:#27876c
    style SHIP fill:#27876c,stroke:#27876c,color:#ffffff
    style GEN fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style SVC fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style APP fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style RAI fill:#fdf6ee,stroke:#e08d3c,stroke-dasharray: 6 4
    style BIZAI fill:#eef3fd,stroke:#5b8def,stroke-dasharray: 6 4
    style GOV fill:#f3eefd,stroke:#8b5cf6,stroke-dasharray: 6 4
    style LLM fill:#f5f7fa,stroke:#9aa4b2,stroke-dasharray: 4 3
    style GATE fill:#faf6ea,stroke:#d4a855,stroke-dasharray: 6 4
```

> **图例**：绿色实线主链路 = 契约 → 生成 → 服务/应用 → 门禁 → 发布；橙色 = 研发 AI 引擎（只在契约内改实现，产出过编译与门禁）；蓝色 = 业务 AI 引擎（6 个服务经网关 8080 暴露，Agent 只能调契约内的 MCP 工具）；灰色 = 外部模型供应商，模型调用统一从 ai-gateway 出口；紫色 = 全链路治理（两个引擎共用，网关、研发 AI、业务 AI 三处都受约束）；金色 = AI 门禁层；深绿终点 = 人工签核后发布。基础版 Java 服务 9200-9210、其他语言示例 9211-9217，企业版 AI 服务 9220-9225，全部由 8080 网关路由，AI 路由片段见 `enterprise/deploy/nacos/enterprise-routes.yaml`。

## 二、前后端融合

莂源架构中的"融合"，不是把 Java 和 TypeScript 塞进同一个文件，而是发生在**契约层**：前后端在实现上独立演进，在接口边界上由同一份机器可读的契约强制对齐。

```
契约层   spec/{module}/openapi/*.yaml — 唯一事实来源，前后端共同评审
   ↓ 生成 ↓
服务层   Java Spring Cloud（services/java）+ Node / Python / Go / PHP / Rust / .NET 多语言服务 · openapi-generator 生成接口与 DTO · Controller 实现
前端     Vue3 Admin · 手写请求层消费契约生成物（generated/clients/ts） · 页面复用 composable
多端     Electron · RN · Flutter · UniApp · KMP(Kotlin+Swift) — 共享同一契约类型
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

以"给影片条目增加 `ratingCount` 字段"为例——

- 传统模式：改 DTO → 更新注解（可能忘）→ 通知前端 → 手改 interface → 联调发现字段名写错 → 再改 → 各端再改一遍。
- 契约模式：改 `spec/video/openapi/video-public.yaml` → 重新生成 → Java / TS 编译报错 → 按错误提示适配 → 提交，无联调环节。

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

## 五、业务域映射（影视 Demo 为例）

| 首页区块 | 契约模块 | 微服务 | 关键接口 | 领域实体 | 前端页面 |
| --- | --- | --- | --- | --- | --- |
| 分类 Tab / 影片列表 | `spec/video` | `bieyuan-video`（:9210） | `GET /api/app/video/videos` | `Video`、`VideoType` | UniApp `pages/index/index`、Flutter `lib/pages/home_page.dart`、RN `src/views/(tabs)/home` |
| 分类导航 | `spec/video` | `bieyuan-video`（:9210） | `GET /api/app/video/types` | `VideoType` | 同上 |
| 影片详情 | `spec/video` | `bieyuan-video`（:9210） | `GET /api/app/video/videos/{id}` | `Video` + `ratingSummary` | UniApp `pages/movie/detail.vue`、Flutter `lib/pages/movie_detail_page.dart`、RN `src/views/movie` |
| 短评 / 长评 / 评分 | `spec/review` | `bieyuan-review`（:9205） | 见 `spec/review/openapi/review.yaml` | `Review`、`Author` | 未实现 |
| 想看 / 看过 / 片单 | `spec/collection` | `bieyuan-collection`（:9207） | 见 `spec/collection/openapi/collection.yaml` | `CollectionItem` | 未实现 |

> 「领域实体」列是各服务 `domain` 包下的 Java 类，不是数据库表。video 域已接入 MySQL（`services/java/sql/by_video_demo.sql`，分类 + 影片 + 250 条演示数据，表前缀 `by_`），`bieyuan-system` 亦已接入 MySQL/MyBatis；review / collection 仍为内存 store。
>
> 对外接口统一前缀 `/api/app/{域}/`，响应为**裸 JSON**（无 `code/msg` 包装），分页固定 `{ data, total, page, pageSize }`，错误走 RFC 7807；`spec/chart` 已废弃（DEPRECATED），榜单能力由 BFF 聚合承担。

### 5.1 业务 AI 域（企业版）

| 能力 | 契约模块 | 服务 | 关键接口 |
| --- | --- | --- | --- |
| 模型注册与统一对话出口 | `spec/enterprise/ai-gateway` | `bieyuan-ai-gateway`（:9220） | `/api/app/ai-gateway/chat`、模型注册 / 启停、用量查询 |
| 知识库与检索 | `spec/enterprise/ai-rag` | `bieyuan-ai-rag`（:9221） | 建库、文档入库、`/rag/ask` 问答、`/rag/audit` 审计；Dify 已打通，RAGFlow 可切换 |
| 智能体与工具 | `spec/enterprise/ai-agent` | `bieyuan-ai-agent`（:9222） | `/tools` 白名单、编排执行 |
| 数据智能 / 问数 | `spec/enterprise/ai-bi` | `bieyuan-ai-bi`（:9223） | `/ask` 问数（NL→DSL→确定性 SQL）、`/metrics` 指标口径、`/audit` 问数审计 |
| 智能客服 | `spec/enterprise/ai-customer` | `bieyuan-ai-customer`（:9224） | 会话、工单、转人工 |
| 营销内容 | `spec/enterprise/ai-marketing` | `bieyuan-ai-marketing`（:9225） | 文案生成与审核 |

### 5.2 知识库 RAG 双引擎（Dify 已打通 / RAGFlow 可切换）

- 事实源：MySQL 存登记、权限、绑定与审计，七牛存原件；Dify / RAGFlow 只是可丢弃、可重建的派生索引。
- 管理端：`GET·POST /api/admin/ai-rag/knowledge-bases`、`POST /{kbId}/documents/text|upload`、`DELETE /{kbId}/documents/{docId}`、`POST /{kbId}/documents/{docId}/reindex`、`POST /{kbId}/rebuild`。
- 问答：`POST /api/admin/ai-rag/rag/ask` 与 `POST /api/app/ai-rag/rag/ask`，返回 `citations[{docId,source,chunkIndex,score,snippet,previewUrl,downloadUrl}]`，无依据 `refused=true`。
- 文件：`GET /{kbId}/documents/{docId}/preview|download`（admin / app 双前缀）由后端鉴权后流式代理，不暴露七牛长期 URL 与签名 URL。
- 绑定与审计：`GET·POST /api/admin/ai-rag/bindings`、`GET /api/admin/ai-rag/rag/audit`；绑定只存密钥引用名。
- Dify：dataset 缺失自动创建并回写，`reindex/rebuild` 从七牛 `object_key` 或正文恢复，删除为软删 + 删引擎文档。
- RAGFlow：未启用返回 `503`（不静默切 Dify）；启用后只改环境变量与 binding，不改业务代码、契约与前端。
- 库结构按编号执行 `sql/enterprise/01_schema → 08_ai_bi_chatbi`；契约见 `spec/enterprise/ai-rag/openapi/ai-rag.yaml`。

### 5.3 受控问数 ChatBI（NL→DSL→确定性 SQL）

- 与知识库链路独立：自然语言只解析成指标/维度/时间/过滤/排序/limit 的 DSL，SQL 由服务端渲染，模型不写 SQL。
- 取数只走独立只读账号（`BI_RO_URL/BI_RO_USER/BI_RO_PASSWORD`，未配置返回 `503`），表白名单 + 强制 limit + 禁 DDL/DML，违规 `422`。
- 行级权限按 `X-User-Id / X-Tenant-Id / X-Roles / X-Dept-Id` 注入 WHERE；列级脱敏；SQL 原文只对授权角色返回。
- 页面：`/ai/bi`、`/ai/bi/metrics`、`/ai/bi/audit`；菜单由 `02_menu_permissions.sql` 下发；库结构 `sql/enterprise/08_ai_bi_chatbi.sql`。
- 评测：`enterprise/eval/datasets/bi-qa.jsonl` + `scripts/eval-bi.mjs`（`pnpm eval:bi`，阈值 0.90）。

## 七、各端契约消费方式

| 端 | 方式 |
| --- | --- |
| Spring Cloud 服务 | `openapi-generator-maven-plugin` 从 `spec/` 生成接口与 DTO，Controller 实现生成的接口，契约变更后 Java 编译立即报错 |
| Vue3 Web / Electron / UniApp | 手写请求层 + 契约生成物 `generated/clients/ts`（按需生成、不入库），字段映射在 `src/api` 手写层完成 |
| React Native | 按 `spec/` 手写类型与请求层（fetch / axios），不依赖额外共享 TS 包 |
| Flutter | `openapi-generator` 的 Dart 模板输出到 `generated/clients/flutter`（不入库），`lib` 下为手写模型与客户端 |
| Kotlin Multiplatform | Kotlin 模板输出到 `generated/clients/kotlin`（不入库），`shared` 手写网络层与模型，Android / iOS / Web 宿主复用 |
| 公共护栏 | `redocly` 做契约 lint，CI 检测生成物漂移，不一致即流水线失败 |

## 八、双引擎总览

**一底座**（契约 + Monorepo + 多语言服务 + 多端应用 + 网关 / 缓存 / 搜索 / BFF / MQ / 发布门禁）托住两个引擎，两个引擎共用同一套治理。

| 引擎 | 服务 | 端口 | 职责 | 契约 |
| --- | --- | --- | --- | --- |
| 业务 AI | `bieyuan-ai-gateway` | 9220 | 模型注册 / 启停、路由与降级、租户配额与令牌记账 | `spec/enterprise/ai-gateway` |
| 业务 AI | `bieyuan-ai-rag` | 9221 | 知识库建库、文档切块入库、检索问答（Dify 已打通，RAGFlow 可切换） | `spec/enterprise/ai-rag` |
| 业务 AI | `bieyuan-ai-agent` | 9222 | 智能体编排，OpenAPI→MCP，只允许 `/tools` 白名单 | `spec/enterprise/ai-agent` |
| 业务 AI | `bieyuan-ai-bi` | 9223 | 受控问数：NL→DSL→确定性 SQL，独立只读库 + 行级权限 + 审计 | `spec/enterprise/ai-bi` |
| 业务 AI | `bieyuan-ai-customer` | 9224 | 智能客服：知识问答、工单流转、转人工 | `spec/enterprise/ai-customer` |
| 业务 AI | `bieyuan-ai-marketing` | 9225 | 营销内容生成，审核通过才可对外 | `spec/enterprise/ai-marketing` |
| 研发 AI | 契约内编码流程 | — | 类型同步、测试草稿、编译与发布门禁 | `spec/**` |

**治理收口**（两个引擎共用）：网关鉴权、`X-User-Id` / `X-Tenant-Id` 透传、RBAC 与租户隔离、字段脱敏、限流熔断、审计留痕、评测门禁。

> 端口不与基础版冲突：基础版 Java 业务服务 9200-9210，其他语言示例 9211-9217，企业版 AI 服务 9220-9225。注意 Python 示例 `bieyuan-ai-agent :9216` 与 Java 企业版 `bieyuan-ai-agent :9222` 同名不同物：前者是研发侧示例，后者是业务智能体。

## 九、业务 AI 接入

### 9.1 部署前置

1. 解压企业版包，按基础版流程启动 gateway / auth / system 与业务模块
2. 导入 `sql/base/` 后再按编号顺序执行 `sql/enterprise/` 全部脚本（`01_schema` → `07_ai_rag_audit_source`：菜单、权限、AI 表、软删与审计字段）
3. 把 `enterprise/deploy/nacos/enterprise-routes.yaml` 合并进 Nacos 网关配置并发布
4. 用 `enterprise/deploy/env.example.sh` 的副本填部署机环境变量（密钥只注入部署机，不落库、不入包）
5. 依次启动 6 个 AI 服务（9220-9225），确认 Nacos 服务列表全部在线
6. 用企业版管理角色账号登录，确认「智能平台」菜单可见

### 9.2 关键环境变量

| 变量 | 说明 |
| --- | --- |
| `AI_PROVIDER_ENDPOINT` / `AI_PROVIDER_API_KEY` | 模型供应商地址与密钥，由部署机注入 |
| `AI_QUOTA_TOKENS` | 按租户维度的令牌配额，`0` 表示不限制 |
| `AI_GATEWAY_PORT` … `AI_MARKETING_PORT` | 6 个 AI 服务端口，默认 9220-9225 |

### 9.3 接入流程

1. **模型**：管理端「模型网关」注册并启用模型，用量页签查看租户令牌消耗
2. **知识库**：按业务口径建库，上传文档后自动切块入库，`status=0` 才参与检索
3. **工具**：只允许勾选 `/tools` 返回的工具，未登记的工具无法外呼
4. **客服与营销**：退款、账号安全等敏感诉求自动转人工；营销文案必须审核通过才可对外
5. **问数**：只允许白名单表与只读语句，每次查询写入审计表
6. **评测**：用评测集跑基线，逐条判定记录在评测记录表中

### 9.4 排错

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 401 / 403 | 网关未透传身份 | 检查 `X-User-Id` / `X-Tenant-Id` |
| 503 `AI_PROVIDER_MISSING` | 对应引擎未注册供应商 | 在模型网关补注册并启用 |
| 429 | 租户令牌配额用尽 | 调整 `AI_QUOTA_TOKENS` 或用量 |
| 检索无结果 | 知识库未启用或未入库 | 确认 `status=0` 且正文已切块 |
| 评测不达标 | 样本不足或提示词问题 | 先看评测记录表的逐条判定，再补样本或改提示词 |

### 9.5 企业版与基础版差异

| 能力 | 源码基础版 | 双引擎企业版 |
| --- | --- | --- |
| 契约底座 / 多语言服务 / 多端应用 | ✅ | ✅ |
| 研发 AI（契约内编码、测试草稿、编译校验） | ✅ | ✅（另含发布门禁） |
| 业务 AI（模型网关 / RAG / MCP / 客服 / 问数 / 营销） | ❌ | ✅ |
| 治理与评测（鉴权、租户、脱敏、审计、评测门禁） | ❌ | ✅ |
| 交付支持 | 1 个月答疑 | 3 个月答疑 + 部署培训 |

> 企业版在基础版之上增加 `services/java/enterprise/`、`spec/enterprise/`、`enterprise/` 三个目录，基础版交付包不含。

### 9.6 智能平台功能全景（落地亮点）

企业版后台的「智能平台」不是聊天框，而是把 AI 的**能力、权限、证据**同时收进管理端——能力登记、风险分级、审计留痕三件事缺一不可。

| 菜单分组 | 页面 | 能力 |
| --- | --- | --- |
| 知识库 | 知识库列表 / 文档 / 检索审计 | 建库、文本或文件入库、重建索引、软删；文本入库文档无需原件即可受控预览/下载；检索审计记录命中 `docId`、引用摘要与**结构化拒答原因** |
| 智能问数 | 自然语言问数 / 指标口径 / 问数审计 | 自然语言 → DSL → 确定性 SQL，独立只读账号执行；指标口径后台维护；每次问数落审计 |
| 智能体 | 智能体管理 / 智能体列表 / 会话测试 / 运行记录 | 定义与版本分离；运行记录保留意图、步骤、工具链、命中文档、模型、审批与令牌 |
| 智能应用 | MCP 工具 / 审批中心 / AI 审计中心 | 工具按 **`READ` / `REVERSIBLE_WRITE` / `CRITICAL` / `BLOCKED`** 四档分级，声明审批策略、允许角色与允许租户；写操作必须审批 + 幂等键；`by_ai_mcp_tool` 是工具对外暴露的唯一权威，未登记即拒绝；审计中心统一聚合、筛选、导出与链路回放 |

**一次交互 = 一条可追溯证据链**（以 `traceId` 为主键，从入口串到结果）：

```
入口请求（网关生成/透传 X-Trace-Id，回写响应头，下发 X-User-Id / X-Tenant-Id）
  → 智能体运行（agentId / sessionId / 意图 / 步骤）
  → 知识库检索（kbId / question 摘要 / hitDocIds / citations / refusedReason）
  → 模型网关（model / provider / token / latency / 降级标记）
  → MCP 工具（toolName / 参数摘要 / riskLevel / approvalStatus / 幂等键）
  → 问数（DSL / SQL 摘要 / rowCount / latency / needsReview）
  → 审批（approvalId / 决策 / 审批人 / 理由）
  → 分链路落表，由「AI 审计中心」按 traceId 聚合为时间线
```

四条硬约束，决定了这套东西能不能上生产：

- **脱敏留痕**：只存摘要，不写 AK/SK、API Key、长期签名 URL 与正文全文；工具参数存 `args_digest`；文件预览/下载由后端鉴权代理，签名 URL 不出服务。
- **拒答有原因**：`NO_HIT` / `FILTERED` / `LOW_RELEVANCE` / `ENGINE_ERROR`，不允许一句「无依据」了事。
- **写操作先审批**：审批单携带 `trace_id` 与 `idempotency_key`，通过/拒绝/回滚都能并回同一条链路。
- **成本可算**：模型按次审计（token / 耗时 / 降级 / 限流）与天级用量表并存，既能逐条追溯，也能按租户出账。

### 9.7 旧系统接入与 MCP 工具防腐层（已实施）

旧 HIS/ERP/CRM/EMR 保持原样，不改不迁，通过「适配器 → MCP 工具 → 治理网关」注册成受控工具，智能体、Dify 与外部 MCP Client 都只能从同一个出口调用。

| 层次 | 已落地内容 |
| --- | --- |
| 工具登记 | `by_ai_mcp_tool` 升级为登记表：`adapter_type`、`target_system`、`endpoint_ref`、入参/出参 Schema、`allowed_tenants`、`idempotent`、`timeout_ms`、`retry_times`、`rate_limit`、`status`；**表里有行且代码有实现才对外暴露**，DBA 删行即以 `MCP_TOOL_NOT_REGISTERED` 拒绝并落拒绝审计 |
| 风险分级 | 四档 `READ` / `REVERSIBLE_WRITE` / `CRITICAL` / `BLOCKED`，高危工具在构造阶段就拒绝注册，写工具必须声明审批，旧值 `WRITE`、`HIGH_RISK` 由代码兼容映射 |
| 适配器（防腐层） | REST 适配器已接入：工具只认 `endpoint_ref`，地址与主机白名单只在服务端配置；出站过「协议校验 → 主机白名单 → 云元数据/链路本地拦截 → 回环/内网显式开关」，命中即 `MCP_TARGET_FORBIDDEN`；只读端点限次重试，写端点一次成败；响应只回传 `data` 业务节点 |
| 无法直连数据库 | 智能体与模型不会拿到连接串与 SQL；只读库/中间表场景走 `by_ai_mcp_sql_template` 参数化模板（表已建，实现待阶段 3+） |
| 回滚开关 | `MCP_ADAPTERS_ENABLED`（退回改造前直连）/ `MCP_WRITE_ENABLED`（写通道）/ `MCP_AUDIT_HASH_ENABLED`（审计哈希链），出问题先关开关再回退包 |

验收口径（2027-01-02 线上实测）：登记元数据在管理端可见；删除登记行后调用被拒、回填后恢复；三个只读工具经 REST 适配器返回真实数据（含路径参数与身份透传）；参数注入与缺身份分别返回 `MCP_ARGUMENT_INVALID`、`MCP_IDENTITY_FORBIDDEN` 并全部落审计。差异分析与七阶段计划见仓库 `docs/enterprise/his-erp-mcp-governance-plan.md`。

## 十、自动化 AI 测试

AI 测试的定位：**以契约为真值基准，把测试生成从手工劳动变成可审查的流水线工序**。AI 负责产能，契约负责正确性，人负责对不确定的部分做出裁决。

AI 生成的测试存在"假通过"风险（覆盖率高但断言空洞、oracle 幻觉）。契约恰好提供 AI 缺失的东西：一份机器可读的、经过评审的"正确答案"。

**四层测试体系中 AI 的分工**：

| 层级 | AI 的角色 | 契约如何参与 | 人做什么 |
| --- | --- | --- | --- |
| 契约层 | 不适用（人维护） | `redocly lint` + `oasdiff` 破坏性变更检测 | 评审契约变更 |
| 服务端 | 从 spec 生成契约一致性测试和单测草稿 | `swagger-request-validator` 用 spec 校验响应 | 审查断言覆盖，补边界场景 |
| 前端 | 从 spec + 组件描述生成组件测试和 E2E | 契约 lint + 生成物一致性检查（CI 待接入），拒绝"文档说有、实际没跑"的机制 | 剔除"假通过"场景 |
| 端到端 | 从用户故事 + 契约生成 Playwright 场景 | `operationId` 和状态码作为断言锚点 | 抽检高风险流程 |

**质量门禁（三道）**：

1. **契约一致性** — 断言必须以 spec 中的 Schema / 状态码 / operationId 为依据，偏离即拒绝合入。
2. **断言强度** — 只调用不断言、变异测试得分低于阈值（参考 0.79）的标记为弱断言，要求补充。
3. **人审裁决** — 高风险路径（支付、权限、数据删除）必须指定人员签字，未签字不可合入。

工作流：改 `spec/` → `ai-test-generate.sh` 生成草稿（落在 `apps/*/ai-tests/`）→ `ai-test-gate.sh` 过滤 → 人审高风险用例 → 移入正式测试目录，CI 全量运行。**契约驱动、AI 加速、人兜底**。

## 十一、自动化 AI 部署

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

## 十二、快速开始

```bash
# 1. 启动基础设施（nacos / redis；MySQL 使用远程库，地址见环境变量）
docker compose up -d

# 2. 安装前端依赖（pnpm workspace，只装管理端及其依赖，避免 uniapp 等非 npm 版本导致失败）
pnpm install --filter "by-demo-main..." --filter "by-demo-video-management..."

# 3. 后端契约生成 + 编译
./scripts/gen-backend.sh

# 4. 前端与多端契约生成
./scripts/gen-frontend.sh

# 5. 启动 Web 主应用（宿主；默认分栏布局）
pnpm dev:m     # 或 pnpm dev:all 同时启动宿主与子应用
```

> 企业版另需导入 `sql/enterprise/` 脚本、合并 Nacos 路由并启动 6 个 AI 服务（9220-9225），完整步骤见本文第九节「业务 AI 接入」。

数据库连接通过环境变量注入（`MYSQL_HOST / MYSQL_PORT / MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD`），地址与密码不写入仓库，使用本地 `.env` 配置。数据库执行 `ry_20261117.sql` 初始化 RuoYi 系统表，视频管理演示数据执行 `by_video_demo.sql`。

### 本机联调补充（Windows）

- 依赖环境：Maven 3.8+、JDK 17、Nacos（standalone 8848）、Redis（6379）。
- PowerShell 5 注意：`-D` JVM/Maven 参数需加引号；不支持 `&&`。
- 认证与用户管理已接入 MySQL/MyBatis：`bieyuan-system` 提供用户/角色/菜单/部门/岗位/字典/参数/公告/日志/在线用户等 RuoYi 风格接口，`bieyuan-auth` 通过 Feign `RemoteUserService` 调用 system 获取登录用户；验证码与 token 存 Redis；管理员账号在初始化数据库时创建，密码自行设置，不在文档中公开。
- 网关路由改动后需重新 `mvn package` 并重启（jar 内打包的是旧配置）。

### 前端布局与主题

- **布局模式**（`packages/by-core/config/theme.ts` 的 `layoutMode`）：`column` 分栏（默认）、`vertical` 纵向、`horizontal` 横向、`comprehensive` 综合、`fall` 错落。
- **主题预设**（`themePreset`）：`default` 默认、`plain` 简洁；科技主题已移除，代码与样式不得再引用 `technology` 皮肤。
- **暗黑模式**：默认开启（`enableDarkMode: true`），由设置抽屉开关与 `by-dim-mode` 控制，`useDarkMode` 在 `html` 上维护 `dark` 类，样式见 `packages/by-ui/styles/dark.scss`；多端（RN / Flutter / UniApp / KMP(Kotlin+Swift)）同步适配暗黑与中英文切换持久化。写样式时不要假设 `--el-color-white` 是白色（暗黑下为深色）。
- **中英文切换**：`by-locale-switch` 只更新 store 与 i18n locale，不刷新页面；词条在 `packages/by-core/i18n/*.json`。

### 一键部署与本地起服务（scripts/deploy.mjs）

统一入口 `scripts/deploy.mjs`，同时负责**本地起后端**（`dev:be:*`）与**远程部署**（`ship:fe:*` / `ship:be:*`），支持 Java / Node / Python / Go / PHP / Rust / .NET 多语言服务。模式与部署段从 pnpm 的 `npm_lifecycle_event`（即 script 名 `ship:fe:prod` 等）自动解析：`dev:` 开头为本地启动模式，`ship:` 开头为部署模式（也兼容显式传 `fe|be|all`）。

**后端命令必须显式指定语言参数**（`java` / `node` / `python` / `go` / `php` / `rust` / `dotnet`，环境与语言顺序任意），不传语言或传 `all` 都会报错；`all` 仅保留 `fe|be|all` 中前后端混搭段语义：

```bash
# ── 本地起后端（必须带语言参数）──
pnpm dev:be:dev java                        # 本地开发环境：本地 Redis/Nacos + 全部 Java 服务
pnpm dev:be:dev java system auth gateway    # 只启动 Java 核心三项
pnpm dev:be:dev node                        # 只启动 Node 服务（python / go / php / rust / dotnet 同理）
pnpm dev:be:test java                       # 本地 Java 服务连 test 环境 nacos/redis
pnpm dev:be:prod java                       # 本地 Java 服务连 prod 环境 nacos/redis

# ── 部署后端（语言 + 可选服务名）──
pnpm ship:be:prod java                      # 生产环境全部 Java 服务
pnpm ship:be:prod java system               # 只部署 Java 语言下的 system
pnpm ship:be:prod java gateway auth         # 只部署 Java 语言下的 gateway/auth
pnpm ship:be:prod node                      # 部署生产环境 Node 服务
node scripts/deploy.mjs java prod           # 等价直调（java prod / prod java 均可）

# ── 部署前端（fe，无需语言参数）──
pnpm ship:fe:prod                           # 全部前端（by-demo-main + video-management，自动先子应用后宿主）
pnpm ship:fe:prod by-demo-main              # 只部署宿主前端

# ── 跳过构建（产物已存在，秒级部署）──
$env:SKIP_BUILD='1'; pnpm ship:be:prod java system    # PowerShell
SKIP_BUILD=1 pnpm ship:fe:prod by-demo-main           # bash
```

- **语言配置**：`package.json` 的 `dev:be:*` / `ship:be:*` 保持通用（不含语言），调用时传语言参数，切换后端语言改参数即可。新增非 Java 服务在 `deploy/bt/deploy.config.js` 的 `serviceDefs` 中声明类型、目录、端口、build/start/upload 等（模板见 `deploy.config.example.js`，目录约定 `services/<语言>/<服务名>/`）。

**支持的语言与端口**：

| 语言 | 目录 | 技术栈 | 端口示例 |
| --- | --- | --- | --- |
| `java` | `services/java/` | Spring Boot 3.2.10 + Spring Cloud Alibaba（JDK 17） | gateway 8080、auth 9200、system 9206、review 9205、collection 9207、video 9210 |
| `node` | `services/node/` | NestJS | 示例 `web` 9211 |
| `python` | `services/python/` | uv workspace（Django + DRF / FastAPI） | `bieyuan-report`（端口见其配置）、`bieyuan-ai-agent` 9216 |
| `go` | `services/go/` | Gin | 示例 `core` 9212 |
| `php` | `services/php/` | Laravel（不是 ThinkPHP） | 示例 `admin` 9213 |
| `rust` | `services/rust/` | Axum（仅高性能/边缘服务，不用于常规 CRUD 后台） | 示例 `edge` 9214 |
| `dotnet` | `services/dotnet/` | ASP.NET Core（.NET 8） | `bieyuan-admin` 9217 |

当前落地情况：Java 已运行完整微服务；Python 已有 `bieyuan-report`、`bieyuan-ai-agent` 与 `shared/bieyuan_contract`（纯 Python 共享契约模型）；Node / Go / PHP / Rust / .NET 目录为预留骨架，在 `serviceDefs` 中声明后即可接入。

- **模式判断**：script 名以 `dev:` 开头 → 本地起服务模式；`ship:` 开头 → 部署模式。部署段从 script 名里的 `:fe` / `:be` 解析（裸跑 `node scripts/deploy.mjs` 时缺省 `be`，也兼容显式传 `fe|be|all`，`all` 可前后端目标混搭）。dev 模式下环境名为 `dev`（或 `local`）走**本地开发**（本地 Redis/Nacos + 本地服务），`test`/`prod` 才连对应远程环境的 nacos/redis。
- **参数顺序**：环境与语言顺序任意（`java prod` 与 `prod java` 等价）；后端可在语言后追加服务名限定该语言下范围；前端目标用应用名（`by-demo-main` / `by-demo-video-management`）。
- **配置**：`deploy/bt/deploy.config.js`（gitignore 不入库，模板见 `deploy.config.example.js`）。每个环境独立配置连接与部署参数（服务器凭据、数据库、Nacos / Redis、JVM 内存），凭据只存在本地与部署机；`serviceDefs` 配置非 Java 服务；前端站点在 `apps` 块配置（构建命令 / 产物目录 / 远程目录 / 域名）。**桌面端（bieyuan-electron）与 App 不走 ship 部署**。远程环境的 Nacos / Redis 需部署机可直连。
- **自动流程**：后端 = 按语言构建（Java 走 `mvn -f services/java/pom.xml`，非 Java 执行 `serviceDefs.build`）→ 收集产物（Java jar 进 `jars/`，非 Java 打包为 `artifacts/<服务名>.tgz`）→ SSH 上传 → 远端生成 env（凭据注入，不落 git）→ 启动（带 PID / 日志 / 端口健康等待）→ 逐端口健康检查；前端 = 本地构建 → 打包上传 → 解压到站点目录 → （配了 domain 时）生成站点反代配置。
- **注意**：`pnpm deploy` 是 pnpm 内置保留字不可用，部署命令为 `pnpm ship`。
- **服务管理**：服务以 `nohup` 进程运行，日志与 PID 落在部署目录的 `logs/`、`pids/`；不注册到服务器面板的「Java 项目」，避免与脚本 kill/重启逻辑冲突。
- **资源注意**：内存较小的机器同时运行 Nacos + 全部 Java 服务 + MySQL 容易触顶（表现为登录超时 / 接口 500 / `Connection refused`），必要时先停非核心服务释放内存。

### 服务器手动部署（备用，Java 服务）

把 `deploy/bt/` 下的 `deploy.sh`、`jars/` 上传到服务器部署目录（如 `~/bieyuan-deploy`），并手动创建同目录 `env.sh`（格式参考 `deploy.mjs` 生成逻辑，含数据库与 `NACOS_ADDR` 等）；非 Java 服务由 `deploy.mjs` 自动打包生成 `deploy-multi.sh` 管理：

```bash
cd ~/bieyuan-deploy
chmod +x deploy.sh && chmod 600 env.sh
./deploy.sh                       # 全部 Java 服务
./deploy.sh gateway auth system   # 仅指定 Java 服务
```

服务器前置条件：JDK 17、Nacos（standalone）、Redis、MySQL；部署非 Java 服务时按语言准备对应运行环境（Node / Python / PHP / .NET 8 ASP.NET Core Runtime 等，Go / Rust 上传编译产物即可）。

### 前端部署（同域静态站点）

前端采用「同域静态站点 + `/prod-api/` 反代」方案规避 CORS：

```bash
pnpm --filter by-demo-main build:pro   # 主应用产物 dist/by-demo-main/
```

**部署结构**：

| 项目 | 值 |
| --- | --- |
| 站点 | 主域 + `www` 子域（301 归一） |
| 站点根目录 | 纯静态，上传 `dist/by-demo-main/` 全部内容 |
| 构造产物资源前缀 | `/by-demo-main/`（wujie 微前端约定，构建 base 固定为 `/{应用名}/`，勿改） |
| API 反代 | `/prod-api/` → 网关 `127.0.0.1:8080`（尾斜杠去前缀） |
| WebSocket | `/prod-api/ws/` → 网关 `/ws/`（Upgrade 头） |
| history 回退 | `try_files $uri $uri/ /index.html` |
| 子应用 | `by-demo-video-management` 放 `/by-demo-video-management/` 子目录，同域直接访问 |

**环境地址**：改 `apps/bieyuan-admin/by-demo-main/.env.production` 中的 `VITE_APP_BY_BASE_API` 后重新构建即可（运行时配置 `preload.js` / `window.g` 已移除，网关地址统一由环境变量提供）。

**站点配置要点**：

- 静态站与反代配置由 `scripts/deploy.mjs` 按 `deploy.config.js` 的 `domain` 字段自动生成并上传，启用后 reload 生效
- ⚠️ 若服务器面板自带 `\.js$` 缓存规则，`/by-demo-main/` 映射必须用 `location ^~` 提升优先级，否则 JS 请求 404 兜底成 HTML 报 MIME 错误
- ⚠️ PWA 已关闭（`packages/by-core/config/build.ts` `enablePwa: false`）：http 部署下 Service Worker 无法注册，且 vite.config 未把 enablePwa 透传给 VitePWA 插件会产生 `virtual:pwa-register` 裸导入线上报错



- `deploy.config.js`、`env.sh`、`jars/`、`artifacts/`、`bieyuan-deploy.zip` 均已 gitignore，严禁入库
- 开源前务必更换服务器 SSH 密码、数据库密码与模型供应商密钥
- 前端生产 API 地址：修改各应用 `.env.production` 中的 `VITE_APP_BY_BASE_API` 指向网关地址后重新构建

## 十三、图例说明

### 13.1 符号约定

| 符号 | 含义 | 说明 |
| --- | --- | --- |
| ✅ | 人工编辑 | 开发者手工维护的部分：业务 Controller / Service、页面组件、部署配置，可放心修改 |
| ❌ | 自动生成 | 由 `spec/` 契约生成，禁止手改（`generated/clients/**`）；手写请求层位于 `src/api/`、`lib/api/`，与生成物不得混放 |
| ★ | 新增模块 | 相对若依底座新增的契约模块或业务服务，如 video / review / collection / user / search / bff |
| 🤖 | AI 生成 / AI 门禁 | AI 生成的测试草稿与部署计划，以及 AI 测试质量门禁、部署门禁 |
| ⚠️ | 风险提示 | 构建或部署中容易踩坑的配置，如服务器面板的 `\.js$` 缓存规则、PWA 已关闭 |
| 📜 | 契约层 | `spec/` 下的 OpenAPI YAML，唯一事实来源，前后端共同评审 |
| ☕ | 服务层 | `services/` 下的多语言后端服务，统一由网关 8080 路由 |
| 🧠 | 业务 AI | 企业版 6 个 AI 服务（9220-9225）：模型网关、RAG、Agent、问数、客服、营销 |
| 🛡️ | 治理 | 两个引擎共用的鉴权、租户隔离、脱敏、审计与评测 |
| 🖥️ | 应用层 | `apps/` 下的多端应用（Web / Electron / RN / Flutter / UniApp / KMP(Kotlin+Swift)） |

### 13.2 架构图图例

| 图元 | 含义 |
| --- | --- |
| 绿色实线箭头 | 主链路：契约 → 生成 → 服务 / 应用 → 门禁 → 发布 |
| 虚线箭头 | 同源引用关系，如 Node / Go / PHP / Rust / .NET 直接消费同一份契约 |
| 虚线分组框 | 层级边界：生成层、服务层、应用层、门禁层 |
| 金色分组框 | AI 测试与部署门禁层，自主权随风险递减 |
| 橙色分组框 | 研发 AI 引擎：契约内改实现，产出过编译与门禁 |
| 蓝色分组框 | 业务 AI 引擎：模型网关统一出口 + 5 个业务 AI 服务 |
| 灰色节点 | 外部模型供应商：所有模型调用只从 ai-gateway 出网 |
| 紫色节点 | 全链路治理：两个引擎共用的鉴权、租户、脱敏、审计与评测 |
| 深绿终点 | 人工签核后的生产发布 |

### 13.3 目录与文档约定

| 约定 | 说明 |
| --- | --- |
| 契约路径 | `spec/{module}/openapi/*.yaml`，按业务模块拆分，前后端共同评审 |
| 服务目录 | `services/<语言>/<服务名>/`，语言取 `java / node / python / go / php / rust / dotnet` |
| 端口规划 | 网关 8080；Java 业务服务 9200-9210 段；其他语言示例 9211-9217 段；企业版 AI 服务 9220-9225 段 |
| 部署入口 | `pnpm ship:fe:*` 部署前端，`pnpm ship:be:* <语言> [服务名]` 部署后端；桌面端与 App 不走 ship |
| 变更流程 | 改 `spec/` → 重新生成 → 编译期报错 → 按错误适配 → CI 校验生成物漂移 |

> 图例与文档结构保持一致：同一符号在 README、目录树与架构图中含义相同；若新增符号，需同步更新本节与 [简介 / 图例说明](/introduction.html#legend)。

---

> **底座来源声明**：本项目前端基于 **若依（RuoYi）** 系列开源框架二次开发，后端微服务底座同样源自 **若依（RuoYi）** 开源项目，遵循其原开源协议（详见对应官网/仓库 LICENSE）。在此向原作者致谢。本项目在其基础上重构为契约驱动架构，与原项目的差异部分版权归本项目所有。
