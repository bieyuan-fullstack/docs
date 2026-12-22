# 数据权限与多数据源 %{#datasource}%

数据权限由 `bieyuan-common-datascope` 的 `@DataScope` 注解实现，按角色动态拼接 SQL 条件；多数据源由 `bieyuan-common-datasource` 的 `@Master` / `@Slave` 注解切换（dynamic-datasource）。

## @DataScope 注解 %{#annotation}%

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `deptAlias` | 空 | SQL 中部门表的别名 |
| `userAlias` | 空 | SQL 中用户表的别名 |
| `userField` | `user_id` | 用户字段名 |
| `deptField` | `dept_id` | 部门字段名 |
| `permission` | 空 | 权限字符，用于多个角色匹配数据权限（缺省取 `@RequiresPermissions` 注解值） |

## 工作原理 %{#how}%

`DataScopeAspect` 拦截标注方法，读取第一个参数（必须继承 `BaseEntity`）所属用户的角色列表，按角色的 `dataScope` 值拼 SQL 片段，写入 `params.dataScope`：

| dataScope | 拼接逻辑 |
| --- | --- |
| 全部（1） | 清空条件，不再拼接 |
| 自定义（2） | `dept_id IN (SELECT dept_id FROM sys_role_dept WHERE role_id ...)`，多个自定义角色合并为一条 IN |
| 本部门（3） | `d.dept_id = 用户deptId` |
| 本部门及以下（4） | `d.dept_id IN (SELECT dept_id FROM sys_dept WHERE dept_id = ? or find_in_set(?, ancestors))` |
| 仅本人（5） | `u.user_id = 用户userId`（无 userAlias 时拼恒假条件，查不到数据） |

- 多个角色的条件用 `OR` 连接后包成 `AND (...)`；缓存过的条件不重复拼（conditions 去重）；
- 拼接前先清空 `params.dataScope`，**防止外部参数注入**（该值只由切面写入）；
- 角色都不匹配权限字符时拼恒假条件，保证不越权。

## 用法 %{#usage}%

```java
// Service 方法上标注（切面按方法的第一个参数取用户）
@DataScope(deptAlias = "d", userAlias = "u")
public List<SysUser> selectUserList(SysUser user) { ... }
```

XML 里把占位符放在 WHERE 末尾：

```xml
<select id="selectUserList" parameterType="SysUser" resultMap="SysUserResult">
    select u.user_id, u.user_name, d.dept_name ...
    from sys_user u
    left join sys_dept d on u.dept_id = d.dept_id
    where u.del_flag = '0'
    <!-- 数据范围过滤 -->
    ${params.dataScope}
</select>
```

项目内用户、部门等列表查询已使用（如 `SysUserServiceImpl` 的用户列表 / 已分配 / 未分配查询）。注意 `${}` 是字符串替换，占位符只能由切面写入，不要在业务代码中手工赋值。

## 动态数据源 %{#dynamic}%

`bieyuan-common-datasource` 基于 dynamic-datasource（4.3.1）提供注解切换：

| 注解 | 说明 |
| --- | --- |
| `@Master` | 强制走主库（写操作默认即主库） |
| `@Slave` | 切到从库（读多写少的报表、导出场景） |

数据源在服务 `application.yml` 声明（以 system 为例）：

```yaml
spring:
  datasource:
    dynamic:
      primary: master        # 默认主库
      strict: false
      druid:
        filters: stat,slf4j
        connection-properties: druid.stat.mergeSql=true;druid.stat.slowSqlMillis=5000
      datasource:
        master: { url: ..., username: ..., driver-class-name: com.mysql.cj.jdbc.Driver }
        # slave: 同结构声明后 @Slave 才生效
```

Druid 监控页（`/druid`，路由 `system-druid`）账号密码与 IP 白名单在 `spring.datasource.druid.stat-view-servlet` 配置。

:::warning
- 未声明从库时不要标 `@Slave`（`strict: false` 不会报错但行为不可预期）；
- `@DataScope` 与 `@Master` / `@Slave` 可叠加使用，注意两者都基于 AOP，被同类内部方法调用（非代理调用）不会生效。
:::
