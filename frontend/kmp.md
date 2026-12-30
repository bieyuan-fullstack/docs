# Kotlin Multiplatform 端 %{#kmp}%

`apps/bieyuan-kmp/` 用 Kotlin Multiplatform 共享配置、数据模型、网络层与登录态：`shared` 模块承载业务层（Ktor + kotlinx.serialization），下游有三个真实宿主——Compose 写的 `androidApp`、Compose Multiplatform（Kotlin/Wasm）写的 `webApp`（H5 演示站），以及 SwiftUI 写的 `iosApp`（CocoaPods 引入 `shared`）。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 工程结构 | `settings.gradle.kts`：`rootProject.name = "bieyuan-kmp"`，include `:shared`、`:androidApp`、`:webApp`；Gradle wrapper 8.9 |
| 根构建脚本 | `build.gradle.kts` 统一声明插件版本并 `apply false`：Kotlin `multiplatform` / `android` / `plugin.serialization` / Compose 编译器插件均为 2.0.20，AGP 8.5.2，Compose Multiplatform `org.jetbrains.compose` 1.7.0 |
| 共享代码 | `shared`：`androidTarget()`（JVM 17）+ `iosX64` / `iosArm64` / `iosSimulatorArm64` + `wasmJs { browser() }`；CocoaPods 输出静态 framework `shared`（iOS 15.0）；ktor-client 3.0.3（Android 用 OkHttp、iOS 用 Darwin、H5 用 JS 引擎）、kotlinx-serialization-json 1.7.3、coroutines 1.8.1 |
| Android 宿主 | `androidApp`：Compose（compose-bom 2024.09.03、material3、navigation-compose 2.8.1、lifecycle-viewmodel-compose、coil-compose 2.7.0），`applicationId = "cc.bieyuan.kmp"`，compileSdk / targetSdk 35、minSdk 24 |
| H5 宿主 | `webApp`：Compose for Web（Kotlin/Wasm），`moduleName = "bieyuan-kmp-h5"`，产物 `bieyuan-kmp-h5.js`；coil3 + ktor-client-js 加载海报，中文字体 Noto Sans SC 随产物打包（Wasm 下 Skia 无系统字体回退） |
| iOS 宿主 | `iosApp`：SwiftUI 源码 + XcodeGen `project.yml`（bundleIdPrefix `cc.bieyuan`、Bundle ID `cc.bieyuan.app`、部署目标 iOS 15.0）+ `Podfile`（`pod 'shared', :path => '../shared'`）；`BieYuan.xcodeproj` 不入库，需在 macOS 上生成 |
| 平台能力 | 键值存储与网关地址均为 `expect` / `actual`：Android = SharedPreferences（`BieYuanApplication` 里初始化）、iOS = NSUserDefaults、H5 = localStorage；网关地址 Android / iOS 固定直连 `https://api.bieyuan.cc`，H5 读 `window.BIEYUAN_API_BASE`（缺省同地址） |

结论：Android 端任何系统都能直接构建运行；iOS 需在 macOS 上用 XcodeGen + CocoaPods 生成工程后运行（Windows 下 iOS 目标被 `kotlin.native.ignoreDisabledTargets=true` 跳过）；H5 由 Gradle 的 Wasm 任务产出静态站点。

## 目录 %{#structure}%

工程按职责分层，三个宿主共用同一份业务层（只列一级模块）：

```
bieyuan-kmp/
├── shared/              共享业务层：模型、网络、状态、主题与多语言
├── androidApp/          Android 宿主：Compose 页面、路由与 ViewModel
├── webApp/              H5 宿主：与移动端同构的 Compose for Web 页面
├── iosApp/              iOS 宿主：SwiftUI 页面与 Xcode 工程
└── 构建配置              Gradle 模块声明、插件版本与打包参数
```

界面不进 `shared`：三端各写各的 UI，共享的只有模型、网络、状态、文案与色板。

## 共享模型 %{#models}%

`model/Movie.kt` 与 `model/Playlist.kt` 定义跨端模型，均由 `fromJson` 从 C 端接口字段映射而来：

