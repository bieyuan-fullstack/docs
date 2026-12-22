# 表单校验 %{#validate}%

## 默认校验规则 %{#validate-default}%

`views/system/user/index.vue` 覆盖了最常用的几种内置规则：

```ts
const rules = {
  userName: [
    { required: true, message: translate('用户名称不能为空') },
    { min: 2, max: 20, message: translate('用户名称长度必须介于 2 和 20 之间') },
  ],
  nickName: [{ required: true, message: translate('用户昵称不能为空'), trigger: 'blur' }],
  email: [{ type: 'email', message: translate('请输入正确的邮箱地址'), trigger: ['blur', 'change'] }],
  phonenumber: [{ pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: translate('请输入正确的手机号码'), trigger: 'blur' }],
}
```

| 规则 | 说明 |
| --- | --- |
| `required` | 必填 |
| `min` / `max` / `len` | 长度或数值区间 |
| `type` | `email`、`url`、`number`、`integer`、`date` 等 |
| `pattern` | 正则校验（手机号等） |
| `trigger` | `blur`（失焦）/ `change`（值变化），两者都要时传数组 |

提交前统一 `formRef.value.validate(cb)`，`valid` 为 `true` 才发请求：

```ts
proxy.$refs['dictRef'].validate((valid: boolean) => {
  if (!valid) return
  // 提交
})
```

## 自定义校验规则 %{#validate-custom}%

校验器签名是 `(rule, value, callback) => void`，`views/system/user/profile/resetPwd.vue`：

```ts
const equalToPassword = (rule: any, value: string, callback: (error?: Error) => void): void => {
  if (user.newPassword !== value) {
    callback(new Error(translate('两次输入的密码不一致')))
  } else {
    callback()
  }
}

const rules = {
  confirmPassword: [
    { required: true, message: translate('确认密码不能为空'), trigger: 'blur' },
    { required: true, validator: equalToPassword, trigger: 'blur' },
  ],
}
```

多处复用的规则（如密码强度）收在 `src/utils/passwordRule.ts`，通过 `usePasswordRule()` 取：

```ts
import { usePasswordRule } from '/@/utils/passwordRule'

const { infoPwdValidator } = usePasswordRule()
const rules = { newPassword: [{ validator: infoPwdValidator, trigger: 'blur' }] }
```

规则复用建议：只跟本页相关的校验器写在页面内（如上面的 `equalToPassword`）；跨页面共用的放 `utils/`，避免每个页面重复实现。

## 用 tooltip 提示错误信息 %{#validate-tooltip}%

错误文案较长时，用 `error` 插槽自定义展示，配合 `el-tooltip` 给出完整说明：

```vue
<el-form-item prop="dictType">
  <el-input v-model="form.dictType" :placeholder="translate('请输入字典类型')" />
  <template #error="{ error }">
    <el-tooltip :content="error" placement="top">
      <span class="form-error">{{ error }}</span>
    </el-tooltip>
  </template>
</el-form-item>
```

字段本身需要解释（不是校验失败）时，用 `label` 插槽 + `el-tooltip`，`views/system/dict/index.vue` 用的是这种写法：

```vue
<el-form-item prop="dictType">
  <template #label>
    <span class="label-tip">
      <el-tooltip :content="translate('数据存储中的Key值，如：sys_user_sex')" placement="top">
        <el-icon><question-filled /></el-icon>
      </el-tooltip>
      {{ translate('字典类型') }}
    </span>
  </template>
  <el-input v-model="form.dictType" />
</el-form-item>
```