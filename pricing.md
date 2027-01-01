# 获取架构 %{#pricing}%

<MasteringPiniaLink
  href="https://play.gumlet.io/embed/6b377c6907ea664f1795e1c3"
  title="莂源 · 契约驱动的 AI 原生全栈架构"
/>

<section class="product-hero">
  <p class="product-name">莂源双引擎企业版</p>
  <p class="product-sub">让 AI 进研发，也进业务——同一份契约，同一套治理</p>
  <p class="product-desc">一次交付，覆盖企业 AI 落地的两条主线——研发 AI 把代码写对，业务 AI 把 AI 接进业务，共用同一套契约边界与治理门禁。</p>
</section>

> **定位一句话**：不乱改现有系统，不乱接业务接口，不泄露企业数据——让 AI 真正进研发、进业务、可交付、可审计。
>
> 我们不抢模型训练、数据中台与通用大模型平台的活，只做 AI 落地最缺的那层：契约边界、工程接入、治理底座。

<div class="price-glance">
  <div class="price-glance-item">
    <span class="price-glance-name">双引擎企业版</span>
    <span class="price-glance-value"><em>¥</em>10,000<small>/ 套</small></span>
    <span class="price-glance-note">研发 AI + 业务 AI + 治理评测</span>
  </div>
  <div class="price-glance-item">
    <span class="price-glance-name">基础版</span>
    <span class="price-glance-value"><em>¥</em>5,000<small>/ 套</small></span>
    <span class="price-glance-note">契约开发底座，源码交付</span>
  </div>
  <div class="price-glance-item">
    <span class="price-glance-name">定制实施</span>
    <span class="price-glance-value price-glance-value--text">按需评估</span>
    <span class="price-glance-note">私有化、存量系统接入</span>
  </div>
  <a class="price-glance-link" href="#price">查看版本与价格明细 →</a>
</div>

## 一、AI 落地，研发与业务卡在同一件事上 %{#bottleneck}%

<section class="pain-grid">

  <div class="pain-card">
    <h4>接口散、契约无</h4>
    <p>模型生成的代码接不进现有系统：字段对不上、类型靠手抄，联调期才发现问题。</p>
  </div>

  <div class="pain-card">
    <h4>多端重复写</h4>
    <p>Web、桌面、RN、Flutter、UniApp、UniAppX、KMP(Kotlin+Swift) 各写一套请求层与类型，改一个接口要同步多遍。</p>
  </div>

  <div class="pain-card">
    <h4>多语言各写各的</h4>
    <p>Java / Node / Python / Go / PHP / Rust / .NET 并存时，类型与接口定义没有共同基准。</p>
  </div>

  <div class="pain-card">
    <h4>AI 只看到局部代码</h4>
    <p>单仓单应用、上下文割裂，AI 改得动一个文件，却串不起前后端的完整链路。</p>
  </div>

  <div class="pain-card">
    <h4>业务 AI 接不进系统</h4>
    <p>客服、问数、流程 Agent 各接一套模型与检索，知识库重复建设，权限各管各的。</p>
  </div>

  <div class="pain-card">
    <h4>Agent 越权调接口</h4>
    <p>直连数据库、脚本拼接口，谁能调什么说不清；审计、脱敏、限流全是空白。</p>
  </div>

</section>

这些问题的共同点：**没有一条贯穿全栈的事实来源**。研发 AI 只能在碎片上打补丁，业务 AI 只能对着散接口硬接——模型再强，也绕不过边界。

## 二、一底座 + 双引擎 + 全链路治理 %{#foundation}%

这不是「双底座」，而是**一底座托住双引擎**：

- **一底座**：OpenAPI 契约 + Monorepo + 多语言服务 + 多端应用 + 网关 / 缓存 / 搜索 / BFF / MQ / 发布门禁
- **双引擎**：研发 AI 引擎负责「把代码写对」，业务 AI 引擎负责「把 AI 接进业务」
- **全链路治理**：两个引擎共用同一套边界——不泄密、不乱改、不乱调，可审计、可回滚、可评测

### 一底座 %{#base}%

底座长成四层：

