# 公共方法 %{#methods}%

页面里常用的不只是组件，还有一组与若依 `$.table` / `$.modal` / `$.common` 对应的工具方法，统一放在 `src/utils/` 与 `src/hooks/`，需要**显式 import**（`ref`、`computed`、`useDict` 等由 unplugin 自动注入，工具方法不自动注入）。

## 提示与确认 `$modal` %{#modal-method}%

```ts
import $modal from '/@/utils/modal'
```

| 方法 | 参数 | 说明 |
| --- | --- | --- |
| `msg` / `msgError` / `msgSuccess` / `msgWarning` | `content` | `ElMessage` 轻提示 |
| `alert` / `alertError` / `alertSuccess` / `alertWarning` | `content` | `ElMessageBox.alert`，标题固定「系统提示」 |
| `notify` / `notifyError` / `notifySuccess` / `notifyWarning` | `content` | `ElNotification` 右上角通知 |
| `confirm` | `content` | 确认框，返回 Promise，可 `.then()` 串接请求 |
| `prompt` | `content`、`options` | 输入框（重置密码等场景） |
| `loading` / `closeLoading` | `content?` | 全屏遮罩的打开 / 关闭 |

```ts
$modal.confirm(translate('是否确认删除用户编号为"{ids}"的数据项？', { ids: String(userIds) }))
  .then(() => delUser(userIds))
  .then(() => {
    getList()
    $modal.msgSuccess(translate('删除成功'))
  })
  .catch(() => {})
```

## 文件下载 `download` %{#download}%

```ts
import download from '/@/utils/download'                       // 对象式：name / resource / zip
import { download as downloadRequest } from '/@/utils/request' // 请求式：给定 url + params
```

| 方法 | 参数 | 说明 |
| --- | --- | --- |
| `download.name` | `name`、`isDelete = true` | 下载后端 `/common/download` 指定的临时文件 |
| `download.resource` | `resource` | 下载 `/common/download/resource` 资源 |
| `download.zip` | `url`、`name` | 下载 zip 包，带 loading 与错误提示 |
| `download.saveAs` | `blob`、`name`、`opts?` | 手动保存 Blob（`file-saver`） |
| `request.download` | `url`、`params`、`filename`、`config?` | POST 表单导出，参数经 `tansParams` 序列化 |

```ts
function handleExport() {
  download('system/user/export', { ...queryParams.value }, `user_${new Date().getTime()}.xlsx`)
}
```

## 字典 `useDict` %{#use-dict}%

```ts
import { useDict } from '/@/hooks/useDict'

const { sys_normal_disable } = useDict('sys_normal_disable')  // 返回 toRefs，模板里直接解构使用
```

取用规则、缓存与多值处理见 [字典使用](/frontend/admin/dict.html)。

## 工具函数速查 %{#utils-ref}%

`src/utils/common.ts`：

| 函数 | 参数 | 说明 |
| --- | --- | --- |
| `parseTime(time, pattern?)` | `time`、`pattern`（默认 `{y}-{m}-{d} {h}:{i}:{s}`） | 时间格式化 |
| `resetForm(proxy, refName)` | 组件实例、表单 ref 名 | 调用表单 `resetFields` 重置 |
| `addDateRange(params, dateRange, propName?)` | 查询参数、日期范围 | 追加 `beginTime` / `endTime`（或自定义前缀） |
| `selectDictLabel(datas, value)` | 字典数组、值 | 字典值转标签（缺失返回原值） |
| `selectDictLabels(datas, value, separator?)` | 同上，多值 | 多值字典转标签 |
| `sprintf(str, ...args)` | 模板串与参数 | `%s` 占位格式化 |
| `parseStrEmpty(str)` | 任意值 | `undefined` / `null` 转空串 |
| `mergeRecursive(source, target)` | 两个对象 | 深合并 |
| `handleTree(data, id?, parentId?, children?)` | 扁平数组 | 转树结构（默认 `id` / `parentId` / `children`） |
| `tansParams(params)` | 对象 | 序列化为 URL 查询串（支持嵌套） |
| `getNormalPath(p)` | 路径 | 规范化路径（去重复斜杠） |
| `blobValidate(data)` | Blob | 判断响应是否为有效文件流 |

其它工具模块：

| 模块 | 导出 |
| --- | --- |
| `src/utils/validate.ts` | `isPathMatch`、`isEmpty`、`isHttp`、`isExternal`、`isPassword`、`isPassword8`、`isPhone` |
| `src/utils/scroll-to.ts` | `scrollTo(to, duration?, callback?)`（`Pagination` 自动回顶使用） |
| `src/utils/token.ts` | `getToken` / `setToken` / `removeToken` / `TokenKey` |
| `src/utils/passwordRule.ts` | `usePasswordRule()`（密码强度校验规则） |
| `src/utils/errorCode.ts` | 后端错误码文案表 |
| `src/utils/request.ts` | 默认 axios 实例、`download`、`BY_BASE_API`、`SESSION_EXPIRED_MSG` |

权限相关的 `v-hasPermi` / `checkPermi` 见 [权限使用](/frontend/admin/permission.html)。