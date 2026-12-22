---
layout: home

title: 莂源
titleTemplate: 契约驱动的多语言全栈开发体系。以 OpenAPI 契约为唯一事实来源，在 Monorepo 中统一管理多语言服务与多端应用。改一处契约，全栈类型同步、编译期校验；AI 贯穿生成、测试与安全发布。兼容主流微服务与多语言服务端框架。

hero:
  name: 莂源
  text: "契约驱动的多语言全栈开发体系"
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
      text: 演示系统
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

<HomeSponsors />
