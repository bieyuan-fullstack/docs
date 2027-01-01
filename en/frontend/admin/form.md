# Search and Form Components %{#form}%

## by-search Search Bar %{#by-search}%

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` (`modelValue`) | Object | — | Search form object including pagination fields; two-way bound |
| `searchData` | Object | — | Search item config: `searchList`, `otherSearchList`, `rightSearchList`, `searchListButtons` |
| `searchName` | String | `''` | Cache key suffix; conditions are stored in `localStorage` as `searchParams@{searchName}` |
| `searching` | Boolean | `false` | Query in progress; controls button loading and prevents duplicate queries |
| `autoLoad` | Boolean | `true` | Run one query automatically on init |
| `isCache` | Boolean | `true` | Whether to cache the search conditions |
| `showResult` | Boolean | `true` | Whether to show the condition echo bar (remove a single item / clear all) |
| `border` / `padding` | Boolean | `true` | Bottom grey line / default padding |
| `labelWidth` | String | `'90px'` | Form label width inside the filter popover |
| `popoverWidth` | Number | `350` | Filter popover width |
| `popoverFixed` | Boolean | `false` | Fixed positioning for the filter popover (fixes the wujie offset) |
| `otherSearchPlacement` | String | `'bottom-end'` | Filter popover placement |
| `specClass` | Boolean | `false` | Special layout (shifted 24px to the left) |
| `isFullscreen` | Boolean | `false` | Dropdown positioning correction in fullscreen mode |

Events: `update:modelValue`, `search`, `reset`; exposed method: `search()` (lets the parent trigger a query).

### `searchList` Item Config %{#search-list}%

| Field | Description |
| --- | --- |
| `type` | Control type, see the table below |
| `field` | Field name bound to `v-model` |
| `label` | Form item label |
| `attrs` | Attributes passed to the control (`placeholder`, `clearable`, `width`, etc.) |
| `events` | Events bound to the control (e.g. `keyup` with Enter triggers the query) |
| `options` | Data source for select / radio / checkbox |
| `labelField` / `valueField` | Label and value field mapping of the data source |
| `isOutBorder` | Outer border style (commonly used on list pages) |

### `searchListButtons` Item Config %{#search-buttons}%

| Field | Description |
| --- | --- |
| `label` | Button text |
| `icon` | Icon (remixicon, e.g. `ri-add-line`) |
| `permission` | Permission array; not rendered without permission |
| `isShowLoading` | Whether to show loading while querying |
| `attrs` | Passed through to `el-button` (`type`, `disabled`, etc.) |
| `events` | Click event |

```ts
const searchData = computed<any>(() => ({
  searchListButtons: [
    {
      label: translate('Search'),
      isShowLoading: true,
      attrs: { type: 'primary' },
      events: { click: () => refSearch.value?.search() },
    },
    {
      label: translate('Add'),
      icon: 'ri-add-line',
      permission: ['*:*:*', 'system:user:add'],
      attrs: { type: 'primary' },
      events: { click: handleAdd },
    },
    {
      label: translate('Delete'),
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
      label: translate('User name'),
      isOutBorder: true,
      attrs: { width: 160, placeholder: translate('Please enter a user name'), clearable: true },
      events: { keyup: onSearchKeyup },
    },
    {
      type: 'select',
      field: 'status',
      label: translate('Status'),
      isOutBorder: true,
      options: sys_normal_disable.value,
      labelField: 'label',
      valueField: 'value',
      attrs: { width: 120, placeholder: translate('User status'), clearable: true },
    },
  ],
}))
```

### Built-in Search Control `type` List %{#search-types}%

(Source: `bySearch/ifComponent.vue`)

| Category | `type` values |
| --- | --- |
| Basic input | `input`, `inputNumber`, `autocomplete`, `searchQuick` |
| Selectors | `select`, `selectGroup`, `select-v2`, `cascader`, `treeSelect` |
| Checkboxes | `checkbox`, `checkbox-group`, `radio-group` |
| Date | `date-picker`, `dateTimePicker`, `year-picker`, `selectDatepicker`, `yearMonthDayDatepicker`, `reportTimeRange` |
| Range | `numRange`, `ageRange` |
| Business controls | `deptSelect` (department dimension control), `drugAttributeCascader` (drug attribute cascader), `selectDialog` |
| Others | `button-tooltip` |

The `useSearchMixin` in `bySearch/search.ts` provides `initResultList` and `removeResult`, used for condition echo and for re-querying after a condition is removed.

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

## Other Form Components %{#form-misc}%

| Component | Responsibility | Main API |
| --- | --- | --- |
| `by-filter-form` | Outermost `el-row` container of the query area, used with the `by-query-form-top-panel` / `left-panel` / `right-panel` / `bottom-panel` layouts | No props |
| `by-search-function` | Quick function search: renders the route menu tree with `el-tree-select`; selecting a node navigates immediately (controlled by `theme.enableSearch`) | `isHorizontal` (`false`) |
| `by-icon-picker` | Icon picker: icon set search + local pagination + selected value callback | `iconList` (`[]`, strings or `{ name, value }`); event `handle-icon` |
| `by-city-picker` | City picker: grouped by province / by city, shown on hover | `v-model`; event `update:modelValue` |
| `by-select-dialog` | Data selection dialog trigger: selected results are shown as tags, and `by-data-selector` is opened internally | `v-model` (array), `selectorType` (`2`), `max` (`10`), `hospForm`, `spotObj`; events `change` / `formChange` |
| `by-data-selector` | General data selector dialog: renders different search forms and left/right tables according to `selectorType`, supporting select / exclude | `modelValue`, `editType`, `tip`, `disabledItem`, `hospForm`, `spotObj`, `showAllCheck`, `dialogModal`, `isOpIp`, `specialModel`, `clearModel`; events `update:modelValue` / `formChange`; data source config in `byDataSelector/constants.ts` |
| `by-select-site` | Organization switcher dropdown: after switching it calls `switchHospital` and refreshes user info and shared data | No props (data comes from the user store) |
| `by-editor` | Rich text editor | `v-model`, `simple`, `enable`, `disabled`, `minHeight`, `height`, `bucketCode`, `isOpenAi`, `ai`, `allowImage`, `allowTable`, `placeholder`, `draggable`, `unifyFontSize`, `unifyFontFamily`, `unifyFontColor` |
| `by-md-editor` | Markdown editor wrapping `MdEditor` from `md-editor-v3` | `v-model` plus all props passed through |
| `by-draggable` | Drag-and-drop sorting container (used for column settings and panel sorting) | `list`, `modelValue`, `itemKey`, `clone`, `tag`, `move`, `componentData`; events `update:modelValue`, `change` and native drag events |
| `by-palette-picker` | Theme color picker: writes the choice to the settings store and triggers a global theme change | No props |

The tag field of `by-select-dialog` is mapped by `selectorType`: `2`/`26`/`36` → `deptName`, `4`/`9` → `nickName`, `5` → `generalName`, `28` → `hosClsName`, `29`/`30` → the dosage form field, `31`/`37` → `saveTitle`.
