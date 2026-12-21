# UniApp 跨端 %{#uniapp}%

`apps/bieyuan_uniapp/` 使用 UniApp（Vue3 语法）编写一套代码，可编译为微信小程序、H5 与 App。接口类型来自契约包，请求层基于 `uni.request` 封装。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 框架 | `@dcloudio/uni-app 3.0.0-4060620240520001`、Vue `^3.4.21` |
| 依赖声明 | `@BieYuan/contract`（`workspace:*`）共享契约类型 |
| workspace | 被 `pnpm-workspace.yaml` 排除（`!apps/bieyuan_uniapp`），因固定版本包已从 npm 源下架 |
| 页面 | 首页、电影详情、榜单均已有可运行代码 |
| 历史资产 | `legacy-wechat/`：原微信小程序（抖音相关页面），保留作参考 |

## 目录与页面 %{#structure}%

```
apps/bieyuan_uniapp/
├── manifest.json        应用配置（Vue3、mp-weixin appid、h5 标题）
├── pages.json           页面路由与全局样式
├── package.json         开发/构建脚本
├── legacy-wechat/       原微信小程序：app.js、pages/douyin/{index,apply,getuserinfo,me}、utils/tool.js
└── src/
    ├── main.ts          createSSRApp 入口
    ├── App.vue
    ├── api/index.ts     uni.request 封装 + 契约类型
    ├── pages/
    │   ├── index/index.vue    首页（正在热映）
    │   ├── movie/detail.vue   电影详情
    │   └── chart/list.vue     榜单
    └── static/
```

`pages.json` 注册的三个页面：

| 路径 | 标题 | 说明 |
| --- | --- | --- |
| `src/pages/index/index` | BieYuan 一源 | 首页，正在热映 + 即将上映入口 |
| `src/pages/movie/detail` | 电影详情 | 接收 `movieId` 参数 |
| `src/pages/chart/list` | 榜单 | 接收 `chartKey` 参数（如 `coming_soon`） |

`manifest.json` 关键配置：`vueVersion: "3"`、`mp-weixin.appid`（微信小程序 AppID）、`h5.title`；`urlCheck: true` 表示小程序校验合法域名，本地调试需在开发者工具中关闭或配置合法域名。

## 请求层 API %{#api}%

`src/api/index.ts`：

```ts
export function http<T>(path: string, method: 'GET' | 'POST' | 'DELETE' = 'GET', data?: unknown): Promise<T>

export const api = {
  nowPlaying: () => http<ChartPage>('/chart/charts/now_playing'),
  hotMovies: (category: string) => http<PagedMovies>(`/movie/movies?category=${encodeURIComponent(category)}`),
}
```

| 项 | 说明 |
| --- | --- |
| `GATEWAY` | 请求基座常量，当前为 `https://gateway.BieYuan.com`，联调时改为实际网关（如 `http://localhost:8080`） |
| 请求头 | `token`：取 `uni.getStorageSync('token')`（沿用 `legacy-wechat/utils/tool.js` 约定） |
| 成功 | `statusCode` 在 200–299 时 resolve `res.data` |
| 失败 | resolve 为 `Problem` 时 `uni.showModal` 提示；网络失败提示“远程连接失败” |

## 组件使用方法 %{#components}%

UniApp 页面以 Vue3 `<script setup>` + 小程序原生标签（`view` / `text` / `image`）编写，生命周期可用 `onMounted` 或 `onLoad` / `onShow`（`@dcloudio/uni-app`）：

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { ChartPage } from '@BieYuan/contract'
import { api } from '../../api'

const chart = ref<ChartPage>()
onMounted(async () => {
  chart.value = await api.nowPlaying()
})
</script>

<template>
  <view class="page">
    <view v-for="e in chart?.data || []" :key="e.movieId" class="item"
          @tap="uni.navigateTo({ url: '/src/pages/movie/detail?movieId=' + e.movieId })">
      <image class="poster" :src="e.poster" mode="aspectFill" />
      <text class="title">{{ e.title }}</text>
      <text class="rating">{{ e.rating.toFixed(1) }}</text>
    </view>
  </view>
</template>
```

跨页面复用的海报卡片、评分、榜单行建议抽到 `src/components/`，props 使用契约类型；样式单位统一使用 `rpx`。

## 运行与构建 %{#run}%

```bash
cd apps/bieyuan_uniapp
pnpm install                 # 该目录独立安装（不在 workspace 内）

pnpm dev:mp-weixin           # 微信小程序开发（产物 dist/dev/mp-weixin）
pnpm dev:h5                  # H5 开发

pnpm build:mp-weixin         # 小程序生产构建
pnpm build:h5                # H5 生产构建
```

- 小程序：用微信开发者工具打开 `dist/dev/mp-weixin`（或 `dist/build/mp-weixin`），AppID 使用 `manifest.json` 中的 `mp-weixin.appid`；
- H5：`build:h5` 产物可直接静态托管，注意跨域与网关地址配置；
- App：需 HBuilderX 打包（仓库未配置 App 端签名）。

## 契约与历史资产 %{#contract}%

- 契约类型来自 `@BieYuan/contract`（由 `scripts/gen-frontend.sh` 生成），请求层只做封装，不手写接口类型；
- `legacy-wechat/` 是迁移来源，保留 `token` 头与页面结构参考；新功能一律写在 `src/` 下，不再改动 `legacy-wechat/`。
