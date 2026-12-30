# Business AI Deployment & Troubleshooting %{#ai-onboarding}%

For the dual-engine enterprise edition: assuming the base edition already runs, start the 6 Business AI services in the following order and finish menu, route and environment variable configuration.

## Prerequisites %{#prerequisites}%

1. Unpack the enterprise package and start `gateway` / `auth` / `system` plus business modules following the base-edition flow
2. Import `sql/base/` first, then run the three scripts under `sql/enterprise/` (menus, permissions and AI table structures)
3. Merge `enterprise/deploy/nacos/enterprise-routes.yaml` into the Nacos gateway configuration and publish it
4. Copy `enterprise/deploy/env.example.sh` and fill in environment variables on the deployment host (secrets are injected only there and never stored in the database or the package)
5. Start the 6 AI services (9220-9225) in order and confirm all of them are online in the Nacos service list
6. Log in with an enterprise admin role account and confirm the "AI Platform" menu is visible

## Key environment variables %{#env}%

| Variable | Description |
| --- | --- |
| `AI_PROVIDER_ENDPOINT` / `AI_PROVIDER_API_KEY` | Model provider endpoint and key, injected by the deployment host |
| `AI_QUOTA_TOKENS` | Token quota per tenant, `0` means unlimited |
| `AI_GATEWAY_PORT` … `AI_MARKETING_PORT` | Ports of the 6 AI services, default 9220-9225 |

> Keys, real provider endpoints and database passwords are never written into the repository or the delivery package; they exist only as environment variables on the deployment host.

## Onboarding flow %{#workflow}%

1. **Models**: register and enable models in the admin "Model Gateway", and watch tenant token consumption on the usage tab
2. **Knowledge bases**: create bases per business policy, upload documents to auto-chunk and ingest; only `status=0` participates in retrieval
3. **Tools**: only tools returned by `/tools` can be selected; unregistered tools cannot be called
4. **Support and marketing**: sensitive requests such as refunds and account security are handed off automatically; marketing copy must be approved before going public
5. **Data Q&A**: allowlisted tables and read-only statements only; every query is written to the audit table
6. **Evaluation**: run a baseline against the evaluation set and record each verdict in the evaluation table

## Troubleshooting %{#troubleshooting}%

| Symptom | Cause | Handling |
| --- | --- | --- |
| 401 / 403 | The gateway did not pass identity through | Check the `X-User-Id` / `X-Tenant-Id` headers |
| 503 `AI_PROVIDER_MISSING` | No provider registered for that engine | Register and enable one in the model gateway |
| 429 | Tenant token quota exhausted | Adjust `AI_QUOTA_TOKENS` or verify usage |
| No retrieval results | Knowledge base disabled or not ingested | Confirm `status=0` and that the body was chunked |
| Evaluation below the bar | Insufficient samples or a prompt issue | Read per-item verdicts in the evaluation table, then add samples or fix the prompt |
| "AI Platform" menu missing | Enterprise menu script not imported or role not authorized | Re-run the `sql/enterprise/` menu scripts and grant the role |

## Port map %{#ports}%

| Range | Purpose |
| --- | --- |
| 8080 | Gateway |
| 9200-9210 | Base-edition Java business services |
| 9211-9217 | Other language example services (including the Python `bieyuan-ai-agent` on :9216) |
| 9220-9225 | Enterprise Business AI services |

## Related pages %{#related}%

- Service responsibilities and governance constraints: [Business AI Overview](./index.html)
- Permissions, audit and evaluation: [Governance & Audit](./governance.html)
