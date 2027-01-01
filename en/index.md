---
layout: home

title: bieyuan
titleTemplate: "Make enterprise AI safe to adopt, ready to use and built to land. No uncontrolled code changes, no uncontrolled business calls, no data leaks. One foundation supports both development AI and business AI, with controllable permissions, audit trails and clear accountability."

hero:
  name: bieyuan
  text: "Make Enterprise AI Safe to Adopt, Ready to Use, Built to Land"
  tagline: "Development: write only the contract — change it once, every client syncs;<br>Business: keep existing systems untouched — connect LLMs to ship support, data Q&A and workflows;<br>Governance: per-person permissions, every action logged, accountability traceable."
  image:
    src: /logo.svg
    alt: bieyuan
    id: "image-src-kai"
  actions:
    - theme: brand
      text: Get Started
      link: /en/introduction.html
    - theme: alt
      text: Admin Dashboard Demo
      link: http://demo.bieyuan.cc/
    - theme: alt
      text: React Native mobile demo
      link: /demo-reactnative.html
      target: _blank
      rel: noopener
    - theme: alt
      text: Flutter mobile demo
      link: /demo-flutter.html
      target: _blank
      rel: noopener
    - theme: alt
      text: UniApp mobile demo
      link: /demo-uniapp.html
      target: _blank
      rel: noopener
    - theme: alt
      text: UniApp X mobile demo
      link: /demo-uniappx.html
      target: _blank
      rel: noopener
    - theme: alt
      text: KMP (Kotlin + Swift) native mobile demo
      link: /demo-kmp.html
      target: _blank
      rel: noopener
    - theme: alt
      text: Electron desktop demo
      link: /demo-electron.html
      target: _blank
      rel: noopener
    - theme: alt
      text: NW.js desktop demo
      link: /demo-nwjs.html
      target: _blank
      rel: noopener
    - theme: alt
      text: Tauri desktop demo
      link: /demo-tauri.html
      target: _blank
      rel: noopener
    - theme: alt
      text: Get the Bieyuan Full-Stack Architecture
      link: /en/pricing.html
    - theme: alt
      text: Watch Video Intro
      link: https://www.youtube.com/watch?v=uunoiqGr-MQ
      target: _blank
      rel: noopener

features:
  - title: 🖱️ Development AI | Prototype to Interaction
    details: "Reviewing the prototype means the interaction spec is final. Hand prototypes and wireframes to AI and get clickable, navigable, integration-ready pages: components, state, routing and APIs in one pass. How to check: every page on the demo site is clickable, not a static mock."
  - title: ⚙️ Development AI | Contract-Driven Sync
    details: "OpenAPI is the single standard; database fields, APIs and frontend types stay in lockstep. Change one contract and the whole stack follows, with problems surfaced at compile time. How to check: change a field and server and client types sync or fail immediately."
  - title: 🚀 Development AI | AI-Enhanced Delivery
    details: "Incremental builds compile only what changed; AI writes tests and validates contracts, narrowing the regression scope so issues are blocked before release. How to check: every commit reports the modules it affects."
  - title: 🤖 Business AI | Safe Integration
    details: "A model gateway centralises access and connects to RAG and existing APIs for support, analytics Q&A and workflow scenarios. Tools are authorised by contract, so AI can only call registered APIs and never reaches the database directly. How to check: unregistered calls are rejected and logged."
  - title: 🧠 Business AI | Engines swap, business stays; indexes are disposable, originals are not
    details: "Knowledge bases run on Dify or RAGFlow — or on a knowledge base you build yourself: MySQL holds records, permissions and audits, object storage keeps originals, and the engine only builds a rebuildable index. In-house agents orchestrate MCP tools inside the contract. Switching engines only touches environment variables and bindings — business code, contracts and frontend stay untouched."
  - title: 🛡️ Business AI | Permissions and Audit to the Person
    details: "Identity passthrough, RBAC, tenant isolation and sensitive-field masking; code changes, AI calls and data access are all logged, traceable to a person and rollback-ready. How to check: any AI call can be traced to caller, time, parameters and result."
  - title: 🏗️ One Foundation | Multi-Platform, Multi-Language
    details: "One contract covers web, mobile, desktop, mini programs and multi-language services. While the contract is unchanged, changes ship per module without a full regression. How to check: adding a new client only binds to the contract, with zero backend changes."
  - title: ☁️ One Foundation | Cloud-Native Infrastructure
    details: "Containerised deployment reproduces an environment in one command; autoscaling under load and automatic recovery sharply cut on-call effort. How to check: a single command brings up the full environment."
  - title: 🧩 One Foundation | Monorepo Engineering
    details: "Contracts, backend and clients live in one repository, giving AI full-stack context; shared types change once and apply everywhere, and both source code and deployment stay entirely yours. How to check: one commit of a type change propagates across the stack."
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
  <h2 class="practice-title">Practitioners and Case Studies</h2>
  <p class="practice-desc">Contract-first and Spec-Driven Development (SDD) are not whiteboard concepts — leading teams at home and abroad already run them as standard production workflows.</p>

  <div class="practice-group">
    <h3 class="practice-group-title">Production Practice in Global Companies</h3>
    <p class="practice-group-desc">Global enterprises mostly land this idea through API Contract-First and consumer-driven contract testing.</p>
    <div class="practice-grid">
      <article class="practice-card">
        <div class="practice-card-name">Cisco</div>
        <p>In the Cisco IQ platform, OpenAPI 3.2 is defined as the absolute boundary of the system: the API docs developers see, the underlying database fields, the index layer and the data exposed to AI agents must all stay strictly consistent.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Netflix</div>
        <p>When evolving APIs across teams, Netflix runs Pact-based consumer-driven contract tests in CI to continuously verify upstream and downstream contracts, avoiding heavy inter-team approval gates.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">GitLab</div>
        <p>Its architecture decision records require modular HTTP APIs to ship with OpenAPI specs that meet a quality baseline, and treat this as a platform governance standard.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Shopify</div>
        <p>Listed in public material as a representative adopter of Spec-Driven Development (SDD) and engineering tooling, emphasizing constraints at definition time to guarantee downstream delivery reliability.</p>
      </article>
    </div>
  </div>

  <div class="practice-group practice-group--cn">
    <h3 class="practice-group-title">Scale Adoption in Chinese Tech Companies</h3>
    <p class="practice-group-desc">Major Chinese companies — especially e-commerce and core internet businesses — have made Spec-Driven Development (SDD) a standard practice for AI coding and engineering efficiency in recent years.</p>
    <div class="practice-grid">
      <article class="practice-card">
        <div class="practice-card-name">Alibaba (Tmall / Taote)</div>
        <p>The Tmall subsidy team uses Spec-Driven plus Copilot in server-side AI coding to deliver new requirements on legacy projects directly; the Taote team treats SDD as the path where the spec is the single source of truth driving code, tests and docs generation.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Baidu</div>
        <p>Uses Rules to pin down engineering scope so AI stays on track, and treats "unified environment + spec-driven + engineering tooling" as the core means for AI to write reliable code.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Dewu</div>
        <p>Published a full-stack practice built on Harness + SDD + multi-repo management, exploring generating both frontend and backend specs to constrain full-stack delivery.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Tencent</div>
        <p>In systems such as CodeBuddy, contracts and specs serve as underlying infrastructure, pushing standardization and automation of the development process.</p>
      </article>
      <article class="practice-card">
        <div class="practice-card-name">Xiaohongshu</div>
        <p>After AI-generated code reached 85% internally, it adapted SDD and folded it into actual workflows.</p>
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

/* 5 cards in the second group: first 4 fill a row, the last spans full width */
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
