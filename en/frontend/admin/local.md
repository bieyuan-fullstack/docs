# App-Local Shared Components %{#local}%

Components under `src/components/` are also auto-registered by unplugin, so they can be used directly in templates.

## Pagination %{#pagination}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `total` | Number | required | Total number of rows |
| `page` | Number | `1` | Current page, used with `update:page` |
| `limit` | Number | `20` | Rows per page, used with `update:limit` |
| `pageSizes` | Array | `[10, 20, 30, 50]` | Page size candidates |
| `pagerCount` | Number | `5` when width < 992, otherwise `7` | Number of page buttons |
| `layout` | String | `'total, sizes, prev, pager, next, jumper'` | Layout |
| `background` | Boolean | `true` | Button background |
| `autoScroll` | Boolean | `true` | Scroll back to the top of the list after a change |
| `hidden` | Boolean | `false` | Hide the pagination |

Events: `update:page`, `update:limit`, `pagination({ page, limit })`.

```vue
<pagination
  v-show="total > 0"
  :total="total"
  v-model:page="queryParams.pageNum"
  v-model:limit="queryParams.pageSize"
  @pagination="getList"
/>
```

## RightToolbar Table Toolbar %{#right-toolbar}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showSearch` | Boolean | `true` | Whether to show the search area (used with `update:showSearch`) |
| `columns` | Array / Object | `{}` | Column visibility data; each item has `key`, `label`, `visible` |
| `search` | Boolean | `true` | Whether to show the search icon |
| `showColumnsType` | String | `'checkbox'` | Column visibility interaction: `checkbox` / `transfer` |
| `gutter` | Number | `10` | Right margin (half of the value takes effect) |
| `storageKey` | String | `''` | `localStorage` key that remembers column visibility; memory is enabled once passed |

Events: `update:showSearch`, `queryTable`.

## DictTag Dictionary Tag %{#dict-tag}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | Array | `null` | Dictionary items, with the fields `label` / `value` / `elTagType` / `elTagClass` |
| `value` | String / Number / Array | — | Dictionary value to render; multi-values separated by a separator are supported |
| `showValue` | Boolean | `true` | Whether to show the raw value when no dictionary item matches |
| `separator` | String | `','` | Separator for multi-values |

```vue
<template #status="scope">
  <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
</template>
```

## ExcelImportDialog Import Dialog %{#excel-import}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `action` | String | required | Upload endpoint (automatically joined with `BY_BASE_API` and `updateSupport`) |
| `title` | String | `'数据导入'` | Dialog title |
| `width` | String | `'400px'` | Dialog width |
| `templateAction` | String | `''` | Template download endpoint; the download entry is hidden when omitted |
| `templateFileName` | String | `'template'` | Template file name prefix |
| `updateSupportLabel` | String | `'是否更新已经存在的数据'` | Label of the overwrite-update checkbox |

Events: `success`; exposed method: `open()` (called by the parent page through a `ref`; it resets the checkbox and upload state internally).

## Other Local Components %{#local-misc}%

| Component | Purpose | Main API |
| --- | --- | --- |
| `IconSelect` | Icon picker: Element Plus icons + remixicon, case-insensitive search | `activeIcon`; event `selected`; exposes `reset()` |
| `ImagePreview` | Image preview: relative paths are joined with `BY_BASE_API` automatically, multi-image preview supported | `src` (comma separated), `width`, `height` |
| `TreePanel` | Left tree panel that can be resized or collapsed: title, search, expand all, refresh | `treeData`, `title`, `titleIcon`, `showSearch`, `searchPlaceholder`, `defaultCollapsed`, `treeProps`, `nodeKey`, `expandOnClickNode`, `showCheckbox`, `checkStrictly`, `defaultExpandAll`, `defaultExpandedKeys`, `defaultWidth` (`220`), `collapsedWidth` (`20`), `minWidth` (`180`), `maxWidth` (`400`), `storageKey`, `enableStorage`, `filterMethod`; events `collapsed-change` / `expanded-all-change` / `refresh` / `node-click` / `check` / `node-expand` / `node-collapse` / `search`; slots `actions` / `node`; exposes `setCurrentKey`, `getCurrentNode`, `getCurrentKey`, `setCheckedKeys` etc. |
| `NoticeCenter` | Navbar notification bell and panel: unread badge, mark as read, mark all as read, detail dialog, jump to the notice list | No props |
| `DetailView` | Notice detail drawer: fetches the detail by `noticeId`, or accepts an object that already contains `noticeContent` | exposes `open(id \| payload)` |
| `ParentView` | Renders only `<router-view />`; used as a placeholder for menu levels | No props |
