# Model Gateway %{#ai-gateway}%

The model gateway (`bieyuan-ai-gateway`, port 9220) is the **single model exit** of the dual engine: R&D AI and Business AI share one set of model registration, routing, rate limiting and token accounting. Every model call leaves the network from here, and business services never hold provider keys.

## Endpoint layout %{#endpoints}%

| Prefix | Purpose | Identity source |
| --- | --- | --- |
| `/api/admin/ai-gateway/**` | Model registration, enablement, tenant usage | Login session + `X-Tenant-Id` |
| `/api/app/ai-gateway/**` | Unified chat entry | `X-User-Id` + `X-Tenant-Id` |

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/models` | `listAiGatewayModels` | Model list, filterable by `engine` (`rnd` / `biz`), paginated |
| POST | `/models` | `createAiGatewayModel` | Register a model |
| PUT | `/models/{modelId}/status` | `updateAiGatewayModelStatus` | Enable / disable a model |
| GET | `/usage` | `getAiGatewayUsage` | Tenant usage summary, same source as quota checks |

Registering a model:

```json
{
  "name": "bieyuan-chat-pro",
  "provider": "openai-compatible",
  "engine": "biz",
  "contextWindow": 32768,
  "enabled": true
}
```

> `provider` is only a vendor identifier. The real endpoint and key are injected as environment variables on the deployment host (`AI_PROVIDER_ENDPOINT` / `AI_PROVIDER_API_KEY`); keys never appear in the API or the database.

## Chat endpoint %{#chat-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| POST | `/chat` | `chatViaAiGateway` | Routes to the R&D or business model pool by `engine` |

```json
{
  "engine": "biz",
  "model": "",
  "messages": [{ "role": "user", "content": "What is this month's membership refund rule?" }],
  "temperature": 0.7,
  "maxTokens": 1024
}
```

Key conventions:

- When `model` is empty the default model for `engine` is used; `engine` is required
- **Tenant and user come only from request headers** (`X-User-Id` / `X-Tenant-Id`); `userId` / `tenantId` in the body are ignored
- Exceeding the tenant quota returns `429`; the quota is controlled by `AI_QUOTA_TOKENS` (`0` means unlimited)
- Responses carry `requestId` and `usage` for reconciliation and troubleshooting

## Relationship to other services %{#relations}%

```
Business services (rag / agent / bi / customer / marketing)
        │  routed uniformly through the gateway 8080 to 9220
        ▼
   Model gateway 9220 ──► external model providers
        │
        └─► token usage table (accounted per tenant, feeds /usage and quota checks)
```

R&D AI uses the same gateway with `engine=rnd`; the two model pools do not affect each other.

## Related pages %{#related}%

- Service list and governance constraints: [Business AI Overview](./index.html)
- Deployment and troubleshooting: [Business AI Deployment & Troubleshooting](./onboarding.html)
