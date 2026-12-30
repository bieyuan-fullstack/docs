# 前端 %{#frontend}%

莂源前端统一放在 `apps/` 下，采用 pnpm workspace + Monorepo 管理：管理端是 wujie 微前端（宿主 + 子应用），共享组件与核心逻辑抽到 `packages/`，接口类型与请求客户端由 `spec/` 契约生成。前端与后端在实现上完全独立，只通过网关（8080）与同一份契约对齐。

- 仓库：`github.com/bieyuan-fullstack/bieyuan`。下文所有路径均相对仓库根目录，克隆到任意位置均可按相对路径对应。
- 本文档按应用拆分：每个应用一页，分别说明目录、组件使用方法与对外 API。

## 应用一览 %{#apps}%

| 应用 | 目录 | 技术栈 | 开发命令 | 构建 / 产物 |
| --- | --- | --- | --- | --- |
| 管理端宿主 | `apps/bieyuan-admin/by-demo-main/` | Vue3 + Vite 6 + Pinia + TS + Element Plus + vxe-table | `pnpm dev:m`（5173） | `pnpm build:m:pro` → `dist/by-demo-main/` |
| 管理端子应用 | `apps/bieyuan-admin/by-demo-video-management/` | Vue3 + wujie 微前端（视频管理） | `pnpm dev:pm`（5174） | `pnpm build:pm:pro` → `dist/by-demo-video-management/` |
| 桌面端 | `apps/bieyuan-electron/` | Electron 33 + electron-builder（复用管理端页面） | `pnpm --dir apps/bieyuan-electron dev` | `pnpm --dir apps/bieyuan-electron build:e` → `release/` |
| 桌面端（NW.js） | `apps/bieyuan-nwjs/` | NW.js 0.96 + Vue3（电影 App 页面） | `pnpm --dir apps/bieyuan-nwjs dev:nwjs` | `pnpm --dir apps/bieyuan-nwjs build:nwjs` → `release/` |
| 桌面端（Tauri） | `apps/bieyuan-tauri/` | Tauri 2 + Vue3（电影 App 页面） | `pnpm --dir apps/bieyuan-tauri dev:tauri` | `pnpm --dir apps/bieyuan-tauri build:tauri` → `release/` |
| 移动端 | `apps/bieyuan-reactnative/` | React Native 0.83 + Expo 55 | `pnpm --dir apps/bieyuan-reactnative dev` | 由 Expo 打包（Android / iOS） |
| Flutter 端 | `apps/bieyuan-flutter/` | Flutter 3.4+（GetX） | `cd apps/bieyuan-flutter && flutter run` | `flutter build apk` / `flutter build ios` |
| 跨端 / 小程序 | `apps/bieyuan-uniapp/` | UniApp（Vue3 语法） | `cd apps/bieyuan-uniapp && pnpm dev:mp-weixin` | `pnpm build:mp-weixin` / `build:h5` |
| 跨端（uni-app x） | `apps/bieyuan-uniappx/` | uni-app x（UVUE + UTS，HBuilderX 工程） | HBuilderX 运行到浏览器 / 手机 | HBuilderX 发行 H5 / App 云打包 |
| KMP 端 | `apps/bieyuan-kmp/` | Kotlin Multiplatform | Android Studio / Xcode 运行宿主工程 | `assembleDebug` / Xcode Archive |
| HarmonyOS 端 | `apps/bieyuan-harmony/` | ArkTS + ArkUI（DevEco Studio + hvigor） | DevEco Studio 运行 entry 模块 | `Build Hap(s)` → HAP / APP |

> `apps/bieyuan-uniapp` 因 `@dcloudio` 固定版本已从 npm 源下架，被排除在 `pnpm-workspace.yaml` 之外（`!apps/bieyuan-uniapp`），需在该目录单独安装与运行；`apps/bieyuan-uniappx` 是 HBuilderX 工程，同样被排除（`!apps/bieyuan-uniappx`）。

## 共享包 %{#packages}%

| 包 | 目录 | 职责 | 关键导出 |
| --- | --- | --- | --- |
| `@by/ui` | `packages/by-ui` | 组件库：71 个 `by-*` 组件、5 套布局、暗黑主题、样式桥模块 | `setupBy(app)`、`components/*`、`layouts/*` |
| `@by/core` | `packages/by-core` | 共享核心逻辑：配置、状态、i18n、hooks、工具函数、类型声明 | `config/{app,build,http,theme}`、`store/modules/*`、`hooks`、`utils/*` |
| `@by/build` | `packages/by-build` | 构建能力封装：Vite 插件工厂、unplugin 自动导入/注册、预压缩、PWA stub | `createBuildKit(appRoot, config)` |

`by-core` 的 hooks 通过 unplugin-auto-import 全局注入，页面里可直接使用（无需 import）：

