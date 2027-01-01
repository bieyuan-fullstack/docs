# Component Levels %{#index}%

This directory occupies the "Frontend Manual / Frontend Components" position in the RuoYi documentation. It is organized chapter by chapter from the actual code of the Bieyuan admin, one page per chapter:

| Page | Content |
| --- | --- |
| [Data Display Components](/en/frontend/admin/data.html) | `by-table`, `by-table-v2`, `by-pager`, `by-tree`, `by-panel`, `by-steps` and more |
| [Search and Form Components](/en/frontend/admin/form.html) | `by-search` with its `searchList` config, pickers, editors |
| [Overlay and Feedback Components](/en/frontend/admin/overlay.html) | `by-modal`, `by-confirm`, viewers and notification components |
| [Utility and Enhancement Components](/en/frontend/admin/utils.html) | `by-icon`, `by-reload`, `by-tool-dock`, theme components |
| [App-Local Shared Components](/en/frontend/admin/local.html) | `Pagination`, `RightToolbar`, `DictTag`, `ExcelImportDialog` and more |
| [Shared Methods](/en/frontend/admin/methods.html) | `$modal`, `download`, `useDict`, quick reference for utility functions |
| [Using Overlays](/en/frontend/admin/overlay-usage.html) | Choosing between the three "overlay" types, with code |
| [Using Permissions](/en/frontend/admin/permission.html) | Four permission levels: menu / button / function / search bar button |
| [Using Dictionaries](/en/frontend/admin/dict.html) | `useDict`, `DictTag`, caching and multi-value |
| [Using Config Parameters](/en/frontend/admin/config.html) | Config parameters via `getConfigKey` |
| [Using Icons](/en/frontend/admin/icon.html) | remixicon / Element Plus / local SVG |
| [Form Validation](/en/frontend/admin/validate.html) | Default rules, custom validators, tooltip hints |
| [Page Patterns](/en/frontend/admin/patterns.html) | List pages, dialog forms, import/export and development conventions |

## Component Layers %{#layers}%

| Layer | Location | Description |
| --- | --- | --- |
| Shared component library | `packages/by-ui/components/` | Reused across applications; includes tables, search bars, dialogs and viewers. The medical business selectors (`by-data-selector`, `by-select-dialog`, `by-select-site`) also live here |
| Shared layouts | `packages/by-ui/layouts/` | Five overall layouts — columnar / vertical / horizontal / mixed / staggered — mounted dynamically according to `theme.layoutMode` |
| App-Local Shared Components | `apps/bieyuan-admin/by-demo-main/src/components/` | Admin-side wrapper components: `Pagination`, `RightToolbar`, `DictTag`, `ExcelImportDialog`, `IconSelect`, `ImagePreview`, `TreePanel`, `NoticeCenter`, `DetailView`, `ParentView` |
| Page-private components | `src/views/**/components/` | Fragments that serve a single page only; not registered as shared components |

**Selection priority**: look in the shared component library first, then in the app-local shared components, and fall back to native `el-xxx` components only when neither exists. Re-implementing capabilities that are already wrapped is not allowed in this project (for example writing raw `el-dialog` or `vxe-table`).

## Auto Registration and Naming %{#register}%

Components are scanned and registered by `unplugin-vue-components`; the configuration lives in `packages/by-build/unplugin/index.ts`:

```ts
Components({
  dirs: [`${ByUi}/components`, 'src/plugins', 'src/components', 'src/**/components'],
  resolvers: [],
  dts: path.join(appRoot, 'build/unplugin/components.d.ts'),
  extensions: ['vue', 'ts'],
})
```

- The directory name is the component name: `byTable/index.vue` → `<by-table>`, `Pagination/index.vue` → `<pagination>`;
- Files other than `index` inside a directory are registered by file name, e.g. `NoticeDetailView/DetailView.vue` → `<detail-view>`;
- Whether a component really exists is determined by the generated `build/unplugin/components.d.ts`;
- Use the tag directly in templates, no `import` needed; when you need the component instance inside `<script>` you still have to import it explicitly.

:::tip An empty directory does not mean a component exists
`src/components/` used to contain empty directories (`TreeV2`, `SvgIcon`). They have no entry in `components.d.ts`, so writing the tag fails to render.
:::

## Component Catalog %{#catalog}%

### Data Display %{#catalog-data}%

| Name | Tag | Description |
| --- | --- | --- |
| byTable | `<by-table>` | Table built on vxe-table with built-in column settings, virtual scrolling, empty state and column-width caching |
| byTableV2 | `<by-table-v2>` | Virtual table built on `el-table-v2`, suited to large data sets |
| byPager | `<by-pager>` | Pagination; passes through `ElPagination` and overrides the default layout |
| byTree | `<by-tree>` | Tree built on `el-tree`, supporting custom labels and leaf-only clicks |
| byTreeV2 | `<by-tree-v2>` | Virtual tree built on `el-tree-v2`; highlight linkage only |
| byPanel | `<by-panel>` | `ElCard` enhancement: consistent card appearance + skeleton screen |
| byToneCard | `<by-tone-card>` | Statistic card with a gradient background |
| byCounter | `<by-counter>` | Animated number counter |
| bySteps | `<by-steps>` | Steps bar supporting click-to-switch and automatic positioning |
| bySeamlessScroll | `<by-seamless-scroll>` | Seamless list scrolling |
| byGraph | `<by-graph>` | ECharts wrapper (`vue-echarts`) |
| byTooltip | `<by-tooltip>` | Text tooltip with a title |
| byTooltipText | `<by-tooltip-text>` | Ellipsized text that shows a tooltip only when it overflows |
| byMetrics | `<by-metrics>` | Reserved placeholder component (empty implementation) |

