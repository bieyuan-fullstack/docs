# Backend Development Guide %{#index}%

This directory matches the position of the "Backend Manual" in the RuoYi docs, but is organized chapter by chapter according to the actual implementation of the Bieyuan Java (Spring Cloud) stack — one page per chapter. For overall guidance such as project structure, build and deployment, see the [Java (Spring Cloud) Overview](/en/backend/java.html).

| Page | Content |
| --- | --- |
| [Pagination](/en/backend/java/pagination.html) | PageHelper, `startPage()` / `getDataTable()`, paging parameters and pitfalls |
| [Import and Export](/en/backend/java/excel.html) | `@Excel` / `@Excels` annotations, ExcelUtil, export / import / template flows |
| [Permission Control](/en/backend/java/permission.html) | Gateway authentication, `@RequiresPermissions` / `@RequiresRoles`, `@InnerAuth` internal auth |
| [Authentication and Login](/en/backend/java/auth.html) | Login flow, captcha, password lockout, tokens and Redis sessions |
| [Exception Handling](/en/backend/java/exception.html) | Types covered by the global exception handler, ServiceException, demo mode |
| [Logging](/en/backend/java/logger.html) | `@Log` operation log aspect, async persistence, login logs |
| [Data Caching](/en/backend/java/cache.html) | RedisService wrapper, cache key conventions, cache monitoring |
| [Data Scope and Multiple Data Sources](/en/backend/java/datasource.html) | `@DataScope` SQL assembly for the five scopes, `@Master` / `@Slave` dynamic data sources |
| [Data Masking](/en/backend/java/sensitive.html) | `@Sensitive` annotation and DesensitizedType strategies |
| [Upload and Download](/en/backend/java/upload.html) | RemoteFileService, avatar upload chain, current state of the file service |
| [Code Generation](/en/backend/java/gen.html) | `/tool/gen` endpoints, generated artifacts (Java + TS + Vue), config fields |
| [Scheduled Jobs](/en/backend/java/job.html) | `/job` endpoints, invokeTarget conventions, execution logs |
| [API Documentation](/en/backend/java/apidoc.html) | SpringDoc configuration, gateway aggregated docs, authentication |

## Common libraries and chapter mapping %{#modules}%

Common capabilities are concentrated in `bieyuan-common`; each business service pulls in the modules it needs:

| Common module | Capabilities | Related chapters |
| --- | --- | --- |
| `bieyuan-common-core` | BaseController / AjaxResult / TableDataInfo, Excel utilities, exception hierarchy, utility classes | Pagination, import/export, exception handling |
| `bieyuan-common-security` | Annotation-based authorization, TokenService, GlobalExceptionHandler, HeaderInterceptor, DictUtils | Permission control, authentication, exceptions |
| `bieyuan-common-log` | `@Log` annotation, LogAspect, async remote persistence | Logging |
| `bieyuan-common-redis` | RedisService, FastJson2 serialization | Data caching |
| `bieyuan-common-datascope` | `@DataScope` data scope | Data scope |
| `bieyuan-common-datasource` | `@Master` / `@Slave` dynamic data sources | Multiple data sources |
| `bieyuan-common-sensitive` | `@Sensitive` masking serialization | Data masking |
| `bieyuan-common-swagger` | SpringDoc auto-configuration | API documentation |
| `bieyuan-common-seata` | Only aggregates the `spring-cloud-starter-alibaba-seata` dependency (no source code) | — |

:::warning Customization differences at a glance
Compared with the RuoYi standard edition (monolith RuoYi / RuoYi-Cloud), this project:

- **Module ownership**: implementations such as code generation, scheduled jobs, log queries and cache monitoring all live in `bieyuan-system` (`/tool/gen`, `/job`, `/operlog`, `/monitor/cache`); `bieyuan-gen`, `bieyuan-job` and `bieyuan-file` are currently empty shell modules with only a startup class;
- **No Quartz auto-scheduling**: scheduled jobs only provide job management and "run once now"; Quartz Scheduler is not wired in (`sql/quartz.sql` is a legacy script);
- **No `@RepeatSubmit` / `@RateLimiter`**: these two annotations do not exist in the backend; duplicate-submit protection is implemented by the frontend axios interceptor;
- **Redis key prefix** is always `bieyuan:` (for example `bieyuan:login_tokens:`, `bieyuan:sys_dict:`);
- **Captcha** is the math-expression image captcha built into the auth service (not the standard `GenValidateCode`);
- **Login response field** is `token` (top level), not the standard `access_token`;
- **Contract driven**: the controllers of the five business modules movie / tv / chart / review / collection are generated from the OpenAPI contracts in `spec/` and then implemented; see "Contract driven" on the overview page.
:::
