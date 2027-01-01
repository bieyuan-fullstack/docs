# Pagination %{#pagination}%

The frontend passes parameters through the `by-pager` / `Pagination` components, and the backend performs pagination with MyBatis's [PageHelper](https://github.com/pagehelper/Mybatis-PageHelper) plugin (`pagehelper.boot.version` 2.1.0).

## Backend Implementation %{#backend}%

All controllers extend `BaseController` (`bieyuan-common-core`). Pagination-related methods:

| Method | Description |
| --- | --- |
| `startPage()` | Calls `PageUtils.startPage()`, reads the pagination conditions from the request parameters and writes them into ThreadLocal |
| `startOrderBy()` | Only takes the sort parameter and executes `PageHelper.orderBy()`, without pagination |
| `clearPage()` | Clears the thread-local pagination variables |
| `getDataTable(list)` | Wraps the list into `TableDataInfo` (code / msg / rows / total, total taken from `PageInfo`) |

```java
@RequiresPermissions("system:user:list")
@GetMapping("/list")
public TableDataInfo list(SysUser user)
{
    startPage();                                    // works with the frontend to paginate automatically
    List<SysUser> list = userService.selectUserList(user);
    return getDataTable(list);
}
```

## Request Parameters %{#params}%

Pagination parameters are parsed from the request by `TableSupport.buildPageRequest()`, which builds a `PageDomain`:

| Parameter | Description |
| --- | --- |
| `pageNum` | Page number, starting from 1 |
| `pageSize` | Number of records per page |
| `orderByColumn` | Sort column, camelCase is automatically converted to snake_case (`createTime` → `create_time`) |
| `isAsc` | `asc` / `desc`, ascending by default |
| `reasonable` | Pagination rationalization (falls back to the boundary when the page number overflows) |

The sort column first passes through `SqlUtil.escapeOrderBySql()` to prevent injection, and is then handed to `PageHelper.orderBy()`.

## Response Structure %{#response}%

`TableDataInfo` (`com.bieyuan.common.core.web.page`):

```json
{
  "total": 12,
  "rows": [],
  "code": 200,
  "msg": "查询成功"
}
```

The frontend axios response interceptor parses by `{ code, msg, rows, total }`; the `Pagination` component on list pages directly consumes `total` together with the returned `pageNum` / `pageSize`.

## Common Pitfalls %{#pitfalls}%

Consistent with the RuoYi documentation, `startPage()` only takes effect for the **first MyBatis query** that follows it (PageHelper clears the ThreadLocal in `finally`):

- **Pitfall 1**: The query after `startPage()` may not be executed (the query only runs inside a conditional branch), leaving the pagination parameters on the thread and causing the next unrelated query to be paginated unexpectedly. Put `startPage()` inside the branch, immediately before the real query;
- **Pitfall 2**: Another query sits between `startPage()` and the target query (for example, `selectPostById` is called first), so the pagination is consumed by that SQL and the target list ends up not paginated. Reorder the code so that `startPage()` immediately precedes the target query.

```java
// Wrong: the intermediate query consumes the pagination parameters
startPage();
Post post = postService.selectPostById(1L);
List<User> list = userService.selectUserList(user);
return getDataTable(list);

// Correct
Post post = postService.selectPostById(1L);
startPage();
List<User> list = userService.selectUserList(user);
return getDataTable(list);
```

:::tip
The pagination dialect is adapted to MySQL automatically by PageHelper; if you switch to another database, configure `helperDialect` explicitly in `application.yml`.
:::
