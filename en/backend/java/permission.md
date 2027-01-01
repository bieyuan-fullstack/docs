# Permission Control %{#permission}%

The permission system has three layers: **gateway-wide authentication** (AuthFilter) → **annotation permission checks** (`@RequiresPermissions` and friends + AOP) → **internal service authentication** (`@InnerAuth`). The user's permission set is computed by the system service at login and cached in the Redis session.

## Gateway authentication %{#gateway}%

`AuthFilter` in `bieyuan-gateway` (a GlobalFilter, order = -200) runs for every request that is not on the whitelist:

1. Requests matching the `security.ignore.whites` whitelist pass straight through (`/login`, `/captchaImage`, `/swagger-ui/**`, `/v3/api-docs/**`, `/druid/**` and so on);
2. The token is read from the `Authorization` header (the `Bearer ` prefix is trimmed); if JWT parsing fails it returns 401 "Token has expired or is invalid";
3. The `user_key` claim of the JWT is used to check the Redis login state `bieyuan:login_tokens:<user_key>`; when it is absent it returns 401 "Login state has expired";
4. After validation, `user_key` / `user_id` / `username` are written into request headers and forwarded downstream, and **any externally forged `from-source` header is removed** (so internal authentication cannot be bypassed).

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

Whitelist entries can be appended per environment through Nacos configuration.

## Header propagation %{#headers}%

The headers injected by the gateway are restored into the `SecurityContextHolder` context inside downstream services by `HeaderInterceptor` (security module); business code reads them through `SecurityUtils`:

| Method | Description |
| --- | --- |
| `SecurityUtils.getUserId()` / `getUsername()` / `getUserKey()` | Current user ID / username / session key |
| `SecurityUtils.getLoginUser()` | The full LoginUser (including the permission set) |
| `SecurityUtils.isAdmin()` | Whether the user is an admin (userId == 1) |
| `SecurityUtils.encryptPassword()` / `matchesPassword()` | BCrypt encryption and matching |

On Feign calls, `FeignRequestInterceptor` passes the context headers on to downstream services.

## Annotation authorization %{#annotations}%

All three authorization annotations are defined in `bieyuan-common-security` and work at method as well as class level:

| Annotation | Attributes | Description |
| --- | --- | --- |
| `@RequiresLogin` | — | Requires login only |
| `@RequiresPermissions` | `value: String[]`, `logical: Logical` (AND / OR, default AND) | Validates permission codes |
| `@RequiresRoles` | `value: String[]`, `logical: Logical` | Validates role keys |

`PreAuthorizeAspect` wraps annotated methods; the check order is `@RequiresLogin` first, then `@RequiresRoles`, and finally `@RequiresPermissions`. The actual checks live in `AuthUtil` → `AuthLogic`; a failure throws `NotPermissionException` / `NotRoleException`, and the global exception handler turns it into a 403 response.

```java
@RequiresPermissions("system:user:list")
@GetMapping("/list")
public TableDataInfo list(SysUser user) { ... }

// OR mode: any of the roles is enough
@RequiresRoles(value = { "admin", "common" }, logical = Logical.OR)
```

### Permission strings

Permission codes match the perms column of the `sys_menu` menu table and follow `module:business:action`:

```text
system:user:list    system:user:query    system:user:add
system:user:edit    system:user:remove   system:user:import / export
monitor:job:list    tool:gen:list        monitor:cache:list
```

The permission set comes from `ISysPermissionService`: role permissions (`getRolePermission`) plus menu permissions (`getMenuPermission`). On `/getInfo` it is compared with the cached copy, and `tokenService.refreshToken()` refreshes the session when it changed. The frontend uses the same permission codes with `v-hasPermi` to show or hide buttons.

## Internal service authentication %{#innerauth}%

Endpoints called by other services over Feign are annotated with `@InnerAuth`; `InnerAuthAspect` requires the `from-source` request header to be `inner` (constant `SecurityConstants.INNER`), otherwise it throws `InnerAuthException`:

```java
/** Called remotely by the auth service; not reachable from outside */
@InnerAuth
@GetMapping("/info/{username}")
public R<LoginUser> info(@PathVariable("username") String username)

@InnerAuth(isUser = true)   // with isUser=true the gateway must also have injected the user_id / username headers
@PostMapping("/register")
public R<Boolean> register(@RequestBody SysUser sysUser)
```

Callers add `@RequestHeader(SecurityConstants.FROM_SOURCE) String source` to the Feign interface method and pass `SecurityConstants.INNER` (as `RemoteUserService.getUserInfo` does). Because the gateway removes externally supplied `from-source` headers, `@InnerAuth` endpoints cannot be called directly from the internet.

:::warning
Do not add `@RequiresPermissions` to `@InnerAuth` endpoints; it only protects the service-to-service call scenario.
:::
