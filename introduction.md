# 简介 %{#introduction}%

<MasteringPiniaLink
  href="https://play.gumlet.io/embed/6938e0277aaaf18e07cbd40b"
  mp-link="https://www.bilibili.com/video/BV1bD2UBiEMS/"
  title="观看视频介绍"
/>

**莂源（BieYuan）全栈架构 · 契约驱动全栈式开发**

> 一叶知源，一契合验
> 草木萌发，活水长流

> **底座来源声明**：本项目前端基于 **若依（RuoYi）** 系列开源框架二次开发，后端微服务底座同样源自 **若依（RuoYi）** 开源项目，遵循其原开源协议（详见对应官网/仓库 LICENSE）。在此向原作者致谢。本项目在其基础上重构为契约驱动架构，与原项目的差异部分版权归本项目所有。

以 **OpenAPI 契约为唯一事实来源** 的多端电影平台，业务实例对齐豆瓣电影首页。

**莂**（bié），古时契约剖分合验之信物——大书中央，中破别之，双方各执其半，合则为信。以此命名，取"一份契约、各端剖分、履约合验"之意。英文名 **Bieyuan Full-Stack Architecture**，代码前缀 `bieyuan_`。

## 一、核心理念 %{#core-idea}%

以 `spec/` 下的 OpenAPI YAML 作为唯一事实来源（Single Source of Truth），前后端及所有客户端（Web、Electron、React Native、Flutter、UniApp、KMP）的接口类型与客户端代码均从契约生成。人工只维护契约与业务实现，不手写接口类型，不手动同步前后端。

## 二、前后端融合 %{#fusion}%

莂源架构中的"融合"，不是把 Java 和 TypeScript 塞进同一个文件，而是发生在**契约层**：前后端在实现上独立演进，在接口边界上由同一份机器可读的契约强制对齐。

**契约层** `spec/{module}/openapi/*.yaml` 是唯一事实来源，前后端共同评审；向下生成 **服务层**（Spring Cloud 微服务，openapi-generator 生成接口与 DTO），向上生成 **前端**（Vue3 Admin，orval 生成 vue-query 客户端）与 **多端**（Electron、RN、Flutter、UniApp、KMP，共享同一契约类型）。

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

## 四、业务域映射（豆瓣电影首页） %{#domains}%

| 首页区块 | 契约模块 | 微服务 | 关键接口 |
| --- | --- | --- | --- |
| 正在热映 / 即将上映 | `spec/chart` | `bieyuan-chart` | `GET /charts/now_playing`、`GET /charts/coming_soon` |
| 最近热门电影（分类 Tab） | `spec/movie` | `bieyuan-movie` | `GET /movies?category=&region=` |
| 最近热门电视剧（分类 Tab） | `spec/tv` | `bieyuan-tv` | `GET /tv?category=&sort=` |
| 最受欢迎的影评 | `spec/review` | `bieyuan-review` | `GET /reviews/best` |
| 年度榜单 | `spec/chart` | `bieyuan-chart` | `GET /charts/annual_2025` |
| 用户想看 / 看过 | `spec/collection` | `bieyuan-collection` | `GET /me/collections` |

## 五、完整目录结构 %{#structure}%

