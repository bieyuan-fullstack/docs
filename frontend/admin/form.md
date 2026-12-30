# 搜索与表单组件 %{#form}%

## by-search 搜索栏 %{#by-search}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model`（`modelValue`） | Object | — | 搜索表单对象，含分页字段，双向同步 |
| `searchData` | Object | — | 搜索项配置：`searchList`、`otherSearchList`、`rightSearchList`、`searchListButtons` |
| `searchName` | String | `''` | 缓存键后缀，条件存于 `localStorage` 的 `searchParams@{searchName}` |
| `searching` | Boolean | `false` | 查询中，控制按钮 loading 与防重复查询 |
| `autoLoad` | Boolean | `true` | 初始化时自动查询一次 |
| `isCache` | Boolean | `true` | 是否缓存搜索条件 |
| `showResult` | Boolean | `true` | 是否显示条件回显条（可删除单项 / 一键清空） |
| `border` / `padding` | Boolean | `true` | 底部灰线 / 默认内边距 |
| `labelWidth` | String | `'90px'` | 筛选弹窗内表单标签宽度 |
| `popoverWidth` | Number | `350` | 筛选弹窗宽度 |
| `popoverFixed` | Boolean | `false` | 筛选弹窗 fixed 定位（修复 wujie 偏移） |
| `otherSearchPlacement` | String | `'bottom-end'` | 筛选弹窗位置 |
| `specClass` | Boolean | `false` | 特殊布局（左移 24px） |
| `isFullscreen` | Boolean | `false` | 全屏模式下下拉定位修正 |

事件：`update:modelValue`、`search`、`reset`；暴露方法：`search()`（父级主动触发查询）。

### `searchList` 单项配置 %{#search-list}%

| 字段 | 说明 |
| --- | --- |
| `type` | 控件类型，见下表 |
| `field` | 绑定到 `v-model` 的字段名 |
| `label` | 表单项标签 |
| `attrs` | 传给控件的属性（`placeholder`、`clearable`、`width` 等） |
| `events` | 绑定到控件的事件（如 `keyup` 回车触发查询） |
| `options` | 下拉 / 单选 / 复选的数据源 |
| `labelField` / `valueField` | 数据源的标签与值字段映射 |
| `isOutBorder` | 外置边框样式（列表页常用） |

### `searchListButtons` 单项配置 %{#search-buttons}%

| 字段 | 说明 |
| --- | --- |
| `label` | 按钮文字 |
| `icon` | 图标（remixicon，如 `ri-add-line`） |
| `permission` | 权限数组，无权限则不渲染 |
| `isShowLoading` | 查询中是否显示 loading |
| `attrs` | 透传给 `el-button`（`type`、`disabled` 等） |
| `events` | 点击事件 |

```ts
const searchData = computed<any>(() => ({
  searchListButtons: [
    {
      label: translate('搜索'),
      isShowLoading: true,
      attrs: { type: 'primary' },
      events: { click: () => refSearch.value?.search() },
    },
    {
      label: translate('新增'),
      icon: 'ri-add-line',
      permission: ['*:*:*', 'system:user:add'],
      attrs: { type: 'primary' },
      events: { click: handleAdd },
    },
    {
      label: translate('删除'),
      icon: 'ri-delete-bin-line',
      permission: ['*:*:*', 'system:user:remove'],
      attrs: { type: 'primary', disabled: multiple.value },
      events: { click: () => handleDelete() },
    },
  ],
  searchList: [
    {
      type: 'input',
      field: 'userName',
      label: translate('用户名称'),
      isOutBorder: true,
      attrs: { width: 160, placeholder: translate('请输入用户名称'), clearable: true },
      events: { keyup: onSearchKeyup },
    },
    {
      type: 'select',
      field: 'status',
      label: translate('状态'),
      isOutBorder: true,
      options: sys_normal_disable.value,
      labelField: 'label',
      valueField: 'value',
      attrs: { width: 120, placeholder: translate('用户状态'), clearable: true },
    },
  ],
}))
```

### 内置搜索控件 `type` 清单 %{#search-types}%

