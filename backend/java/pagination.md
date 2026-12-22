# 分页实现 %{#pagination}%

前端使用 `by-pager` / `Pagination` 组件传参，后端基于 MyBatis 的 [PageHelper](https://github.com/pagehelper/Mybatis-PageHelper) 插件完成分页（`pagehelper.boot.version` 2.1.0）。

## 后端逻辑实现 %{#backend}%

所有 Controller 继承 `BaseController`（`bieyuan-common-core`），分页相关方法：

| 方法 | 说明 |
| --- | --- |
| `startPage()` | 调用 `PageUtils.startPage()`，从请求参数读取分页条件并写入 ThreadLocal |
| `startOrderBy()` | 只取排序参数执行 `PageHelper.orderBy()`，不分页 |
| `clearPage()` | 清理分页的线程变量 |
| `getDataTable(list)` | 包装为 `TableDataInfo`（code / msg / rows / total，total 取 `PageInfo` 总数） |

```java
@RequiresPermissions("system:user:list")
@GetMapping("/list")
public TableDataInfo list(SysUser user)
{
    startPage();                                    // 配合前端完成自动分页
    List<SysUser> list = userService.selectUserList(user);
    return getDataTable(list);
}
```

## 请求参数 %{#params}%

分页参数由 `TableSupport.buildPageRequest()` 从请求中解析，构造 `PageDomain`：

| 参数 | 说明 |
| --- | --- |
| `pageNum` | 页码，从 1 开始 |
| `pageSize` | 每页条数 |
| `orderByColumn` | 排序列，驼峰自动转下划线（`createTime` → `create_time`） |
| `isAsc` | `asc` / `desc`，缺省升序 |
| `reasonable` | 分页合理化（页码溢出时回到边界） |

排序列会先经过 `SqlUtil.escapeOrderBySql()` 防注入再交给 `PageHelper.orderBy()`。

## 响应结构 %{#response}%

`TableDataInfo`（`com.bieyuan.common.core.web.page`）：

```json
{
  "total": 12,
  "rows": [],
  "code": 200,
  "msg": "查询成功"
}
```

前端 axios 响应拦截按 `{ code, msg, rows, total }` 解析，列表页 `Pagination` 组件直接消费 `total` 与 `pageNum` / `pageSize` 回传。

## 常见坑点 %{#pitfalls}%

与若依文档一致，`startPage()` 只对其后**第一个 MyBatis 查询**生效（PageHelper 在 finally 中清除 ThreadLocal）：

- **坑点 1**：`startPage()` 后的查询可能不被执行（条件分支里才查询），分页参数残留在线程上，导致下一个不相关查询莫名分页。应把 `startPage()` 放进分支内、紧跟真正的查询；
- **坑点 2**：`startPage()` 与目标查询之间插了别的查询（如先查一个 `selectPostById`），分页会被这条 SQL 消费掉，目标列表反而不分页。应调整顺序，保证 `startPage()` 紧跟目标查询。

```java
// 错误：中间的查询消费了分页参数
startPage();
Post post = postService.selectPostById(1L);
List<User> list = userService.selectUserList(user);
return getDataTable(list);

// 正确
Post post = postService.selectPostById(1L);
startPage();
List<User> list = userService.selectUserList(user);
return getDataTable(list);
```

:::tip
分页方言由 PageHelper 自动适配 MySQL；如切换其他数据库需在 `application.yml` 显式配置 `helperDialect`。
:::
