---
layout: home

title: 莂源
titleTemplate: 让企业 AI 真正敢用、能用、能落地。写代码不乱改，接业务不乱调，用数据不泄密。一套底座同时支撑研发 AI 与业务 AI，全程权限可控、操作留痕、责任可追溯。

hero:
  name: 莂源
  text: "让企业 AI 真正敢用、能用、能落地"
  tagline: "研发：只写契约，改一处，多端同步；<br>业务：旧系统不动，接入大模型，落地客服、数据问答与流程自动化；<br>治理：权限到人、操作留痕、责任可追。"
  image:
    src: /logo.svg
    alt: 莂源
    id: "image-src-kai"
  actions:
    - theme: brand
      text: 开始使用
      link: /introduction.html
    - theme: alt
      text: 管理后台演示
      link: http://demo.bieyuan.cc/
    - theme: alt
      text: reactNative移动端演示
      link: /demo-reactnative.html
      target: _blank
      rel: noopener
    - theme: alt
      text: flutter移动端演示
      link: /demo-flutter.html
      target: _blank
      rel: noopener
    - theme: alt
      text: uniapp移动端演示
      link: /demo-uniapp.html
      target: _blank
      rel: noopener
    - theme: alt
      text: uniappx移动端演示
      link: /demo-uniappx.html
      target: _blank
      rel: noopener
    - theme: alt
      text: kmp(kotlin+swift)原生移动端演示
      link: /demo-kmp.html
      target: _blank
      rel: noopener
    - theme: alt
      text: electron桌面端演示
      link: /demo-electron.html
      target: _blank
      rel: noopener
    - theme: alt
      text: nwjs桌面端演示
      link: /demo-nwjs.html
      target: _blank
      rel: noopener
    - theme: alt
      text: tauri桌面端演示
      link: /demo-tauri.html
      target: _blank
      rel: noopener
    - theme: alt
      text: 获取莂源全栈架构
      link: /pricing.html
    - theme: alt
      text: 观看视频介绍
      link: https://www.bilibili.com/video/BV19i2YzSENr/?vd_source=8808d7384bb07b5d200d074c44f6ca73
      target: _blank
      rel: noopener

features:
  - title: 🖱️ 研发 AI ｜ 原型到交互
    details: 原型评审即交互定稿。把原型、线框图交给 AI，直接产出可点击、可跳转、可联调的真页面，组件、状态、路由与接口一次落地。可验证：演示站每个页面都能点通，不是静态图。
  - title: ⚙️ 研发 AI ｜ 契约驱动协同
    details: 以 OpenAPI 为唯一标准，库表、接口与前端类型三态联动；改一处契约，全栈同步，问题在编译期暴露。可验证：改一个字段，服务端与各端类型立刻同步或报错。
  - title: 🚀 研发 AI ｜ AI 增强持续交付
    details: 增量构建只编译变更模块；AI 生成测试并校验契约，精准圈定回归范围，问题在上线前拦住。可验证：每次提交自动给出受影响模块清单。
  - title: 🤖 业务 AI ｜ 安全接入
    details: 模型网关统一收口，对接 RAG 与现有接口，支撑客服、问数与流程场景；工具按契约授权，AI 只能调登记过的接口，禁止直连数据库。可验证：未登记的调用直接拒绝并留痕。
  - title: 🧠 业务 AI ｜ 引擎可换，业务不动；索引可丢，原件不丢
    details: 知识库可接 Dify 或 RAGFlow，也可自定义知识库：MySQL 存登记、权限与审计，对象存储留原件，引擎只做可重建索引；自研智能体在契约内编排 MCP 工具。切换引擎只改环境变量与绑定，业务代码、契约、前端都不动。
  - title: 🛡️ 业务 AI ｜ 权限与审计到人
    details: 身份透传、RBAC、租户隔离与敏感字段脱敏；代码变更、AI 调用与数据访问全程留痕，可追溯到人、可回滚。可验证：任意一次 AI 调用都能查到调用人、时间、参数与结果。
  - title: 🏗️ 一底座 ｜ 多端多语言全栈
    details: 一套契约覆盖 Web、App、桌面、小程序与多语言服务端；契约不变时，局部改动按模块独立部署迭代，无需全量回归。可验证：新增一个端只对接契约，后端零改动。
  - title: ☁️ 一底座 ｜ 云原生基础设施
    details: 容器化部署，环境一键复现；流量自动扩缩容，服务异常自动恢复，大幅降低值守成本。可验证：一条命令拉起完整环境。
  - title: 🧩 一底座 ｜ Monorepo 统一工程
    details: 契约、后端与多端同仓管理，AI 拥有全栈上下文；共享类型一处修改全局生效，源码与部署完全自有。可验证：类型改动一次提交即可贯穿全栈。
---

<script setup lang="ts">
import { onBeforeUnmount, onMounted, createApp, h } from 'vue'
import HomeSponsors from '@theme/components/HomeSponsors.vue'
import InteractiveLogo from '@theme/components/InteractiveLogo.vue'

// 挂在 window 上，保证组件实例重建后仍能卸载上一次创建的应用
const LOGO_APP_KEY = '__bieyuanLogoApp'

