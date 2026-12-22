# 应用本地公共组件 %{#local}%

`src/components/` 下组件同样由 unplugin 自动注册，模板中直接使用。

## Pagination 分页 %{#pagination}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `total` | Number | 必填 | 总条数 |
| `page` | Number | `1` | 当前页，配合 `update:page` |
| `limit` | Number | `20` | 每页条数，配合 `update:limit` |
| `pageSizes` | Array | `[10, 20, 30, 50]` | 每页条数候选 |
| `pagerCount` | Number | 宽度 < 992 时 `5`，否则 `7` | 页码按钮数量 |
| `layout` | String | `'total, sizes, prev, pager, next, jumper'` | 布局 |
| `background` | Boolean | `true` | 按钮背景 |
| `autoScroll` | Boolean | `true` | 切换后自动回到列表顶部 |
| `hidden` | Boolean | `false` | 隐藏分页 |

事件：`update:page`、`update:limit`、`pagination({ page, limit })`。

```vue
<pagination
  v-show="total > 0"
  :total="total"
  v-model:page="queryParams.pageNum"
  v-model:limit="queryParams.pageSize"
  @pagination="getList"
/>
```

## RightToolbar 表格工具条 %{#right-toolbar}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showSearch` | Boolean | `true` | 是否显示搜索区（配合 `update:showSearch`） |
| `columns` | Array / Object | `{}` | 列显隐数据，项含 `key`、`label`、`visible` |
| `search` | Boolean | `true` | 是否显示搜索图标 |
| `showColumnsType` | String | `'checkbox'` | 显隐列交互：`checkbox` / `transfer` |
| `gutter` | Number | `10` | 右外边距（取一半生效） |
| `storageKey` | String | `''` | 列显隐记忆的 `localStorage` 键，传入即启用记忆 |

事件：`update:showSearch`、`queryTable`。

## DictTag 字典标签 %{#dict-tag}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | Array | `null` | 字典项，字段 `label` / `value` / `elTagType` / `elTagClass` |
| `value` | String / Number / Array | — | 待渲染的字典值，支持分隔符分隔的多值 |
| `showValue` | Boolean | `true` | 未匹配到字典项时是否原样显示值 |
| `separator` | String | `','` | 多值分隔符 |

```vue
<template #status="scope">
  <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
</template>
```

## ExcelImportDialog 导入弹窗 %{#excel-import}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `action` | String | 必填 | 上传接口地址（自动拼 `BY_BASE_API` 与 `updateSupport`） |
| `title` | String | `'数据导入'` | 弹窗标题 |
| `width` | String | `'400px'` | 弹窗宽度 |
| `templateAction` | String | `''` | 模板下载接口，不传则不显示下载入口 |
| `templateFileName` | String | `'template'` | 模板文件名前缀 |
| `updateSupportLabel` | String | `'是否更新已经存在的数据'` | 覆盖更新勾选文案 |

事件：`success`；暴露方法：`open()`（父页面通过 `ref` 调用，内部会重置勾选与上传状态）。

## 其它本地组件 %{#local-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `IconSelect` | 图标选择器：Element Plus 图标 + remixicon，大小写忽略检索 | `activeIcon`；事件 `selected`；暴露 `reset()` |
| `ImagePreview` | 图片预览：相对路径自动拼 `BY_BASE_API`，支持多图预览 | `src`（逗号分隔）、`width`、`height` |
| `TreePanel` | 左侧可拖拽调宽/折叠的树面板：标题、搜索、展开全部、刷新 | `treeData`、`title`、`titleIcon`、`showSearch`、`searchPlaceholder`、`defaultCollapsed`、`treeProps`、`nodeKey`、`expandOnClickNode`、`showCheckbox`、`checkStrictly`、`defaultExpandAll`、`defaultExpandedKeys`、`defaultWidth`（`220`）、`collapsedWidth`（`20`）、`minWidth`（`180`）、`maxWidth`（`400`）、`storageKey`、`enableStorage`、`filterMethod`；事件 `collapsed-change` / `expanded-all-change` / `refresh` / `node-click` / `check` / `node-expand` / `node-collapse` / `search`；插槽 `actions` / `node`；暴露 `setCurrentKey`、`getCurrentNode`、`getCurrentKey`、`setCheckedKeys` 等 |
| `NoticeCenter` | 导航栏通知铃铛与面板：未读角标、已读标记、全部已读、详情弹窗、跳转通知列表 | 无 props |
| `DetailView` | 通知详情抽屉：按 `noticeId` 拉取详情，也可直接传入带 `noticeContent` 的对象 | 暴露 `open(id \| payload)` |
| `ParentView` | 仅渲染 `<router-view />`，用于菜单层级占位 | 无 props |

## ByPlayer AI 播放器 %{#byplayer}%

独立的轻量级视频播放器组件（项目地址：`F:\xm\byplayer`，npm 包名 `byplayer`），支持 MP4 / HLS(M3U8) / 直播流，内置 **P2P 加速**、**AI 动态去水印**、**陪看问答**等能力，移动端适配完善。

### 核心特性

