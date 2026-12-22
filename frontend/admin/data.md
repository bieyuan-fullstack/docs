# 数据展示组件 %{#data}%

## by-table 表格 %{#by-table}%

基于 vxe-table 封装，内置列设置、虚拟滚动、空数据占位与列宽/显隐缓存。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tableData` | Array | `[]` | 表格数据 |
| `columns` | Array | `[]` | 列配置 |
| `tableName` | String | 必填 | 表格标识，用于列宽与列显隐缓存 |
| `height` | Number / String | `'100%'` | 表格高度 |
| `maxHeight` | Number | `0` | 最大高度 |
| `autoHeight` | Boolean | `false` | 自动撑开高度（源码默认值键名拼写为 `defalut`，不传时按 `false` 处理） |
| `isShowTableSet` | Boolean | `true` | 是否显示列设置入口 |
| `isVirtuallyScroll` | Boolean | `true` | 是否开启虚拟滚动 |
| `isCustomLoading` | Boolean | `false` | 自定义 loading |
| `isEmpty` | Boolean | `true` | 空数据占位 |
| `customEmpty` | Boolean | `false` | 使用自定义空状态 |
| `showOverflow` | Boolean / Number | `true` | `true` 单行省略；数字为最大显示行数 |
| `remoteHeader` | Boolean | `true` | 表头是否异步获取（`false` 时取 `columns`） |

列配置字段：`field`、`type`、`title`、`width`、`show`、`fixed`、`align`、`sortable`、`render`、`isRenderHeader`、`isRenderFooter`、`isExpand`、`colgroupList`。

插槽：以 `field` 命名的列插槽、`{field}Header`、`{field}Footer`、`expandContent`、`empty`、`loading`。事件未单独定义，沿用 vxe-table 契约（`@checkbox-change`、`@checkbox-all` 等）。暴露方法：`tableMethods(name, ...params)`，透传 vxe-table 方法（`doLayout` 被忽略），如 `tableMethods('getCheckboxRecords')`。

列显隐与列宽缓存在 `localStorage`，键为 `tableColumns{userId}@{tableName}`。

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
    <el-button link type="primary" @click="handleUpdate(scope.row)" v-hasPermi="['system:dict:edit']">修改</el-button>
  </template>
</by-table>
```

## by-table-v2 虚拟表格 %{#by-table-v2}%

基于 `el-auto-resizer` + `el-table-v2`，适合大数据量；列设置与缓存逻辑与 `by-table` 独立。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tableData` / `columns` | Array | `[]` | 数据与列配置（`el-table-v2` 原生列结构） |
| `tableName` | String | 必填 | 缓存标识 |
| `height` / `maxHeight` / `autoHeight` | Number / String / Boolean | `'100%'` / `0` / `false` | 尺寸控制 |
| `isShowTableSet` / `isCustomLoading` / `isEmpty` / `customEmpty` / `showOverflow` | Boolean | `true` / `false` / `true` / `false` / `true` | 同 `by-table`（`showOverflow` 仅支持 Boolean） |

空态为内置 `el-empty`，无对外具名插槽；暴露 `tableMethods`；缓存键 `tableColumns@{tableName}`。

## by-pager 分页 %{#by-pager}%

透传 `ElPagination` 全部 props，仅覆写两个默认值：`layout`（`'total, sizes, prev, pager, next, jumper'`）与 `background`（`true`）。事件与原生一致（`size-change` / `current-change` 等）。

## by-tree / by-tree-v2 树 %{#by-tree}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `defaultProps` | Object | `{ label: 'label', children: 'children' }` | 字段映射 |
| `nodeKey` | String | `''` | 节点唯一键 |
| `width` | Number | `200`（V2 为 `0`） | 树宽度 |
| `label` / `children` | String | `'label'` / `'children'` | 标签 / 子节点字段 |
| `showIcon` | Boolean | `false` | 是否显示图标 |
| `onlySubClick` | Boolean | `false` | 仅子节点可点击 |
| `customLabel` | Object | `{}` | 自定义拼接字段 |
| `customLabelJoin` | String | `'、'` | 拼接分隔符 |
| `rows` | Number | `0` | 标签行数限制 |
| `hight`（V1） | Boolean | `true` | 是否高亮当前节点 |
| `disableActive`（V2） | Boolean | `false` | 禁用高亮联动 |

差异：`by-tree` 基于 `el-tree`，抛出 `node-click(currentNode.data, currentNode)`；`by-tree-v2` 基于 `el-tree-v2` + `el-auto-resizer`，只做高亮联动、不对外抛 `node-click`。两者均暴露 `handleNodeClick`、`methods(name, ...args)`（透传树方法）、`clear()`（清除高亮）。

## by-panel 卡片 %{#by-panel}%

透传 `ElCard.props`，追加 `shadow`（默认 `'never'`）、`skeleton`（`false`）、`skeletonRows`（`5`）、`title`（`''`）；插槽 `default` / `header` / `footer`。`skeleton` 开启时先渲染骨架屏，500ms 后切到内容。

## by-steps 步骤条 %{#by-steps}%

透传 `ElSteps.props`，追加：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Number | `0` | 当前步骤索引 |
| `stepList` | Object | `[]` | 步骤数组，项字段 `title` / `description` / `disabled` |
| `disabled` | Boolean | `false` | 全部禁用 |
| `isView` | Boolean | `false` | 只读展示 |
| `width` | String | `'auto'` | 步骤宽度 |
| `mode` | String | `'normal'` | 展示模式 |
| `simpleSmall` | Boolean | `false` | 紧凑样式 |

事件：`update:modelValue`、`click({ step, node })`；插槽 `title(item, index)`、`description(item, index)`；选中变化会自动 `scrollIntoView` 定位。

## 统计与展示类 %{#data-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-tone-card` | `ElCard` 增强：彩色渐变卡片，常用于统计摘要入口 | `shadow`（默认 `never`）、`colorFrom` / `colorTo`、`title`、`icon`；插槽 `header` / 默认 |
| `by-counter` | 数字滚动动画 | `startValue`（`0`）、`endValue`（`20`）、`duration`（`3000` ms）、`autoplay`（`true`）、`decimals`、`decimal`、`separator`、`prefix` / `suffix`、`useEasing`、`easingFn` |
| `by-seamless-scroll` | 列表无缝滚动，悬停暂停 | `speed`（px/s，默认 `180`）、`direction`（`up` / `down`）；暴露 `reset()` |
| `by-graph` | ECharts 封装，内置按需注册与主题注入 | `option`（ChartOption）、`autoresize`（`true`）、`renderer`（`'CanvasRenderer'`），其余属性透传 |
| `by-tooltip` | 带标题的文本气泡 | `name`、`bold`、`effect`（`'dark'`）、`content`、`lines`（`1`）、`teleported` |
| `by-tooltip-text` | 单/多行省略文本，仅在真正溢出时用 `el-tooltip` 展示全文 | `text`、`lines`（`2`）、`className`、`tooltipMaxWidth`（`'400px'`）、`tooltipMaxHeight`（`'300px'`）、`placement`（`'top'`）；插槽 `content` / 默认 |
| `by-metrics` | 预留占位组件（空实现），不要依赖其渲染结果 | 无 props |