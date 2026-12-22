# 权限使用 %{#permission}%

```ts
import { checkPermi } from '/@/directives/auth'
```

| 层级 | 位置 | 做法 |
| --- | --- | --- |
| 菜单 | 后端菜单表 `visible` / `perms` | 前端静态路由模式下由路由表与菜单数据决定，页面不重复判断 |
| 按钮 | 页面模板 | `v-hasPermi="['system:user:add']"`，无权限直接移除节点 |
| 逻辑分支 | `v-if` / 组件不渲染根元素 | `checkPermi(['system:user:edit'])` |
| 搜索栏按钮 | `searchListButtons[].permission` | 传权限数组，无权限不渲染，无需再写指令 |

```vue
<el-button v-hasPermi="['system:user:add']" type="primary" @click="handleAdd">新增</el-button>
```

```ts
const canEdit = checkPermi(['system:user:edit'])
```

判定规则：`aclStore.admin`（超级管理员）直接放行；否则权限集合命中 `*:*:*` 或与传入值精确相等即通过。

:::warning 没有角色指令
当前只实现了权限指令 `v-hasPermi` 与函数 `checkPermi`，**没有** `v-hasRole` / `checkRole`。需要按角色控制时，用 `useUserStore().roles` 自行判断。
:::