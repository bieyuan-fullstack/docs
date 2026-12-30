# 后端开发手册 %{#index}%

本目录对应若依文档「后台手册」的位置，按莂源 Java（Spring Cloud）的实际实现分章整理，每章一页。工程结构、构建部署等总体说明见 [Java（Spring Cloud）总览](/backend/java.html)。

| 页面 | 内容 |
| --- | --- |
| [分页实现](/backend/java/pagination.html) | PageHelper、`startPage()` / `getDataTable()`、分页参数与坑点 |
| [导入导出](/backend/java/excel.html) | `@Excel` / `@Excels` 注解、ExcelUtil、导出 / 导入 / 模板流程 |
| [权限控制](/backend/java/permission.html) | 网关鉴权、`@RequiresPermissions` / `@RequiresRoles`、`@InnerAuth` 内部认证 |
| [认证与登录](/backend/java/auth.html) | 登录流程、验证码、密码锁定、令牌与 Redis 会话 |
| [异常处理](/backend/java/exception.html) | 全局异常处理器覆盖类型、ServiceException、演示模式 |
| [日志管理](/backend/java/logger.html) | `@Log` 操作日志切面、异步落库、登录日志 |
| [数据缓存](/backend/java/cache.html) | RedisService 封装、缓存 key 约定、缓存监控 |
| [数据权限与多数据源](/backend/java/datasource.html) | `@DataScope` 五种范围 SQL 拼接、`@Master` / `@Slave` 动态数据源 |
| [数据脱敏](/backend/java/sensitive.html) | `@Sensitive` 注解与 DesensitizedType 策略 |
| [上传下载](/backend/java/upload.html) | RemoteFileService、头像上传链路、文件服务现状 |
| [代码生成](/backend/java/gen.html) | `/tool/gen` 端点、生成物清单（Java + TS + Vue）、配置字段 |
| [定时任务](/backend/java/job.html) | `/job` 端点、invokeTarget 调用约定、执行日志 |
| [系统接口](/backend/java/apidoc.html) | SpringDoc 配置、网关聚合文档、认证方式 |

## 公共库与章节对应 %{#modules}%

公共能力集中在 `bieyuan-common`，业务服务按需引入对应模块：

| 公共模块 | 提供能力 | 相关章节 |
| --- | --- | --- |
| `bieyuan-common-core` | BaseController / AjaxResult / TableDataInfo、Excel 工具、异常体系、工具类 | 分页、导入导出、异常处理 |
| `bieyuan-common-security` | 注解鉴权、TokenService、GlobalExceptionHandler、HeaderInterceptor、DictUtils | 权限控制、认证、异常 |
| `bieyuan-common-log` | `@Log` 注解、LogAspect、异步远程落库 | 日志管理 |
| `bieyuan-common-redis` | RedisService、FastJson2 序列化 | 数据缓存 |
| `bieyuan-common-datascope` | `@DataScope` 数据权限 | 数据权限 |
| `bieyuan-common-datasource` | `@Master` / `@Slave` 动态数据源 | 多数据源 |
| `bieyuan-common-sensitive` | `@Sensitive` 脱敏序列化 | 数据脱敏 |
| `bieyuan-common-swagger` | SpringDoc 自动配置 | 系统接口 |
| `bieyuan-common-seata` | 仅聚合 `spring-cloud-starter-alibaba-seata` 依赖（无源码） | — |

:::warning 二开差异速览
与若依标准版（单体 RuoYi / RuoYi-Cloud）对照，本项目：

- **模块归属**：代码生成、定时任务、日志查询、缓存监控等实现全部位于 `bieyuan-system`（`/tool/gen`、`/job`、`/operlog`、`/monitor/cache`），`bieyuan-gen`、`bieyuan-job`、`bieyuan-file` 目前只是带启动类的空壳模块；
- **无 Quartz 自动调度**：定时任务只有任务管理与「立即执行一次」，未接入 Quartz Scheduler（`sql/quartz.sql` 为遗留脚本）；
- **无 `@RepeatSubmit` / `@RateLimiter`**：后端不存在这两个注解，防重复提交由前端 axios 拦截器实现；
- **Redis key 前缀**统一为 `bieyuan:`（如 `bieyuan:login_tokens:`、`bieyuan:sys_dict:`）；
- **验证码**为 auth 服务内置的数学表达式图片验证码（非若依标准 `GenValidateCode`）；
- **登录返回字段**为 `token`（顶层），而非标准版的 `access_token`；
- **契约驱动**：movie / tv / chart / review / collection 五个业务模块的 Controller 由 `spec/` OpenAPI 契约生成接口再实现，见总览页「契约驱动」。
:::
