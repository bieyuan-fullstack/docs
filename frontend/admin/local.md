# 应用本地公共组件 %{#local}%

`src/components/` 下组件同样由 unplugin 自动注册，模板中直接使用。

## Pagination 分页 %{#pagination}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `total` | Number | 必填 | 总条数 |
| `page` | Number | `1` | 当前页，配合 `update:page` |
| `limit` | Number | `20` | 每页条数，配合 `update:limit` |
| `pageSizes` | Array | `[10, 20, 30, 50]` | 每页条数候选 |
| `pagerCount` | Number | 宽度 < 992 时 `5`，否则 `7` | 页码按钮数量 |
| `layout` | String | `'total, sizes, prev, pager, next, jumper'` | 布局 |
| `background` | Boolean | `true` | 按钮背景 |
| `autoScroll` | Boolean | `true` | 切换后自动回到列表顶部 |
| `hidden` | Boolean | `false` | 隐藏分页 |

事件：`update:page`、`update:limit`、`pagination({ page, limit })`。

```vue
<pagination
  v-show="total > 0"
  :total="total"
  v-model:page="queryParams.pageNum"
  v-model:limit="queryParams.pageSize"
  @pagination="getList"
/>
```

## RightToolbar 表格工具条 %{#right-toolbar}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showSearch` | Boolean | `true` | 是否显示搜索区（配合 `update:showSearch`） |
| `columns` | Array / Object | `{}` | 列显隐数据，项含 `key`、`label`、`visible` |
| `search` | Boolean | `true` | 是否显示搜索图标 |
| `showColumnsType` | String | `'checkbox'` | 显隐列交互：`checkbox` / `transfer` |
| `gutter` | Number | `10` | 右外边距（取一半生效） |
| `storageKey` | String | `''` | 列显隐记忆的 `localStorage` 键，传入即启用记忆 |

事件：`update:showSearch`、`queryTable`。

## DictTag 字典标签 %{#dict-tag}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | Array | `null` | 字典项，字段 `label` / `value` / `elTagType` / `elTagClass` |
| `value` | String / Number / Array | — | 待渲染的字典值，支持分隔符分隔的多值 |
| `showValue` | Boolean | `true` | 未匹配到字典项时是否原样显示值 |
| `separator` | String | `','` | 多值分隔符 |

```vue
<template #status="scope">
  <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
</template>
```

## ExcelImportDialog 导入弹窗 %{#excel-import}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `action` | String | 必填 | 上传接口地址（自动拼 `BY_BASE_API` 与 `updateSupport`） |
| `title` | String | `'数据导入'` | 弹窗标题 |
| `width` | String | `'400px'` | 弹窗宽度 |
| `templateAction` | String | `''` | 模板下载接口，不传则不显示下载入口 |
| `templateFileName` | String | `'template'` | 模板文件名前缀 |
| `updateSupportLabel` | String | `'是否更新已经存在的数据'` | 覆盖更新勾选文案 |

事件：`success`；暴露方法：`open()`（父页面通过 `ref` 调用，内部会重置勾选与上传状态）。

## 其它本地组件 %{#local-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `IconSelect` | 图标选择器：Element Plus 图标 + remixicon，大小写忽略检索 | `activeIcon`；事件 `selected`；暴露 `reset()` |
| `ImagePreview` | 图片预览：相对路径自动拼 `BY_BASE_API`，支持多图预览 | `src`（逗号分隔）、`width`、`height` |
| `TreePanel` | 左侧可拖拽调宽/折叠的树面板：标题、搜索、展开全部、刷新 | `treeData`、`title`、`titleIcon`、`showSearch`、`searchPlaceholder`、`defaultCollapsed`、`treeProps`、`nodeKey`、`expandOnClickNode`、`showCheckbox`、`checkStrictly`、`defaultExpandAll`、`defaultExpandedKeys`、`defaultWidth`（`220`）、`collapsedWidth`（`20`）、`minWidth`（`180`）、`maxWidth`（`400`）、`storageKey`、`enableStorage`、`filterMethod`；事件 `collapsed-change` / `expanded-all-change` / `refresh` / `node-click` / `check` / `node-expand` / `node-collapse` / `search`；插槽 `actions` / `node`；暴露 `setCurrentKey`、`getCurrentNode`、`getCurrentKey`、`setCheckedKeys` 等 |
| `NoticeCenter` | 导航栏通知铃铛与面板：未读角标、已读标记、全部已读、详情弹窗、跳转通知列表 | 无 props |
| `DetailView` | 通知详情抽屉：按 `noticeId` 拉取详情，也可直接传入带 `noticeContent` 的对象 | 暴露 `open(id \| payload)` |
| `ParentView` | 仅渲染 `<router-view />`，用于菜单层级占位 | 无 props |
