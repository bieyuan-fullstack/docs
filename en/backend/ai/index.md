# Business AI Overview %{#ai-overview}%

Business AI is the second engine of the dual-engine enterprise edition, sitting on top of the **contract foundation**: instead of rebuilding existing systems, it plugs AI into support, data Q&A and workflow scenarios through a model gateway, knowledge bases and tool-based access to existing APIs — all constrained by identity, permissions and audit.

> One line to tell the two engines apart: **R&D AI** writes code and changes clients inside the contract boundary; **Business AI** calls APIs and runs business inside the same boundary. Both share one contract and one governance layer.

## Position in the architecture %{#position}%

```
Business AI engine (6 services)
  Model gateway → RAG knowledge base / MCP tools / support / data Q&A / marketing
        ↑ routed uniformly through the gateway (8080); model calls leave the network only via the model gateway
Contract foundation (OpenAPI + Monorepo + multi-language services + multi-platform apps)
        ↑ governance: authentication, identity passthrough, RBAC, masking, rate limiting, audit, evaluation
```

Base-edition Java services occupy 9200-9210 and other language examples 9211-9217; Business AI services always use 9220-9225, so they never collide.

## Services and contracts %{#services}%

| Service | Port | Responsibility | Contract |
| --- | --- | --- | --- |
| `bieyuan-ai-gateway` | 9220 | Model registration / enablement, routing and fallback, tenant quota and token accounting | `spec/enterprise/ai-gateway` |
| `bieyuan-ai-rag` | 9221 | Knowledge base creation, document chunking and ingestion, retrieval | `spec/enterprise/ai-rag` |
| `bieyuan-ai-agent` | 9222 | Agent orchestration, OpenAPI→MCP, only `/tools` allowlisted endpoints | `spec/enterprise/ai-agent` |
| `bieyuan-ai-bi` | 9223 | Natural-language data Q&A (Text2SQL), allowlisted tables + read-only | `spec/enterprise/ai-bi` |
| `bieyuan-ai-customer` | 9224 | AI support: knowledge answers, ticket flow, human handoff | `spec/enterprise/ai-customer` |
| `bieyuan-ai-marketing` | 9225 | Marketing content generation, published only after approval | `spec/enterprise/ai-marketing` |

> Same name, different thing: the Python example service `bieyuan-ai-agent` uses **9216** and belongs to R&D examples; the Java enterprise `bieyuan-ai-agent` uses **9222** and is the business agent.

## Governance convergence %{#governance}%

Both engines share one governance layer. The Business AI side is constrained as follows:

| Constraint | How it is enforced |
| --- | --- |
| No data leaks | Sensitive fields are masked; model calls leave only via the model gateway and never touch the database directly |
| No arbitrary calls | Tools are authorized by contract — an agent can only call endpoints registered in `/tools` |
| Auditable | Every AI call leaves a trail traceable to caller, tenant, time and parameters |
| Evaluable | Baselines are run on an evaluation set with per-item verdicts; nothing below the bar ships |
| Rollbackable | Models and knowledge bases can be disabled and rolled back without touching existing business APIs |

## Edition comparison %{#editions}%

| Capability | Source base edition | Dual-engine enterprise edition |
| --- | --- | --- |
| Contract foundation / multi-language services / multi-platform apps | ✅ | ✅ |
| R&D AI (in-contract coding, test drafts, compile checks) | ✅ | ✅ (plus release gate) |
| Business AI (model gateway / RAG / MCP / support / data Q&A / marketing) | ❌ | ✅ |
| Governance and evaluation (auth, tenant, masking, audit, evaluation gate) | ❌ | ✅ |

The enterprise edition adds `services/java/enterprise/`, `spec/enterprise/` and `enterprise/` on top of the base edition; the base delivery package does not contain them.

## Next steps %{#next}%

- Model registration and quota: [Model Gateway](./gateway.html)
- Knowledge base creation and retrieval: [RAG Knowledge Base](./rag.html)
- Tool allowlist and agents: [MCP Tools](./mcp.html)
- Bot support and human handoff: [AI Customer Support](./customer.html)
- Natural-language data Q&A: [Data Q&A](./bi.html)
- Copy generation and approval: [Marketing Content](./marketing.html)
- Permissions, audit and evaluation gate: [Governance & Audit](./governance.html)
- Startup order and environment variables: [Deployment & Troubleshooting](./onboarding.html)
