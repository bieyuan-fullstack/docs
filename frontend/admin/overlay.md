# 弹层与反馈组件 %{#overlay}%

## by-modal 弹窗 %{#by-modal}%

透传 `ElDialog` 全部 props（`width`、`append-to-body`、`header` / `footer` 插槽不变），并增强：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Boolean | `false` | 显示状态 |
| `showFullscreen` | Boolean | `true` | 标题栏全屏按钮（双击标题同效） |
| `loading` | Boolean | `false` | 内容区 loading 遮罩 |
| `animated` | Boolean | `true` | 弹窗过渡动画 |
| `draggable` | Boolean | `true` | 可拖拽，双击复位位置 |
| `alignCenter` | Boolean | `true` | 水平垂直居中 |
| `overflow` | Boolean | `true` | 内容超高时内部滚动 |
| `closeOnClickModal` | Boolean | `false` | 点击遮罩关闭（默认关闭，防误触丢表单） |
| `closeOnPressEscape` | Boolean | `false` | ESC 关闭 |
| `theme` | String | `''` | 外观：`default` / `plain` / `primary` |

事件：`update:modelValue`。

```vue
<by-modal :title="title" v-model="open" width="500px" append-to-body draggable>
  <el-form ref="dictRef" :model="form" :rules="rules" label-width="100px">
    <!-- 表单项 -->
  </el-form>
  <template #footer>
    <div class="dialog-footer">
      <el-button type="primary" @click="submitForm">确定</el-button>
      <el-button @click="cancel">取消</el-button>
    </div>
  </template>
</by-modal>
```

:::tip 项目约定
新增、修改、删除、导入、导出、详情等二级功能统一用 `by-modal`（`append-to-body`）实现，不写独立页、不直接手写 `el-dialog`；抽成子组件时暴露 `open(row)` 供父页面 `ref.open(...)` 调用，成功后 `emit('success')` 让父页面刷新列表。
:::

## 反馈与查看器 %{#overlay-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-confirm` | 结果确认弹窗：按 `theme` 渲染对应图标与标题 | 透传 `ElDialog.props`，追加 `modelValue`（`false`）、`theme`（`'success'`，可选 `error` / `pending`）、`title`、`content`；事件 `update:modelValue`；插槽 `footer` |
| `by-result-notify` | 固定在右上角的导入结果通知（成功 / 失败条数） | `modelValue`（`false`）、`success`（`0`）、`error`（`0`）；事件 `update:modelValue` |
| `by-message` | 导航栏消息铃铛与通知面板，按消息类型分页签；受 `theme.enableNotice` 控制，挂载时注册 socket | 无 props |
| `by-fault-log` | 导航栏错误日志入口：错误 store 有记录时显示角标，点击弹窗展示报错路由与错误信息 | 无 props |
| `by-image-viewer` | 图片查看器：缩放 / 旋转 / 拖拽 / 翻页 | `urlList`（`[]`）、`width`（`'100%'`）、`height`（`'100%'`） |
| `by-pdf-viewer` | PDF 预览（`pdfjs-dist` 渲染，支持打印与下载） | `pdfUrl`（`''`）、`pdfName`（`''`）、`border`（`false`） |
| `by-zoomer` | 图片放大镜：跟随鼠标绘制选区，可在右侧/外部展示放大视图 | `url`、`highUrl`、`width`（`168`）、`height`（`-1`）、`type`（`'square'` / `circle`）、`scale`（`2`）、`selector`、`outZoomer`、`pointer`、`baseline`、`mask`、`maskColor` 等；事件 `mousemove` / `mouseenter` / `mouseleave` / `created`；插槽 `zoomer` / `outZoomer` / 默认；暴露 `reset()` |
| `by-qr-view` | 二维码，直接导出 `vue-qr` 组件 | 透传 `text` / `size` / `logoSrc` / `margin` 等 |
| `by-lottie-player` | Lottie 动画播放 | `jsonLocalData`（本地 JSON）、`jsonRemoteData`（远程地址）、`width`、`height` |
| `by-full-screen-progress` | 导入类长任务的整屏遮罩 + 进度条 | `tip`；暴露 `start()` / `stop()` / `error()` |
| `by-locker` | 锁屏入口与解锁流程（锁屏壁纸、手势/密码解锁） | 无 props |

弹层的选型与完整写法见 [弹层使用](/frontend/admin/overlay-usage.html)。