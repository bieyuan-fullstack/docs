# witPlayer 视频播放器组件 %{#witPlayer}%

`witPlayer`是一个轻量级视频播放器组件，支持 MP4、HLS/M3U8、直播流，完美适配移动端。支持 P2P 加速：免费公共 tracker 零成本开启，swarm 增长后可一行配置切换自建 tracker；AI 动态去水印：OCR 自动识别画面广告水印并实时高斯模糊打码，还原干净观看画面；AI 动态语言转字幕：自动识别视频语音内容并实时生成字幕；H5 投屏与小窗口：一键投屏到电视大屏，支持画中画悬浮观看，不支持时自动隐藏；AI 陪看问答：截取画面或上传图片向 AI 提问，结合播放时间智能解答观影疑问。体积小巧仅249KB（Gzipped），零依赖，100% TypeScript编写，提供简洁易用的API接口。[在线演示>>](http://demo.bieyuan.cc/wit-player/)

## 特性 %{#features}%

- **多格式支持**：支持 MP4、HLS/M3U8、FLV 等主流视频格式
- **直播支持**：完美支持 HLS 直播流，低延迟播放
- **P2P 加速**：⚡ 内置公共 tracker，默认开启，零成本节省带宽；swarm 规模增长后可通过 `p2pTrackers` 一行配置切换自建 tracker（支持与公共 tracker 混用）
- **AI 动态去水印**：🧹 OCR 自动识别画面中的广告文字水印（棋牌/捕鱼/注册等）并实时高斯模糊打码，还原干净观看画面
- **H5 投屏与小窗口**：📺 一键投屏到电视大屏（Remote Playback / AirPlay），支持画中画悬浮小窗，不支持时自动隐藏
- **AI 陪看问答**：🤖 截取画面或从相册上传图片向 AI 提问，结合播放时间智能解答，支持 DeepSeek-V4 / Qwen-VL / GPT-4o 等视觉模型
- **AI 动态语言转字幕**：🗣️ 自动识别视频语音内容并实时生成字幕
- **移动端适配**：触摸交互流畅，响应式布局
- **轻量易用**：体积小巧，API 简洁，快速集成
- **弹幕支持**：支持发送弹幕功能

## 用法实例 %{#dome}%

### 基础用法

```html
<!-- 1. 引入播放器 -->
<script src="https://www.bieyuan.cc/witplayer/witplayer.js"></script>

<!-- 2. 创建容器 -->
<div id="player"></div>

<!-- 3. 初始化播放器 -->
<script>
  const player = new witplayer({
    container: '#player',
    src: 'video.m3u8',
    isM3u8: true,
    p2p: true,              // 开启 P2P 加速（可选）
    onP2pStats: s => {      // 每秒回调加速数据（可选）
      console.log(s.percent, s.speed, s.peers)
    }
  })

  // API 方法
  player.play()       // 播放
  player.pause()      // 暂停
  player.stop()       // 停止
  player.seek(30)     // 跳转
  player.setVolume(0.5) // 音量
  player.destroy()    // 销毁
</script>
```

### MP4视频播放

```html
<script>
  const player = new witplayer({
    container: '#player',
    src: 'video.mp4',
    isM3u8: false
  })
</script>
```

### 直播流播放

```html
<script>
  const player = new witplayer({
    container: '#player',
    src: 'https://example.com/live/stream.m3u8',
    isM3u8: true,
    live: true
  })
</script>
```

### P2P 加速播放 %{#p2p}%

业务系统无需集成代码，直接用链接调起播放页（默认开启 P2P 加速，自动识别 m3u8 / mp4）：

```
http://b2b.bieyuan.cc/?url=https://example.com/video.m3u8
```

参数说明：`url` 为视频地址；加 `&p2p=0` 可关闭 P2P 加速。

默认使用公共 tracker（`tracker.novage.com.ua` 等），无需任何配置即可互连。当 swarm 规模上来后，建议自建 tracker 提升命中率与首连速度——部署好后通过 `p2pTrackers` 一行配置即可切换：

```html
<script>
  const player = new witplayer({
    container: '#player',
    src: 'video.m3u8',
    isM3u8: true,
    p2p: true,
    // 自建 tracker（wss 地址），支持与公共 tracker 混用，提升容灾
    p2pTrackers: ['wss://tracker.your-domain.com/announce']
  })
</script>
```

数组内可同时填写多个地址：自建 tracker 放第一位优先使用，保留公共 tracker 兜底。

:::tip
P2P 加速来自观看同一视频的观众互连，单窗口无节点属正常；用两台设备/浏览器打开同一地址即可看到加速效果。点击播放器左上角 P2P 徽标可查看加速详情。
:::

### AI 动态去水印 %{#aiWatermark}%

开启后播放器自动识别画面中的广告文字水印（棋牌/捕鱼/注册等）并实时高斯模糊打码，还原干净的观看画面。播放器左上角「AI去水印」徽标实时显示状态：AI去水印扫描中 / AI去水印中。

开关 `aiWatermark` 打开时，`tesseractCdn` 与 `langPath` 必填；关键词与白名单不传使用内置默认：

```html
<script>
  const player = new witplayer({
    container: '#player',
    src: 'video.m3u8',
    isM3u8: true,
    aiWatermark: true,
    aiWatermarkConfig: {
      // [必填] OCR 引擎与中文精简语言包 CDN
      tesseractCdn: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
      langPath: 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/chi_sim/4.0.0_best_int',
      // [可选] 广告关键词
      keywords: ['棋牌', '捕鱼', '注册', '开元', '.com', '网址']
    }
  })
</script>
```

:::tip
首次开启需下载约 1.6MB 中文语言包；识别为后台低频截帧，不影响播放流畅度。若视频服务器禁止跨域读取像素（原生 mp4 / Safari 原生 HLS），徽标会红字提示。
:::

### H5 投屏与小窗口 %{#cast}%

开启后播放器右上角显示「投屏」按钮，基于浏览器 Remote Playback API 弹出系统设备选择框，把视频投到电视等大屏设备。能否投屏成功取决于三个条件：

1. **浏览器支持** — Android Chrome/桌面 Chrome 走 Remote Playback API，Safari/iPhone Safari 走系统 AirPlay 面板；Firefox 及多数 App 内嵌 WebView 不支持，此时投屏按钮自动隐藏
2. **可发现的投屏设备** — 同一网络里存在 Chromecast/AirPlay 设备
3. **视频服务器允许跨域** — CDN 需放行投屏所需请求

另有「小窗口」画中画按钮（参数 `pip` 默认显示，传 `pip:false` 可隐藏，仅右上角入口）：桌面/Android Chrome 走标准画中画，iPhone Safari（iOS 14+）走 webkit 模式，不支持时自动隐藏，与投屏按钮并排。

投屏按钮默认显示（参数 `cast`，默认 `true`，传 `cast:false` 隐藏），浏览器不支持时按钮自动隐藏，无需额外判断：

```html
<script>
  const player = new witplayer({
    container: '#player',
    src: 'video.m3u8',
    isM3u8: true,
    cast: true
  })
</script>
```

:::tip
投屏状态全程有 toast 反馈（正在连接/已连接/已断开/未发现设备），用户取消设备选择不会打扰。注意：小窗与投屏画面均为原始视频，无法应用 AI 去水印遮罩，操作时播放器会给出提示。
:::

### AI 陪看问答 %{#aiChat}%

开启后播放器右上角显示「陪看问答」入口，点击弹出侧边面板：点相机按钮**截取当前画面**或从相册上传图片，输入问题发送，AI 结合图片与当前播放时间回答。图片以 OpenAI 兼容 image_url + base64 格式发送，主流视觉模型（DeepSeek-V4、Qwen-VL、GLM-4V、GPT-4o 等）均支持，兼容移动端。

两种配置方式：

1. **前端直连** — `aiChatConfig` 传 `baseUrl + apiKey + model`（⚠️ Key 会暴露在前端，仅限演示/内部使用）
2. **自定义后端（推荐）** — `aiChatConfig` 只传 `api`，Key 由后端保管。前端 POST `{ question, screenshot, videoTime }`，返回 `{ answer }` 或 OpenAI 兼容格式

```html
<script>
  const player = new witplayer({
    container: '#player',
    src: 'video.m3u8',
    isM3u8: true,
    aiChat: true,
    aiChatConfig: {
      // 方式一：前端直连（⚠️ Key 暴露在前端，仅限演示/内部）
      baseUrl: 'https://api.deepseek.com/v1', // DeepSeek 兼容端点
      apiKey: 'sk-xxx',
      model: 'deepseek-flash',  // 非推理模型，响应快；或 deepseek-v4-pro / qwen-vl-max / glm-4v 等
      timeout: 30000,
      maxTokens: 4096           // 推理模型建议调大，避免思考过程耗尽 token
    },
    // 影片上下文：回答更贴合当前影片（须与当前视频一致；字符串或对象均可）
    aiChatContext: {
      title: '影片名', year: 2024, genre: '类型',
      synopsis: '一句话剧情简介'
    }
    // 方式二：自定义后端（推荐，Key 由后端保管），只需一行：
    // aiChatConfig: { api: 'https://your.server/ai/qa' }
  })
</script>
```

:::tip
若截图失败提示跨域，说明视频服务器未放行像素读取；生产环境建议用自定义后端模式，避免 Key 泄露。
:::

## API

### 初始化配置

| 属性名 | 类型 | 默认值 | 描述 |
| :------ | :------ | :------ | :------ |
| `container` | [`String, HTMLElement`] | - | 播放器容器，支持选择器字符串或DOM元素 |
| `src` | [`String`] | - | 视频地址 |
| `isM3u8` | [`Boolean`] | `false` | 是否为M3U8格式 |
| `live` | [`Boolean`] | `false` | 是否为直播流 |
| `autoplay` | [`Boolean`] | `false` | 是否自动播放 |
| `poster` | [`String`] | - | 视频封面图 |
| `volume` | [`Number`] | `1` | 初始音量（0-1） |
| `p2p` | [`Boolean`] | `false` | 开启 P2P 加速并接收实时统计 |
| `p2pTrackers` | [`Array`] | - | 自建 tracker（wss 地址）列表，放第一位优先使用，支持与公共 tracker 混用 |
| `onP2pStats` | [`Function`] | - | P2P 加速数据回调，每秒触发（`percent` 加速占比、`speed` P2P速度、`peers` 节点数等） |
| `aiWatermark` | [`Boolean`] | `false` | 开启 AI 动态去水印 |
| `aiWatermarkConfig` | [`Object`] | - | AI 去水印配置：`tesseractCdn`（必填，OCR 引擎 CDN）、`langPath`（必填，中文语言包 CDN）、`keywords`（可选，广告关键词） |
| `cast` | [`Boolean`] | `true` | 显示投屏按钮，浏览器不支持时自动隐藏 |
| `pip` | [`Boolean`] | `true` | 显示画中画小窗按钮，不支持时自动隐藏 |
| `aiChat` | [`Boolean`] | `false` | 开启 AI 陪看问答 |
| `aiChatConfig` | [`Object`] | - | 陪看问答配置：前端直连传 `baseUrl`、`apiKey`、`model`、`timeout`、`maxTokens`；自定义后端（推荐）只传 `api` |
| `aiChatContext` | [`Object, String`] | - | 影片上下文（`title`/`year`/`genre`/`synopsis`），回答更贴合当前影片，须与当前视频一致 |

### 方法

| 方法名 | 描述 | 参数 |
| :------ | :------ | :------ |
| `play()` | 播放视频 | - |
| `pause()` | 暂停视频 | - |
| `stop()` | 停止播放 | - |
| `seek(time)` | 跳转到指定时间点 | `time`: 时间（秒） |
| `setVolume(value)` | 设置音量 | `value`: 音量值（0-1） |
| `sendDanmaku(text)` | 发送弹幕 | `text`: 弹幕内容 |
| `destroy()` | 销毁播放器实例 | - |

### 事件

| 事件名 | 描述 | 回调参数 |
| :------ | :------ | :------ |
| `play` | 视频开始播放时触发 | - |
| `pause` | 视频暂停时触发 | - |
| `ended` | 视频播放结束时触发 | - |
| `error` | 播放出错时触发 | `error`: 错误信息 |
| `timeupdate` | 播放时间更新时触发 | `currentTime`: 当前播放时间 |

:::tip
1. 播放器支持HLS/M3U8格式需要浏览器支持或引入hls.js库
2. 移动端自动适配触摸交互，支持手势控制
3. 播放器体积小巧，仅249KB（Gzipped），零依赖
4. 完整的TypeScript类型定义，提供更好的开发体验
5. 更多配置选项和高级用法请参考官方文档
6. P2P 加速来自观看同一视频的观众互连，两台设备/浏览器打开同一地址即可看到加速效果
7. AI 去水印首次开启需下载约 1.6MB 中文语言包，识别为后台低频截帧，不影响播放流畅度
:::
