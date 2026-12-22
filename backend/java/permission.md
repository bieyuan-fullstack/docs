# 权限控制 %{#permission}%

权限体系分三层：**网关统一鉴权**（AuthFilter）→ **注解权限校验**（`@RequiresPermissions` 等 + AOP）→ **内部服务认证**（`@InnerAuth`）。用户权限集合在登录时由 system 服务计算并缓存在 Redis 会话中。

## 网关鉴权 %{#gateway}%

`bieyuan-gateway` 的 `AuthFilter`（GlobalFilter，order = -200）对所有非白名单请求执行：

1. 命中 `security.ignore.whites` 白名单直接放行（`/login`、`/captchaImage`、`/swagger-ui/**`、`/v3/api-docs/**`、`/druid/**` 等）；
2. 从 `Authorization` 头取 token（裁剪 `Bearer ` 前缀），解析 JWT 失败返回 401「令牌已过期或验证不正确」；
3. 按 JWT 中的 `user_key` 检查 Redis 登录态 `bieyuan:login_tokens:<user_key>`，不存在返回 401「登录状态已过期」；
4. 校验通过后把 `user_key` / `user_id` / `username` 写入请求头转发下游，并**清除外部伪造的 `from-source` 头**（防绕过内部认证）。

```yaml
# bieyuan-gateway/src/main/resources/application.yml
security:
  ignore:
    whites:
      - /login
      - /logout
      - /captchaImage
      - /register
      - /swagger-ui.html
      - /swagger-ui/**
      - /webjars/**
      - /v3/api-docs/**
      - /*/v3/api-docs
      - /druid/**
```

白名单可在 Nacos 配置中按环境追加。

## 请求头传递 %{#headers}%

网关注入的请求头由 `HeaderInterceptor`（security 模块）在下游服务还原为 `SecurityContextHolder` 上下文，业务代码通过 `SecurityUtils` 取值：

| 方法 | 说明 |
| --- | --- |
| `SecurityUtils.getUserId()` / `getUsername()` / `getUserKey()` | 当前用户 ID / 用户名 / 会话 key |
| `SecurityUtils.getLoginUser()` | 完整 LoginUser（含权限集合） |
| `SecurityUtils.isAdmin()` | 是否管理员（userId == 1） |
| `SecurityUtils.encryptPassword()` / `matchesPassword()` | BCrypt 加密与比对 |

Feign 调用时由 `FeignRequestInterceptor` 把上下文头透传给下游服务。

## 注解鉴权 %{#annotations}%

三个鉴权注解均定义在 `bieyuan-common-security`，支持方法与类级别：

| 注解 | 属性 | 说明 |
| --- | --- | --- |
| `@RequiresLogin` | — | 仅要求登录 |
| `@RequiresPermissions` | `value: String[]`、`logical: Logical`（AND / OR，默认 AND） | 校验权限码 |
| `@RequiresRoles` | `value: String[]`、`logical: Logical` | 校验角色标识 |

`PreAuthorizeAspect` 环绕拦截带注解的方法，校验顺序：先 `@RequiresLogin`，再 `@RequiresRoles`，最后 `@RequiresPermissions`；实际校验逻辑在 `AuthUtil` → `AuthLogic`，不通过抛出 `NotPermissionException` / `NotRoleException`，由全局异常处理器统一返回 403。

```java
@RequiresPermissions("system:user:list")
@GetMapping("/list")
public TableDataInfo list(SysUser user) { ... }

// OR 模式：任一角色即可
@RequiresRoles(value = { "admin", "common" }, logical = Logical.OR)
```

### 权限字符串

权限码与菜单表 `sys_menu` 的 perms 字段一致，约定 `模块:业务:操作`：

```text
system:user:list    system:user:query    system:user:add
system:user:edit    system:user:remove   system:user:import / export
monitor:job:list    tool:gen:list        monitor:cache:list
```

权限集合来自 `ISysPermissionService`：角色权限（`getRolePermission`）+ 菜单权限（`getMenuPermission`），在 `/getInfo` 时与缓存比对，有变化则 `tokenService.refreshToken()` 刷新会话。前端按同一权限码用 `v-hasPermi` 控制按钮显隐。

## 内部服务认证 %{#innerauth}%

跨服务 Feign 调用的接口标注 `@InnerAuth`，`InnerAuthAspect` 校验请求头 `from-source` 必须为 `inner`（常量 `SecurityConstants.INNER`），否则抛 `InnerAuthException`：

```java
/** 供 auth 服务远程调用，外部无法直接访问 */
@InnerAuth
@GetMapping("/info/{username}")
public R<LoginUser> info(@PathVariable("username") String username)

@InnerAuth(isUser = true)   // isUser=true 时还要求网关已注入 user_id / username 头
@PostMapping("/register")
public R<Boolean> register(@RequestBody SysUser sysUser)
```

调用方在 Feign 接口方法上加 `@RequestHeader(SecurityConstants.FROM_SOURCE) String source` 传 `SecurityConstants.INNER`（如 `RemoteUserService.getUserInfo`）。因为网关会清除外部 `from-source` 头，`@InnerAuth` 接口无法被外网直接调用。

:::warning
`@InnerAuth` 接口不要加 `@RequiresPermissions`；它只保护「服务间调用」这一种场景。
:::
