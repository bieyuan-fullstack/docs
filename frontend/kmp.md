# Kotlin Multiplatform 端 %{#kmp}%

`apps/bieyuan_kmp/` 使用 Kotlin Multiplatform 共享网络层与数据模型：`shared` 模块由 openapi-generator 的 `kotlin` 模板生成，`androidApp` 与 `iosApp` 作为宿主工程复用。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 工程结构 | `settings.gradle.kts` 已 include `:shared`、`:androidApp` |
| 根构建脚本 | `build.gradle.kts` 仅保留插件声明注释（`kotlin("multiplatform") 2.0.20`、`com.android.application 8.5.2`） |
| 共享代码 | `shared/src/commonMain/kotlin/{api,model}` 为种子/占位内容 |
| Android 宿主 | `androidApp/build.gradle.kts` 为注释骨架（插件未启用），仅 `AndroidManifest.xml` |
| iOS 宿主 | `iosApp/.gitkeep`（空目录） |

结论：目前是**脚手架占位工程**，需要在 Android Studio / Xcode 中补齐宿主机工程与 Gradle 配置后才能运行。

## 目录 %{#structure}%

```
apps/bieyuan_kmp/
├── settings.gradle.kts                     rootProject.name = "BieYuan-kmp"
├── build.gradle.kts                        插件版本（当前为注释）
├── shared/
│   ├── build.gradle.kts                    插件配置（注释骨架）
│   └── src/commonMain/kotlin/
│       ├── api/ApiClient.kt                ❌ 生成物占位（kotlin 模板覆盖）
│       └── model/Models.kt                 种子模型（与 spec/ 对齐）
├── androidApp/
│   ├── build.gradle.kts                    插件配置（注释骨架）
│   └── src/main/AndroidManifest.xml
└── iosApp/                                 空目录（待 Xcode 工程）
```

## 共享模型 %{#models}%

`model/Models.kt` 中的种子数据类与契约字段一致，生成后会由模板覆盖：

```kotlin
data class Rating(val average: Double, val stars: Int, val count: Long? = null)

data class Movie(
    val id: Long,
    val title: String,
    val originalTitle: String? = null,
    val poster: String,
    val year: String,
    val region: String? = null,
    val genres: List<String> = emptyList(),
    val rating: Rating,
)

data class ChartEntry(
    val rank: Int,
    val movieId: Long,
    val title: String,
    val poster: String,
    val rating: Double,
    val trend: String? = null,
)

data class ChartPage(val chartKey: String, val total: Int, val data: List<ChartEntry>)
```

## 网络层与组件使用 %{#api}%

`api/ApiClient.kt` 当前是生成说明占位，正式工作流：

```bash
npx --yes @openapitools/openapi-generator-cli generate \
  -i spec/movie/openapi/movie.yaml \
  -g kotlin \
  -o apps/bieyuan_kmp/shared/src/commonMain/kotlin
```

生成后会产出 `api/`（请求方法）与 `model/`（数据类），Android / iOS 宿主通过 `shared` 模块复用同一套类型与请求层。

宿主侧使用方式（补齐 Gradle 配置后）：

```kotlin
// androidApp / iosApp 共用
val client = ApiClient(baseUrl = "http://localhost:8080")
val page: ChartPage = client.chartsNowPlayingGet()
```

Compose / SwiftUI 组件不在本仓库范围内：UI 由各宿主自行实现，跨端共享的是**模型与网络层**，不是界面。

## 补齐工程步骤 %{#setup}%

1. 在根 `build.gradle.kts` 启用插件：
   ```kotlin
   plugins {
       kotlin("multiplatform") version "2.0.20" apply false
       id("com.android.application") version "8.5.2" apply false
       id("com.android.library") version "8.5.2" apply false
   }
   ```
2. 为 `shared` 增加 `build.gradle.kts`：声明 `androidTarget()`、`iosX64/iosArm64/iosSimulatorArm64()`，加入 `ktor-client-core` / `kotlinx-serialization`（若生成模板需要）；
3. 为 `androidApp` 增加 `build.gradle.kts` 与 `MainActivity`，依赖 `:shared`；
4. 用 Xcode 创建 `iosApp` 工程，或使用 Compose Multiplatform 模板；
5. 执行上面的生成命令，确认 `shared` 编译通过。

## 运行与打包 %{#run}%

```bash
# Android（补齐 Gradle 配置后）
cd apps/bieyuan_kmp
./gradlew :androidApp:assembleDebug      # Windows: gradlew.bat
./gradlew :androidApp:installDebug       # 安装到设备

# iOS
open iosApp/iosApp.xcodeproj             # 需 macOS + Xcode
xcodebuild -scheme iosApp -configuration Release
```

桌面端与 App 不走 `pnpm ship:*` 部署流程，发布方式由各宿主平台决定。
