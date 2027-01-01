# Icon Usage %{#icon}%

The admin console does not pull in Font Awesome / Glyphicons. There are three icon systems, all dispatched by `by-icon`:

| Type | Usage | Detection rule |
| --- | --- | --- |
| remixicon font icons | `<by-icon icon="ri-add-line" />` | `ri-` prefix |
| Element Plus icons | `<by-icon icon="Search" />`; `el-button` accepts `icon="Edit"` directly | First letter uppercase |
| Local SVG sprite | `<by-icon icon="custom-logo" />` | Any other value, rendered as `<use xlink:href="#by-icon-custom-logo">` |

`by-icon` props:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | String | required | Icon name; the render mode is detected automatically |
| `isCustomSvg` | Boolean | `false` | Force rendering as a local SVG sprite |
| `className` | String | `''` | Extra class name |
| `size` | String | `''` | Width/height (px) |

```vue
<by-icon icon="ri-add-line" />
<by-icon icon="Search" size="16" />
<el-button type="primary" icon="Edit">修改</el-button>
```

## Conventions %{#icon-conventions}%

- The icon value stored in menu and button configuration is the string above; `by-menu-panel` and `by-tool-dock` both go through `by-icon` internally;
- Prefer remixicon (`ri-` prefix) for new icons: search the icon library and copy the name instead of writing it from memory;
- When you need to pick an icon visually, use `IconSelect` (Element Plus + remixicon, searchable) or `by-icon-picker` (supports custom icon sets);
- Local SVG icons must be placed in the sprite directory and are referenced at runtime as `#by-icon-{name}`; if the symbol is missing the icon silently does not render — no error is thrown.
