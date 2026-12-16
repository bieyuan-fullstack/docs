# 简介 %{#introduction}%

<!-- <VueSchoolLink
  href="https://vueschool.io/lessons/introduction-to-莂源"
  title="Get started with 莂源"
/> -->

<MasteringPiniaLink
  href="https://play.gumlet.io/embed/6938e0277aaaf18e07cbd40b"
  mp-link="https://www.bilibili.com/video/BV1bD2UBiEMS/"
  title="观看视频介绍"
/>

莂源 是 AI 增强的企业级全端全栈快速构建体系：以 Design-to-Code 和 AI 辅助软件工程贯通原型、UI 设计到代码生成，以 AI 增强 DevOps 加速交付；目标系统采用微前端 + 多端统一 + 微服务 + BFF 的全端全栈架构，依托云原生基础设施与 Monorepo 工程协同实现高效复用与解耦。

莂源 起始于 2019 年 9 月左右的一次某家连锁大药房的数字化项目，包括PMS系统，WMS系统，CRM系统，MES系统，SCM系统等系统集成，还包括P2P平台，P2C平台，视频知识付费平台的搭建，其中载体包括WEB，移动端，桌面端，广告机等，由于系统平台多而庞大，时间紧任务重，我们最终决定采用**微前端架构**，各模块有不同团队开发成子应用，最后集成到一个主应用里面，也就是我们说的，完全解耦、独立部署、不受前端技术框架限制。支持多个子系统集成于一个主系统的大型系统前端架构方案。其中主应用架构与子应用架构均由作者独自完成，后来由作者将其整理与抽离成最终形成微前端架构产品系列：莂源，包含了WEB，移动端，桌面端等前端架构。

## 为什么你应该使用 莂源？ %{#why-should-i-use-莂源}%

莂源 系列为各端开发提供了高效、统一的架构方案：<br><br><strong>web端：</strong>采用最新前端架构Vue3+Pinia+Vite+TS+Element-plus，支持JavaScript、TypeScript，让开发效率提升8~10倍。<br><br><strong>桌面端：</strong>使用[Electron](https://www.electronjs.org/)架构搭建主进程，渲染进程是由Vue+Element-ui完成，前端工程师可以无缝对接开发桌面应用。<br><br><strong>移动端：</strong>使用[Uniapp](https://doc.dcloud.net.cn/uni-app-x/)，跨平台框架技术，同样是vue语法，同一套前端架构，同样的开发方式，前端工程师可以无缝对接开发移动应用，支持安卓/苹果/鸿蒙/小程序开发。如果追求移动端极致性能与跨平台的技术架构可以使用[Flutter](https://docs.flutter.cn/)。<br><br>莂源系列架构，还有如下功能：

- 精致页面与交互：几百个精致页面与几十种产品交互，由原腾讯王者荣耀的产品经理设计指导评审。
- 后台业务接口：有400多个后台API接口从0开始到产品上线。
- 自动智能化：各类组件自动化导入，智能化检查TS语法错误与提示都能给你更好的开发体验。
- 集成常用组件多达几十种：统一的搜索区域组件与表格区域组件等各类大数据展示组件，统一UI风格，代码书写格式与渲染性能优化。
- 集成几十种产品页面交互效果：无须设计人员出过多的效果图片，无须产品人员出过多的原型图，前端直接写页面，节省项目快发时间，短短几行代码就能实现一个复杂的前端页面交互。
- 精美UI界面与精巧业务交互组件：累计完成5种布局，3种主题，无数种颜色搭配，覆盖绝大多数使用场景，同时集成大屏模板与门户模板，大幅提升开发效率。
- 模块化微前端架构：可将一个庞大的系统，拆除一个个小模块，分不同小组完成，降低复杂程度，完全解耦、独立部署、不受前端技术框架限制。
- Devtools 支持
  - 追踪 actions、mutations 的时间线
  - 在组件中展示它们所用到的 Store
  - 让调试更容易的 Time travel
- 热更新
  - 不必重载页面即可修改 Store
  - 开发时可保持当前的 State
- 桌面端与移动端：支持全量更新与静默的增量更新

## 基础示例 %{#basic-example}%

下面就是莂源架构中最基本的vue3模板格式：

```vue {5,20-22}
<template>
  <div class="test-container">
    <el-button type="success" @click="handleConfirm">
      <!-- 以wit开头，自动导入组件无须手动导入，icon为iconfont字体图标库图标--> 
      <wit-icon icon="icon-confirm" />
      <span>{{ text }}</span>
    </el-button>
  </div>
</template>
<script lang="ts" setup>
defineOptions({
  name: 'Test',
})
// 无须手动导入ref，全自动导入，直接使用！
const text = ref<string>('确认提示框')

// $baseConfirm等函数为全局hooks函数，自动注入，无须手动provide与inject，直接调用！
// 是不是很爽呢！
const handleConfirm = () => {
  $baseConfirm('您确定要删除当前项吗', '是否确定删除？', () => {
    // ...
  })
}
</script>
<style lang="scss" scoped>
.test-container{
  // ...
}
</style>
```

是不是很熟悉的感觉，是的，就是那么简单，没有半点重复的代码！

## 为什么取名 _莂源_？ %{#why-莂源}%

"莂"意为另立、开端，"源"意为源头、源起，莂源寓意"别开生面、溯源而上"——以全新起点重新构建全栈开发体系。莂源架构大部分重复的工作都自动智能化完成，还有几百个精美的交互页面，无须手动设计与画原型图，它是一系列架构的统称。

## 对比其他架构 %{#comparison}%

- 莂源架构ui精美
- 业务组件丰富
- 布局多样化
- 便捷的调试环境
- 精准的语法提示
- 交互效果多样化
- 一种语言写全端产品，多端支持...
