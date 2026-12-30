# React Native 移动端 %{#react-native}%

移动端位于 `apps/bieyuan-reactnative/`，技术栈为 React Native 0.83 + Expo 55：`expo-router` 做文件路由，Zustand 管状态，axios 封装请求层，业务接口集中在视频、片单、用户三个模块，网关统一走 `/api/app/video/*` 与 `/login`、`/getInfo`、`/logout`。同一个工程还能导出 Web 产物，作为 H5 演示站。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 运行框架 | Expo `~55.0.32` + React 19.2 + React Native 0.83.10，路由用 `expo-router` `~55.0.18` |
| 入口 | `package.json` 的 `main: ./src/main.tsx`，内部调用 expo-router 的 `renderRootComponent` |
| 路由根目录 | expo-router 插件把路由根指向 `./src/views`（`app.json` 的 `plugins` 与 `extra.router` 两处一致） |
| 页面 | 启动重定向、登录、四 Tab 主框架（首页 / 盘点 / 收藏 / 我的）、影片详情（模态弹出）、片单详情 |
| 状态 | Zustand：登录态、收藏、界面设置（暗黑模式 / 语言）；本地存储用 `react-native-mmkv` |
| 主题与多语言 | 明暗两套色板 + 中英两份词典，选择结果持久化在本地存储 |
| 网关 | 默认 `https://api.bieyuan.cc`，可用 `EXPO_PUBLIC_API_BASE_URL` 覆盖，超时 15s |
| 原生工程 | `android/` 已生成（minSdk 26、允许明文流量）；未提交 `ios/`，需在 macOS 上 `expo prebuild` |
| H5 演示站 | `build:h5:demo` 导出 web 产物并打子路径补丁，部署到 `/bieyuan-reactnative-h5/` |

## 目录与配置 %{#structure}%

工程按职责分层，只列一级目录（子目录与文件按层归并）：

```
bieyuan-reactnative/
├── src/                渲染层：入口、路由、页面、组件、接口、状态、主题与多语言
├── android/            原生宿主工程
└── 构建与打包配置        Expo 配置、Babel / Metro 别名与依赖声明
```

## 请求层 API %{#api}%

请求实例是 axios 单例：`baseURL` 取自配置模块（`EXPO_PUBLIC_API_BASE_URL`，默认 `https://api.bieyuan.cc`），超时 15 秒；请求拦截从本地存储读 `@bieyuan_token` 注入 `Authorization: Bearer <token>`（无 token 时不带，游客仍可浏览）。

响应拦截按统一 envelope `{ code, msg, data }` 处理：

- `code` 为 `200` / `0` 视为成功，原样交给业务模块；
- 响应里没有 `code` 字段时（`spec/` 契约接口直接返回裸 JSON）原样返回；
- `code` 为 `401` 时清理本地 token 并静默 reject，由调用方引导登录；
- 其它业务码先经全局 `$error` 提示再 reject；
- 网络层失败统一折成 `{ code: -1, msg, data: null }`，HTTP 状态码（400 / 401 / 403 / 404 / 500 / 502 / 503 / 504）有中文兜底文案。

业务模块的接口与后端路由：

| 模块 | 主要导出 | 后端路由 | 说明 |
| --- | --- | --- | --- |
| 视频 | `getVideoTypes` | `GET /api/app/video/types` | 分类列表，结果在内存缓存，`force` 可强制刷新 |
| 视频 | `getMovieList` | `GET /api/app/video/videos` | 分页列表；`category` 映射 `sort`（hot→hot、new→latest、classic→rating），推荐位在客户端洗牌；服务端无检索参数，`keyword` 按标题前端过滤 |
| 视频 | `getMovieDetail` | `GET /api/app/video/videos/{id}` | 详情，额外带 `language`、`state`、`version`、`playUrl` |
| 视频 | `getHomeSlides` | 复用上面两个接口 | 取前 4 个一级栏目、每栏取 6 张海报组成首页海报墙 |
| 片单 | `getPlaylistList` / `getPlaylistDetail` / `getRelatedPlaylists` | 无（演示数据） | 内置 6 个片单定义，片单内影片复用 `getMovieList` 拉真实数据 |
| 用户 | `login` / `getInfo` / `logout` | `POST /login`、`GET /getInfo`、`DELETE /logout` | 登录取 `token`，`getInfo` 取 `user` / `roles` / `permissions` |

业务模块对外统一成 `{ code, message, data }`（服务端字段是 `msg`，模块内做一次归一）；列表把后端 `data = { items, total, page, pageSize }` 再补一个 `hasMore` 给页面用。

后端 `VideoView` 的字段对齐 MacCMS `vod_*` 命名（`vodState` 片源状态、`vodVersion` 版本等），页面模型做一次显式转换：`posterUrl` → `poster`、`countries` → `area`、`content` 去标签与实体后作为简介，`actors` / `directors` / `genres` 按逗号、中文逗号、斜杠、竖线拆分。

```ts
import { getMovieDetail, getMovieList } from '@/api/movie'
import { login } from '@/api/user'

await login({ username: '<用户名>', password: '<密码>' })                    // POST /login
const page = await getMovieList({ category: 'new', page: 1, pageSize: 20 })  // GET /api/app/video/videos
const { list, total, hasMore } = page.data                                   // list 为 MovieItem[]
const detail = await getMovieDetail(String(list[0].id))                      // GET /api/app/video/videos/{id}
```

