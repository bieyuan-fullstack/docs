# Shared Methods %{#methods}%

Pages rely not only on components but also on a set of utility methods that mirror RuoYi's `$.table` / `$.modal` / `$.common`. They live in `src/utils/` and `src/hooks/` and must be **imported explicitly** (`ref`, `computed`, `useDict` and similar are injected by unplugin, but utility methods are not).

## Toast and Confirmation `$modal` %{#modal-method}%

```ts
import $modal from '/@/utils/modal'
```

| Method | Parameters | Description |
| --- | --- | --- |
| `msg` / `msgError` / `msgSuccess` / `msgWarning` | `content` | `ElMessage` toast |
| `alert` / `alertError` / `alertSuccess` / `alertWarning` | `content` | `ElMessageBox.alert` with the fixed title "系统提示" |
| `notify` / `notifyError` / `notifySuccess` / `notifyWarning` | `content` | `ElNotification` notice in the top-right corner |
| `confirm` | `content` | Confirmation box that returns a Promise, so requests can be chained with `.then()` |
| `prompt` | `content`, `options` | Input box (for scenarios such as resetting a password) |
| `loading` / `closeLoading` | `content?` | Open / close the full-screen mask |

```ts
$modal.confirm(translate('是否确认删除用户编号为"{ids}"的数据项？', { ids: String(userIds) }))
  .then(() => delUser(userIds))
  .then(() => {
    getList()
    $modal.msgSuccess(translate('删除成功'))
  })
  .catch(() => {})
```

## File Download `download` %{#download}%

```ts
import download from '/@/utils/download'                       // Object style: name / resource / zip
import { download as downloadRequest } from '/@/utils/request' // Request style: given url + params
```

| Method | Parameters | Description |
| --- | --- | --- |
| `download.name` | `name`, `isDelete = true` | Download the temporary file that the backend exposes at `/common/download` |
| `download.resource` | `resource` | Download a resource from `/common/download/resource` |
| `download.zip` | `url`, `name` | Download a zip archive, with loading and error feedback |
| `download.saveAs` | `blob`, `name`, `opts?` | Save a Blob manually (`file-saver`) |
| `request.download` | `url`, `params`, `filename`, `config?` | POST form export; parameters are serialized by `tansParams` |

```ts
function handleExport() {
  download('system/user/export', { ...queryParams.value }, `user_${new Date().getTime()}.xlsx`)
}
```

## Dictionary `useDict` %{#use-dict}%

```ts
import { useDict } from '/@/hooks/useDict'

const { sys_normal_disable } = useDict('sys_normal_disable')  // Returns toRefs, so it can be destructured directly in templates
```

For lookup rules, caching and multi-value handling, see [Dictionary Usage](/en/frontend/admin/dict.html).

## Utility Function Reference %{#utils-ref}%

`src/utils/common.ts`:

| Function | Parameters | Description |
| --- | --- | --- |
| `parseTime(time, pattern?)` | `time`, `pattern` (default `{y}-{m}-{d} {h}:{i}:{s}`) | Time formatting |
| `resetForm(proxy, refName)` | Component instance, form ref name | Calls `resetFields` on the form |
| `addDateRange(params, dateRange, propName?)` | Query parameters, date range | Appends `beginTime` / `endTime` (or a custom prefix) |
| `selectDictLabel(datas, value)` | Dictionary array, value | Dictionary value to label (returns the original value when missing) |
| `selectDictLabels(datas, value, separator?)` | Same as above, multi-value | Multi-value dictionary to labels |
| `sprintf(str, ...args)` | Template string and arguments | `%s` placeholder formatting |
| `parseStrEmpty(str)` | Any value | Turns `undefined` / `null` into an empty string |
| `mergeRecursive(source, target)` | Two objects | Deep merge |
| `handleTree(data, id?, parentId?, children?)` | Flat array | Converts to a tree (defaults `id` / `parentId` / `children`) |
| `tansParams(params)` | Object | Serializes to a URL query string (nested values supported) |
| `getNormalPath(p)` | Path | Normalizes the path (removes duplicate slashes) |
| `blobValidate(data)` | Blob | Checks whether the response is a valid file stream |

Other utility modules:

| Module | Exports |
| --- | --- |
| `src/utils/validate.ts` | `isPathMatch`, `isEmpty`, `isHttp`, `isExternal`, `isPassword`, `isPassword8`, `isPhone` |
| `src/utils/scroll-to.ts` | `scrollTo(to, duration?, callback?)` (used by `Pagination` to scroll back to the top) |
| `src/utils/token.ts` | `getToken` / `setToken` / `removeToken` / `TokenKey` |
| `src/utils/passwordRule.ts` | `usePasswordRule()` (password strength validation rules) |
| `src/utils/errorCode.ts` | Backend error code message table |
| `src/utils/request.ts` | Default axios instance, `download`, `BY_BASE_API`, `SESSION_EXPIRED_MSG` |

Permission-related `v-hasPermi` / `checkPermi` are documented in [Permission Usage](/en/frontend/admin/permission.html).
