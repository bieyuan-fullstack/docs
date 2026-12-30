# Kotlin Multiplatform %{#kmp}%

`apps/bieyuan-kmp/` uses Kotlin Multiplatform to share configuration, models, networking and auth state: the `shared` module holds the business layer (Ktor + kotlinx.serialization) and feeds three real hosts — a Compose Android app (`androidApp`), a Compose Multiplatform (Kotlin/Wasm) web app (`webApp`, the H5 demo), and a SwiftUI iOS app (`iosApp`, consuming `shared` through CocoaPods).

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Project layout | `settings.gradle.kts`: `rootProject.name = "bieyuan-kmp"`, includes `:shared`, `:androidApp`, `:webApp`; Gradle wrapper 8.9 |
| Root build script | `build.gradle.kts` only declares plugin versions with `apply false`: Kotlin `multiplatform` / `android` / `plugin.serialization` / Compose compiler plugin at 2.0.20, AGP 8.5.2, Compose Multiplatform `org.jetbrains.compose` 1.7.0 |
| Shared code | `shared` targets `androidTarget()` (JVM 17) + `iosX64` / `iosArm64` / `iosSimulatorArm64` + `wasmJs { browser() }`; CocoaPods emits a static `shared` framework (iOS 15.0); ktor-client 3.0.3 (OkHttp on Android, Darwin on iOS, JS on H5), kotlinx-serialization-json 1.7.3, coroutines 1.8.1 |
| Android host | `androidApp`: Compose (compose-bom 2024.09.03, material3, navigation-compose 2.8.1, lifecycle-viewmodel-compose, coil-compose 2.7.0), `applicationId = "cc.bieyuan.kmp"`, compileSdk / targetSdk 35, minSdk 24 |
| Web host | `webApp`: Compose for Web (Kotlin/Wasm), `moduleName = "bieyuan-kmp-h5"`, output `bieyuan-kmp-h5.js`; posters load through coil3 + ktor-client-js, and the Noto Sans SC font ships with the bundle (Skia on Wasm has no system font fallback) |
| iOS host | `iosApp`: SwiftUI sources plus an XcodeGen `project.yml` (bundleIdPrefix `cc.bieyuan`, bundle id `cc.bieyuan.app`, iOS 15.0) and a `Podfile` (`pod 'shared', :path => '../shared'`); `BieYuan.xcodeproj` is not committed and must be generated on macOS |
| Platform capabilities | Key-value storage and the gateway URL are `expect` / `actual`: SharedPreferences on Android (initialised in `BieYuanApplication`), NSUserDefaults on iOS, localStorage on H5; the base URL is the fixed `https://api.bieyuan.cc` on Android / iOS and comes from `window.BIEYUAN_API_BASE` on H5 (same default) |

In short: Android builds anywhere, iOS needs macOS + XcodeGen + CocoaPods (elsewhere Gradle skips the iOS targets because of `kotlin.native.ignoreDisabledTargets=true`), and the H5 site is produced by the Gradle Wasm task.

## Structure %{#structure}%

The project is layered by responsibility; all three hosts consume one business layer (top-level modules only):

```
bieyuan-kmp/
├── shared/              Shared business layer: models, networking, state, theme and i18n
├── androidApp/          Android host: Compose screens, navigation and ViewModels
├── webApp/              Web host: mirrored Compose for Web screens
├── iosApp/              iOS host: SwiftUI screens and the Xcode project
└── Build config         Gradle module declarations, plugin versions and packaging
```

UI never enters `shared`: each host renders its own screens, and only models, networking, state, copy and colours are shared.

## Shared models %{#models}%

`model/Movie.kt` and `model/Playlist.kt` define the cross-platform models, all built by `fromJson` from the C-side payloads:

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
    val isSerial: Boolean get() = false          // the backend has no series field
    val ratingText: String?                       // one decimal place
    val cardTags: List<String>                    // up to two genre tags
}

data class VideoType(val typeId: Int, val typeName: String, val typePid: Int, val typeSort: Int)

data class MoviePage(val list: List<MovieItem>, val total: Int, val page: Int, val pageSize: Int) {
    val hasMore: Boolean get() = page * pageSize < total
}
```

Mapping rules: the video tables keep MacCMS `vod_*` column names, but the C-side DTO already exposes camelCase public fields, so `fromJson` reads `id` / `title` / `posterUrl` / `rating` / `year` / `genres` / `countries` / `vodState` / `content`; `vodState` becomes `remarks`, `content` is stripped of HTML, a rating ≤ 0 means unscored, `year` of `0` becomes empty, and people / genre strings are split on commas (ASCII and full width), slashes and pipes. `PlaylistItem` maps `name` / `description` / `coverUrl` / `videoCount` / `creator` / `items`, uses the first six posters as its stack and falls back to the cover when empty. `MovieItem` is `@Serializable`, so the favourites list is persisted as JSON.

## Network layer and usage %{#api}%

`api/ApiClient.kt` wraps a Ktor `HttpClient` (`ContentNegotiation` + kotlinx.serialization, `HttpTimeout` 15 s):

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

- `ApiConfig.BASE_URL` comes from `platformApiBaseUrl()`: hard-coded `https://api.bieyuan.cc` on Android / iOS and read from `window.BIEYUAN_API_BASE` on H5 — so pointing H5 at another gateway only means editing the produced `index.html`, while the native hosts edit their own `ApiBase.*.kt` and rebuild;
- the stored token is read through `platformKeyValueStore()` and sent as `Authorization: Bearer <token>`; C-side playlist calls additionally send `X-User-Id` (written by `AuthStore` on login);
- responses are unwrapped from `{ code, msg, data }`: 200 / 0 returns the `JsonObject`, 401 clears the stored token, everything else throws `ApiException`;
- `MovieApi`: `GET /api/app/video/types` (in-memory cache), `GET /api/app/video/videos` (`category` maps to `sort`, `default` is shuffled client-side, `keyword` filters titles locally) and `GET /api/app/video/videos/{id}`, plus `getHomeSlides()` (first four top-level categories, six posters each) and `getSimilarMovies()`;
- `PlaylistApi`: `GET /api/app/collection/playlists` (`scope` / `creatorId`), `GET /api/app/collection/playlists/{id}` and `getRelatedPlaylists()`;
- `UserApi`: `POST /login`, `GET /getInfo` (returns `UserInfo`), `DELETE /logout`.

