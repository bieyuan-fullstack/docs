# Utility and Enhancement Components %{#utils}%

| Component | Purpose | Main API |
| --- | --- | --- |
| `by-icon` | Unified icon rendering; the render mode is inferred from the value | `icon` (required), `isCustomSvg` (`false`), `className`, `size` |
| `by-reload` | Refresh button: publishes the `reload-router-view` global message to re-render the current page and plays a spin animation | No props |
| `by-updater` | PWA version update dialog (version number, release notes, refresh button) | No props; mounted by `by-root` when PWA is enabled |
| `by-locale-switch` | Language dropdown (简体中文 / English); switches i18n and persists the choice | No props |
| `by-dim-mode` | Light / dark mode switch (hidden on the `plain` theme and the poster design page), with View Transitions support | No props |
| `by-skin` | Theme skin entry icon; broadcasts `by-open-theme` on click to open the theme drawer | No props |
| `by-portrait` | User avatar / nickname dropdown: change password, sign out; includes a built-in three-step password change dialog | No props |
| `by-tool-dock` | Groups the navbar entries on the right: site selection, global search, theme color, skin, lock screen, language, fullscreen, messages, avatar; reports the user and campus over a socket on mount | `isHorizontal` (`false`) |
| `by-anchor` | Link navigation: renders `<a>` for external links and `router-link` for internal ones | `to` (required), `target` |
| `by-deepseek-icon` | AI assistant entry: Lottie animation button plus a button that opens the assistant dialog | No props |

## by-icon Rendering Rules %{#by-icon}%

| Icon Value | Render Mode |
| --- | --- |
| `isCustomSvg = true` | Local SVG sprite (`<use xlink:href="#by-icon-{icon}">`) |
| `ri-` prefix (e.g. `ri-add-line`) | remixicon font icon |
| Leading uppercase letter (e.g. `Search`) | Element Plus icon component |
| Any other value | Local SVG sprite |

For the full list of accepted values, see [Icon Usage](/en/frontend/admin/icon.html).

## Non-Component Exports %{#utils-non-component}%

- `by-printer` is not a component: `packages/by-ui/components/byPrinter/index.ts` exports the print function `Print(dom, options)`, which excludes `.no-print` nodes by default;
- `by-metrics` is an empty placeholder component; do not rely on what it renders;
- `byDraggable` is provided as `index.ts` (a drag-sort container) and is not a `.vue` template component.
