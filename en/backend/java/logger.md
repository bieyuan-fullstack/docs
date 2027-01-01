# Logging %{#logger}%

Operation logs are implemented by the `@Log` annotation plus the `LogAspect` aspect (`bieyuan-common-log`); logs are delivered asynchronously over Feign to `bieyuan-system` for persistence. Login logs are recorded actively by the auth service at each step of the login flow. The query endpoints live in the system service.

## The @Log annotation %{#annotation}%

| Attribute | Type | Default | Description |
| --- | --- | --- | --- |
| title | String | empty | Module name (e.g. "User Management") |
| businessType | BusinessType | OTHER | Business operation type |
| operatorType | OperatorType | MANAGE | Operator category (OTHER / MANAGE / MOBILE) |
| isSaveRequestData | boolean | true | Whether to save request parameters |
| isSaveResponseData | boolean | true | Whether to save the response body |
| excludeParamNames | String[] | {} | Request parameter names to exclude |

`BusinessType` enum: `OTHER / INSERT / UPDATE / DELETE / GRANT / EXPORT / IMPORT / FORCE / GENCODE / CLEAN`.

## What the aspect records %{#aspect}%

`LogAspect` assembles a `SysOperLog` after the method returns or throws:

- Records the operator (`SecurityUtils.getUsername()`), IP, request URL, HTTP method, class.method name, and **elapsed time** (timing starts in `@Before`);
- Success / failure status (`BusinessStatus.SUCCESS / FAIL`); on exception the error message is written (truncated to 2000 characters);
- Request parameters are serialized to JSON (`fastjson2`), by default **excluding the four sensitive fields `password / oldPassword / newPassword / confirmPassword`**; over-long parameters are truncated to 2000 characters; MultipartFile and Servlet request objects are skipped;
- Response data is recorded or not according to `isSaveResponseData`.

```java
@RequiresPermissions("monitor:job:add")
@Log(title = "定时任务", businessType = BusinessType.INSERT)
@PostMapping
public AjaxResult add(@RequestBody SysJob job) { ... }
```

## Async persistence %{#async}%

The aspect does not write to the database directly (in a microservice setup the log table lives in the system service's database); the flow is:

```text
Controller returns
  → LogAspect assembles SysOperLog
  → AsyncLogService.saveSysLog()          @Async thread pool, asynchronous
  → RemoteLogService.saveLog(log, INNER)  Feign (@InnerAuth)
  → bieyuan-system persists to sys_oper_log
```

A failed log delivery does not affect the main business flow (async + FallbackFactory only logs an error).

## Login logs %{#logininfor}%

`SysRecordLogService.recordLogininfor(username, status, message)` is called by the auth service at each node of the login flow (wrong password, IP blacklist, successful login, logout, successful registration, etc.) and writes to `sys_logininfor` over Feign. Status constants come from `Constants`: `LOGIN_SUCCESS / LOGIN_FAIL / LOGOUT / REGISTER`.

## Query endpoints %{#query}%

| Endpoint | Controller | Permission code |
| --- | --- | --- |
| `/operlog/list`, `/operlog/{operId}`, batch delete, clear | SysOperlogController | `system:operlog:*` |
| `/logininfor/list`, `/logininfor/{infoId}`, batch delete, clear, unlock account | SysLogininforController | `system:logininfor:*` |

Clear operations are annotated `@Log(businessType = BusinessType.CLEAN)`; "unlock account" deletes that user's Redis wrong-password counter `bieyuan:pwd_err_cnt:<username>`.

:::tip
Operation logs are queried and displayed on the "Log Management" page in the frontend; export also goes through the `@Excel` annotation + ExcelUtil flow, see [Import and Export](/en/backend/java/excel.html).
:::