function mountInteractiveLogo() {
  const container = document.querySelector('.image-container')
  if (!container) return
  const win = window as any
  // 隐藏默认 hero 图片，挂载交互式 logo
  const imgs = container.querySelectorAll('img')
  imgs.forEach((img) => ((img as HTMLElement).style.display = 'none'))
  // 先清理上一次挂载，避免中英文切换后重复出现多个 logo
  win[LOGO_APP_KEY]?.unmount()
  win[LOGO_APP_KEY] = null
  container.querySelectorAll('.interactive-logo-mount, #image-src-bi').forEach((el) => el.remove())
  const mountEl = document.createElement('div')
  mountEl.className = 'interactive-logo-mount'
  container.appendChild(mountEl)
  const app = createApp({ render: () => h(InteractiveLogo) })
  app.mount(mountEl)
  win[LOGO_APP_KEY] = app
}

onMounted(mountInteractiveLogo)

onBeforeUnmount(() => {
  const win = window as any
  win[LOGO_APP_KEY]?.unmount()
  win[LOGO_APP_KEY] = null
})
</script>

<style>
.interactive-logo-mount {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>

<section class="practice-cases">
  <h2 class="practice-title">实践者与落地案例</h2>
  <p class="practice-desc">契约优先（Contract-First）与规范驱动开发（SDD）不是纸面概念，国内外一线团队已经把它跑成了标准生产流程。</p>

  <div class="practice-group">
    <h3 class="practice-group-title">国外企业的生产实践</h3>
    <p class="practice-group-desc">国外大厂主要通过 API 契约优先（Contract-First）和消费者驱动契约测试来落地这一理念。</p>
    <div class="practice-grid">
      <article class="practice-card">
        <div class="practice-card-name">Cisco（思科）</div>
        <p>在 Cisco IQ 平台中，将 OpenAPI 3.2 定义为系统的绝对边界，要求开发者看到的 API 文档、底层数据库字段、索引层以及向 AI Agent 暴露的数据全部保持严格一致。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Netflix</div>
        <p>在跨团队 API 演进中，通过基于 Pact 的消费者驱动契约测试，在 CI 中持续验证上下游服务契约，避免团队间形成繁琐的审批门槛。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">GitLab</div>
        <p>在架构决策记录中明确要求，其模块化 HTTP API 必须随发布附带达到质量基准的 OpenAPI 规范，并作为平台治理标准。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Shopify</div>
        <p>被公开资料列为采用规范驱动开发（SDD）与工程化工具的代表企业之一，强调在定义阶段做足约束以保证后续交付可靠性。</p>
      </article>
    </div>
  </div>

  <div class="practice-group practice-group--cn">
    <h3 class="practice-group-title">国内大厂的规模化落地</h3>
    <p class="practice-group-desc">国内大厂（尤其是电商与互联网核心业务）近几年都在把 Spec-Driven Development（SDD，规范驱动开发）作为 AI 编码与工程提效的标准动作。</p>
    <div class="practice-grid">
      <article class="practice-card">
        <div class="practice-card-name">阿里巴巴（天猫/淘特）</div>
        <p>天猫百亿补贴团队在服务端 AI Coding 中采用 Spec-Driven 配合 Copilot，直接交付历史遗留项目的新需求；淘特团队也明确将 SDD 作为「以规格为唯一真理源，驱动代码、测试、文档自动生成」的演进方向。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">百度</div>
        <p>通过 Rules 固化工程范围避免 AI 跑偏，并将「统一环境 + 规格驱动 + 工程化工具」作为让 AI 可靠写代码的核心手段。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">得物</div>
        <p>公开了基于 Harness + SDD + 多仓管理的全栈开发实践，探索同时产出前端与后端规格来约束全栈交付。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">腾讯</div>
        <p>在 CodeBuddy 等体系中将契约与规约作为底层基建，推进开发流程的标准化与自动化。</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">小红书</div>
        <p>内部 AI 代码占比达到 85% 后，对 SDD 进行了适配调整，将其融入实际工作流中。</p>
      </article>
    </div>
  </div>
</section>

<style>
.practice-cases {
  max-width: 1152px;
  margin: 48px auto 64px;
  padding: 0 24px;
}

.practice-title {
  margin: 0 0 8px;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  border-top: none;
  padding-top: 0;
}

.practice-desc {
  margin: 0 0 40px;
  max-width: 900px;
  color: var(--vp-c-text-2);
  font-size: 0.95rem;
  line-height: 1.75;
}

.practice-group + .practice-group {
  margin-top: 40px;
}

.practice-group-title {
  margin: 0 0 6px;
  font-size: 1.05rem;
  font-weight: 600;
  border-top: none;
  padding-top: 0;
}

.practice-group-desc {
  margin: 0 0 16px;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.75;
}

.practice-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.practice-card {
  padding: 18px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background-color: var(--vp-c-bg-soft);
}

.practice-card-name {
  margin-bottom: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.practice-card p {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

/* 国内组 5 家：前 4 家铺满一行，末张横跨整行 */
.practice-group--cn .practice-card:last-child {
  grid-column: 1 / -1;
  display: flex;
  align-items: baseline;
  gap: 16px;
}

.practice-group--cn .practice-card:last-child .practice-card-name {
  flex: none;
  margin-bottom: 0;
}

@media (max-width: 1023px) {
  .practice-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .practice-cases {
    padding: 0 20px;
  }

  .practice-title {
    font-size: 1.25rem;
  }

  .practice-grid {
    grid-template-columns: 1fr;
  }

  .practice-group--cn .practice-card:last-child {
    display: block;
  }

  .practice-group--cn .practice-card:last-child .practice-card-name {
    margin-bottom: 8px;
  }

  .practice-group + .practice-group {
    margin-top: 32px;
  }
}
</style>

<HomeSponsors />
