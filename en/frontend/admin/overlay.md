# Overlay and Feedback Components %{#overlay}%

## by-modal Dialog %{#by-modal}%

Passes through all `ElDialog` props (`width`, `append-to-body` and the `header` / `footer` slots are unchanged) and adds:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` (`modelValue`) | Boolean | `false` | Visibility state |
| `showFullscreen` | Boolean | `true` | Fullscreen button in the title bar (double-clicking the title works too) |
| `loading` | Boolean | `false` | Loading mask over the content area |
| `animated` | Boolean | `true` | Dialog transition animation |
| `draggable` | Boolean | `true` | Draggable; double-click resets the position |
| `alignCenter` | Boolean | `true` | Horizontally and vertically centered |
| `overflow` | Boolean | `true` | Internal scrolling when content overflows |
| `closeOnClickModal` | Boolean | `false` | Close on overlay click (disabled by default so a stray click cannot lose form data) |
| `closeOnPressEscape` | Boolean | `false` | Close on ESC |
| `theme` | String | `''` | Appearance: `default` / `plain` / `primary` |

Events: `update:modelValue`.

```vue
<by-modal :title="title" v-model="open" width="500px" append-to-body draggable>
  <el-form ref="dictRef" :model="form" :rules="rules" label-width="100px">
    <!-- form item -->
  </el-form>
  <template #footer>
    <div class="dialog-footer">
      <el-button type="primary" @click="submitForm">确定</el-button>
      <el-button @click="cancel">取消</el-button>
    </div>
  </template>
</by-modal>
```

:::tip Convention
Implement secondary features such as create, edit, delete, import, export and detail views with `by-modal` (`append-to-body`) instead of standalone pages or hand-written `el-dialog`. When the dialog is extracted into a child component, expose `open(row)` so the parent page can call `ref.open(...)`, then `emit('success')` on success so the parent page refreshes its list.
:::

## Feedback and Viewers %{#overlay-misc}%

| Component | Purpose | Main API |
| --- | --- | --- |
| `by-confirm` | Result confirmation dialog: renders the icon and title that match `theme` | Passes through `ElDialog.props` and adds `modelValue` (`false`), `theme` (`'success'`; `error` / `pending` are also available), `title`, `content`; event `update:modelValue`; slot `footer` |
| `by-result-notify` | Import result notification pinned to the top-right corner (success / failure counts) | `modelValue` (`false`), `success` (`0`), `error` (`0`); event `update:modelValue` |
| `by-message` | Navbar message bell and notification panel, tabbed by message type; governed by `theme.enableNotice`, registers a socket on mount | No props |
| `by-fault-log` | Navbar error log entry: shows a badge when the error store has records; clicking opens a dialog with the failing route and the error message | No props |
| `by-image-viewer` | Image viewer: zoom / rotate / drag / page | `urlList` (`[]`), `width` (`'100%'`), `height` (`'100%'`) |
| `by-pdf-viewer` | PDF preview (rendered by `pdfjs-dist`, supports printing and download) | `pdfUrl` (`''`), `pdfName` (`''`), `border` (`false`) |
| `by-zoomer` | Image magnifier: draws a selection that follows the mouse, and can render the zoomed view on the right side or externally | `url`, `highUrl`, `width` (`168`), `height` (`-1`), `type` (`'square'` / `circle`), `scale` (`2`), `selector`, `outZoomer`, `pointer`, `baseline`, `mask`, `maskColor` etc.; events `mousemove` / `mouseenter` / `mouseleave` / `created`; slots `zoomer` / `outZoomer` / default; exposes `reset()` |
| `by-qr-view` | QR code; re-exports the `vue-qr` component | Passes through `text` / `size` / `logoSrc` / `margin` etc. |
| `by-lottie-player` | Lottie animation playback | `jsonLocalData` (local JSON), `jsonRemoteData` (remote URL), `width`, `height` |
| `by-full-screen-progress` | Full-screen mask plus progress bar for long import tasks | `tip`; exposes `start()` / `stop()` / `error()` |
| `by-locker` | Lock-screen entry and unlock flow (lock wallpaper, gesture / password unlock) | No props |

For how to choose an overlay and full examples, see [Overlay Usage](/en/frontend/admin/overlay-usage.html).
