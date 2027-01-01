# Dictionary Usage %{#dict}%

## Fetching dictionary data %{#dict-use}%

```ts
import { useDict } from '/@/hooks/useDict'

const { sys_normal_disable, sys_user_sex } = useDict('sys_normal_disable', 'sys_user_sex')
```

- It returns `toRefs`, so `sys_normal_disable` can be used directly in the template;
- Item fields: `label`, `value`, `elTagType`, `elTagClass` (mapped from the backend `dictLabel` / `dictValue` / `listClass` / `cssClass`);
- After the first request the data is written to the `dict` store and later pages hit the cache; “Refresh Cache” on the “Dictionary Management” page rebuilds the cache;
- The dictionary type name maps one-to-one to `dictType` in the backend “Dictionary Management” (for example `sys_user_sex`).

## Rendering dictionary values %{#dict-render}%

```vue
<template #status="scope">
  <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
</template>
```

- Multi-value fields (such as `1,2`) can be handed to `DictTag` directly; it splits on `separator` (`,` by default);
- When no dictionary item matches, `showValue` being `true` (the default) shows the raw value.

## Getting labels outside components %{#dict-utils}%

| Method | Location | Purpose |
| --- | --- | --- |
| `getDictLabel(dictType, value)` | `src/utils/dict.ts` | Get the label directly by dictionary type |
| `getDictsCached(dictType)` | `src/utils/dict.ts` | Get the whole dictionary (cached) |
| `selectDictLabel(datas, value)` | `src/utils/common.ts` | Convert a value to a label when you already have the dictionary array |
| `selectDictLabels(datas, value, separator?)` | `src/utils/common.ts` | Convert multiple values to labels |

```vue
<!-- Radio group: iterate the dictionary directly -->
<el-radio-group v-model="form.status">
  <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :value="dict.value">
    {{ dict.label }}
  </el-radio>
</el-radio-group>
```

For component props see [DictTag](/en/frontend/admin/local.html#dict-tag).
