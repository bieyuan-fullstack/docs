# Governance & Audit %{#ai-governance}%

Governance is the layer both engines share: R&D AI must not change code recklessly, Business AI must not call APIs recklessly, and data must not cross boundaries. It is enforced in five ways: identity passthrough, RBAC permission points, tenant isolation and quota, masking and rate limiting, and audit plus evaluation gates.

## Identity passthrough %{#identity}%

| Header | Required | Description |
| --- | --- | --- |
| `X-Tenant-Id` | Yes | Tenant identifier; determines data visibility and quota |
| `X-User-Id` | No | Operator ID, used to trace audit records to a person |

Convention: **tenant and user may only come from headers**; `userId` / `tenantId` in the request body are never trusted. A missing tenant header returns `401` / `403`.

## RBAC permission points %{#rbac}%

Enterprise menus and button permissions are initialized by `sql/enterprise/02_menu_permissions.sql`, and permission points map one-to-one to backend endpoints:

| Menu | Permission points | Purpose |
| --- | --- | --- |
| Model gateway | `ai:gateway:list` / `ai:gateway:add` / `ai:gateway:edit` | View models, register models, enable / disable models |
| Knowledge retrieval | `ai:rag:list` / `ai:rag:edit` | View knowledge bases, maintain knowledge bases and documents |
| R&D agents | `ai:agent:list` / `ai:agent:edit` | View agents, maintain agents and tool authorization |
| Data Q&A | `ai:bi:query` / `ai:bi:exec` | View query results, execute queries |
| AI support | `ai:customer:list` / `ai:customer:handoff` | View sessions, hand off to a human |
| Marketing content | `ai:marketing:list` / `ai:marketing:audit` | View copy, review copy |

The enterprise role only carries this menu set. Base-edition customers do not run that script, so no AI entry exists in their system — that is the boundary of "no purchase, no access".

## Tenant isolation and quota %{#quota}%

- All admin endpoints filter by `X-Tenant-Id`; cross-tenant data is invisible
- Token quota is controlled by `AI_QUOTA_TOKENS`; `0` means unlimited, and exceeding it returns `429`
- Usage accounting and quota checks share one source (`GET /usage` is the quota basis)

## Masking and rate limiting %{#masking}%

- Sensitive fields (phone numbers, ID cards, bank cards and so on) are masked before leaving the service, so Business AI also reads masked data; masking rules are configured together with the rest of the data-security rules on the deployment host
- The gateway applies rate limiting and circuit breaking, falling back by rule when a provider fails; chat over quota returns `429` immediately without entering the model call

## Audit trail %{#audit}%

| Recorded object | Content |
| --- | --- |
| AI calls | Caller, tenant, engine, model, elapsed time, status, request ID |
| Agent runs | Tool call trace of every run (tool, input, output, elapsed time) |
| Data Q&A | Natural-language question, generated read-only SQL, tables hit, row count |
| Marketing copy | Generated content, reviewer, review result, public status |

Audit data lands in the AI tables initialized for the enterprise edition (14 tables covering models, knowledge bases, agent runs, session messages, token usage, audit, evaluation and more), exportable by tenant and time range for compliance checks and incident reviews.

## Evaluation gate %{#evaluation}%

1. Prepare evaluation cases per business scenario (question + expected key points)
2. Run a baseline against the evaluation set and record each verdict
3. Models, prompts or knowledge base content below the bar must not be released
4. Re-run after changes and archive results, forming a comparable history

The gate turns "is the AI answer good" from a subjective feeling into comparable data.

## Disable and rollback %{#rollback}%

| Object | Rollback action | Impact |
| --- | --- | --- |
| Model | Set `enabled` to `false` | That engine falls back to another enabled model or errors, without touching business endpoints |
| Knowledge base | Set `status` to `"1"` (disabled) | Leaves the retrieval scope immediately |
| Agent | Disable the agent | Its run entry becomes unavailable |
| Marketing copy | Reject in review | Not published |

Business endpoints themselves do not change because of AI-side changes — that is the technical guarantee behind "no reckless API changes".

## Pre-launch checklist %{#checklist}%

| No. | Check item | Acceptance criteria |
| --- | --- | --- |
| 1 | Tenant identity | `X-Tenant-Id` is force-injected at the gateway and cannot be forged by callers |
| 2 | Role permissions | Permission points are assigned per role, and unauthorized menus are invisible |
| 3 | Quota | `AI_QUOTA_TOKENS` is set per tenant |
| 4 | Masking | Masking rules cover sensitive fields used by support and data Q&A |
| 5 | Audit | Audit records identify the exact caller and time |
| 6 | Evaluation | An evaluation baseline has been run and archived |

## Related pages %{#related}%

- Service list and governance constraints: [Business AI Overview](./index.html)
- Model registration and quota: [Model Gateway](./gateway.html)
- Deployment and environment variables: [Business AI Deployment & Troubleshooting](./onboarding.html)
