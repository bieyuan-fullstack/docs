---
layout: home

title: bieyuan
titleTemplate: "Contract-Driven Full-Stack Delivery System for Multi-Language, Multi-Platform Monorepos. OpenAPI contracts as the single source of truth, unifying multi-language services and multi-platform apps in a Monorepo. Change a contract once — types stay in sync across the stack and are validated at compile time; AI spans generation, testing and secure release. Compatible with mainstream microservice and multi-language backend frameworks."

hero:
  name: bieyuan
  text: "Contract-Driven Full-Stack Delivery\nfor Multi-Language Monorepos"
  tagline: "OpenAPI contracts as the single source of truth, unifying multi-language services and multi-platform apps in a Monorepo. Change a contract once — types stay in sync across the stack and are validated at compile time; AI spans generation, testing and secure release. Compatible with mainstream microservice and multi-language backend frameworks."
  image:
    src: /logokai.png
    alt: bieyuan
    id: "image-src-kai"
  actions:
    - theme: brand
      text: Get Started
      link: /en/introduction.html
    - theme: alt
      text: Admin Dashboard Demo
      link: http://demo.bieyuan.cc/

features:
  - title: 💡 Mainstream Frontend Architecture
    details: Using the latest frontend architecture Vue3+Pinia+Vite+TS+Element-plus, supporting JavaScript and TypeScript with precise Skills control, boosting development efficiency by 8-10x.
  - title: ⚙️ Automatic Intelligence
    details: Automatic component importing, intelligent TS syntax error checking and hints for better development experience, declarative Skill boundaries, screenshot to code for production.
  - title: 🛠️ Dozens of Common Components
    details: Unified search area and table area components for various big data displays, consistent UI style, code format and rendering performance optimization.
  - title: 📰 Dozens of Product Interaction Effects
    details: No need for design mockups or product prototypes, frontend can write pages directly, saving project time. Complex page interactions with just a few lines of code.
  - title: 🖼️ Beautiful UI and Smart Business Components
    details: 5 layouts, 3 themes, countless color combinations covering most use cases, with dashboard templates and portal templates for maximum efficiency.
  - title: 💻 Monorepo Unified Management and Efficient Reuse
    details: Monorepo uses pnpm workspaces to centralize main app, multiple micro-apps, and shared component libraries in one repository.
---

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import HomeSponsors from '@theme/components/HomeSponsors.vue'

const eyeState = ref(0)
const isBlinking = ref(false)
// 挂在 window 上，避免切换语言后组件重建导致多个眨眼定时器并存
const BLINK_TIMER_KEY = '__bieyuanBlinkTimer'

// 执行单次眨眼动画
async function blinkOnce() {
  isBlinking.value = true

  // 闭眼
  eyeState.value = 1
  await sleep(260) // 闭眼持续时间

  // 睁眼
  eyeState.value = 0
  await sleep(260) // 睁眼持续时间

  isBlinking.value = false
}

// 随机时间后触发眨眼
function scheduleBlink() {
  if (isBlinking.value) return

  // 随机间隔时间（1-3秒）
  const randomDelay = 1000 + Math.random() * 2000
  const win = window as any
  win[BLINK_TIMER_KEY] = setTimeout(() => {
    doubleBlink().then(scheduleBlink)
  }, randomDelay)
}

// 执行连续两次眨眼
async function doubleBlink() {
  if (isBlinking.value) return

  await blinkOnce()
  await sleep(50) // 两次眨眼之间的间隔
  await blinkOnce()
}

// 辅助函数：模拟sleep
function sleep(ms: any) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

watch(eyeState, (newState) => {
  if (newState === 1) {
    // 闭眼时
    if (document.querySelector('#image-src-kai') &&  document.querySelector('#image-src-bi')){
      document.querySelector('#image-src-kai').style.display = 'none'
      document.querySelector('#image-src-bi').style.display = 'block'
    }
  } else {
    // 睁眼时
    if (document.querySelector('#image-src-kai') &&  document.querySelector('#image-src-bi')){
     document.querySelector('#image-src-kai').style.display = 'block'
     document.querySelector('#image-src-bi').style.display = 'none'
    }
  }
})

onMounted(() => {
  const container = document.querySelector('.image-container')
  if (!container) return
  // 清理上一页注入的 logo，避免中英文切换后出现多个
  container.querySelectorAll('.interactive-logo-mount').forEach((el) => el.remove())
  const bis = container.querySelectorAll<HTMLImageElement>('#image-src-bi')
  bis.forEach((el, index) => {
    if (index > 0) el.remove()
  })
  const kai = container.querySelector<HTMLElement>('#image-src-kai')
  if (kai) kai.style.display = 'block'
  if (!bis.length) {
    const firstChild = container.firstElementChild
    const img = document.createElement('img')
    img.src = '/logobi.png'
    img.alt = 'bieyuan'
    img.className = 'VPImage image-src'
    img.id = 'image-src-bi'
    img.style.display = 'none'
    container.insertBefore(img, firstChild?.nextElementSibling ?? null)
  }
  if (!(window as any)[BLINK_TIMER_KEY]) scheduleBlink()
})

onBeforeUnmount(() => {
  const win = window as any
  if (win[BLINK_TIMER_KEY]) clearTimeout(win[BLINK_TIMER_KEY])
  win[BLINK_TIMER_KEY] = null
})
</script>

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
