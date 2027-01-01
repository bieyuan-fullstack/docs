# Data Permissions and Multiple Data Sources %{#datasource}%

Data permissions are implemented by the `@DataScope` annotation of `bieyuan-common-datascope`, which appends SQL conditions dynamically per role; multiple data sources are switched by the `@Master` / `@Slave` annotations of `bieyuan-common-datasource` (dynamic-datasource).

## The @DataScope annotation %{#annotation}%

| Attribute | Default | Description |
| --- | --- | --- |
| `deptAlias` | empty | Alias of the department table in the SQL |
| `userAlias` | empty | Alias of the user table in the SQL |
| `userField` | `user_id` | User field name |
| `deptField` | `dept_id` | Department field name |
| `permission` | empty | Permission string used to match data permissions for several roles (defaults to the `@RequiresPermissions` value) |

## How it works %{#how}%

`DataScopeAspect` intercepts annotated methods, reads the role list of the user held by the first argument (which must extend `BaseEntity`), builds a SQL fragment from each role's `dataScope` value and writes it into `params.dataScope`:

| dataScope | Concatenation logic |
| --- | --- |
| All (1) | Conditions are cleared and nothing is appended |
| Custom (2) | `dept_id IN (SELECT dept_id FROM sys_role_dept WHERE role_id ...)`; several custom roles are merged into a single IN |
| Own department (3) | `d.dept_id = current user deptId` |
| Own department and below (4) | `d.dept_id IN (SELECT dept_id FROM sys_dept WHERE dept_id = ? or find_in_set(?, ancestors))` |
| Self only (5) | `u.user_id = current user userId` (without a userAlias an always-false condition is appended, so no rows are returned) |

- Conditions of several roles are joined with `OR` and wrapped in `AND (...)`; conditions already collected are not appended again (conditions are deduplicated);
- `params.dataScope` is cleared before building, **which prevents injection through external parameters** (only the aspect may write that value);
- When no role matches the permission string an always-false condition is appended, so permissions cannot be exceeded.

## Usage %{#usage}%

```java
// Annotate the service method (the aspect takes the user from the first argument)
@DataScope(deptAlias = "d", userAlias = "u")
public List<SysUser> selectUserList(SysUser user) { ... }
```

Put the placeholder at the end of the WHERE clause in the XML:

```xml
<select id="selectUserList" parameterType="SysUser" resultMap="SysUserResult">
    select u.user_id, u.user_name, d.dept_name ...
    from sys_user u
    left join sys_dept d on u.dept_id = d.dept_id
    where u.del_flag = '0'
    <!-- Data scope filter -->
    ${params.dataScope}
</select>
```

User and department list queries in the project already use it (for example the user list / assigned / unassigned queries in `SysUserServiceImpl`). Note that `${}` is plain string substitution: the placeholder may only be written by the aspect, never assign it by hand in business code.

## Dynamic data sources %{#dynamic}%

`bieyuan-common-datasource` builds on dynamic-datasource (4.3.1) to provide annotation-based switching:

| Annotation | Description |
| --- | --- |
| `@Master` | Force the primary database (writes go to the primary by default) |
| `@Slave` | Switch to a replica (read-heavy reports and export scenarios) |

Data sources are declared in the service `application.yml` (taking system as an example):

```yaml
spring:
  datasource:
    dynamic:
      primary: master        # default primary database
      strict: false
      druid:
        filters: stat,slf4j
        connection-properties: druid.stat.mergeSql=true;druid.stat.slowSqlMillis=5000
      datasource:
        master: { url: ..., username: ..., driver-class-name: com.mysql.cj.jdbc.Driver }
        # slave: declare it with the same structure before @Slave takes effect
```

The credentials and IP whitelist of the Druid monitoring page (`/druid`, route `system-druid`) are configured under `spring.datasource.druid.stat-view-servlet`.

:::warning
- Do not annotate `@Slave` when no replica is declared (`strict: false` raises no error, but the behavior is unpredictable);
- `@DataScope` can be combined with `@Master` / `@Slave`, but keep in mind that both are AOP based: a call from another method of the same class (not through the proxy) has no effect.
:::