### Search and Form %{#catalog-form}%

| Name | Tag | Description |
| --- | --- | --- |
| bySearch | `<by-search>` | General search bar for list pages: search item rendering, parameter sync, condition echo and caching |
| bySearchFunction | `<by-search-function>` | Quick function search (selecting a route menu node navigates immediately) |
| byFilterForm | `<by-filter-form>` | Grid container for the query area, used with the four Panel child components |
| byDataSelector | `<by-data-selector>` | General data selection dialog (select / exclude) |
| bySelectDialog | `<by-select-dialog>` | Selection dialog trigger + display of the selected tags |
| bySelectSite | `<by-select-site>` | Organization switcher dropdown |
| byCityPicker | `<by-city-picker>` | City picker (by province / by city) |
| byIconPicker | `<by-icon-picker>` | Icon picker (search + pagination) |
| byEditor | `<by-editor>` | Rich text editor |
| byMdEditor | `<by-md-editor>` | Markdown editor (wraps `md-editor-v3`) |
| byDraggable | `<by-draggable>` | Drag-and-drop sorting container |

### Overlay and Feedback %{#catalog-overlay}%

| Name | Tag | Description |
| --- | --- | --- |
| byModal | `<by-modal>` | `ElDialog` enhancement: fullscreen, dragging, centering, content scrolling |
| byConfirm | `<by-confirm>` | Result confirmation dialog with an icon |
| byResultNotify | `<by-result-notify>` | Import result notification in the top-right corner |
| byMessage | `<by-message>` | Message bell and notification panel in the navigation bar |
| byFaultLog | `<by-fault-log>` | Frontend error log entry and details |
| byImageViewer | `<by-image-viewer>` | Image viewing: zoom / rotate / drag / paging |
| byPdfViewer | `<by-pdf-viewer>` | PDF preview (pdfjs-dist) |
| byZoomer | `<by-zoomer>` | Image magnifier |
| byQrView | `<by-qr-view>` | QR code (re-exports `vue-qr` directly) |
| byLottiePlayer | `<by-lottie-player>` | Lottie animation playback |
| byFullScreenProgress | `<by-full-screen-progress>` | Full-screen import progress |
| byLocker | `<by-locker>` | Lock screen |

### Utility and Enhancement %{#catalog-utils}%

| Name | Tag | Description |
| --- | --- | --- |
| byIcon | `<by-icon>` | Unified icon rendering (SVG / Element / remixicon font) |
| byReload | `<by-reload>` | Refresh the current page (seamless refresh + spin animation) |
| byUpdater | `<by-updater>` | PWA version update dialog |
| byLocaleSwitch | `<by-locale-switch>` | Language switcher dropdown |
| byDimMode | `<by-dim-mode>` | Light/dark mode toggle |
| byPalettePicker | `<by-palette-picker>` | Theme color picker |
| bySkin | `<by-skin>` | Theme settings drawer entry |
| byPortrait | `<by-portrait>` | User avatar dropdown (change password / sign out) |
| byToolDock | `<by-tool-dock>` | Aggregated tool area on the right side of the navigation bar |
| byAnchor | `<by-anchor>` | Unified navigation for external / internal links |
| byDeepseekIcon | `<by-deepseek-icon>` | AI assistant entry (Lottie animation + dialog) |

### App-Local Shared Components %{#catalog-local}%

| Name | Tag | Description |
| --- | --- | --- |
| Pagination | `<pagination>` | Pagination, used with `v-model:page` / `v-model:limit` and the `pagination` event |
| RightToolbar | `<right-toolbar>` | Table top-right toolbar: toggle search, refresh, toggle columns |
| DictTag | `<dict-tag>` | Renders dictionary values as tags |
| ExcelImportDialog | `<excel-import-dialog>` | Excel import dialog (upload + template download + overwrite update) |
| IconSelect | `<icon-select>` | Icon picker (Element Plus + remixicon) |
| ImagePreview | `<image-preview>` | Image preview; relative paths are joined with the backend address automatically |
| TreePanel | `<tree-panel>` | Left tree panel whose width can be dragged |
| NoticeCenter | `<notice-center>` | Notification bell and panel |
| DetailView | `<detail-view>` | Notification detail drawer (the file is `NoticeDetailView/DetailView.vue`) |
| ParentView | `<parent-view>` | Renders only `<router-view />`, used as a menu-level placeholder |

For the props, events, slots and examples of each component, see the corresponding chapter page above.
