# Form Validation %{#validate}%

## Default validation rules %{#validate-default}%

`views/system/user/index.vue` covers the most common built-in rules:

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

| Rule | Description |
| --- | --- |
| `required` | Mandatory field |
| `min` / `max` / `len` | Length or numeric range |
| `type` | `email`, `url`, `number`, `integer`, `date`, etc. |
| `pattern` | Regex validation (mobile number, etc.) |
| `trigger` | `blur` (focus lost) / `change` (value changed); pass an array when both are needed |

Before submitting, always call `formRef.value.validate(cb)` and only send the request when `valid` is `true`:

```ts
proxy.$refs['dictRef'].validate((valid: boolean) => {
  if (!valid) return
  // Submit
})
```

## Custom validation rules %{#validate-custom}%

The validator signature is `(rule, value, callback) => void`, as in `views/system/user/profile/resetPwd.vue`:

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

Rules reused in several places (such as password strength) live in `src/utils/passwordRule.ts` and are obtained via `usePasswordRule()`:

```ts
import { usePasswordRule } from '/@/utils/passwordRule'

const { infoPwdValidator } = usePasswordRule()
const rules = { newPassword: [{ validator: infoPwdValidator, trigger: 'blur' }] }
```

Rule reuse advice: validators relevant only to the current page stay in the page (like `equalToPassword` above); validators shared across pages go into `utils/` so that no page has to reimplement them.

## Showing error messages in a tooltip %{#validate-tooltip}%

When the error text is long, customise the display with the `error` slot and use `el-tooltip` to show the full message:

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

When the field itself needs an explanation (not a validation failure), use the `label` slot together with `el-tooltip`; `views/system/dict/index.vue` uses this form:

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