```kotlin
@Serializable
data class MovieItem(
    val id: String,
    val title: String,
    val poster: String,
    val rating: Double? = null,
    val actors: List<String> = emptyList(),
    val directors: List<String> = emptyList(),
    val genres: List<String> = emptyList(),
    val year: String = "",
    val area: String = "",
    val typeId: Int = 0,
    val typeName: String = "",
    val remarks: String = "",
    val description: String = "",
) {
    val isSerial: Boolean get() = false          // 后端暂无剧集字段
    val ratingText: String?                       // 一位小数
    val cardTags: List<String>                    // 分类标签，最多两个
}

data class VideoType(val typeId: Int, val typeName: String, val typePid: Int, val typeSort: Int)

data class MoviePage(val list: List<MovieItem>, val total: Int, val page: Int, val pageSize: Int) {
    val hasMore: Boolean get() = page * pageSize < total
}
```

映射规则：视频域库表列是 MacCMS 的 `vod_*` 命名，但 C 端 DTO 已改为 camelCase 公开字段，因此 `fromJson` 读的是 `id` / `title` / `posterUrl` / `rating` / `year` / `genres` / `countries` / `vodState` / `content`；`vodState` 落到 `remarks`，`content` 去 HTML 转纯文本，评分 ≤ 0 视为无评分，`year` 为 `0` 时置空，人员与分类字符串按逗号 / 中文逗号 / 斜杠 / 竖线拆分。`PlaylistItem` 同理读 `name` / `description` / `coverUrl` / `videoCount` / `creator` / `items`，取影单内前 6 张海报作封面墙，无影片时回退封面。`MovieItem` 标了 `@Serializable`，收藏列表直接以 JSON 落本地存储。

## 网络层与组件使用 %{#api}%

`api/ApiClient.kt` 用 Ktor `HttpClient`（`ContentNegotiation` + kotlinx.serialization，`HttpTimeout` 15s）统一发请求：

```kotlin
object ApiClient {
    suspend fun request(
        path: String,
        httpMethod: HttpMethod = HttpMethod.Get,
        query: Map<String, String?> = emptyMap(),
        body: JsonObject? = null,
        headers: Map<String, String> = emptyMap(),
    ): JsonObject
}
```

- `ApiConfig.BASE_URL` 由 `platformApiBaseUrl()` 提供：Android / iOS 硬编码 `https://api.bieyuan.cc`，H5 读 `window.BIEYUAN_API_BASE`，所以 H5 换网关只需改产物里的 `index.html`，两端原生端则改各自的 `ApiBase.*.kt` 后重编；
- 请求前从 `platformKeyValueStore()` 读 `bieyuan_token` 注入 `Authorization: Bearer <token>`；C 端影单接口另外带 `X-User-Id`（登录时由 `AuthStore` 写入本地）；
- 响应按 `{ code, msg, data }` 解包，`code` 为 200 / 0 返回 `JsonObject`，401 清理本地 token，其余抛 `ApiException`；
- `MovieApi`：`GET /api/app/video/types`（内存缓存）、`GET /api/app/video/videos`（`category` 映射 `sort`，`default` 客户端洗牌，`keyword` 前端按标题过滤）、`GET /api/app/video/videos/{id}`，另有 `getHomeSlides()`（前 4 个一级栏目各取 6 张海报）与 `getSimilarMovies()`；
- `PlaylistApi`：`GET /api/app/collection/playlists`（`scope` / `creatorId`）、`GET /api/app/collection/playlists/{id}`、`getRelatedPlaylists()`；
- `UserApi`：`POST /login`、`GET /getInfo`（返回 `UserInfo`）、`DELETE /logout`。

宿主侧直接调用 `shared` 的 suspend 函数：

```kotlin
// Android 的 ViewModel；iOS 由 API.swift 包装成 Swift async
viewModelScope.launch {
    val page = MovieApi.getMovieList(category = "new", page = 1, pageSize = 10)
    val types = MovieApi.getVideoTypes()
}
```

