# React Native 移动端 %{#react-native}%

移动端位于 `apps/bieyuan_reactNative/`，技术栈为 React Native 0.74 + Expo 51，接口类型直接依赖契约包 `@BieYuan/contract`，请求层自行封装（fetch）。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 运行框架 | Expo `~51.0.28`，React 18.2，React Native 0.74.5 |
| 入口 | `package.json` 的 `main: node_modules/expo/AppEntry.js` |
| 已提交源码 | `src/api/client.ts`（请求层）与 `app.json`（Expo 配置） |
| 待补齐 | 应用入口 `App.js` / `App.tsx` 与页面组件（Expo 默认入口需要根目录 App 文件） |

## 目录与配置 %{#structure}%

```
apps/bieyuan_reactNative/
├── app.json        Expo 配置：name、slug、version、splash、ios/tablet、android adaptiveIcon
├── package.json    expo / react / react-native 版本与脚本
└── src/
    └── api/
        └── client.ts    fetch 请求层 + 契约类型
```

`app.json` 关键字段：`name` / `slug` 为 `BieYuan 一源` / `BieYuan-rn`，`orientation: portrait`，`userInterfaceStyle: light`，启动色 `#007722`，iOS 支持平板，Android 使用自适应图标。

## 请求层 API %{#api}%

`src/api/client.ts` 暴露一个轻量 API 对象，网关地址通过环境变量 `EXPO_PUBLIC_GATEWAY_URL` 注入（默认 `http://127.0.0.1:8080`）。

```ts
import { api, setToken } from '../src/api/client'

setToken('your-token')            // 写入内存 token，后续请求放在 header.token
const chart = await api.nowPlaying()        // GET /chart/charts/now_playing → ChartPage
const coming = await api.comingSoon()       // GET /chart/charts/coming_soon → ChartPage
const movies = await api.hotMovies('热门')   // GET /movie/movies?category=热门 → PagedMovies
const reviews = await api.bestReviews()     // GET /review/reviews/best → { total, data: Review[] }
```

| 导出 | 签名 | 说明 |
| --- | --- | --- |
| `setToken(t: string)` | `void` | 设置请求头 `token` |
| `api.nowPlaying()` | `Promise<ChartPage>` | 正在热映 |
| `api.comingSoon()` | `Promise<ChartPage>` | 即将上映 |
| `api.hotMovies(category?)` | `Promise<PagedMovies>` | 热门电影，默认分类“热门” |
| `api.bestReviews()` | `Promise<{ total: number; data: Review[] }>` | 最受欢迎影评 |

错误处理：HTTP 非 2xx 时读取 `Problem` 结构（`type` / `title` / `status` / `detail`），抛出 `Error(problem.detail || problem.title)`。

## 组件使用方法 %{#components}%

移动端不使用 `by-ui`（那是 Vue 组件库），界面由 React Native 原生组件（`View` / `Text` / `Image` / `FlatList` / `Pressable`）与 Expo 能力构建：

```tsx
import { useEffect, useState } from 'react'
import { FlatList, Image, Text, View } from 'react-native'
import type { ChartPage } from '@BieYuan/contract'
import { api } from './src/api/client'

export default function HomeScreen() {
  const [chart, setChart] = useState<ChartPage>()

  useEffect(() => {
    api.nowPlaying().then(setChart).catch(console.warn)
  }, [])

  return (
    <View>
      <FlatList
        data={chart?.data ?? []}
        keyExtractor={(item) => String(item.movieId)}
        renderItem={({ item }) => (
          <View>
            <Image source={{ uri: item.poster }} style={{ width: 96, height: 136 }} />
            <Text>{item.title}</Text>
            <Text>{item.rating.toFixed(1)}</Text>
          </View>
        )}
      />
    </View>
  )
}
```

组件复用原则：跨页面共享的海报卡片、评分、榜单行建议抽到 `src/components/`，props 直接使用契约类型（如 `ChartEntry`、`Movie`），不要另建同名接口。

## 运行与打包 %{#run}%

```bash
# 安装依赖
pnpm --dir apps/bieyuan_reactNative install

# 开发（Expo Dev Server）
pnpm --dir apps/bieyuan_reactNative start
pnpm --dir apps/bieyuan_reactNative android    # 直接拉起 Android
pnpm --dir apps/bieyuan_reactNative ios        # 直接拉起 iOS（需 macOS）
```

打包默认走 Expo 体系（`expo prebuild` + `eas build`，或 `expo export` 出 bundle），当前仓库未提交 `eas.json`；若走本地原生工程，需要先 `expo prebuild` 生成 `android/` 与 `ios/` 目录。

## 契约消费 %{#contract}%

- 类型来源：`@BieYuan/contract`（由 `scripts/gen-frontend.sh` 从 `spec/` 生成）；
- 移动端不运行 orval，只使用生成的 TS 类型，请求层自行封装；
- 网关路径前缀与契约 `servers.url` 对齐：`/chart/*`、`/movie/*`、`/review/*`，由网关 8080 路由到对应服务。
