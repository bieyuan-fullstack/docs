# ByPlayer AI 播放器 %{#byplayer}%

独立的轻量级视频播放器组件（项目地址：`F:\xm\byplayer`，npm 包名 `byplayer`），支持 MP4 / HLS(M3U8) / 直播流，内置 **P2P 加速**、**AI 动态去水印**、**陪看问答**等能力，移动端适配完善。

## 核心特性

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

## 安装

```bash
pnpm add byplayer
```

> 若 npm 未发布，可从本地 `F:\xm\byplayer` 构建后引入 `dist/byplayer.esm.js`，或将产物放入项目 vendor 目录。

## 基础使用

```js
import byplayer from 'byplayer'

const player = new byplayer({
  container: '#player',
  src: 'https://example.com/video.m3u8',
  isM3u8: true,
})
```

## 在 Vue 组件中使用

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

## 常用配置项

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

## API 方法

```js
player.play()              // 播放
player.pause()             // 暂停
player.stop()              // 停止并回到起点
player.seek(30)            // 跳转到 30 秒
player.setVolume(0.5)      // 设置音量 50%
player.sendDanmaku('内容', '#ff0000')  // 发送弹幕
player.destroy()           // 销毁播放器
```

## P2P 加速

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

## AI 去水印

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

## 陪看问答（推荐后端代理模式，Key 不暴露）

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

## 在线演示

下方为 MP4 播放演示（P2P 与 AI 功能需 M3U8 与相应配置方可生效）：

<ByPlayer
  src="https://www.w3schools.com/html/mov_bbb.mp4"
  :is-m3u8="false"
  :p2p="false"
  :ai-watermark="false"
  :ai-chat="false"
/>

<a class="byplayer-demo-btn" href="http://www.bieyuan.cc/byplayer/" target="_blank" rel="noreferrer">查看演示效果 →</a>

<style>
.byplayer-demo-btn {
  display: inline-block;
  margin-top: 16px;
  padding: 8px 20px;
  border-radius: 6px;
  background: var(--vp-c-brand-1);
  color: #fff !important;
  text-decoration: none;
  font-size: 14px;
  transition: opacity 0.2s;
}
.byplayer-demo-btn:hover {
  opacity: 0.85;
}
</style>
