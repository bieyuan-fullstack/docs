# Page Patterns %{#patterns}%

## List pages %{#pattern-list}%

Following `views/system/user/index.vue` and `views/system/dict/index.vue`, the standard structure is “`by-search` + `by-table` + `pagination`”:

```vue
<template>
  <div class="auto-height-container">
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

    <div class="app-content padding-out">
      <by-table
        ref="refTable"
        table-name="system-dict-table"
        :tableData="typeList"
        :columns="columns"
        @checkbox-change="handleSelectionChange"
        @checkbox-all="handleSelectionChange"
      >
        <!-- Column slots: status / createTime / btns ... -->
      </by-table>
    </div>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>
```

```ts
/** Column config: columns with render === true need a slot of the same name */
const columns = ref<any[]>([
  { width: 50, align: 'center', type: 'checkbox' },
  { field: 'userName', title: translate('用户名称'), align: 'center', render: true },
  { field: 'status', title: translate('状态'), align: 'center', render: true },
  { field: 'btns', title: translate('操作'), align: 'center', width: 200, fixed: 'right', render: true },
])

/** List query */
function getList() {
  loading.value = true
  listUser(queryParams.value).then(res => {
    loading.value = false
    userList.value = res.rows
    total.value = res.total
  })
}

/** Search: go back to the first page, then query */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** Selection: drives button disabled state and batch primary keys */
function handleSelectionChange() {
  const selection = refTable.value?.tableMethods('getCheckboxRecords') || []
  ids.value = selection.map((item: any) => item.dictId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}
```

Key points:

- `queryParams` doubles as the search form object and the pagination carrier (`pageNum` / `pageSize`), kept in sync two-way by `by-search`;
- Primary buttons (add / edit / delete) live in `searchListButtons`, with availability controlled by `permission` plus `attrs.disabled`;
- Enter-to-search is bound with `events.keyup` in the `searchList` item;
- Always use `Pagination` for paging, with `v-show="total > 0"` so it is hidden when there is no data.

For detailed configuration see [Search and Form Components](/en/frontend/admin/form.html) and [Data Display Components](/en/frontend/admin/data.html).

## Dialog forms %{#pattern-modal}%

Small forms are written directly in the list page (`views/system/dict/index.vue`):

```ts
/** Add */
function handleAdd() {
  reset()
  open.value = true
  title.value = translate('添加字典类型')
}

/** Edit: fetch the detail first, then fill the form */
function handleUpdate(row?: SysDictType) {
  reset()
  const dictId = row?.dictId || ids.value[0]
  getType(dictId).then(response => {
    form.value = response.data!
    open.value = true
    title.value = translate('修改字典类型')
  })
}

/** Submit */
function submitForm() {
  proxy.$refs['dictRef'].validate((valid: boolean) => {
    if (!valid) return
    const request = form.value.dictId != undefined ? updateType : addType
    request(form.value).then(() => {
      $modal.msgSuccess(translate('保存成功'))
      open.value = false
      getList()
    })
  })
}
```

For the conventions when a complex form is extracted into a child component see [Overlay Usage](/en/frontend/admin/overlay-usage.html).

## Import and export %{#pattern-io}%

```vue
<!-- Import: upload + template download, then refresh the list on success -->
<excel-import-dialog
  ref="importRef"
  action="/system/user/importData"
  template-action="/system/user/importTemplate"
  @success="getList"
/>
```

```ts
function handleImport() {
  importRef.value?.open()
}

function handleExport() {
  download('system/user/export', { ...queryParams.value }, `user_${new Date().getTime()}.xlsx`)
}
```

## Development conventions %{#conventions}%

1. **The list page quartet**: `by-search` + `RightToolbar` (or `searchListButtons`) + `by-table` + `Pagination`.
2. **Dialogs**: always `by-modal`; the child component calls `defineExpose({ open })` and emits `success` on success.
3. **Icons**: always `by-icon`; prefer remixicon (`ri-` prefix) for new icons. Element Plus icons can still be used on `el-button` as `icon="Edit"`.
4. **Dictionary**: fetch data with `useDict` and render with `DictTag`; do not hand-write mappings in the template.
5. **Permissions**: permission codes match the backend (`system:user:add`); components do not evaluate permissions internally.
6. **Copy/text**: wrap every Chinese string in `translate()` (`import { translate } from '/@/i18n'`) to make future multilingual support easy.
7. **Styles**: component styles are `scoped`; to override across components use the agreed class props `popper-class` / `modal-class` instead of deep-piercing with `!important`.
8. **Auto import**: `ref`, `computed`, `useDict`, stores and so on are injected automatically by unplugin; utilities such as `translate`, `$modal` and `download` must be imported explicitly.
