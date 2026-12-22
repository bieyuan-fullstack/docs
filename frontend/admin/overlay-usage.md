# 弹层使用 %{#overlay-usage}%

页面里的「弹」分三种，先选型再写代码：

| 需求 | 用什么 | 说明 |
| --- | --- | --- |
| 一句话提示 / 需要用户确认 | `$modal` | `msgSuccess`、`confirm` 等，见 [公共方法](/frontend/admin/methods.html) |
| 结果确认（导入结果、二次确认） | `by-confirm` | 按 `theme` 渲染成功 / 失败 / 警告图标 |
| 表单、详情、导入等二级功能 | `by-modal` | 统一 `append-to-body`，子组件暴露 `open()` |

```ts
// 删除：confirm 返回 Promise，可直接串请求
$modal.confirm(translate('是否确认删除该数据项？'))
  .then(() => delData(ids.value))
  .then(() => {
    getList()
    $modal.msgSuccess(translate('删除成功'))
  })
  .catch(() => {})
```

```vue
<!-- 表单弹窗：父页面控制 open，子组件内部自带表单与校验 -->
<by-modal :title="title" v-model="open" width="500px" append-to-body draggable @close="cancel">
  <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
    <!-- 表单项 -->
  </el-form>
  <template #footer>
    <el-button type="primary" @click="submitForm">确定</el-button>
    <el-button @click="cancel">取消</el-button>
  </template>
</by-modal>
```

## 抽成子组件时 %{#overlay-child}%

```ts
// 子组件：自己持有 visible，对外只暴露 open
const visible = ref(false)
function open(row?: Row) { /* 回填表单 */ visible.value = true }
const emit = defineEmits(['success'])
defineExpose({ open })
```

```vue
<!-- 父页面 -->
<child-dialog ref="dialogRef" @success="getList" />
```

```ts
dialogRef.value?.open(row)
```

`ExcelImportDialog`、`DetailView`、`dict-data-dialog` 都是这个模式（父页面 `ref.open(...)`）。

## 注意事项 %{#overlay-notes}%

- 不要用 `el-dialog` 直接写二级功能：`by-modal` 已内置全屏、拖拽、垂直居中、内容滚动；
- `close-on-click-modal` 默认 `false`，避免误点遮罩丢失表单内容；
- 弹窗内嵌套弹窗时必须 `append-to-body`，否则层级与定位会被父容器裁剪；
- 组件属性表见 [弹层与反馈组件](/frontend/admin/overlay.html)。