Hosts call the `shared` suspend functions directly:

```kotlin
// Android ViewModel; on iOS API.swift wraps the same calls as Swift async
viewModelScope.launch {
    val page = MovieApi.getMovieList(category = "new", page = 1, pageSize = 10)
    val types = MovieApi.getVideoTypes()
}
```

Auth and favourites are exposed as `StateFlow`: `AuthStore` handles login / logout / `checkAuth` and records `bieyuan_user_id`, `FavoriteStore` persists favourites as JSON under `bieyuan_favorites`, and `SettingsStore` owns dark mode plus language — all three hosts observe the same state, so theme, language and favourites behave identically. Startup never blocks guests on login; write actions (favourite, add to playlist) check `AuthStore.isLoggedIn` first and route to the login screen otherwise.

## Build configuration %{#setup}%

The code is ready; a fresh environment only needs the toolchain and the platform projects:

1. Environment: JDK 17 (`shared` and `androidApp` use `jvmTarget = 17`) and Android SDK 35; the Gradle wrapper already pins 8.9, so no local Gradle is required;
2. Android: run `./gradlew :androidApp:assembleDebug` (`gradlew.bat` on Windows);
3. iOS (macOS): `./gradlew :shared:podspec :shared:generateDummyFramework`, then `cd iosApp && xcodegen generate && pod install` and open `BieYuan.xcworkspace`;
4. Keep the `gradle.properties` entries as they are: `android.suppressUnsupportedCompileSdk=35` (compileSdk 35 is above what AGP 8.5.2 officially supports), `kotlin.native.ignoreDisabledTargets=true` (skip the iOS targets on Windows) and `kotlin.daemon.jvmargs=-Xmx3072m` (Kotlin/Wasm production builds are memory hungry);
5. To point a build at another gateway, edit `shared/src/*Main/kotlin/com/bieyuan/config/ApiBase.*.kt` and rebuild on Android / iOS, or just change `window.BIEYUAN_API_BASE` in the produced H5 `index.html` — no rebuild needed there.

`scripts/gen-frontend.sh` still runs the OpenAPI `kotlin` generator, but its output goes to `generated/clients/kotlin` (git-ignored) and is not consumed by `shared`; the sources described above are hand-written.

## Running and packaging %{#run}%

```bash
cd apps/bieyuan-kmp
./gradlew :androidApp:assembleDebug      # Windows: gradlew.bat
./gradlew :androidApp:installDebug
./gradlew :androidApp:assembleRelease

# iOS (macOS + Xcode + CocoaPods + XcodeGen)
cd iosApp
xcodegen generate                        # creates BieYuan.xcodeproj (not committed)
pod install                              # creates BieYuan.xcworkspace
open BieYuan.xcworkspace

# H5 (Kotlin/Wasm + Compose for Web)
./gradlew :webApp:wasmJsBrowserDistribution
```

- Android ships as `cc.bieyuan.kmp`; the manifest enables `usesCleartextTraffic` and artifacts land in `androidApp/build/outputs/`;
- the H5 output lives in `webApp/build/dist/wasmJs/productionExecutable`;
- demo site: the root `pnpm build:h5:kmp:demo` command (i.e. `scripts/build-kmp-h5-demo.mjs`) runs `:webApp:wasmJsBrowserDistribution`, copies the output to `apps/bieyuan-kmp/dist/bieyuan-kmp-h5` and injects `window.BIEYUAN_API_BASE` (default `https://api.bieyuan.cc`); it is mounted on the admin site sub-path `/bieyuan-kmp-h5/`, which the docs `/demo-kmp.html` page embeds. Publishing uses `pnpm ship:h5:kmp:prod`. The script can be tuned with `BIEYUAN_API_BASE`, `NPM_REGISTRY`, `YARN_CACHE_FOLDER` and `BINARYEN_MIRROR` (the Wasm target pulls webpack dependencies and binaryen);
- the root `pnpm dev:c kmp` / `pnpm build:c kmp` entries map to `:androidApp:installDebug` / `:androidApp:assembleRelease`; H5 is not in that capability table, use `build:h5:kmp:demo` above.

Native installers (Android / iOS) bypass the `pnpm ship:be:*` / `ship:fe:*` pipeline and are distributed per platform; only the H5 demo is uploaded through `ship:h5:kmp:prod`.