| 能力 | 说明 |
| --- | --- |
| 🎬 多格式 | MP4、HLS/M3U8、低延迟直播流 |
| ⚡ P2P 加速 | 基于 WebRTC，观看人数越多越省带宽；内置公共 tracker 零配置开启，支持 `p2pTrackers` 切换自建 |
| 🧹 AI 去水印 | OCR 实时识别画面广告文字水印并高斯模糊打码，内置 23 个默认关键词，支持自定义 |
| 🤖 陪看问答 | 截取当前画面+输入问题，AI 结合影片上下文回答，支持多轮对话（直连模型或后端代理） |
| 📱 移动端 | 触摸交互、响应式布局、横竖屏自适应；iPhone Safari 伪全屏降级 |
| 📺 投屏/小窗 | 右上角内置投屏（Remote Playback / AirPlay）与画中画入口，不支持时自动隐藏 |
| 💬 弹幕 | 弹幕显示与发送，预设弹幕列表 |
| 🖼️ 封面/右键菜单 | 视频封面图；右键复制视频地址、版本信息 |

### 安装

```bash
pnpm add byplayer
```

> 若 npm 未发布，可从本地 `F:\xm\byplayer` 构建后引入 `dist/byplayer.esm.js`，或将产物放入项目 vendor 目录。

### 基础使用

```js
import byplayer from 'byplayer'

const player = new byplayer({
  container: '#player',
  src: 'https://example.com/video.m3u8',
  isM3u8: true,
})
```

### 在 Vue 组件中使用

```vue
<template>
  <div ref="playerRef" style="width: 100%; aspect-ratio: 16/9" />
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import byplayer from 'byplayer'

const playerRef = ref(null)
let player = null

onMounted(() => {
  player = new byplayer({
    container: playerRef.value,
    src: 'https://example.com/video.m3u8',
    isM3u8: true,
  })
})

onBeforeUnmount(() => player?.destroy())
</script>
```

### 常用配置项

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `container` | `string \| Element` | 必填 | 播放器容器 |
| `src` | `string` | 必填 | 视频地址 |
| `poster` | `string` | `''` | 封面图 |
| `isM3u8` | `boolean` | `false` | 是否 M3U8 格式 |
| `isLive` | `boolean` | `false` | 是否直播流 |
| `autoplay` | `boolean` | `false` | 自动播放 |
| `muted` | `boolean` | `false` | 静音 |
| `loop` | `boolean` | `false` | 循环 |
| `volume` | `number` | `1` | 音量 0-1 |
| `controls` | `boolean` | `true` | 显示控制条 |
| `danmaku` | `boolean` | `false` | 开启弹幕 |
| `danmakuList` | `array` | `[]` | 预设弹幕 |
| `p2p` | `boolean` | `true` | P2P 加速（仅 M3U8 生效） |
| `p2pTrackers` | `array` | `[]` | 自建 tracker 列表 |
| `onP2pStats` | `function` | - | 每秒回调 P2P 统计 |
| `aiWatermark` | `boolean` | `true` | AI 去水印开关 |
| `aiWatermarkKeywords` | `array` | `[]` | 自定义广告关键词 |
| `aiWatermarkConfig` | `object` | `null` | OCR 引擎配置（`tesseractCdn` / `langPath`） |
| `aiChat` | `boolean` | `true` | 陪看问答开关 |
| `aiChatConfig` | `object` | `{}` | 问答配置：直连传 `baseUrl`/`apiKey`/`model`；代理传 `api` |
| `aiChatContext` | `string \| object` | `''` | 影片上下文，让 AI 回答更贴合 |
| `cast` | `boolean` | `true` | 投屏入口 |
| `pip` | `boolean` | `true` | 画中画入口 |

### API 方法

```js
player.play()              // 播放
player.pause()             // 暂停
player.stop()              // 停止并回到起点
player.seek(30)            // 跳转到 30 秒
player.setVolume(0.5)      // 设置音量 50%
player.sendDanmaku('内容', '#ff0000')  // 发送弹幕
player.destroy()           // 销毁播放器
```

### P2P 加速

```js
const player = new byplayer({
  container: '#player',
  src: 'video.m3u8',
  isM3u8: true,
  p2p: true,
  onP2pStats: (s) => {
    s.percent       // P2P 分流占比 (%)
    s.speed         // P2P 下载速度 (B/s)
    s.peers         // 连接节点数
    s.p2pTotal      // P2P 累计下载字节
    s.httpTotal     // HTTP 累计下载字节
  },
})
```

### AI 去水印

```js
const player = new byplayer({
  container: '#player',
  src: 'video.m3u8',
  isM3u8: true,
  aiWatermark: true,
  aiWatermarkConfig: {
    tesseractCdn: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist',
    langPath: 'https://your-cdn.com/tessdata',
  },
})
```

### 陪看问答（推荐后端代理模式，Key 不暴露）

```js
const player = new byplayer({
  container: '#player',
  src: 'video.m3u8',
  isM3u8: true,
  aiChat: true,
  aiChatConfig: { api: 'https://your.server/ai/qa' },
  aiChatContext: { title: '影片名', genre: '类型', actors: '演员' },
})
```

后端接收 `{ question, screenshot, videoTime, context, history }`，返回 `{ answer }`。

### 在线演示

下方为 MP4 播放演示（P2P 与 AI 功能需 M3U8 与相应配置方可生效）：

<ByPlayer
  src="https://www.w3schools.com/html/mov_bbb.mp4"
  :is-m3u8="false"
  :p2p="false"
  :ai-watermark="false"
  :ai-chat="false"
/>
