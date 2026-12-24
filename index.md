---
layout: home

title: 莂源
titleTemplate: 面向多语言多端 Monorepo 的契约驱动全栈交付体系。以 OpenAPI 契约为唯一事实来源，在 Monorepo 中统一管理多语言服务与多端应用。改一处契约，全栈类型同步、编译期校验；AI 贯穿生成、测试与安全发布。兼容主流微服务与多语言服务端框架。

hero:
  name: 莂源
  text: "面向多语言多端 Monorepo 的契约驱动全栈交付体系"
  tagline: "以 OpenAPI 契约为唯一事实来源，在 Monorepo 中统一管理多语言服务与多端应用。改一处契约，全栈类型同步、编译期校验；AI 贯穿生成、测试与安全发布。兼容主流微服务与多语言服务端框架。"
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

features:
  - title: 🖱️ 原型到交互
    details: 把原型、线框图交给 AI，直接产出能点、能跳、能联调的真页面，组件、状态、路由、接口一次落地。原型评审通过就等于交互定稿，不用等开发做完才发现流程走不通。
  - title: ⚙️ 契约驱动的前后端协同
    details: 接口定义是唯一标准，后端和前端代码都从它生成。接口改了，前端类型马上跟着变，编译时就能发现问题，不用等联调才吵起来。
  - title: 🚀 AI 增强的持续交付
    details: 改了哪块就构建哪块，没动过的部分直接跳过。接口测试和页面测试在流水线里自动跑，问题在上线前就被拦住，AI 还能帮忙写测试、查代码。
  - title: 🏗️ 多端多语言全栈架构
    details: 前端 Vue3、Electron、React Native、Flutter、UniApp、KMP，后端 Java、Python、Node、Go、PHP、Rust、.NET——每一端、每一门语言都吃同一套契约。按业务拆成独立小服务，各自部署、各自迭代，改一个功能不用回归整个系统。
  - title: ☁️ 云原生基础设施
    details: 容器化部署，环境一键复现，再也不说"在我电脑上是好的"。流量大了自动扩容，服务挂了自动恢复，不用半夜爬起来手工重启。
  - title: 🧩 Monorepo 统一工程管理
    details: 前端、后端、接口定义都在同一个仓库里，改一个共享类型不用再跑三个仓库各改一遍。AI 能看到全部代码，一次改动就能贯穿前后端。
  - title: 🔗 三态协同联调
    details: 数据库加个字段，AI 自动把后端实体、接口定义、前端类型全部同步改好。联调不再是三个人约时间对接口，提交前就自动验证三方一致。
  - title: 💎 全链路自验证兜底
    details: 数据库变更从最怕的事变成可控的事，回归范围精确计算不用全量猜，AI 改完的代码有自动测试兜底验证——人只管审查，不用当"人肉同步器"。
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
