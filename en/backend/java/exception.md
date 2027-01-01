# Exception Handling %{#exception}%

The global exception handler `GlobalExceptionHandler` lives in `bieyuan-common-security` (`com.bieyuan.common.security.handler`); `@RestControllerAdvice` applies it to every service that depends on the security module, all of them returning `AjaxResult`.

## Handled types %{#handlers}%

| Exception type | HTTP code | Response |
| --- | --- | --- |
| `NotPermissionException` | 403 | No access permission, please contact the administrator for authorization |
| `NotRoleException` | 403 | No access permission, please contact the administrator for authorization |
| `HttpRequestMethodNotSupportedException` | 500 | Original error message (e.g. "Request method 'POST' not supported") |
| `ServiceException` | custom or 500 | Business error message (the matching code is returned when one is set) |
| `DataAccessException` | 500 | Data processing failed, please contact the administrator (the full stack trace is logged) |
| `MissingPathVariableException` | 500 | Request path is missing the required path variable [xxx] |
| `MethodArgumentTypeMismatchException` | 500 | Parameter [xxx] requires type: xxx, but the input value was: xxx (value HTML-sanitized) |
| `BindException` / `MethodArgumentNotValidException` | 500 | Default message of the first validation error (works with `@Validated`) |
| `InnerAuthException` | 500 | Internal authentication error message |
| `DemoModeException` | 500 | Demo mode, operation not allowed |
| `RuntimeException` / `Exception` | 500 | Original error message (the full stack trace is logged) |

All exceptions are recorded with `log.error` together with the request URI and the exception details; `BindException` / `MethodArgumentNotValidException` return only the first error message to avoid flooding.

## Business exception ServiceException %{#serviceexception}%

Business code throws `ServiceException` (`com.bieyuan.common.core.exception`) to abort the flow, and a custom code is supported:

```java
throw new ServiceException("任务执行失败：" + msg);
throw new ServiceException(401, "登录已过期");   // overload with a code
```

The global exception handler decides between `AjaxResult.error(code, msg)` and `AjaxResult.error(msg)` based on whether `e.getCode()` is empty. Finer-grained exceptions already present in the core module (all of them extend RuntimeException):

- `InnerAuthException`: internal authentication failure (thrown by `InnerAuthAspect`);
- `DemoModeException`: demo mode interception;
- `auth.NotLoginException` / `auth.NotPermissionException` / `NotRoleException`: login / permission checks;
- `UserPasswordNotMatchException`: password mismatch;
- file package: `FileUploadException` / `FileSizeLimitExceededException` / `FileNameLengthLimitExceededException` / `InvalidExtensionException`.

## Parameter validation %{#validation}%

Add `@Validated` on the controller class and use `jakarta.validation` annotations on the method parameters (`@NotBlank` / `@Email` etc.); the `Xss` annotation (`com.bieyuan.common.core.xss`) works with `XssValidator` to validate rich-text fields against XSS. Validation failures are returned uniformly as the first error message by the `BindException` / `MethodArgumentNotValidException` handlers.

```java
public AjaxResult add(@Validated @RequestBody SysUser user)
{
    if (!userService.checkUserNameUnique(user)) { ... }
}
```

## Demo mode %{#demo}%

When `BieYuanConfig.isDemoEnabled()` is on, write endpoints actively throw `DemoModeException` and the handler returns "Demo mode, operation not allowed". Every sensitive write endpoint in the project (user import, registration, code generation, job create / delete, cache clearing, etc.) has this check built in; the switch is the `sys_config` parameter `sys.oper.demoEnabled`.

:::warning
The `RuntimeException` / `Exception` fallback handler returns `e.getMessage()` to the frontend verbatim, so new business code should prefer `ServiceException` with friendly wording to avoid leaking internal details (SQL, class names).
:::
