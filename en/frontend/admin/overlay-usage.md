# Overlay Usage %{#overlay-usage}%

Overlays on a page come in three kinds — pick the right one before writing code:

| Need | What to use | Description |
| --- | --- | --- |
| Short message / user confirmation | `$modal` | `msgSuccess`, `confirm` and friends; see [Common Methods](/en/frontend/admin/methods.html) |
| Result confirmation (import result, second confirmation) | `by-confirm` | Renders the success / error / warning icon according to `theme` |
| Secondary features such as forms, details and imports | `by-modal` | `append-to-body` is applied consistently; the child component exposes `open()` |

```ts
// Delete: confirm returns a Promise, so it can be chained with the request
$modal.confirm(translate('是否确认删除该数据项？'))
  .then(() => delData(ids.value))
  .then(() => {
    getList()
    $modal.msgSuccess(translate('删除成功'))
  })
  .catch(() => {})
```

```vue
<!-- Form dialog: the parent page controls open, the child ships its own form and validation -->
<by-modal :title="title" v-model="open" width="500px" append-to-body draggable @close="cancel">
  <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
    <!-- Form items -->
  </el-form>
  <template #footer>
    <el-button type="primary" @click="submitForm">确定</el-button>
    <el-button @click="cancel">取消</el-button>
  </template>
</by-modal>
```

## Extracting into a child component %{#overlay-child}%

```ts
// Child component: owns visible, exposes only open to the outside
const visible = ref(false)
function open(row?: Row) { /* fill the form */ visible.value = true }
const emit = defineEmits(['success'])
defineExpose({ open })
```

```vue
<!-- Parent page -->
<child-dialog ref="dialogRef" @success="getList" />
```

```ts
dialogRef.value?.open(row)
```

`ExcelImportDialog`, `DetailView` and `dict-data-dialog` all follow this pattern (the parent page calls `ref.open(...)`).

## Notes %{#overlay-notes}%

- Do not build secondary features directly with `el-dialog`: `by-modal` already provides fullscreen, dragging, vertical centering and content scrolling;
- `close-on-click-modal` defaults to `false`, so a stray click on the mask does not discard form input;
- A dialog nested inside another dialog must use `append-to-body`, otherwise its stacking and positioning get clipped by the parent container;
- For the component prop tables see [Overlay and Feedback Components](/en/frontend/admin/overlay.html).
