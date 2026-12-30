# 异常处理 %{#exception}%

全局异常处理器 `GlobalExceptionHandler` 位于 `bieyuan-common-security`（`com.bieyuan.common.security.handler`），`@RestControllerAdvice` 对所有引入 security 模块的服务生效，统一返回 `AjaxResult`。

## 处理类型 %{#handlers}%

| 异常类型 | HTTP code | 返回 |
| --- | --- | --- |
| `NotPermissionException` | 403 | 没有访问权限，请联系管理员授权 |
| `NotRoleException` | 403 | 没有访问权限，请联系管理员授权 |
| `HttpRequestMethodNotSupportedException` | 500 | 原始错误信息（如「不支持 POST 请求」） |
| `ServiceException` | 自定义或 500 | 业务错误信息（带 code 时返回对应 code） |
| `DataAccessException` | 500 | 数据处理失败，请联系管理员（日志记录完整堆栈） |
| `MissingPathVariableException` | 500 | 请求路径中缺少必需的路径变量[xxx] |
| `MethodArgumentTypeMismatchException` | 500 | 参数[xxx]要求类型为：xxx，但输入值为：xxx（值经 HTML 清洗） |
| `BindException` / `MethodArgumentNotValidException` | 500 | 第一条校验错误的默认消息（配合 `@Validated`） |
| `InnerAuthException` | 500 | 内部认证错误信息 |
| `DemoModeException` | 500 | 演示模式，不允许操作 |
| `RuntimeException` / `Exception` | 500 | 原始错误信息（日志记录完整堆栈） |

所有异常都会以 `log.error` 记录请求 URI 与异常详情；`BindException` / `MethodArgumentNotValidException` 只取第一条错误消息返回，避免刷屏。

## 业务异常 ServiceException %{#serviceexception}%

业务代码抛 `ServiceException`（`com.bieyuan.common.core.exception`）中断流程，支持自定义 code：

```java
throw new ServiceException("任务执行失败：" + msg);
throw new ServiceException(401, "登录已过期");   // 带 code 的重载
```

全局异常处理器按 `e.getCode()` 是否为空决定返回 `AjaxResult.error(code, msg)` 还是 `AjaxResult.error(msg)`。核心模块已有的细分异常（都继承自 RuntimeException）：

- `InnerAuthException`：内部认证失败（`InnerAuthAspect` 抛出）；
- `DemoModeException`：演示模式拦截；
- `auth.NotLoginException` / `auth.NotPermissionException` / `NotRoleException`：登录 / 权限校验；
- `UserPasswordNotMatchException`：密码不匹配；
- file 包：`FileUploadException` / `FileSizeLimitExceededException` / `FileNameLengthLimitExceededException` / `InvalidExtensionException`。

## 参数校验 %{#validation}%

Controller 类上加 `@Validated`，方法参数用 `jakarta.validation` 注解（`@NotBlank` / `@Email` 等）；`Xss` 注解（`com.bieyuan.common.core.xss`）配合 `XssValidator` 校验富文本字段防 XSS。校验失败由 `BindException` / `MethodArgumentNotValidException` 处理器统一返回第一条错误。

```java
public AjaxResult add(@Validated @RequestBody SysUser user)
{
    if (!userService.checkUserNameUnique(user)) { ... }
}
```

## 演示模式 %{#demo}%

`BieYuanConfig.isDemoEnabled()` 开启时，写操作端点主动抛 `DemoModeException`，处理器返回「演示模式，不允许操作」。项目内所有敏感写接口（用户导入、注册、代码生成、任务增删、缓存清空等）都内置了这一判断，开关在 `sys_config` 参数 `sys.oper.demoEnabled`。

:::warning
`RuntimeException` / `Exception` 兜底处理器会把 `e.getMessage()` 原样返回给前端，新写业务代码尽量用 `ServiceException` 给出友好文案，避免把内部细节（SQL、类名）泄露出去。
:::
