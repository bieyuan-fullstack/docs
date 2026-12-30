# 页面范式 %{#patterns}%

## 列表页 %{#pattern-list}%

以 `views/system/user/index.vue`、`views/system/dict/index.vue` 为准，标准结构是「`by-search` + `by-table` + `pagination`」：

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
        <!-- 列插槽：status / createTime / btns … -->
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
/** 列配置：render 为 true 的列需要提供同名插槽 */
const columns = ref<any[]>([
  { width: 50, align: 'center', type: 'checkbox' },
  { field: 'userName', title: translate('用户名称'), align: 'center', render: true },
  { field: 'status', title: translate('状态'), align: 'center', render: true },
  { field: 'btns', title: translate('操作'), align: 'center', width: 200, fixed: 'right', render: true },
])

/** 列表查询 */
function getList() {
  loading.value = true
  listUser(queryParams.value).then(res => {
    loading.value = false
    userList.value = res.rows
    total.value = res.total
  })
}

/** 搜索：回到第一页再查 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 勾选：驱动按钮禁用态与批量主键 */
function handleSelectionChange() {
  const selection = refTable.value?.tableMethods('getCheckboxRecords') || []
  ids.value = selection.map((item: any) => item.dictId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}
```

要点：

- `queryParams` 同时是搜索表单对象与分页载体（`pageNum` / `pageSize`），由 `by-search` 双向同步；
- 主键按钮（新增 / 修改 / 删除）放在 `searchListButtons`，用 `permission` + `attrs.disabled` 控制可用性；
- 回车查询在 `searchList` 项里用 `events.keyup` 绑定；
- 分页统一用 `Pagination`，`v-show="total > 0"` 避免空数据时显示。

详细配置见 [搜索与表单组件](/frontend/admin/form.html) 与 [数据展示组件](/frontend/admin/data.html)。

## 弹窗表单 %{#pattern-modal}%

小表单直接写在列表页里（`views/system/dict/index.vue`）：

```ts
/** 新增 */
function handleAdd() {
  reset()
  open.value = true
  title.value = translate('添加字典类型')
}

/** 修改：先取详情再回填 */
function handleUpdate(row?: SysDictType) {
  reset()
  const dictId = row?.dictId || ids.value[0]
  getType(dictId).then(response => {
    form.value = response.data!
    open.value = true
    title.value = translate('修改字典类型')
  })
}

/** 提交 */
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

复杂表单抽成子组件时的约定见 [弹层使用](/frontend/admin/overlay-usage.html)。

## 导入与导出 %{#pattern-io}%

```vue
<!-- 导入：上传 + 模板下载，成功后刷新列表 -->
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

## 开发约定 %{#conventions}%

1. **列表页四件套**：`by-search` + `RightToolbar`（或 `searchListButtons`）+ `by-table` + `Pagination`。
2. **弹窗**：统一 `by-modal`，子组件 `defineExpose({ open })`、成功后 `emit('success')`。
3. **图标**：统一 `by-icon`；新图标优先取 remixicon（`ri-` 前缀）。Element Plus 图标在 `el-button` 上仍可用 `icon="Edit"`。
4. **字典**：`useDict` 取数据 + `DictTag` 渲染，不在模板里手写映射。
5. **权限**：权限码与后端保持一致（`system:user:add`），组件内部不判断权限。
6. **文案**：所有中文文案经 `translate()` 包裹（`import { translate } from '/@/i18n'`），便于后续多语言。
7. **样式**：组件样式为 `scoped`；跨组件覆写用 `popper-class` / `modal-class` 约定类名，避免 `!important` 深穿透。
8. **自动导入**：`ref`、`computed`、`useDict`、store 等由 unplugin 自动注入；`translate`、`$modal`、`download` 等工具需显式 import。