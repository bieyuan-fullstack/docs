# 日志管理 %{#logger}%

操作日志由 `@Log` 注解 + `LogAspect` 切面实现（`bieyuan-common-log`），日志经 Feign 异步投递到 `bieyuan-system` 落库；登录日志由 auth 服务在登录各环节主动记录。查询端点在 system 服务。

## @Log 注解 %{#annotation}%

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | String | 空 | 模块名（如「用户管理」） |
| businessType | BusinessType | OTHER | 业务操作类型 |
| operatorType | OperatorType | MANAGE | 操作人类别（OTHER / MANAGE / MOBILE） |
| isSaveRequestData | boolean | true | 是否保存请求参数 |
| isSaveResponseData | boolean | true | 是否保存响应结果 |
| excludeParamNames | String[] | {} | 排除的请求参数名 |

`BusinessType` 枚举：`OTHER / INSERT / UPDATE / DELETE / GRANT / EXPORT / IMPORT / FORCE / GENCODE / CLEAN`。

## 切面记录内容 %{#aspect}%

`LogAspect` 在方法返回或抛异常后组装 `SysOperLog`：

- 记录操作人（`SecurityUtils.getUsername()`）、IP、请求 URL、请求方式、类名.方法名、**耗时**（`@Before` 起计时）；
- 成功 / 失败状态（`BusinessStatus.SUCCESS / FAIL`），异常时写入错误信息（截断 2000 字符）；
- 请求参数 JSON 化（`fastjson2`），默认**排除 `password / oldPassword / newPassword / confirmPassword`** 四个敏感字段，参数超长截断 2000 字符；MultipartFile、Servlet 请求对象跳过序列化；
- 响应数据按 `isSaveResponseData` 决定是否记录。

```java
@RequiresPermissions("monitor:job:add")
@Log(title = "定时任务", businessType = BusinessType.INSERT)
@PostMapping
public AjaxResult add(@RequestBody SysJob job) { ... }
```

## 异步落库 %{#async}%

切面不直接写库（微服务下日志表在 system 服务的库），流程：

```text
Controller 返回
  → LogAspect 组装 SysOperLog
  → AsyncLogService.saveSysLog()          @Async 线程池异步
  → RemoteLogService.saveLog(log, INNER)  Feign（@InnerAuth）
  → bieyuan-system 落库 sys_oper_log
```

日志投递失败不影响主业务（异步 + FallbackFactory 只记 error 日志）。

## 登录日志 %{#logininfor}%

`SysRecordLogService.recordLogininfor(username, status, message)` 由 auth 服务在登录流程各节点调用（密码错误、IP 黑名单、登录成功、退出、注册成功等），经 Feign 写入 `sys_logininfor`。状态常量来自 `Constants`：`LOGIN_SUCCESS / LOGIN_FAIL / LOGOUT / REGISTER`。

## 查询端点 %{#query}%

| 端点 | Controller | 权限码 |
| --- | --- | --- |
| `/operlog/list`、`/operlog/{operId}`、批量删除、清空 | SysOperlogController | `system:operlog:*` |
| `/logininfor/list`、`/logininfor/{infoId}`、批量删除、清空、解锁账户 | SysLogininforController | `system:logininfor:*` |

清空操作标 `@Log(businessType = BusinessType.CLEAN)`；「解锁账户」删除该用户的 Redis 密码错误计数 `bieyuan:pwd_err_cnt:<username>`。

:::tip
操作日志的查询展示在前端「日志管理」页面；导出同样走 `@Excel` 注解 + ExcelUtil 流程，见 [导入导出](/backend/java/excel.html)。
:::
