# 模型网关 %{#ai-gateway}%

模型网关（`bieyuan-ai-gateway`，端口 9220）是双引擎的**统一模型出口**：研发 AI 与业务 AI 共用一套模型注册、路由、限流与令牌记账。所有模型调用只从这里出网，业务服务不直接持有供应商密钥。

## 接口划分 %{#endpoints}%

| 前缀 | 用途 | 身份来源 |
| --- | --- | --- |
| `/api/admin/ai-gateway/**` | 模型注册、启停、租户用量 | 登录态 + `X-Tenant-Id` |
| `/api/app/ai-gateway/**` | 统一对话入口 | `X-User-Id` + `X-Tenant-Id` |

## 管理端接口 %{#admin-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| GET | `/models` | `listAiGatewayModels` | 模型清单，可按 `engine`（`rnd` / `biz`）过滤，分页 |
| POST | `/models` | `createAiGatewayModel` | 注册模型 |
| PUT | `/models/{modelId}/status` | `updateAiGatewayModelStatus` | 启停模型 |
| GET | `/usage` | `getAiGatewayUsage` | 租户用量摘要，与配额校验同源 |

注册模型示例：

```json
{
  "name": "bieyuan-chat-pro",
  "provider": "openai-compatible",
  "engine": "biz",
  "contextWindow": 32768,
  "enabled": true
}
```

> `provider` 只是供应商标识，真实地址与密钥由部署机环境变量注入（`AI_PROVIDER_ENDPOINT` / `AI_PROVIDER_API_KEY`），接口与库表里都不出现密钥。

## C 端对话接口 %{#chat-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| POST | `/chat` | `chatViaAiGateway` | 按 `engine` 路由到研发 / 业务模型池 |

```json
{
  "engine": "biz",
  "model": "",
  "messages": [{ "role": "user", "content": "本月会员退款规则是什么" }],
  "temperature": 0.7,
  "maxTokens": 1024
}
```

关键约定：

- `model` 为空时按 `engine` 选默认模型；`engine` 为必填
- **租户与用户只能由请求头提供**（`X-User-Id` / `X-Tenant-Id`），禁止在请求体里传 `userId` / `tenantId`
- 超出租户配额返回 `429`，配额由 `AI_QUOTA_TOKENS` 控制（`0` 表示不限制）
- 响应含 `requestId` 与 `usage`，可用于对账与排错

## 与其他服务的关系 %{#relations}%

```
业务服务（rag / agent / bi / customer / marketing）
        │  统一经网关 8080 路由到 9220
        ▼
   模型网关 9220 ──► 外部模型供应商
        │
        └─► 令牌用量表（按租户记账，供 /usage 与配额校验）
```

研发 AI 侧使用同一网关，只是 `engine=rnd`，两套模型池互不影响。

## 相关页面 %{#related}%

- 服务清单与治理约束：[业务 AI 总览](./index.html)
- 部署与排错：[业务 AI 部署与排错](./onboarding.html)
