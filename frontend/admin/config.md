# 参数使用 %{#config}%

系统参数在「系统管理 → 参数设置」维护，前端按键名读取：

```ts
import { getConfigKey } from '/@/api/system/config'

// 示例：新增用户时的初始密码（views/system/user/index.vue）
getConfigKey('sys.user.initPassword').then((response: AjaxResult) => {
  initPassword.value = response.msg
})
```

| 要点 | 说明 |
| --- | --- |
| 返回值 | `AjaxResult`，参数值取 `msg` 字段 |
| 键名 | 与「参数设置」里的参数键名一致（如 `sys.user.initPassword`） |
| 时机 | 在 `onMounted` 里读取一次即可，不要在渲染过程中反复调用 |
| 适用边界 | 只在前端需要可变配置时读参数；固定常量直接写死，避免多一次请求 |

参数在页面中的用途通常是：初始化密码、上传大小限制、开关类配置（是否开启注册、是否校验手机号等）。