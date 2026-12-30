# 图标使用 %{#icon}%

管理端不引入 Font Awesome / Glyphicons，图标体系是三种，统一由 `by-icon` 分发：

| 类型 | 写法 | 判定规则 |
| --- | --- | --- |
| remixicon 字体图标 | `<by-icon icon="ri-add-line" />` | `ri-` 前缀 |
| Element Plus 图标 | `<by-icon icon="Search" />`；`el-button` 可直接 `icon="Edit"` | 首字母大写 |
| 本地 SVG 雪碧图 | `<by-icon icon="custom-logo" />` | 其余值，渲染为 `<use xlink:href="#by-icon-custom-logo">` |

`by-icon` 属性：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | String | 必填 | 图标名，渲染方式自动判别 |
| `isCustomSvg` | Boolean | `false` | 强制按本地 SVG 雪碧图渲染 |
| `className` | String | `''` | 附加类名 |
| `size` | String | `''` | 宽高（px） |

```vue
<by-icon icon="ri-add-line" />
<by-icon icon="Search" size="16" />
<el-button type="primary" icon="Edit">修改</el-button>
```

## 使用约定 %{#icon-conventions}%

- 菜单、按钮配置里存的图标值就是上面的字符串，`by-menu-panel`、`by-tool-dock` 内部都走 `by-icon`；
- 新增图标优先取 remixicon（`ri-` 前缀），在图标库检索后复制名称，不要凭记忆手写；
- 需要可视化选图标时用 `IconSelect`（Element Plus + remixicon，支持搜索）或 `by-icon-picker`（支持自定义图标集）；
- 本地 SVG 图标需放进雪碧图目录，运行时以 `#by-icon-{name}` 引用；没有对应 symbol 时图标不显示，不会报错。