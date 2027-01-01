# Config Parameters %{#config}%

System parameters are maintained under “System Management → Parameter Settings”; the frontend reads them by key:

```ts
import { getConfigKey } from '/@/api/system/config'

// Example: the initial password when adding a user (views/system/user/index.vue)
getConfigKey('sys.user.initPassword').then((response: AjaxResult) => {
  initPassword.value = response.msg
})
```

| Point | Description |
| --- | --- |
| Return value | `AjaxResult`; the parameter value is the `msg` field |
| Key name | Identical to the parameter key in “Parameter Settings” (for example `sys.user.initPassword`) |
| Timing | Read once in `onMounted`; do not call it repeatedly during rendering |
| Scope | Only read a parameter when the frontend needs a changeable value; hard-code fixed constants to avoid an extra request |

Typical uses of parameters on a page are: initial password, upload size limits and switch-style settings (whether registration is enabled, whether the mobile number is validated, and so on).