登录态与收藏都以 `StateFlow` 暴露：`AuthStore` 负责登录 / 退出 / 启动 `checkAuth` 并记录 `bieyuan_user_id`，`FavoriteStore` 把收藏影片以 JSON 存进 `bieyuan_favorites`，`SettingsStore` 管暗黑模式与语言——三端订阅同一份状态，因此主题、语言与收藏行为保持一致。未登录时三端启动都停在可浏览状态，写操作（收藏 / 加入影单）先判 `AuthStore.isLoggedIn`，未登录跳登录页。

## 补齐工程步骤 %{#setup}%

代码已就绪，新环境需要补齐的是工具链与平台工程：

1. 环境：JDK 17（`shared` 与 `androidApp` 的 `jvmTarget = 17`）、Android SDK 35；Gradle wrapper 已内置 8.9，无需本地装 Gradle；
2. Android：直接执行 `./gradlew :androidApp:assembleDebug`（Windows 用 `gradlew.bat`）；
3. iOS（macOS）：先 `./gradlew :shared:podspec :shared:generateDummyFramework` 生成 podspec 与占位 framework，再 `cd iosApp && xcodegen generate && pod install`，打开 `BieYuan.xcworkspace`；
4. `gradle.properties` 的几项声明保持现状即可：`android.suppressUnsupportedCompileSdk=35`（compileSdk 35 高于 AGP 8.5.2 的测试上限）、`kotlin.native.ignoreDisabledTargets=true`（Windows 跳过 iOS 目标告警）、`kotlin.daemon.jvmargs=-Xmx3072m`（Kotlin/Wasm 生产编译内存占用高）；
5. 联调跳网关：Android / iOS 改 `shared/src/*Main/kotlin/com/bieyuan/config/ApiBase.*.kt` 后重编，H5 改产物 `index.html` 里的 `window.BIEYUAN_API_BASE` 即可，无需重编。

## 运行与打包 %{#run}%

```bash
cd apps/bieyuan-kmp
./gradlew :androidApp:assembleDebug      # Windows: gradlew.bat
./gradlew :androidApp:installDebug       # 安装到设备
./gradlew :androidApp:assembleRelease

# iOS（需 macOS + Xcode + CocoaPods + XcodeGen）
cd iosApp
xcodegen generate                        # 生成 BieYuan.xcodeproj（未入库）
pod install                              # 生成 BieYuan.xcworkspace
open BieYuan.xcworkspace

# H5（Kotlin/Wasm + Compose for Web）
./gradlew :webApp:wasmJsBrowserDistribution
```

- Android 的 `applicationId` 为 `cc.bieyuan.kmp`，清单开 `usesCleartextTraffic`，产物在 `androidApp/build/outputs/`；
- H5 产物在 `webApp/build/dist/wasmJs/productionExecutable`；
- 演示站：根目录 `pnpm build:h5:kmp:demo`（即 `scripts/build-kmp-h5-demo.mjs`）跑 `:webApp:wasmJsBrowserDistribution`，把产物拷到 `apps/bieyuan-kmp/dist/bieyuan-kmp-h5` 并注入 `window.BIEYUAN_API_BASE`（默认 `https://api.bieyuan.cc`），部署到 admin 站点子路径 `/bieyuan-kmp-h5/`，文档站的 `/demo-kmp.html` 内嵌该路径；发布用 `pnpm ship:h5:kmp:prod`。脚本可用 `BIEYUAN_API_BASE`、`NPM_REGISTRY`、`YARN_CACHE_FOLDER`、`BINARYEN_MIRROR` 覆盖网关、镜像与缓存目录（Wasm 目标要拉 webpack 依赖与 binaryen）。
- 根目录 `pnpm dev:c kmp` / `pnpm build:c kmp` 是统一入口，分别映射到 `:androidApp:installDebug` / `:androidApp:assembleRelease`；H5 不在该能力表内，用上面的 `build:h5:kmp:demo`。

原生安装包（Android / iOS）不走 `pnpm ship:be:*` / `ship:fe:*` 流程，由各宿主平台自行分发；只有 H5 演示站走 `ship:h5:kmp:prod` 上传静态产物。