<section class="layer-grid">

  <div class="layer-card">
    <span class="layer-index">01</span>
    <h4>契约底座</h4>
    <p><code>spec/{module}/openapi/*.yaml</code> 是唯一事实来源：人评审契约，两个 AI 引擎都在同一份边界内工作。</p>
  </div>

  <div class="layer-card">
    <span class="layer-index">02</span>
    <h4>多语言服务</h4>
    <p>Java Spring Cloud 微服务为主，Node / Python / Go / PHP / Rust / .NET 骨架齐备；接口与 DTO 由 <code>openapi-generator</code> 生成。</p>
  </div>

  <div class="layer-card">
    <span class="layer-index">03</span>
    <h4>多端应用</h4>
    <p>Vue3 管理端 + Electron/NWjs/Tauri 桌面端 + RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS 多端工程。</p>
  </div>

  <div class="layer-card">
    <span class="layer-index">04</span>
    <h4>接入与交付</h4>
    <p>网关 / 缓存 / 搜索 / BFF / MQ 与发布门禁齐备；影响面计算、按需构建、GitOps 发布，配套文档与部署脚本。</p>
  </div>

</section>

四层之间只有一条边界：**契约**。契约之上各端独立演进，契约之下各写各的实现——这正是 AI 最容易接手、也最容易校验的工程形态。底座先立住，企业 AI 化才不是给每个系统单独接一次模型。

### 引擎一：研发 AI %{#engine-dev}%

在契约边界内写代码、改多端与多语言服务：

- **类型同步**：契约改一处，服务端 DTO 与 TS / Dart / Kotlin 客户端同步生成，AI 不手抄类型
- **多端多语言**：同一个需求一次改到 Web、桌面、RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) 与多语言服务
- **测试草稿**：按契约生成接口测试与页面测试草稿，人只需补断言与场景
- **门禁兜底**：编译校验、契约漂移检测、测试与发布门禁，关键改动人工确认
- **不乱改**：生成物同源，AI 的改动只落在实现层，动不了契约边界

### 引擎二：业务 AI %{#engine-biz}%

把 AI 接进现有业务，且只能在契约内调用：

- **模型网关**：多模型统一接入、路由、降级与用量管控，密钥不外散
- **RAG 知识库**：企业文档、产品资料、制度流程入库检索，答案可溯源到原文；**Dify 已打通，RAGFlow 可切换，也可自定义知识库**
- **自研智能体**：智能体定义与版本分离，工具链、命中文档、审批与令牌全程留痕，按业务场景自行编排
- **OpenAPI→MCP**：把契约接口工具化，Agent 只能调列入契约的接口
- **智能客服**：知识库问答 + 工单流转 + 人工接管，越界问题自动转人工
- **问数 BI**：自然语言先解析为口径 DSL，再由服务端渲染确定性 SQL 出图，行列权限随租户与角色下发
- **流程 / 营销 Agent**：审批、提醒、投放等场景的编排与执行，写操作人工确认

#### 知识库与智能体怎么接 %{#engine-biz-rag}%

| 接入点 | 形态 | 说明 |
| --- | --- | --- |
| 知识库引擎 | Dify 已打通 · RAGFlow 可切换 · 支持自定义知识库 | 业务库里存知识库登记、权限、绑定与审计，对象存储留原件；Dify / RAGFlow 只作可丢弃、可重建的派生索引，控制台不作为业务上传入口。不想用它们时，按同一套登记与检索引擎接口接入自建知识库即可 |
| 引擎切换 | 只改环境变量与绑定 | 切换 RAGFlow 不改业务代码、契约与前端页面；未启用时问答直接返回 `503`，不静默切回 Dify |
| 自研智能体 | 契约内 MCP 工具编排 | 智能体只能调用登记进契约的接口；写操作先审批并带幂等键，运行记录保留 `agentId / sessionId / 意图 / 步骤 / 工具链 / 令牌` |
| 检索可追溯 | 引用回查 + 结构化拒答 | 引用带本地 `docId / source / snippet`，无依据时返回 `refused=true` 并写明 `NO_HIT / FILTERED / LOW_RELEVANCE / ENGINE_ERROR` |

### 治理与评测 %{#governance}%

两个引擎共用同一套可信边界：

<section class="feature-grid">

  <div class="feature-item">
    <strong>不泄密</strong>
    <span>网关鉴权、身份透传、RBAC / 租户隔离与脱敏，模型只能看到被授权的数据。</span>
  </div>

  <div class="feature-item">
    <strong>不乱改</strong>
    <span>研发 AI 的产出必须过契约校验与测试门禁，合不进主干的代码进不了主干。</span>
  </div>

  <div class="feature-item">
    <strong>不乱调</strong>
    <span>业务 AI 只能通过列入契约的工具（MCP）调接口，权限与限流熔断统一收口。</span>
  </div>

  <div class="feature-item">
    <strong>可审计</strong>
    <span>模型调用、工具调用、SQL 与代码变更全链路留痕，谁改了什么可倒查。</span>
  </div>

  <div class="feature-item">
    <strong>可回滚</strong>
    <span>按模块构建与发布，出错只回退受影响的部分。</span>
  </div>

  <div class="feature-item">
    <strong>可评测</strong>
    <span>AI 评测集 + CI 门禁：研发侧看编译与测试，业务侧看问答准确率与效果回归。</span>
  </div>

  <div class="feature-item">
    <strong>人工确认</strong>
    <span>写操作、高风险发布与越权请求强制人工确认，AI 不独自拍板。</span>
  </div>

</section>

### 能力结构 %{#capabilities}%

| 层级 | 定位 | 核心能力 |
| --- | --- | --- |
| 契约底座 | 唯一事实来源 | OpenAPI 契约、多语言服务、多端应用、Monorepo、生成链路 |
| 研发 AI 引擎 | 可控的 AI 编码与交付 | 契约先行、全栈类型同步、编译校验、测试草稿、发布校验、人工兜底 |
| 业务 AI 引擎 | 可控的 AI 业务接入 | 模型网关、RAG 知识库（Dify 已打通 / RAGFlow 可切换）、自研智能体、OpenAPI→MCP、智能客服、问数 BI、营销 / 流程 Agent |
| 治理中枢 | 可信边界 | 网关鉴权、身份透传、RBAC / 租户隔离、脱敏、审计、限流熔断、评测门禁 |
| 多端交付 | 统一出口 | Vue3 后台、BFF、App、桌面、H5、多语言后台服务 |

> **一契为界，双智协同；研发可控，业务可信。**

一句话：**一份契约，约束研发 AI 与业务 AI，贯通多语言服务与多端应用。**

## 三、双引擎的三条落地原则 %{#steps}%

<section class="step-grid">

  <div class="step-card">
    <span class="step-no">原则 01</span>
    <h4>契约定边界</h4>
    <p>谁能被调用、字段是什么类型、哪些接口允许 AI 使用，全写在 <code>spec/</code> 里。契约没评审通过，两个引擎都不动手。</p>
  </div>

  <div class="step-card">
    <span class="step-no">原则 02</span>
    <h4>各走各的边界</h4>
    <p>研发 AI 只改实现层，不碰契约；业务 AI 只经模型网关与 MCP 调接口，不直连数据库。边界之外的动作，一律人工。</p>
  </div>

  <div class="step-card">
    <span class="step-no">原则 03</span>
    <h4>门禁前置</h4>
    <p>编译、测试、权限、限流、评测全部前置到提交与发布之前。过不了门禁的改动，既进不了主干，也上不了线。</p>
  </div>

</section>

## 四、优势特点 %{#advantages}%

<section class="feature-grid">

  <div class="feature-item">
    <strong>唯一事实来源</strong>
    <span>契约先评审，服务端与所有客户端都从它生成，不存在「文档和代码不一致」。</span>
  </div>

  <div class="feature-item">
    <strong>生成物同源</strong>
    <span>TS / Dart / Kotlin 客户端由同一份契约产出，改字段不需要人工逐端同步。</span>
  </div>

  <div class="feature-item">
    <strong>全栈同仓</strong>
    <span>Monorepo 让 AI 一次看到契约、服务、页面与脚本，改动可以贯穿前后端。</span>
  </div>

  <div class="feature-item">
    <strong>端与语言可替换</strong>
    <span>后端 Java 为主、其余语言骨架齐备；端可增可减，契约不动，实现可换。</span>
  </div>

  <div class="feature-item">
    <strong>按需构建</strong>
    <span>影响面计算只构建改动过的模块，流水线不再每次全量跑。</span>
  </div>

  <div class="feature-item">
    <strong>文档随代码交付</strong>
    <span>架构、组件、部署与排错文档同仓维护，交接不靠口口相传。</span>
  </div>

</section>

## 五、落地效果：拿到手能直接看到 %{#results}%

| 场景 | 传统做法 | 用莂源之后 |
| --- | --- | --- |
| 接口字段变了 | 人工同步 interface / DTO，靠自觉对齐 | 契约改一处，全端类型同步，编译期就能发现不一致 |
| 要新增一个端 | 从零写请求层、类型、登录态 | 接生成物即可，请求层只剩业务字段映射 |
| 要换一门后端语言 | 重写接口定义与类型 | 契约不变，换骨架实现即可 |
| 让 AI 参与开发 | AI 只看到局部文件，改完没法验证 | 全栈同仓 + 生成链路，AI 的改动可编译、可追溯 |
| 上线发布 | 全量构建、人工回归 | 影响面计算 + 按需构建，未改动的模块跳过 |
| 业务 AI 要接知识库 | 每个应用各接一套模型与检索，权限各管各的 | 模型网关 + RAG 统一收口，身份与权限透传 |
| 已经自建 Dify / RAGFlow | 每个业务各接一次，权限与审计都留在平台外面 | 知识库收口到 RAG 服务，Dify / RAGFlow 只作可丢弃、可重建的索引；不想用它们也可以自定义知识库接入，切换不改代码与契约 |
| 想自己搭智能体 | 各写一套工具调用与鉴权，越权与成本都说不清 | 自研智能体在契约内编排 MCP 工具，审批、令牌与运行记录统一留痕 |
| Agent 要调内部接口 | 直连数据库或脚本拼接口，越权拦不住 | OpenAPI→MCP 工具化，只在契约边界内可调 |

> 说明：上表描述的是架构带来的**结构性变化**，不是承诺具体倍数。真实收益取决于你的业务规模与团队现状。

拿到源码就能做四件事（第 4 条需双引擎企业版）：

1. 跑起管理端演示站与各端 H5 演示，先看效果，再决定改哪里
2. 用脚本一键生成契约、构建多语言服务、打包各端 H5
3. 照着文档把第一个业务模块从契约走到页面，验证整条链路
4. 走通业务 AI 示范链路：模型网关 → RAG 知识库 → MCP 工具调用 → 智能客服 / 问数

## 六、给企业带来什么 %{#value}%

<section class="value-grid">

  <div class="value-card">
    <h4>降本</h4>
    <p>一份契约生成 TS / Dart / Kotlin 客户端，省掉每个端的重复请求层与类型定义；多语言骨架已就位，不用从零搭脚手架。</p>
  </div>

  <div class="value-card">
    <h4>提效</h4>
    <p>契约先评审再并行开发，前后端不再互相等；字段对齐交给生成器，人力集中在业务逻辑上。</p>
  </div>

  <div class="value-card">
    <h4>控风险</h4>
    <p>契约漂移 CI 拦截、生成物同源，文档与代码不会各说各话；问题暴露在编译期，而不是上线后。</p>
  </div>

  <div class="value-card">
    <h4>可演进</h4>
    <p>按模块替换升级，服务端语言可随团队栈替换，端可增可减，不需要整体推翻重来。</p>
  </div>

  <div class="value-card">
    <h4>AI 敢上线</h4>
    <p>研发侧有门禁、业务侧有评测，越权有拦截、操作有审计——AI 才敢真的交给业务同事用。</p>
  </div>

</section>

三条路径的差别，不只在价格：

| 维度 | 招人自建 | 外包定制 | 采购莂源 |
| --- | --- | --- | --- |
| 起步方式 | 先搭框架，再写业务 | 提需求，等交付 | 直接写业务 |
| 架构一致性 | 取决于团队水平 | 取决于乙方 | 契约强约束，天然一致 |
| 多端 / 多语言 | 每增一项都要加人 | 每增一项都要加钱 | 已内置，按需启用 |
| 源码与掌控 | 自有 | 通常受限 | 源码交付，自行部署 |
| 长期演进 | 人走架构散 | 依赖乙方 | 按模块替换，文档随行 |

## 七、版本与价格 %{#price}%

<p class="pricing-lead">先拿工程源码起盘，或一次到位上双引擎；有专属业务与私有化需求，走按需定制。¥10,000 大致相当于一名工程师一个月的综合成本，换来的是一套可运行的双引擎底座、治理与评测骨架和部署培训。</p>

<section class="pricing-grid pricing-grid--split">

  <article class="pricing-card pricing-card--featured">
    <div class="pricing-flag">推荐</div>
    <h3 class="pricing-title">莂源双引擎企业版</h3>
    <p class="pricing-desc">企业 AI 落地底座：研发 AI + 业务 AI + 治理 + 评测 + 部署培训</p>
    <div class="pricing-price"><span class="pricing-symbol">¥</span>10,000<span class="pricing-unit">/ 套</span></div>
    <p class="pricing-note">一次付费，源码交付；含部署培训、评测模板与治理配置，无订阅、无按量计费</p>
    <ul class="pricing-list">
      <li>契约底座：<code>spec/</code> OpenAPI 契约 + Monorepo + 全端代码生成链路</li>
      <li>前端 Web：Vue3 + Vite + TypeScript + Element Plus 管理后台（含 wujie 微前端子应用）</li>
      <li>多语言后端：Java Spring Cloud 微服务为主，Node / Python / Go / PHP / Rust / .NET 骨架齐备</li>
      <li>多端应用：RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS 工程骨架</li>
      <li>桌面端：Electron/NWjs/Tauri 工程，复用管理端页面</li>
      <li>研发 AI：契约内写码、多端 / 多语言同步、测试草稿、编译与发布门禁</li>
      <li>业务 AI：模型网关、RAG 知识库（Dify 已打通 / RAGFlow 可切换 / 可自定义知识库）、自研智能体（MCP 工具编排）、智能客服、问数 BI、流程 / 营销 Agent</li>
      <li>治理与评测：身份、权限、租户隔离、脱敏、审计、限流熔断、评测门禁、人工确认</li>
      <li>交付服务：部署脚本、文档站、演示站点、部署培训与基础技术答疑</li>
    </ul>
    <div class="pricing-cta">作者微信：bie-yuan</div>
  </article>

  <article class="pricing-card">
    <div class="pricing-flag pricing-flag--ghost">入门</div>
    <h3 class="pricing-title">源码基础版</h3>
    <p class="pricing-desc">契约驱动的多语言多端工程源码，先把底座拿到手</p>
    <div class="pricing-price"><span class="pricing-symbol">¥</span>5,000<span class="pricing-unit">/ 套</span></div>
    <p class="pricing-note">源码交付，自行部署；含研发 AI，可后续升级到企业版</p>
    <ul class="pricing-list">
      <li>Vue3 + Vite + TypeScript + Element Plus 管理后台（含 wujie 微前端子应用）</li>
      <li>后台管理基础能力：权限、菜单、字典、日志、文件上传，含视频管理业务示例</li>
      <li>多语言后端服务（Java Spring Cloud 为主，另含 Node / Python / Go / PHP / Rust / .NET 骨架）</li>
      <li>多端 App（RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS 工程骨架）</li>
      <li>Electron/NWjs/Tauri 桌面端（复用管理端页面）</li>
      <li>OpenAPI 契约库 + 全端代码生成链路（openapi-generator + orval）</li>
      <li>部署脚本、完整文档站与演示站点、多端 H5 演示</li>
      <li>研发 AI：契约内写码、多端 / 多语言同步、测试草稿与编译校验</li>
      <li>后续可差价升级到双引擎企业版</li>
    </ul>
    <div class="pricing-cta pricing-cta--ghost">作者微信：bie-yuan</div>
  </article>

  <article class="pricing-card pricing-card--wide">
    <div class="pricing-flag pricing-flag--ghost">按需</div>
    <h3 class="pricing-title">定制实施</h3>
    <p class="pricing-desc">按你的业务做落地改造与扩展</p>
    <div class="pricing-price pricing-price--custom">按需报价</div>
    <p class="pricing-note">适合已有业务系统、需要迁移或私有化部署的团队</p>
    <ul class="pricing-list">
      <li>现有接口整理为 OpenAPI 契约</li>
      <li>业务域拆分与微服务定制</li>
      <li>指定端接入（Web / 桌面 / 移动端 / 小程序）</li>
      <li>业务 AI 场景定制（客服 / 问数 / Agent）</li>
      <li>私有化部署与模型选型接入</li>
      <li>CI/CD 迁移、上线支持与团队培训</li>
    </ul>
    <div class="pricing-cta pricing-cta--ghost">作者微信：bie-yuan</div>
  </article>

</section>

> 源码基础版用于低门槛起盘：工程源码 + 研发 AI；业务 AI、治理评测与部署培训属于双引擎企业版。企业专属业务定制、私有化硬件与长期驻场不在标准版内，按需评估报价。

## 双引擎企业版包含什么 %{#included}%

| 模块 | 内容 |
| --- | --- |
| 示范业务 | 视频 / 收藏 / 影单 / 评论 / 用户，Java Spring Cloud + Vue3 管理后台完整可跑 |
| 前端 Web | Vue3 + Vite + TypeScript + Element Plus 管理端，含 wujie 微前端子应用 |
| 后端服务 | Java Spring Cloud 微服务为主；Node / Python / Go / PHP / Rust / .NET 为契约对齐的骨架 |
| 多端 App | React Native / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS 工程骨架 |
| 桌面端 | Electron/NWjs/Tauri 工程，直接复用管理端页面 |
| 契约层 | `spec/` 下按业务域拆分的 OpenAPI 契约，唯一事实来源 |
| 生成链路 | `openapi-generator`（服务端 / Dart / Kotlin）+ `orval`（前端）生成脚本 |
| 研发 AI | 契约内编码流程、测试草稿生成、多端 / 多语言同步、编译与发布门禁 |
| 业务 AI | 可运行示范链路：模型网关、RAG 知识库（Dify 已打通 / RAGFlow 可切换 / 可自定义知识库）、自研智能体、OpenAPI→MCP 工具化、智能客服、问数 BI |
| 治理配置 | 网关鉴权、身份透传、RBAC / 租户隔离、脱敏、审计、限流熔断 |
| 评测模板 | AI 评测集骨架 + CI 门禁配置，研发侧看编译测试、业务侧看效果回归 |
| 交付服务 | 部署脚本、文档站（本站）、演示站点与各端 H5 演示、部署培训、基础技术答疑 |

## 交付边界（必须写清）%{#boundary}%

- 示范业务为 **Java Spring Cloud + Vue3 管理后台 + 视频 / 收藏 / 影单 / 评论 / 用户**，完整可跑
- **源码基础版含工程底座与研发 AI**，不含业务 AI、治理评测与部署培训
- **企业版中，研发 AI、业务 AI 提供可运行示范链路与治理骨架**，不是无限定制
- 知识库示范链路以 **Dify** 打通并验证；**RAGFlow 适配层与绑定已就绪**，切换需你方提供 RAGFlow 环境并完成联调验证（属实施范围）
- 其他语言与多端为 **契约对齐的工程骨架 / 基础示例**，可按骨架自行扩展或走定制实施
- **模型费用、第三方 API、私有化硬件、企业专属业务定制另计**
- **交付支持**：双引擎企业版含交付后 3 个月的部署答疑与缺陷修复，源码基础版 1 个月，均为工作日响应；长期运维与驻场另计
- 部署培训含启动、配置、契约生成、AI 网关 / RAG（Dify、RAGFlow）/ MCP 接入说明，**不含长期驻场**

## 实施落地：从签约到上线 %{#rollout}%

不是把源码丢给你就结束。**双引擎企业版**按下面六个阶段推进，每个阶段都有明确交付物与验收标准，你方只需指定业务负责人与一名技术对接人。

<section class="step-grid">

  <div class="step-card">
    <span class="step-no">阶段 01</span>
    <h4>契约梳理与评审</h4>
    <p>梳理现有接口与业务流程，整理为 <code>spec/</code> 下的 OpenAPI；同时圈定哪些能力允许被 AI 调用。</p>
  </div>

  <div class="step-card">
    <span class="step-no">阶段 02</span>
    <h4>底座搭建</h4>
    <p>Monorepo、多语言服务骨架、生成链路、网关与环境配置就位，构建与生成在测试环境跑通。</p>
  </div>

  <div class="step-card">
    <span class="step-no">阶段 03</span>
    <h4>研发 AI 接入</h4>
    <p>接入契约内编码流程、测试草稿生成与编译 / 发布门禁，先用一个真实业务模块跑通端到端。</p>
  </div>

  <div class="step-card">
    <span class="step-no">阶段 04</span>
    <h4>业务 AI 接入</h4>
    <p>模型网关与 RAG 知识库接入（Dify 已打通，RAGFlow 可切换绑定），契约接口工具化为 MCP，跑通智能客服与问数两条示范链路。</p>
  </div>

  <div class="step-card">
    <span class="step-no">阶段 05</span>
    <h4>治理与评测</h4>
    <p>身份透传、权限与租户隔离、脱敏、审计、限流熔断落地；用评测集跑一轮效果基线。</p>
  </div>

  <div class="step-card">
    <span class="step-no">阶段 06</span>
    <h4>上线与交接</h4>
    <p>部署脚本与演示站交付，完成部署培训与代码走读，由你的团队独立完成一次改动与发布。</p>
  </div>

</section>

| 阶段 | 关键交付物 | 验收标准 |
| --- | --- | --- |
| 契约梳理与评审 | `spec/` 契约、业务域划分、AI 可调用工具清单 | 契约评审通过，工具清单双方确认 |
| 底座搭建 | 可运行工程、生成脚本、环境与网关配置 | 测试环境生成与构建全部通过 |
| 研发 AI 接入 | 编码流程、测试草稿、编译与发布门禁 | 一个业务模块从契约走到页面并通过门禁 |
| 业务 AI 接入 | 模型网关、RAG 知识库、MCP 工具集、示范 Agent | 客服问答与问数各跑通一条链路 |
| 治理与评测 | 治理配置、审计留痕、评测集与基线报告 | 越权请求被拦截、操作可追溯、评测达标 |
| 上线与交接 | 生产部署、文档站、培训材料与答疑记录 | 你方独立完成一次改动并发布成功 |

> 落地过程中若发现超出标准版范围的专属业务，会先给出评估与报价，确认后再动工，不会边做边加价。

## 不包含什么 %{#excluded}%

- 服务器、域名、云资源与第三方服务费用
- 模型调用费用、第三方 API 费用、私有化部署硬件
- 第三方商业授权（如地图、短信、支付等）
- 你的企业专属业务定制开发（属于「定制实施」，按需报价）
- 长期驻场运维与 SLA 托管
- 商标、品牌素材的授权使用

## 适合谁 / 不适合谁 %{#fit}%

<section class="fit-grid">

  <div class="fit-card fit-card--yes">
    <h4>适合</h4>
    <ul class="fit-list">
      <li>要把 AI 同时接进研发流程与业务系统，需要同一套契约边界与治理的团队</li>
      <li>已决定做企业 AI 化，但缺工程底座、治理规范与评测手段</li>
      <li>要交付客服 / 问数 / 流程 Agent，又不能让 Agent 越权调内部接口</li>
      <li>要同时交付 Web / 桌面 / 移动端，不想每端重写请求层与类型</li>
      <li>后端多语言并存（Java 为主，Node / Python / Go / PHP / Rust / .NET 按需接入）</li>
      <li>准备把单体系统按业务域拆成微服务，并希望 AI 参与其中</li>
    </ul>
  </div>

  <div class="fit-card fit-card--no">
    <h4>不适合</h4>
    <ul class="fit-list">
      <li>只想开个账号直接用现成 SaaS，不打算自己开发</li>
      <li>只是单页面小工具，没有后端与多端诉求</li>
      <li>不需要源码，也不打算自己掌控部署与二次开发</li>
      <li>需要厂商长期驻场运维与 SLA 兜底（本架构为源码交付，不含运维托管）</li>
    </ul>
  </div>

</section>

## 常见问题 %{#faq}%

**这套架构和 AI 大模型、AI 编程工具是什么关系？**
互补。模型平台提供模型能力，AI 编程工具提高写码速度；莂源不替代它们，而是给它们准备落地环境——契约是 AI 能读懂的接口事实，Monorepo 让 AI 看到全栈上下文，生成链路与治理门禁保证产出可编译、可校验、可发布。

**有几个版本？**
两个正式版本：源码基础版（¥5,000，工程源码 + 研发 AI）与双引擎企业版（¥10,000，再加业务 AI、治理评测与部署培训）。专属业务与私有化走按需定制。

**先买基础版，后面能升级吗？**
可以。基础版后续按差价升级到双引擎企业版，不必重买。

**业务 AI 是「能聊天的壳」吗？**
不是。它必须落在契约边界内：模型网关统一管控，RAG 只检索授权知识，Agent 只能调列入契约的工具，写操作与高风险动作人工确认。

**知识库必须用 Dify 或 RAGFlow 吗？**
不是必须。知识库的登记、权限、绑定与审计都在业务库，原件落在对象存储；Dify 链路已打通（建库、入库、检索问答、重建索引与软删同步），RAGFlow 适配层与绑定已就绪，启用时只改环境变量与绑定，不改业务代码、契约与前端。不想用这两者，也可以按同一套登记与检索引擎接口接入自定义知识库。未启用时问答直接返回 `503`，不会静默切回 Dify。

**智能体是自己实现，还是另有平台？**
企业版自带自研智能体服务：智能体在契约内编排 MCP 工具，只能调用登记进契约的接口，写操作先审批并带幂等键；每次运行的意图、步骤、工具链、命中文档与令牌用量都落运行记录，可在审计中心按 `traceId` 回放。

**为什么企业版是这个价格？**
¥10,000 对应的是可运行的落地工程与治理骨架，而不是功能清单：契约底座 + 双引擎 + 治理评测 + 部署培训，任一项单独找人做都不止这个量级。

**企业版还能再定制吗？**
可以。企业专属业务、私有化部署与指定端接入属于「定制实施」，单独评估报价；标准企业版的价格固定为 ¥10,000。

**交付后有支持吗？**
双引擎企业版含交付后 3 个月的部署答疑与缺陷修复，源码基础版 1 个月，均为工作日响应；超出后可按次或按年续支持。

**交付形式是什么？**
整套 Git 仓库源码 + 文档站，含契约、服务端、各端应用、脚本与部署配置；企业版另含 AI 双引擎示范链路、治理配置、评测模板与部署培训。

**技术栈可以换吗？**
可以。服务端支持 Java / Node / Python / Go / PHP / Rust / .NET 多语言，各有骨架；契约不变即可替换实现。

**能直接商用吗？**
架构与代码可直接用于自有项目；如需二次分发或团队内部推广，建议先沟通确认范围。

**后续升级怎么办？**
架构按模块分层，升级时按模块替换，不需要整体推翻；定制实施可协助迁移。

**没有运维能部署吗？**
部署脚本与文档已覆盖构建、上传与 nginx 配置；如需代部署，属于「定制实施」。

## 下一步 %{#next}%

- 想先看效果：[管理后台演示](http://demo.bieyuan.cc/)｜[移动端演示](/demo-reactnative.html)
- 咨询作者微信：bie-yuan

<style>
.pain-grid,
.layer-grid,
.value-grid {
  display: grid;
  gap: 16px;
  margin: 24px 0 8px;
}

.pain-grid,
.value-grid {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.layer-grid {
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.pain-card,
.layer-card,
.value-card {
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.pain-card h4,
.layer-card h4,
.value-card h4 {
  margin: 0 0 8px;
  border-top: none;
  padding-top: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.layer-card h4 {
  color: var(--vp-c-brand-1);
}

.pain-card p,
.layer-card p,
.value-card p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.7;
}

.layer-index {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.fit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin: 24px 0 8px;
}

.fit-card {
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.fit-card--yes {
  border-color: var(--vp-c-brand-1);
}

.fit-card h4 {
  margin: 0 0 10px;
  border-top: none;
  padding-top: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.fit-card--yes h4 {
  color: var(--vp-c-brand-1);
}

.fit-card--no h4 {
  color: var(--vp-c-text-2);
}

.fit-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.fit-list li {
  position: relative;
  margin: 0 0 8px;
  padding-left: 20px;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.65;
}

.fit-list li::before {
  position: absolute;
  left: 0;
  font-weight: 700;
}

.fit-card--yes .fit-list li::before {
  content: "✓";
  color: var(--vp-c-brand-1);
}

.fit-card--no .fit-list li::before {
  content: "×";
  color: var(--vp-c-text-3);
}

.product-hero {
  margin: 24px 0 28px;
  padding: 28px 26px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.product-name {
  margin: 0 0 10px;
  color: var(--vp-c-brand-1);
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1.3;
}

.product-sub {
  margin: 0 0 10px;
  font-size: 1rem;
  font-weight: 600;
}

.product-desc {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.88rem;
  line-height: 1.7;
}

.step-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin: 24px 0 8px;
}

.step-card {
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.step-no {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--vp-c-brand-1);
}

.step-card h4 {
  margin: 0 0 8px;
  border-top: none;
  padding-top: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.step-card p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.7;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px 24px;
  margin: 24px 0 8px;
}

.feature-item {
  position: relative;
  padding-left: 20px;
}

.feature-item::before {
  content: "◆";
  position: absolute;
  top: 0.3em;
  left: 0;
  color: var(--vp-c-brand-1);
  font-size: 0.7rem;
}

.feature-item strong {
  display: block;
  margin-bottom: 4px;
  font-size: 0.9rem;
}

.feature-item span {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.65;
}

.pricing-lead {
  margin: 12px 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.92rem;
}

.price-glance {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin: 24px 0 8px;
  padding: 18px 22px;
  border: 1px solid var(--vp-c-divider);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 40%, var(--vp-c-divider));
  border-radius: 14px;
  background:
    linear-gradient(135deg, var(--vp-c-brand-soft), transparent 62%),
    var(--vp-c-bg-soft);
  box-shadow:
    0 12px 30px rgba(15, 23, 42, 0.14),
    0 1px 0 rgba(255, 255, 255, 0.06) inset;
}

.dark .price-glance {
  box-shadow:
    0 16px 38px rgba(0, 0, 0, 0.42),
    0 1px 0 rgba(255, 255, 255, 0.04) inset;
}

.price-glance-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.price-glance-name {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}

.price-glance-value {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--vp-c-text-1);
}

.price-glance-value em {
  font-size: 0.9rem;
  font-style: normal;
  margin-right: 1px;
}

.price-glance-value small {
  margin-left: 2px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.price-glance-value--text {
  font-size: 1.05rem;
  padding-top: 4px;
}

.price-glance-note {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.price-glance-link {
  margin-left: auto;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.pricing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin: 20px 0 40px;
}

.pricing-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 28px 26px;
  border: 1px solid var(--vp-c-divider);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 26%, var(--vp-c-divider));
  border-radius: 14px;
  background:
    linear-gradient(135deg, var(--vp-c-brand-soft), transparent 58%),
    var(--vp-c-bg-soft);
  box-shadow:
    0 12px 30px rgba(15, 23, 42, 0.12),
    0 1px 0 rgba(255, 255, 255, 0.05) inset;
}

.dark .pricing-card {
  box-shadow:
    0 16px 38px rgba(0, 0, 0, 0.4),
    0 1px 0 rgba(255, 255, 255, 0.04) inset;
}

.pricing-card--featured {
  border-color: var(--vp-c-brand-1);
  background:
    linear-gradient(135deg, var(--vp-c-brand-soft), transparent 52%),
    var(--vp-c-bg-soft);
  box-shadow:
    0 18px 44px rgba(15, 23, 42, 0.2),
    0 0 0 1px color-mix(in srgb, var(--vp-c-brand-1) 45%, transparent) inset;
}

.dark .pricing-card--featured {
  box-shadow:
    0 22px 50px rgba(0, 0, 0, 0.5),
    0 0 0 1px color-mix(in srgb, var(--vp-c-brand-1) 45%, transparent) inset;
}

.pricing-flag {
  position: absolute;
  top: -1px;
  right: 24px;
  padding: 4px 12px;
  border-radius: 0 0 8px 8px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.pricing-flag--ghost {
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
}

.pricing-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 600;
  border-top: none;
  padding-top: 0;
}

.pricing-desc {
  margin: 0 0 16px;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.7;
  min-height: 3em;
}

.pricing-price {
  color: var(--vp-c-brand-1);
  font-size: 2.4rem;
  font-weight: 700;
  line-height: 1;
}

.pricing-price--custom {
  font-size: 1.8rem;
}

.pricing-symbol {
  margin-right: 2px;
  font-size: 1.2rem;
  font-weight: 600;
}

.pricing-unit {
  margin-left: 6px;
  color: var(--vp-c-text-3);
  font-size: 0.9rem;
  font-weight: 500;
}

.pricing-note {
  margin: 8px 0 18px;
  color: var(--vp-c-text-3);
  font-size: 0.82rem;
}

.pricing-list {
  flex: 1;
  margin: 0 0 24px;
  padding: 0;
  list-style: none;
}

.pricing-list li {
  position: relative;
  margin: 0 0 10px;
  padding-left: 22px;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.6;
}

.pricing-list li::before {
  content: "✓";
  position: absolute;
  left: 0;
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.vp-doc .pricing-cta {
  display: block;
  padding: 12px 18px;
  border-radius: 8px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 0.92rem;
  font-weight: 600;
  text-align: center;
  transition: opacity 0.2s ease;
}

.vp-doc .pricing-cta:hover {
  opacity: 0.88;
  color: #fff;
}

.vp-doc .pricing-cta--ghost {
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
}

.vp-doc .pricing-cta--ghost:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.pricing-grid--split {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
}

.pricing-card--wide {
  grid-column: 1 / -1;
}

.pricing-card--wide .pricing-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 4px 24px;
}

@media (max-width: 720px) {
  .pricing-grid,
  .pricing-grid--split {
    grid-template-columns: 1fr;
  }

  .pricing-card--wide {
    grid-column: auto;
  }

  .pricing-desc {
    min-height: 0;
  }

  .price-glance {
    gap: 14px 20px;
  }

  .price-glance-link {
    margin-left: 0;
  }
}
</style>