## 组件使用方法 %{#components}%

移动端不使用 `by-ui`（那是 Vue 组件库），界面由 React Native 原生组件（`View` / `Text` / `Image` / `FlatList` / `Pressable`）与 Expo 能力（`expo-linear-gradient`、`expo-router`、`@expo/vector-icons`）构建：

```tsx
import { useEffect, useState } from 'react'
import { FlatList, Image, Text, View } from 'react-native'
import { getMovieList, type MovieItem } from '@/api/movie'

export default function MovieList() {
  const [movies, setMovies] = useState<MovieItem[]>([])

  useEffect(() => {
    getMovieList({ category: 'hot', page: 1, pageSize: 20 })
      .then((res) => setMovies(res.data?.list ?? []))
      .catch(() => {})
  }, [])

  return (
    <View>
      <FlatList
        data={movies}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View>
            <Image source={{ uri: item.poster }} style={{ width: 96, height: 136 }} />
            <Text>{item.title}</Text>
            <Text>{item.rating ? item.rating.toFixed(1) : '暂无评分'}</Text>
          </View>
        )}
      />
    </View>
  )
}
```

组件复用原则与注意事项：

- 跨页面共享的海报卡片、评分、区块、片单卡片、骨架屏、空态一律放到 `src/components/`，props 直接用 `src/api/*` 内声明的类型（`MovieItem`、`VideoTypeItem`、`PlaylistItem`），不要另建同名接口；
- 全局运行时把 `useState` / `useEffect` / `View` / `Text` 等挂到了 `globalThis`，页面可省略这些 import，但自定义组件与业务模块建议显式 import，便于阅读与类型提示；
- 依赖主题的样式要跟着 `useTheme()` 的色板走，不要硬编码颜色；暗黑切换时背景图采用「明暗两套同时挂载、只改透明度」的写法，避免切换瞬间重新解码大图；
- 文案统一走 i18n 词典的 `t()`（工具函数里用全局 `tGlobal`），不要直接在组件里写中英文字符串；
- 弹窗与提示使用全局注入的 `$baseConfirm` / `$error` 等命令式 API，由根布局的 Provider 提供。

## 运行与打包 %{#run}%

```bash
# 安装依赖
pnpm --dir apps/bieyuan-reactnative install

# 开发（Expo Dev Server / dev client）
pnpm --dir apps/bieyuan-reactnative dev
pnpm --dir apps/bieyuan-reactnative dev:android    # 直接编译安装到 Android
pnpm --dir apps/bieyuan-reactnative dev:ios        # 需 macOS
pnpm --dir apps/bieyuan-reactnative dev:h5         # 浏览器调试

# Web 产物
pnpm --dir apps/bieyuan-reactnative build:h5       # expo export --platform web → dist/
pnpm build:h5:demo                                 # 仓库根：导出 + 子路径补丁
pnpm ship:h5:prod                                  # 部署到 /bieyuan-reactnative-h5/
```

打包默认走 Expo 体系（`expo prebuild` + `eas build`，或 `expo export` 出 bundle），当前仓库未提交 `eas.json`；`android/` 已生成，iOS 需在 macOS 下 `expo prebuild` 生成原生工程。

H5 演示站的部署链路：`scripts/build-h5-demo.mjs` 先以 `EXPO_PUBLIC_API_BASE_URL`（默认 `https://api.bieyuan.cc`）导出 web 产物，再给入口 HTML 的脚本、图标和 bundle 里的 `/assets/` 资源补上 `/bieyuan-reactnative-h5` 前缀，并注入一段运行时 shim 把前缀从 `location.pathname` 去掉，让 `expo-router` 仍按根路径匹配路由；产物目录 `dist/` 最终挂在 admin 站点的 `/bieyuan-reactnative-h5/` 子路径下。

## 契约消费 %{#contract}%

- 唯一真源是 `spec/video/openapi/video-public.yaml`：`servers` 为 `/api/app/video`，响应统一 `{ code, msg, data }`，分页 `data = { items, total, page, pageSize }`，失败 `{ code, msg, data: null }`；
- `scripts/gen-frontend.sh` 会把契约生成 `ts`（typescript-axios）、`dart-dio`、`kotlin` 三份客户端，统一输出到仓库根 `generated/clients/`（已 gitignore），不写入手写客户端目录；
- 移动端当前不引用生成客户端：`src/api` 里的类型（`MovieItem`、`VideoTypeItem`、`PlaylistItem`）就地声明，字段映射按契约中的 `VideoView` 手写，后续迁移到生成物属于独立步骤；
- 影片相关请求命中网关的 `/api/app/video/**` 路由；片单与收藏后端已有 `/api/app/collection/**` 契约（`spec/collection/openapi/collection.yaml`），移动端尚未接入，当前用内置演示片单 + 本地收藏；
- 登录态仍走网关根路径 `/login`、`/getInfo`、`/logout`（网关转发到认证服务），与管理端共用同一套 token 语义。
