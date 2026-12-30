# HarmonyOS 端 %{#harmony}%

原生鸿蒙工程位于 `apps/bieyuan-harmony/`，用 ArkTS + ArkUI 实现，页面与 React Native / UniAppX / KMP 三端对齐。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 应用标识 | `bundleName: cc.bieyuan.harmony`、`versionCode: 1000000`、`versionName: 1.0.0`（`AppScope/app.json5`） |
| 编译配置 | `compatibleSdkVersion: 5.0.0(12)`、`runtimeOS: HarmonyOS`、`useNormalizedOHMUrl: true`（`build-profile.json5`） |
| 工程形态 | Stage 模型单模块（`entry`，`apiType: stageMode`），`oh-package.json5` 无三方依赖 |
| 设备形态 | `deviceTypes: ["phone", "tablet"]`（`entry/src/main/module.json5`） |
| 入口能力 | `EntryAbility` 启动时注入 Ability 上下文并恢复暗黑模式与语言，再加载首屏 |
| 权限 | 仅申请 `ohos.permission.INTERNET` |
| 页面 | 启动页、登录页、四 Tab 主页面、影片详情、影单详情（`entry/src/main/resources/base/profile/main_pages.json`） |
| 构建工具 | DevEco Studio + hvigor（`hvigorfile.ts`、`hvigor/hvigor-config.json5`） |
| 运行产物 | 未提供 H5 演示站，只有原生 HAP / APP，产物目录 `entry/build`（已忽略） |

工程已可直接在 DevEco Studio 里编译运行，`build-profile.json5` 的 `signingConfigs` 为空，安装到真机前需要先配签名。

## 目录与页面 %{#structure}%

工程按职责分层，页面只负责编排，能力都收敛在下面几层（只列一级目录，子目录与文件按层归并）：

```
bieyuan-harmony/
├── entry/                  唯一模块：入口 ability、页面与路由、视图、组件、接口、状态
├── AppScope/               应用级配置：应用标识、版本、图标与名称
├── hvigor/                 构建脚本与 hvigor 配置
└── 构建与签名配置          SDK 版本、product、debug/release 构建模式与签名占位
```

Stage 模型单模块工程，业务代码全部收在 `entry` 模块内；根目录只放工程级构建配置与 hvigor 脚本。

## 网络层与模型 %{#api}%

- `network/HttpClient.ets` 基于 `@kit.NetworkKit` 的 `http` 封装：拼 `ApiConfig.BASE_URL`（默认 `https://api.bieyuan.cc`，超时 15 秒），登录后带 `Authorization: Bearer <token>`，响应按文本读取后自行解析。
- 响应处理遵循统一 envelope：成功体 `{ code, msg, data }`，失败体 `{ data: null, msg, code }` 且 HTTP 状态码保持真实语义——HTTP ≥ 400 时抛出 `ApiError`（优先取响应体 `msg`，否则按状态码兜底），`401` 顺手清掉本地 token；业务码校验由 `assertSuccess` 负责（`200` / `0` 通过）。登录与 `/getInfo` 仍是 RuoYi 风格的 `{ code, msg, token }` 与 `{ code, msg, user, roles, permissions }`。
- 影单走的是 `bieyuan-collection` 的真实接口（`/api/app/collection/playlists`，列表带 `scope=public`），因为网关按 `X-User-Id` 透传用户身份，`PlaylistApi` 自行补了该请求头；404 视为影单不存在返回 `null`，相关影单失败不打断影片详情渲染。
- 模型层与契约字段一一对应：`model/Movie.ets` 把 MacCMS 的 `vod_*`、`posterUrl`、`rating` 等原始字段归一成页面模型（人员/分类字符串按中英文逗号、斜杠、竖线拆分，`content` 富文本转纯文本，年份/评分兜底）；`model/Playlist.ets` 对应 collection 契约的 `Playlist` / `PlaylistItem`（`creator`、`videoCount`、`isPublic`、`coverUrl`、`items`）。
- ArkTS 侧不消费生成客户端（`generated/clients/`），是按同一份契约手写类型，改契约时要同步 `model/` 与 `api/` 的映射。

## 组件使用方法 %{#components}%

- ArkUI 声明式组件：`@Component` + `build()`，页面是 `@Entry @Component struct`；
- 公共 UI 放 `components/`，用 `import` 显式引入（ArkTS 没有 easycom 这类自动注册）；
- 状态通过 `@StorageProp` / `@StorageLink` 订阅 `AppStorage`（主题、语言、登录态、收藏版本号），组件之间不用事件总线；
- 与 React Native、UniAppX 保持同一套页面结构与视觉，改动时三端对齐；
- 文案走 `i18n/I18n.ets` 的 `t()`，颜色走 `theme/AppTheme.ets` 的 `getTheme()`，不要在页面里硬编码中英文案与色值。

## 运行与调试 %{#run}%

1. DevEco Studio 打开 `apps/bieyuan-harmony/`，等待 hvigor 同步；
2. 在 `build-profile.json5` 配置签名（自动签名或自有证书），空签名只能跑模拟器；
3. 选择 `entry` 模块 + 模拟器或真机，运行 Debug 模式；
4. 日志用 `hilog`，`EntryAbility` 里已按域名 `0x0000`、TAG `BieYuan` 打印启动结果。

工程不参与 pnpm workspace，`pnpm install` 与根目录脚本都不会触及它；构建产物 `entry/build`、`.hvigor`、`oh_modules` 都已忽略。

## 打包与上架 %{#package}%

- DevEco Studio → `Build > Build Hap(s)/APP(s)`：Debug 出 HAP 用于自测；Release 需先配置签名，再出带签名的 HAP / APP；
- 上架走 AppGallery Connect，需准备签名证书、隐私声明与权限说明（当前只声明网络权限）；
- 版本号在 `AppScope/app.json5` 的 `versionCode`（`1000000`）/ `versionName`（`1.0.0`）维护，与契约（`spec/video/openapi/`）的版本节奏一起升。