| 标识符 | 用途 |
| --- | --- |
| `$w` | 业务工具集合（`utils` + `patient` + `permission` 合并） |
| `$l` | lodash-es 常用方法（cloneDeep / debounce / throttle / uniqBy 等） |
| `$sm4e` / `$sm4d` | 国密 SM4 加解密（CBC，hex 输出） |
| `$be` / `$bd` / `$7be` / `$7bd` | Base64 及带随机前缀的 Base64 编解码 |
| `$baseLoading` / `$baseMessage` / `$baseAlert` / `$baseNotify` / `$baseConfirm` | 统一 UI 反馈 |
| `$pub` / `$sub` / `$unsub` | 全局事件总线 |
| `$moment` | 时间工具（内部为 dayjs 包装） |

## 契约生成链路 %{#contract}%

`spec/video/openapi/video-public.yaml` 是唯一事实来源（`spec/movie`、`spec/tv`、`spec/chart` 为历史存档契约，不参与生成）：

```bash
./scripts/gen-frontend.sh
```

脚本按三步执行：

1. `redocly lint` 校验真源契约与配套契约（video admin / review / collection / user / search / bff）；
2. `openapi-generator` 的 `typescript-axios` 模板生成到 `generated/clients/ts`；
3. `dart-dio` 与 `kotlin` 模板分别生成到 `generated/clients/flutter`、`generated/clients/kotlin`。

:::warning
生成物统一落在仓库根 `generated/`，不写入手写客户端目录，也默认不入库；各端当前运行实现仍是手写请求层，迁移到生成物属于后续独立步骤。
:::

## 组件使用方法（Vue3 系应用） %{#usage}%

管理端与子应用使用同一套组件体系，三步即可在页面中使用 `by-*` 组件。

**1. 应用入口初始化**（`src/main.ts`）

```ts
import { setupBy } from '@by/ui'

setupBy(app) // 注册 Element Plus（中文语言包）、vueuse/head、VxeUI + VXETable，并自动装载 plugins
```

`setupBy` 内部按顺序执行：`ElementPlus → createHead → VxeUI → VXETable`，再按文件名字典序装载 `packages/by-ui/plugins/*.ts`（`directive` / `errorLog` / `appRuntime` / `startupNotice`）。

**2. 自动导入与自动注册**（`packages/by-build/unplugin`）

- `AutoImport`：注入 `vue` / `pinia` / `vue-i18n` / `vue-router` / `@vueuse/core` / `axios` 以及 hooks 目录（本地 `src/hooks` 优先，否则回退 `@by/core/hooks`）；
- `Components`：扫描 `packages/by-ui/components`、`src/plugins`、`src/components`、`src/**/components`，模板中直接写 `<by-xxx>` 即可，无需手动 import。

**3. 页面示例**

```vue
<template>
  <by-search
    ref="refSearch"
    v-model="queryParams"
    :search-data="searchData"
    search-name="system-logininfor"
    :searching="loading"
    @search="handleQuery"
  />

  <by-table
    ref="refTable"
    table-name="system-logininfor-table"
    :tableData="logininforList"
    :columns="columns"
    :loading="loading"
    @checkbox-change="handleSelectionChange"
  />

  <pagination
    :total="total"
    v-model:page="queryParams.pageNum"
    v-model:limit="queryParams.pageSize"
    @pagination="getList"
  />
</template>
```

## 各应用文档 %{#apps-docs}%

| 文档 | 内容 |
| --- | --- |
| [Vue3 管理端](/frontend/admin.html) | 宿主与子应用、请求层、路由权限、本地组件与 `by-ui` 组件 API、构建部署 |
| [Electron 桌面端](/frontend/desktop.html) | 壳工程现状、页面复用方式、运行与打包 |
| [NW.js 桌面端](/frontend/nwjs.html) | 本地静态服务 + 主进程接口代理、调试通道、打包 |
| [Tauri 桌面端](/frontend/tauri.html) | WebView2 载体、Rust 侧命令与权限、NSIS 打包 |
| [React Native 移动端](/frontend/react-native.html) | Expo 工程、请求层 API、契约类型消费 |
| [Flutter 端](/frontend/flutter.html) | 路由与页面、生成客户端、构建命令 |
| [UniApp 跨端](/frontend/uniapp.html) | 页面与请求封装、小程序 / H5 编译 |
| [UniAppX 跨端](/frontend/uniappx.html) | UVUE 页面与 easycom、HBuilderX 运行与 H5 加工 |
| [KMP 端](/frontend/kmp.html) | 共享模型与网络层、宿主工程、生成流程 |
| [HarmonyOS 端](/frontend/harmony.html) | ArkTS 工程结构、网络层与模型、DevEco 运行与上架 |
