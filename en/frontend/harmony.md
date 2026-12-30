# HarmonyOS Client %{#harmony}%

The native HarmonyOS project lives in `apps/bieyuan-harmony/` and is written in ArkTS + ArkUI; its pages are aligned with the React Native / UniAppX / KMP apps.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| App identity | `bundleName: cc.bieyuan.harmony`, `versionCode: 1000000`, `versionName: 1.0.0` (`AppScope/app.json5`) |
| Compile config | `compatibleSdkVersion: 5.0.0(12)`, `runtimeOS: HarmonyOS`, `useNormalizedOHMUrl: true` (`build-profile.json5`) |
| Project shape | Stage model, single module (`entry`, `apiType: stageMode`); `oh-package.json5` has no third-party dependencies |
| Device types | `deviceTypes: ["phone", "tablet"]` (`entry/src/main/module.json5`) |
| Entry ability | `EntryAbility` injects the ability context, restores dark mode and language, then loads the first screen |
| Permissions | Only `ohos.permission.INTERNET` |
| Pages | Splash, login, four-tab home, movie detail, playlist detail (`entry/src/main/resources/base/profile/main_pages.json`) |
| Build tools | DevEco Studio + hvigor (`hvigorfile.ts`, `hvigor/hvigor-config.json5`) |
| Output | No H5 demo build; native HAP / APP only, written to `entry/build` (git-ignored) |

The project builds and runs directly in DevEco Studio. `signingConfigs` in `build-profile.json5` is empty, so signing must be configured before installing on a real device.

## Structure and pages %{#structure}%

The project is layered by responsibility: pages only orchestrate, and capabilities are concentrated in the layers below (top-level directories only; subdirectories and files are grouped by layer):

```
bieyuan-harmony/
├── entry/                  The only module: entry ability, pages and routing, views, components, API, state
├── AppScope/               App-level config: identity, version, icon and label
├── hvigor/                 Build scripts and hvigor config
└── build & signing config  SDK version, product, debug/release modes and signing placeholder
```

It is a Stage-model single-module project, so all business code sits inside the `entry` module; the root only holds project-level build config and the hvigor scripts.

## Network layer and models %{#api}%

- `network/HttpClient.ets` wraps `http` from `@kit.NetworkKit`: it prefixes `ApiConfig.BASE_URL` (default `https://api.bieyuan.cc`, 15 s timeout), sends `Authorization: Bearer <token>` once logged in, reads the response as text and parses it itself.
- Responses follow the shared envelope: success is `{ code, msg, data }`, failure is `{ data: null, msg, code }` with real HTTP status semantics. When HTTP ≥ 400 the client throws an `ApiError` (the response body `msg` wins, otherwise a status-code fallback) and clears the stored token on `401`; business-code checks are handled by `assertSuccess` (`200` / `0` passes). Login and `/getInfo` keep the RuoYi shapes `{ code, msg, token }` and `{ code, msg, user, roles, permissions }`.
- Playlists call the real `bieyuan-collection` API (`/api/app/collection/playlists`, list requests pass `scope=public`). Because the gateway forwards the user identity through `X-User-Id`, `PlaylistApi` adds that header itself; a 404 is treated as “playlist not found” and returns `null`, and a failing “related playlists” request never blocks the movie detail page.
- Models map one-to-one onto contract fields: `model/Movie.ets` normalises raw MacCMS fields (`vod_*`, `posterUrl`, `rating`) into the page model (splitting people/genre strings on commas, slashes and pipes, stripping HTML from `content`, defaulting year and rating); `model/Playlist.ets` mirrors the collection contract's `Playlist` / `PlaylistItem` (`creator`, `videoCount`, `isPublic`, `coverUrl`, `items`).
- The ArkTS side does not consume the generated clients (`generated/clients/`); it hand-writes types against the same contract, so contract changes must be mirrored in `model/` and `api/`.

## Components %{#components}%

- ArkUI declarative components: `@Component` + `build()`; a page is an `@Entry @Component struct`;
- Shared UI lives in `components/` and is imported explicitly (ArkTS has no auto-registration such as easycom);
- State is shared by subscribing to `AppStorage` with `@StorageProp` / `@StorageLink` (theme, language, session, favorites version) — there is no event bus between components;
- Page structure and visuals stay aligned with React Native and UniAppX, so keep all three in sync when changing them;
- Copy goes through `t()` in `i18n/I18n.ets` and colours through `getTheme()` in `theme/AppTheme.ets`; never hard-code Chinese/English strings or colour values in pages.

## Running and debugging %{#run}%

1. Open `apps/bieyuan-harmony/` in DevEco Studio and let hvigor sync;
2. Configure signing in `build-profile.json5` (automatic signing or your own certificate) — an empty signing config only allows the emulator;
3. Select the `entry` module plus an emulator or device and run in Debug mode;
4. Use `hilog` for logs; `EntryAbility` already logs start-up results with domain `0x0000` and TAG `BieYuan`.

The project is not part of the pnpm workspace, so neither `pnpm install` nor the root scripts touch it. Build output (`entry/build`), `.hvigor` and `oh_modules` are git-ignored.

## Packaging and publishing %{#package}%

- DevEco Studio → `Build > Build Hap(s)/APP(s)`: Debug produces a HAP for local testing; Release needs a configured signing certificate and then produces a signed HAP / APP;
- Publishing goes through AppGallery Connect and requires a signing certificate, a privacy statement and a permission description (only the network permission is declared today);
- Version numbers are maintained in `AppScope/app.json5` as `versionCode` (`1000000`) / `versionName` (`1.0.0`) and are bumped together with the contract (`spec/video/openapi/`) version.
