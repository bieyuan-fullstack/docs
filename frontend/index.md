# 前端 %{#frontend}%

莂源前端统一放在 `apps/` 下，采用 pnpm workspace + Monorepo 管理：管理端是 wujie 微前端（宿主 + 子应用），共享组件与核心逻辑抽到 `packages/`，接口类型与请求客户端由 `spec/` 契约生成。前端与后端在实现上完全独立，只通过网关（8080）与同一份契约对齐。

- 仓库：`github.com/bieyuan-fullstack/bieyuan`。下文所有路径均相对仓库根目录，克隆到任意位置均可按相对路径对应。
- 本文档按应用拆分：每个应用一页，分别说明目录、组件使用方法与对外 API。

## 应用一览 %{#apps}%

| 应用 | 目录 | 技术栈 | 开发命令 | 构建 / 产物 |
| --- | --- | --- | --- | --- |
| 管理端宿主 | `apps/bieyuan_admin/by-demo-main/` | Vue3 + Vite 6 + Pinia + TS + Element Plus + vxe-table | `pnpm dev:m`（5173） | `pnpm build:m:pro` → `dist/by-demo-main/` |
| 管理端子应用 | `apps/bieyuan_admin/by-demo-member-management/` | Vue3 + wujie 微前端 | `pnpm dev:pm`（5174） | `pnpm build:pm:pro` → `dist/by-demo-member-management/` |
| 桌面端 | `apps/bieyuan_desktop/` | Electron 33（复用管理端页面） | `pnpm --dir apps/bieyuan_desktop dev` | 复用管理端产物，暂未配置安装包 |
| 移动端 | `apps/bieyuan_reactNative/` | React Native 0.74 + Expo 51 | `pnpm --dir apps/bieyuan_reactNative start` | 由 Expo 打包（Android / iOS） |
| Flutter 端 | `apps/bieyuan_flutter/` | Flutter 3.4+ | `cd apps/bieyuan_flutter && flutter run` | `flutter build apk` / `flutter build ios` |
| 跨端 / 小程序 | `apps/bieyuan_uniapp/` | UniApp（Vue3 语法） | `cd apps/bieyuan_uniapp && pnpm dev:mp-weixin` | `pnpm build:mp-weixin` / `build:h5` |
| KMP 端 | `apps/bieyuan_kmp/` | Kotlin Multiplatform | Android Studio / Xcode 运行宿主工程 | `assembleDebug` / Xcode Archive |

> `apps/bieyuan_uniapp` 因 `@dcloudio` 固定版本已从 npm 源下架，被排除在 `pnpm-workspace.yaml` 之外（`!apps/bieyuan_uniapp`），需在该目录单独安装与运行。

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

`spec/{module}/openapi/*.yaml` 是唯一事实来源，前端不手写接口类型：

```bash
./scripts/gen-frontend.sh
```

脚本按三步执行：

1. `redocly lint` 校验 `spec/` 五份契约（movie / tv / chart / review / collection）；
2. orval 生成 `vue-query` composables 与 TS 类型（输出到 `packages/contract`，供 Web / Electron / UniApp 共享）；
3. `openapi-generator` 的 `dart-dio` 模板生成 `apps/bieyuan_flutter/lib/api`，`kotlin` 模板生成 `apps/bieyuan_kmp/shared`。

:::warning
生成物目录禁止手改：`packages/contract/`、`apps/bieyuan_admin/by-demo-main/src/api/`（契约生成部分）、`apps/bieyuan_flutter/lib/api/`、`apps/bieyuan_kmp/shared/src/commonMain/kotlin/`。重新生成会直接覆盖。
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
| [React Native 移动端](/frontend/react-native.html) | Expo 工程、请求层 API、契约类型消费 |
| [Flutter 端](/frontend/flutter.html) | 路由与页面、生成客户端、构建命令 |
| [UniApp 跨端](/frontend/uniapp.html) | 页面与请求封装、小程序 / H5 编译 |
| [KMP 端](/frontend/kmp.html) | 共享模型与网络层、宿主工程、生成流程 |
