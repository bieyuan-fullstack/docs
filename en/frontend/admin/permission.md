# Permission Usage %{#permission}%

```ts
import { checkPermi } from '/@/directives/auth'
```

| Level | Location | Approach |
| --- | --- | --- |
| Menu | Backend menu table `visible` / `perms` | In static frontend routing mode this is decided by the route table and the menu data; pages do not check it again |
| Button | Page template | `v-hasPermi="['system:user:add']"`, the node is removed outright without permission |
| Logic branch | `v-if` / components that render no root element | `checkPermi(['system:user:edit'])` |
| Search bar buttons | `searchListButtons[].permission` | Pass a permission array; not rendered without permission, no directive needed |

```vue
<el-button v-hasPermi="['system:user:add']" type="primary" @click="handleAdd">新增</el-button>
```

```ts
const canEdit = checkPermi(['system:user:edit'])
```

Rules: `aclStore.admin` (super administrator) always passes; otherwise a pass requires the permission set to contain `*:*:*` or to equal the passed value exactly.

:::warning No role directive
Only the permission directive `v-hasPermi` and the function `checkPermi` are implemented — there is **no** `v-hasRole` / `checkRole`. When you need role-based control, check `useUserStore().roles` yourself.
:::
