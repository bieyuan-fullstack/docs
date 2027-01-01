# Data Display Components %{#data}%

## by-table Table %{#by-table}%

Wraps vxe-table and provides built-in column settings, virtual scrolling, an empty-data placeholder and column width/visibility caching.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tableData` | Array | `[]` | Table data |
| `columns` | Array | `[]` | Column config |
| `tableName` | String | required | Table identifier, used for column width and visibility caching |
| `height` | Number / String | `'100%'` | Table height |
| `maxHeight` | Number | `0` | Max height |
| `autoHeight` | Boolean | `false` | Grow the height automatically (the source default key is misspelled `defalut`; when omitted it is treated as `false`) |
| `isShowTableSet` | Boolean | `true` | Whether to show the column settings entry |
| `isVirtuallyScroll` | Boolean | `true` | Whether to enable virtual scrolling |
| `isCustomLoading` | Boolean | `false` | Custom loading |
| `isEmpty` | Boolean | `true` | Empty-data placeholder |
| `customEmpty` | Boolean | `false` | Use a custom empty state |
| `showOverflow` | Boolean / Number | `true` | `true` = single-line ellipsis; a number is the maximum number of lines |
| `remoteHeader` | Boolean | `true` | Whether the header is fetched asynchronously (when `false`, `columns` is used) |

Column config fields: `field`, `type`, `title`, `width`, `show`, `fixed`, `align`, `sortable`, `render`, `isRenderHeader`, `isRenderFooter`, `isExpand`, `colgroupList`.

Slots: column slots named after `field`, `{field}Header`, `{field}Footer`, `expandContent`, `empty`, `loading`. Events are not defined separately and follow the vxe-table contract (`@checkbox-change`, `@checkbox-all`, etc.). Exposed method: `tableMethods(name, ...params)`, which passes through vxe-table methods (`doLayout` is ignored), for example `tableMethods('getCheckboxRecords')`.

Column visibility and widths are cached in `localStorage` under the key `tableColumns{userId}@{tableName}`.

```vue
<by-table
  ref="refTable"
  table-name="system-dict-table"
  :tableData="typeList"
  :columns="columns"
  @checkbox-change="handleSelectionChange"
  @checkbox-all="handleSelectionChange"
>
  <template #status="scope">
    <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
  </template>
  <template #btns="scope">
    <el-button link type="primary" @click="handleUpdate(scope.row)" v-hasPermi="['system:dict:edit']">Edit</el-button>
  </template>
</by-table>
```

## by-table-v2 Virtual Table %{#by-table-v2}%

Built on `el-auto-resizer` + `el-table-v2`, suited to large data sets; column settings and caching are independent of `by-table`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tableData` / `columns` | Array | `[]` | Data and column config (native `el-table-v2` column structure) |
| `tableName` | String | required | Cache identifier |
| `height` / `maxHeight` / `autoHeight` | Number / String / Boolean | `'100%'` / `0` / `false` | Size control |
| `isShowTableSet` / `isCustomLoading` / `isEmpty` / `customEmpty` / `showOverflow` | Boolean | `true` / `false` / `true` / `false` / `true` | Same as `by-table` (`showOverflow` only supports Boolean) |

The empty state is the built-in `el-empty` and there are no exposed named slots; exposes `tableMethods`; the cache key is `tableColumns@{tableName}`.

## by-pager Pagination %{#by-pager}%

Passes through all `ElPagination` props and overrides only two defaults: `layout` (`'total, sizes, prev, pager, next, jumper'`) and `background` (`true`). Events are identical to the native component (`size-change` / `current-change`, etc.).

## by-tree / by-tree-v2 Tree %{#by-tree}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultProps` | Object | `{ label: 'label', children: 'children' }` | Field mapping |
| `nodeKey` | String | `''` | Unique node key |
| `width` | Number | `200` (`0` for V2) | Tree width |
| `label` / `children` | String | `'label'` / `'children'` | Label / child node field |
| `showIcon` | Boolean | `false` | Whether to show icons |
| `onlySubClick` | Boolean | `false` | Only leaf nodes can be clicked |
| `customLabel` | Object | `{}` | Custom concatenation fields |
| `customLabelJoin` | String | `'、'` | Concatenation separator |
| `rows` | Number | `0` | Label line limit |
| `hight` (V1) | Boolean | `true` | Whether to highlight the current node |
| `disableActive` (V2) | Boolean | `false` | Disable highlight linkage |

Differences: `by-tree` is built on `el-tree` and emits `node-click(currentNode.data, currentNode)`; `by-tree-v2` is built on `el-tree-v2` + `el-auto-resizer`, only performs highlight linkage and does not emit `node-click`. Both expose `handleNodeClick`, `methods(name, ...args)` (pass-through to tree methods) and `clear()` (clear the highlight).

## by-panel Card %{#by-panel}%

Passes through `ElCard.props` and adds `shadow` (default `'never'`), `skeleton` (`false`), `skeletonRows` (`5`) and `title` (`''`); slots `default` / `header` / `footer`. When `skeleton` is enabled the skeleton screen is rendered first, then the content switches in after 500 ms.

## by-steps Steps %{#by-steps}%

Passes through `ElSteps.props` and adds:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` (`modelValue`) | Number | `0` | Current step index |
| `stepList` | Object | `[]` | Step array; item fields `title` / `description` / `disabled` |
| `disabled` | Boolean | `false` | Disable all |
| `isView` | Boolean | `false` | Read-only display |
| `width` | String | `'auto'` | Step width |
| `mode` | String | `'normal'` | Display mode |
| `simpleSmall` | Boolean | `false` | Compact style |

Events: `update:modelValue`, `click({ step, node })`; slots `title(item, index)`, `description(item, index)`; when the selection changes it scrolls the active step into view with `scrollIntoView` automatically.

## Statistics and Display %{#data-misc}%

| Component | Responsibility | Main API |
| --- | --- | --- |
| `by-tone-card` | `ElCard` enhancement: colored gradient card, commonly used as a statistic summary entry | `shadow` (default `never`), `colorFrom` / `colorTo`, `title`, `icon`; slots `header` / default |
| `by-counter` | Animated number counter | `startValue` (`0`), `endValue` (`20`), `duration` (`3000` ms), `autoplay` (`true`), `decimals`, `decimal`, `separator`, `prefix` / `suffix`, `useEasing`, `easingFn` |
| `by-seamless-scroll` | Seamless list scrolling that pauses on hover | `speed` (px/s, default `180`), `direction` (`up` / `down`); exposes `reset()` |
| `by-graph` | ECharts wrapper with built-in on-demand registration and theme injection | `option` (ChartOption), `autoresize` (`true`), `renderer` (`'CanvasRenderer'`); other props pass through |
| `by-tooltip` | Text tooltip with a title | `name`, `bold`, `effect` (`'dark'`), `content`, `lines` (`1`), `teleported` |
| `by-tooltip-text` | Single/multi-line ellipsized text that shows the full text with `el-tooltip` only when it actually overflows | `text`, `lines` (`2`), `className`, `tooltipMaxWidth` (`'400px'`), `tooltipMaxHeight` (`'300px'`), `placement` (`'top'`); slots `content` / default |
| `by-metrics` | Reserved placeholder component (empty implementation); do not rely on its render output | No props |
