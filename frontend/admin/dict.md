# 字典使用 %{#dict}%

## 取字典数据 %{#dict-use}%

```ts
import { useDict } from '/@/hooks/useDict'

const { sys_normal_disable, sys_user_sex } = useDict('sys_normal_disable', 'sys_user_sex')
```

- 返回 `toRefs`，模板里直接用 `sys_normal_disable`；
- 项字段：`label`、`value`、`elTagType`、`elTagClass`（由后端 `dictLabel` / `dictValue` / `listClass` / `cssClass` 映射）；
- 首次请求后写入 `dict` store，后续页面命中缓存；「字典管理」页的「刷新缓存」会重建缓存；
- 字典类型名与后端「字典管理」里的 `dictType` 一一对应（如 `sys_user_sex`）。

## 渲染字典值 %{#dict-render}%

```vue
<template #status="scope">
  <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
</template>
```

- 多值字段（如 `1,2`）直接交给 `DictTag`，按 `separator`（默认 `,`）拆分；
- 未匹配到字典项时，`showValue` 为 `true`（默认）会原样显示值。

## 非组件环境取标签 %{#dict-utils}%

| 方法 | 位置 | 用途 |
| --- | --- | --- |
| `getDictLabel(dictType, value)` | `src/utils/dict.ts` | 按字典类型直接取标签 |
| `getDictsCached(dictType)` | `src/utils/dict.ts` | 取整份字典（带缓存） |
| `selectDictLabel(datas, value)` | `src/utils/common.ts` | 已有字典数组时把值转标签 |
| `selectDictLabels(datas, value, separator?)` | `src/utils/common.ts` | 多值转标签 |

```vue
<!-- 单选框组：直接遍历字典 -->
<el-radio-group v-model="form.status">
  <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :value="dict.value">
    {{ dict.label }}
  </el-radio>
</el-radio-group>
```

组件属性见 [DictTag](/frontend/admin/local.html#dict-tag)。