```
bieyuan-platform/
│
├── spec/                                      ✅ 唯一事实来源（人工维护）
│   ├── redocly.yaml                           契约 lint 配置
│   ├── _shared/openapi/problem-details.yaml   RFC 7807 统一错误
│   ├── movie/openapi/movie.yaml               电影条目、详情、搜索
│   ├── review/openapi/review.yaml             短评、长评、评分
│   ├── chart/openapi/chart.yaml               正在热映、即将上映、热门榜单
│   ├── tv/openapi/tv.yaml                     ★ 电视剧条目与分类
│   └── collection/openapi/collection.yaml     用户"想看/看过"、片单
│
├── services/                                  Spring Cloud 微服务 (bieyuan-Cloud 结构，纯 Boot3 体系)
│   ├── pom.xml                                  com.bieyuan:BieYuan-backend，Boot 3.2.10 + Spring Cloud Alibaba，Java 17
│   ├── bieyuan-gateway/                         网关 8080：路由前缀与各契约 servers.url 对齐
│   ├── bieyuan-auth/                            认证 9200（/login /captchaImage /getInfo /getRouters，RuoYi 风格）
│   ├── bieyuan-api/                             Feign 远程接口
│   ├── bieyuan-common/                          公共响应/工具
│   ├── bieyuan-modules/
│   │   ├── bieyuan-system/  ★ 9206 用户/角色/菜单（接口形态对齐若依 /system/user/*）
│   │   ├── bieyuan-gen/     bieyuan-job/    bieyuan-file/
│   │   ├── bieyuan-movie/   ★ api/ ❌生成 · controller/ service/ ✅ · test/ ✅含契约一致性测试
│   │   ├── bieyuan-review/  ★
│   │   ├── bieyuan-chart/   ★
│   │   ├── bieyuan-tv/      ★
│   │   └── bieyuan-collection/ ★
│   └── bieyuan-visual/
│
│   # 注意：services 下只保留微服务 Boot3 体系；RuoYi-Vue 单体源码保持在仓库外，
│   # 业务实现"参考若依"但不引入其代码，禁止混入单体模块
│
├── packages/                                  ✅ 跨 app 共享的前端包
│   ├── contract/                              ❌ 生成的 TS 类型（跨端共享）
│   │   ├── movie/  review/  chart/  tv/  collection/
│   └── ui/                                    ✅ 共享 Vue 组件
│
├── apps/                                      ✅ 所有可独立运行的应用
│   ├── bieyuan_admin/                         Vue3 + Vite（bieyuan-Cloud-Vue3 结构）
│   │   ├── src/api/                           ❌ orval 生成
│   │   ├── src/views/                         ✅ 手写页面（含 __tests__/ Vitest + MSW）
│   │   ├── e2e/                               ✅ Playwright E2E
│   │   └── ai-tests/                          🤖 AI 生成的测试草稿（人审后合入）
│   ├── bieyuan_desktop/                       Electron 桌面端（复用 admin 页面）
│   ├── bieyuan_rn/                            React Native（Expo，引用 @bieyuan/contract）
│   ├── bieyuan_flutter/                       Flutter（lib/api 由 dart 模板生成）
│   ├── bieyuan_uniapp/                        UniApp 跨端（含 legacy-wechat 原小程序）
│   └── bieyuan_kmp/                           Kotlin Multiplatform
│
├── deploy/                                    ✅ 部署配置（人工维护）
│   ├── bt/                                    宝塔一键部署（deploy.config.js 多环境 + deploy.sh + deploy.mjs）
│   ├── helm/                                  Helm charts（服务与前端）
│   ├── k8s/                                   Kustomize overlays（staging / prod）
│   ├── argocd/                                Argo CD Application / ApplicationSet
│   └── policies/                              🤖 OPA / Kyverno 策略（部署门禁）
│
├── scripts/
│   ├── gen-services.sh                        服务层契约生成
│   ├── gen-frontend.sh                        redocly lint + orval / dart / kotlin 生成
│   ├── test-contract.sh                       ✅ 契约 lint + 破坏性变更检测
│   ├── ai-test-generate.sh                    🤖 从 spec 触发 AI 生成测试草稿
│   ├── ai-test-gate.sh                        🤖 AI 测试质量门禁（断言强度/契约一致性）
│   ├── ai-deploy-plan.sh                      🤖 AI 生成部署计划（影响分析 + 回滚预案）
│   └── ai-deploy-gate.sh                      🤖 部署门禁（契约漂移 + 策略 + 金丝雀阈值）
│
├── pnpm-workspace.yaml
├── docker-compose.yml
└── README.md
```

## 六、各端契约消费方式 %{#consumption}%

| 端 | 方式 |
| --- | --- |
| Spring Cloud 服务 | `openapi-generator-maven-plugin` 从 `spec/` 生成接口与 DTO，Controller 实现生成的接口，契约变更后 Java 编译立即报错 |
| Vue3 Web / Electron / UniApp | `orval` 生成 `vue-query` composables 与 TS 类型，类型输出至 `packages/contract` 共享包 |
| React Native | 直接依赖 `@bieyuan/contract` 的 TS 类型，请求层自行封装（fetch / axios） |
| Flutter | `openapi-generator` 的 Dart 模板从同一份 `spec/` 生成模型与客户端至 `lib/api/` |
| Kotlin Multiplatform | Kotlin 模板生成共享网络层至 `shared/commonMain`，Android/iOS 宿主复用 |
| 公共护栏 | `redocly` 做契约 lint，CI 检测生成物漂移，不一致即流水线失败 |

## 七、自动化 AI 测试 %{#ai-test}%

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

## 九、图例说明 %{#legend}%

- ✅ 人工编辑
- ❌ 自动生成（禁止手改）
- ★ 新增模块
- 🤖 AI 生成 / AI 门禁
