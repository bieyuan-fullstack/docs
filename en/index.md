---
layout: home

title: bieyuan
titleTemplate: "Contract-Driven Multi-Language Full-Stack Development System. OpenAPI contracts as the single source of truth, unifying multi-language services and multi-platform apps in a Monorepo. Change a contract once — types stay in sync across the stack and are validated at compile time; AI spans generation, testing and secure release. Compatible with mainstream microservice and multi-language backend frameworks."

hero:
  name: bieyuan
  text: "Contract-Driven\nMulti-Language Full-Stack Development System"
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
      text: Live Demo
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

<HomeSponsors />
