# 系统接口 %{#apidoc}%

接口文档基于 **SpringDoc OpenAPI 3**（`springdoc.version` 2.6.0），由 `bieyuan-common-swagger` 统一自动配置，网关聚合各服务的 api-docs，前端「系统接口」页面以 iframe 内嵌 Swagger UI。

## 自动配置 %{#config}%

`SpringDocAutoConfiguration`（`com.bieyuan.common.swagger.config`）：

- 条件装配：`springdoc.api-docs.enabled=true`（缺省开启）；
- 注册 `OpenAPI` Bean：标题 / 描述 / 版本等来自 `SpringDocProperties`（配置项 `springdoc.*`，建议放在各服务 Nacos 配置里）；
- 认证方案：`apikey` 类型，**请求头 `Authorization`（Bearer）**，与网关 AuthFilter 读取的请求头一致，可在 Swagger UI 中直接调试鉴权接口；
- Server 列表写入 `gatewayUrl`（网关地址），保证调试请求走网关。

## 访问路径 %{#urls}%

| 入口 | 地址 |
| --- | --- |
| 聚合文档（网关） | `http://<gateway>:8080/swagger-ui.html` |
| system 服务 api-docs | `http://<gateway>:8080/bieyuan-system/v3/api-docs` |
| 直连服务 api-docs | `http://<service>:<port>/v3/api-docs` |

网关相关配置：

```yaml
# bieyuan-gateway/application.yml
springdoc:
  webjars:
    prefix:              # webjars 不加前缀
  swagger-ui:
    urls:
      - name: bieyuan-system
        url: /bieyuan-system/v3/api-docs

# 路由：/bieyuan-system/v3/api-docs → bieyuan-system（StripPrefix=1）
# 白名单已放行 /v3/api-docs/**、/*/v3/api-docs、/swagger-ui/**
```

前端开发代理把 `/v3/api-docs`、`/bieyuan-system/v3/api-docs` 转发到网关（见管理端手册「环境变量与代理」），「系统接口」页面直接内嵌 `swagger-ui.html`。

## 契约与文档的关系 %{#contract}%

- **system / auth 等系统模块**：Controller 直接标注 `@RestController`，SpringDoc 按注解扫描生成文档；
- **movie / tv / chart / review / collection 五个业务模块**：Controller 实现 `openapi-generator` 从 `spec/<域>/openapi/*.yaml` 生成的接口，文档描述与契约天然一致，契约是唯一事实源；
- 契约文档（Redoc）与 Swagger 文档分工：Redoc 面向交付阅读（`redocly lint` 校验），Swagger UI 面向联调。

```bash
# 单独触发契约生成后重启服务，文档即同步
./scripts/gen-backend.sh
```

:::tip
新增业务模块接入契约生成时，把 openapi-generator 插件配进模块 pom（参照 `bieyuan-movie`），并确认网关路由的 `id` 与 `spec/<域>` 的 `servers.url` 前缀一致。
:::
