# ByPlayer AI Player %{#byplayer}%

A standalone lightweight video player component (npm package name `byplayer`) that supports MP4 / HLS(M3U8) / live streams, with built-in **P2P acceleration**, **AI dynamic watermark removal**, **watch-along Q&A** and other capabilities, plus polished mobile adaptation.<a href="http://www.bieyuan.cc/byplayer/" target="_blank" rel="noreferrer" class="no-icon">View the demo →</a>

## Core Features

| Capability | Description |
| --- | --- |
| 🎬 Multi-format | MP4, HLS/M3U8, low-latency live streams |
| ⚡ P2P acceleration | WebRTC-based: the more viewers, the more bandwidth saved; a public tracker is built in and works with zero configuration, and `p2pTrackers` switches to your own |
| 🧹 AI watermark removal | OCR recognizes ad text watermarks in the picture in real time and blurs them; 23 default keywords are built in and can be customized |
| 🤖 Watch-along Q&A | Captures the current frame plus your question and lets the AI answer with the film context; multi-turn chat supported (direct model or backend proxy) |
| 📱 Mobile | Touch interaction, responsive layout, landscape / portrait adaptation; pseudo-fullscreen fallback on iPhone Safari |
| 📺 Cast / PiP | Built-in cast (Remote Playback / AirPlay) and picture-in-picture entries in the top-right corner, hidden automatically when unsupported |
| 💬 Danmaku | Show and send danmaku, with a preset danmaku list |
| 🖼️ Poster / context menu | Video poster; right-click to copy the video URL and version info |

## Installation

```bash
pnpm add byplayer
```

> If the package is not published on npm, clone the source repository, build it and import `dist/byplayer.esm.js`, or place the build output in your project's vendor directory.

## Basic Usage

```js
import byplayer from 'byplayer'

const player = new byplayer({
  container: '#player',
  src: 'https://example.com/video.m3u8',
  isM3u8: true,
})
```

## Use in a Vue Component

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

## Common Config Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `container` | `string \| Element` | required | Player container |
| `src` | `string` | required | Video URL |
| `poster` | `string` | `''` | Poster image |
| `isM3u8` | `boolean` | `false` | Whether the source is M3U8 |
| `isLive` | `boolean` | `false` | Whether the source is a live stream |
| `autoplay` | `boolean` | `false` | Autoplay |
| `muted` | `boolean` | `false` | Mute |
| `loop` | `boolean` | `false` | Loop |
| `volume` | `number` | `1` | Volume, 0-1 |
| `controls` | `boolean` | `true` | Show the control bar |
| `danmaku` | `boolean` | `false` | Enable danmaku |
| `danmakuList` | `array` | `[]` | Preset danmaku |
| `p2p` | `boolean` | `true` | P2P acceleration (only effective for M3U8) |
| `p2pTrackers` | `array` | `[]` | Self-hosted tracker list |
| `onP2pStats` | `function` | - | Called every second with P2P statistics |
| `aiWatermark` | `boolean` | `true` | AI watermark removal switch |
| `aiWatermarkKeywords` | `array` | `[]` | Custom ad keywords |
| `aiWatermarkConfig` | `object` | `null` | OCR engine configuration (`tesseractCdn` / `langPath`) |
| `aiChat` | `boolean` | `true` | Watch-along Q&A switch |
| `aiChatConfig` | `object` | `{}` | Q&A configuration: pass `baseUrl`/`apiKey`/`model` for direct mode, `api` for proxy mode |
| `aiChatContext` | `string \| object` | `''` | Film context that makes the AI answers more relevant |
| `cast` | `boolean` | `true` | Cast entry |
| `pip` | `boolean` | `true` | Picture-in-picture entry |

## API Methods

```js
player.play()              // Play
player.pause()             // Pause
player.stop()              // Stop and return to the start
player.seek(30)            // Seek to 30 seconds
player.setVolume(0.5)      // Set the volume to 50%
player.sendDanmaku('内容', '#ff0000')  // Send a danmaku
player.destroy()           // Destroy the player
```

## P2P Acceleration

```js
const player = new byplayer({
  container: '#player',
  src: 'video.m3u8',
  isM3u8: true,
  p2p: true,
  onP2pStats: (s) => {
    s.percent       // P2P offload ratio (%)
    s.speed         // P2P download speed (B/s)
    s.peers         // Number of connected peers
    s.p2pTotal      // Total bytes downloaded over P2P
    s.httpTotal     // Total bytes downloaded over HTTP
  },
})
```

## AI Watermark Removal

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

## Watch-Along Q&A (Backend Proxy Recommended, Key Not Exposed)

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

The backend receives `{ question, screenshot, videoTime, context, history }` and returns `{ answer }`.