（源码：`bySearch/ifComponent.vue`）

| 类别 | `type` 取值 |
| --- | --- |
| 基础输入 | `input`、`inputNumber`、`autocomplete`、`searchQuick` |
| 选择器 | `select`、`selectGroup`、`select-v2`、`cascader`、`treeSelect` |
| 勾选 | `checkbox`、`checkbox-group`、`radio-group` |
| 日期 | `date-picker`、`dateTimePicker`、`year-picker`、`selectDatepicker`、`yearMonthDayDatepicker`、`reportTimeRange` |
| 区间 | `numRange`、`ageRange` |
| 业务控件 | `deptSelect`（科室维控）、`drugAttributeCascader`（药品属性级联）、`selectDialog` |
| 其它 | `button-tooltip` |

配套 `bySearch/search.ts` 的 `useSearchMixin` 提供 `initResultList`、`removeResult`，用于条件回显与删除条件后重查。

```vue
<by-search
  ref="refSearch"
  v-model="queryParams"
  :search-data="searchData"
  search-name="system-dict"
  :searching="loading"
  :autoLoad="false"
  :isCache="false"
  @search="handleQuery"
/>
```

## 其它表单组件 %{#form-misc}%

| 组件 | 职责 | 主要 API |
| --- | --- | --- |
| `by-filter-form` | 查询区最外层 `el-row` 容器，配合 `by-query-form-top-panel` / `left-panel` / `right-panel` / `bottom-panel` 布局 | 无 props |
| `by-search-function` | 功能快捷搜索：`el-tree-select` 渲染路由菜单树，选中即跳转（受 `theme.enableSearch` 控制） | `isHorizontal`（`false`） |
| `by-icon-picker` | 图标选择器：图标集搜索 + 本地分页 + 选中回传 | `iconList`（`[]`，字符串或 `{ name, value }`）；事件 `handle-icon` |
| `by-city-picker` | 城市选择：按省份 / 按城市两种分组，hover 弹出 | `v-model`；事件 `update:modelValue` |
| `by-select-dialog` | 数据选择弹窗触发器：选中结果以标签展示，内部打开 `by-data-selector` | `v-model`（数组）、`selectorType`（`2`）、`max`（`10`）、`hospForm`、`spotObj`；事件 `change` / `formChange` |
| `by-data-selector` | 通用数据选择器弹窗：按 `selectorType` 渲染不同搜索表单与左右表格，支持选择 / 排除 | `modelValue`、`editType`、`tip`、`disabledItem`、`hospForm`、`spotObj`、`showAllCheck`、`dialogModal`、`isOpIp`、`specialModel`、`clearModel`；事件 `update:modelValue` / `formChange`；数据源配置在 `byDataSelector/constants.ts` |
| `by-select-site` | 机构切换下拉：切换后调用 `switchHospital` 并刷新用户信息与公共数据 | 无 props（数据来自 user store） |
| `by-editor` | 富文本编辑器 | `v-model`、`simple`、`enable`、`disabled`、`minHeight`、`height`、`bucketCode`、`isOpenAi`、`ai`、`allowImage`、`allowTable`、`placeholder`、`draggable`、`unifyFontSize`、`unifyFontFamily`、`unifyFontColor` |
| `by-md-editor` | Markdown 编辑器，包装 `md-editor-v3` 的 `MdEditor` | `v-model` + 全部属性透传 |
| `by-draggable` | 拖拽排序容器（列设置、面板排序使用） | `list`、`modelValue`、`itemKey`、`clone`、`tag`、`move`、`componentData`；事件 `update:modelValue`、`change` 及拖拽原生事件 |
| `by-palette-picker` | 主题色取色器：选择后写入设置 store 并触发全局换肤 | 无 props |

`by-select-dialog` 的标签字段按 `selectorType` 映射：`2`/`26`/`36` → `deptName`，`4`/`9` → `nickName`，`5` → `generalName`，`28` → `hosClsName`，`29`/`30` → 剂型字段，`31`/`37` → `saveTitle`。