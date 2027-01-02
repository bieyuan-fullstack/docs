<p align="center">
  <img alt="bieyuan logo" src="https://www.bieyuan.cc/logo.svg" width="160">
</p>

<p align="center">
  <a href="./README.md">简体中文</a> · <a href="./README_EN.md">English</a>
</p>

<h1 align="center">Bieyuan · The Foundation for Enterprise AI Adoption</h1>

<h3 align="center">One foundation + two engines + end-to-end governance · contract-driven, AI-native full-stack architecture</h3>

<h3 align="center">One leaf reveals its source; one contract seals its bond</h3>
<h3 align="center">As grass buds break the soil, living waters flow</h3>

> A full-stack foundation with **OpenAPI contracts as the shared boundary**: the **development AI** writes code inside the contract and syncs every platform and language; the **business AI** reaches existing systems through a **model gateway + RAG + MCP tooling**. One contract constrains both engines — it can write code and serve business, without rewriting at will, calling at will, or leaking data.
>
> It does not compete with model training, data platforms or general LLM platforms; it builds the layer AI adoption lacks most: the contract boundary, the engineering integration and the governance base. A multi-platform framework for content products is its engineering base, and a movie platform (Douban homepage style) is the reference implementation.
>
> **Bie** (bié) in ancient times was the tally of a contract — a document written in the center and split apart so each party held half; joined together, they proved trust. The name means "one contract, split across platforms, verified by fulfillment". English name **Bieyuan AI-Native Full-Stack Architecture**, code prefix `bieyuan_`.

## Live Demos

Every platform demo can be opened directly:

| Category | Demo |
| --- | --- |
| Admin console | <a href="http://demo.bieyuan.cc/" target="_blank" rel="noopener">Admin demo</a> |
| Mobile | <a href="https://www.bieyuan.cc/demo-reactnative.html" target="_blank" rel="noopener">React Native</a> · <a href="https://www.bieyuan.cc/demo-flutter.html" target="_blank" rel="noopener">Flutter</a> · <a href="https://www.bieyuan.cc/demo-uniapp.html" target="_blank" rel="noopener">UniApp</a> · <a href="https://www.bieyuan.cc/demo-uniappx.html" target="_blank" rel="noopener">UniApp X</a> · <a href="https://www.bieyuan.cc/demo-kmp.html" target="_blank" rel="noopener">KMP(Kotlin+Swift)</a> |
| Desktop | <a href="https://www.bieyuan.cc/demo-electron.html" target="_blank" rel="noopener">Electron</a> · <a href="https://www.bieyuan.cc/demo-nwjs.html" target="_blank" rel="noopener">NW.js</a> · <a href="https://www.bieyuan.cc/demo-tauri.html" target="_blank" rel="noopener">Tauri</a> |

> Docs site: <a href="https://www.bieyuan.cc/en/introduction.html" target="_blank" rel="noopener">Getting Started</a> ｜ Architecture and pricing: <a href="https://www.bieyuan.cc/en/pricing.html" target="_blank" rel="noopener">Get the Bieyuan Full-Stack Architecture</a> ｜ Video intro: <a href="https://www.youtube.com/watch?v=uunoiqGr-MQ" target="_blank" rel="noopener">YouTube</a>

## I. Core Idea

The OpenAPI YAML files under `spec/` are the single source of truth. Interface types and client code for the backend, frontend and every client (Web, Electron, React Native, Flutter, UniApp, KMP(Kotlin+Swift)) are all generated from the contract. Humans maintain only the contract and the business implementation — no hand-written interface types, no manual frontend/backend syncing.

```
spec/{module}/openapi/*.yaml
  → openapi-generator (service layer)
  + openapi-generator TS / dart / kotlin generation (frontend and multi-platform)
  → compile-time type validation
```

The same contract is also the boundary of both AI engines:

- **Development AI** only touches the implementation layer, never the contract. Change a contract once and backend DTOs plus TS / Dart / Kotlin clients regenerate; compile checks, contract drift, test and release gates stop uncontrolled edits.
- **Business AI** reaches APIs only through the model gateway and MCP tools, never the database. Which endpoints an agent may call is written in the contract (the `/tools` allowlist); identity, tenancy, rate limits and auditing are enforced centrally.
- **End-to-end governance**: no leaking, no uncontrolled edits, no uncontrolled calls — auditable, rollback-ready, evaluable.

## Architecture Diagram

```mermaid
flowchart TB
    SPEC{{"📜 Contract layer spec/<br/>OpenAPI YAML · single source of truth · hand-maintained"}}

    subgraph GEN["⚙️ Contract generation layer"]
        direction LR
        GJ["openapi-generator<br/>Java interfaces + DTO"]
        GP["bieyuan-contract<br/>Python shared contract models"]
        GT["TS clients<br/>generated/clients/ts"]
        GD["Dart templates<br/>Flutter client"]
        GK["Kotlin templates<br/>KMP shared layer"]
    end

    subgraph RAI["🧑‍💻 Development AI engine · implements inside the contract"]
        direction LR
        COD["Implementation only<br/>never edits the contract"]
        SYN["Type sync across platforms<br/>TS / Dart / Kotlin"]
        TST["Test drafts<br/>compile · drift · release gates"]
    end

    subgraph SVC["☕ Service layer services/ · multi-language backends"]
        direction LR
        GW["bieyuan-gateway<br/>:8080 unified routing"]
        JAV["java · Spring Cloud<br/>auth :9200 / system :9206<br/>chart :9203 / review :9205 / collection :9207<br/>video :9210"]
        PY["python · uv workspace<br/>Django + DRF / FastAPI<br/>bieyuan-report :9210 / ai-agent :9216"]
        NODE["node · NestJS<br/>sample web :9211"]
        GO["go · Gin<br/>sample core :9212"]
        PHP["php · Laravel<br/>sample admin :9213"]
        RUST["rust · Axum<br/>sample edge :9214"]
        DOTNET["dotnet · ASP.NET Core<br/>bieyuan-admin :9217"]
        INFRA["cache · search · BFF · MQ<br/>shared foundation middleware"]
        ORCH["scripts/deploy.mjs<br/>local start / remote deploy orchestration"]
    end

    subgraph APP["🖥️ Application layer apps/ · multi-platform"]
        direction LR
        ADM["Vue3 admin<br/>+ Electron desktop"]
        MOB["React Native / UniApp"]
        XPL["Flutter / KMP(Kotlin+Swift)"]
    end

    subgraph BIZAI["🧠 Business AI engine services/java/enterprise · 9220-9225"]
        direction LR
        AIGW["bieyuan-ai-gateway :9220<br/>model registry · routing · token quota"]
        RAG["bieyuan-ai-rag :9221<br/>knowledge retrieval"]
        AGT["bieyuan-ai-agent :9222<br/>MCP tool orchestration"]
        BI["bieyuan-ai-bi :9223<br/>Text2SQL analytics"]
        CS["bieyuan-ai-customer :9224<br/>AI customer service"]
        MKT["bieyuan-ai-marketing :9225<br/>marketing content"]
    end

    LLM["🌐 External model provider"]

    GOV["🛡️ End-to-end governance<br/>auth · tenant isolation · masking · audit · evaluation"]

    subgraph GATE["🤖 AI test and deploy gates"]
        direction LR
        T["Contract consistency + assertion strength<br/>+ human sign-off on high risk"]
        D["Canary rollout<br/>+ automatic rollback"]
    end

    SHIP(["🚀 Production release · human sign-off"])

    SPEC ==>|"contract review"| GEN
    SPEC -.->|"contract boundary"| RAI
    GJ --> JAV
    GP --> PY
    SPEC -.->|"same contract"| NODE
    SPEC -.->|"same contract"| GO
    SPEC -.->|"same contract"| PHP
    SPEC -.->|"same contract"| RUST
    SPEC -.->|"same contract"| DOTNET
    GW --> JAV
    GW --> PY
    GW --> NODE
    GW --> GO
    GW --> PHP
    GW --> RUST
    GW --> DOTNET
    ORCH -.->|"build / start / health check"| GW
    RAI -.->|"implements services"| SVC
    RAI -.->|"implements pages"| APP
    RAI --> T
    GT --> ADM
    GT -.-> MOB
    GD --> XPL
    GK --> XPL
    SVC ==>|"REST · gateway routing"| APP
    GW --> AIGW
    GW --> RAG
    GW --> AGT
    GW --> BI
    GW --> CS
    GW --> MKT
    SPEC -.->|"OpenAPI → MCP allowlist"| AGT
    RAG -.->|"model calls"| AIGW
    AGT -.->|"model calls"| AIGW
    BI -.-> AIGW
    CS -.-> AIGW
    MKT -.-> AIGW
    AIGW ==>|"single egress"| LLM
    AGT -.->|"tool calls inside the contract"| GW
    BIZAI -.-> GOV
    RAI -.-> GOV
    GW -.-> GOV
    APP ==> T
    T --> D
    D ==> SHIP

    style SPEC fill:#eaf6e0,stroke:#27876c,stroke-width:2px,color:#27876c
    style SHIP fill:#27876c,stroke:#27876c,color:#ffffff
    style GEN fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style SVC fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style APP fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style RAI fill:#fdf6ee,stroke:#e08d3c,stroke-dasharray: 6 4
    style BIZAI fill:#eef3fd,stroke:#5b8def,stroke-dasharray: 6 4
    style GOV fill:#f3eefd,stroke:#8b5cf6,stroke-dasharray: 6 4
    style LLM fill:#f5f7fa,stroke:#9aa4b2,stroke-dasharray: 4 3
    style GATE fill:#faf6ea,stroke:#d4a855,stroke-dasharray: 6 4
```

> **Legend**: solid green = the main path (contract → generation → services/apps → gates → release); orange = the development AI engine (writes implementation inside the contract, output passes compile and gates); blue = the business AI engine (six services exposed through gateway 8080, agents may only call MCP tools listed in the contract); grey = external model providers, with all model calls egressing through ai-gateway; purple = end-to-end governance shared by both engines (gateway, development AI and business AI all constrained); gold = AI gate layer; dark green terminal = release after human sign-off. Base Java services 9200-9210, other language samples 9211-9217 and enterprise AI services 9220-9225 are all routed by gateway 8080; AI routes live in `enterprise/deploy/nacos/enterprise-routes.yaml`.

## II. Frontend-Backend Fusion

The "fusion" here is not about stuffing Java and TypeScript into one file — it happens at the **contract layer**: frontend and backend evolve independently in implementation, and are forcibly aligned on the interface boundary by one machine-readable contract.

```
Contract   spec/video/openapi/*.yaml — single source of truth, reviewed by both sides
   ↓ generate ↓
Backend    Java Spring Cloud (services/java) + Node / Python / Go / PHP / Rust / .NET services · openapi-generator produces interfaces and DTOs · Controllers implement them
Frontend   Vue3 Admin · TS clients generated into generated/clients/ts (on demand) · pages use a hand-written request layer
Clients    Electron · RN · Flutter · UniApp · KMP(Kotlin+Swift) — same field semantics, each keeps its own request adapter
```

| Aspect | Traditional | With contract fusion |
| --- | --- | --- |
| Type alignment | Each side hand-writes types and relies on discipline | Both sides generate from the same YAML — consistent by construction |
| Change propagation | Change field → notify → hand-edit → joint debugging | Change spec → regenerate → both sides fail to compile |
| Multi-platform consistency | N platforms, N definitions | Every platform generated from one spec (TS / Dart / Kotlin) |

Fusion does not erase the boundary: services still own business logic, transactions and authorization; the frontend still owns pages, interactions and state. The contract decides "what is correct"; each platform decides "how to implement it".

## III. Traditional Development vs Contract-Driven Full-Stack Development

| Dimension | Traditional | Contract-driven full-stack |
| --- | --- | --- |
| Where interfaces live | Controller code plus hand-written Swagger annotations, easy to drift | OpenAPI YAML under `spec/`, single and machine-readable |
| Alignment timing | Joint debugging, problems surface late | Aligned as soon as the contract review passes; parallel development |
| Type consistency | Hand-maintained interfaces / DTOs | Generated from one source, validated at compile time |
| Change propagation | Human communication; any miss becomes an incident | Enforced by the compiler, drift detected in CI |
| Documentation | Often out of sync with code | Docs are the contract, always in sync |
| Multi-platform consumption | Each platform hand-writes its request layer and types | One spec generates types for every platform |
| Regression risk | Surfaces at runtime | Shifted left to compile time |
| Fit | Solo projects, small teams | Multiple teams, multiple platforms, frequently evolving APIs |

Take "add a `doubanScore` field to a movie entry" as an example:

- Traditional: change the DTO → update annotations (maybe forgotten) → notify the frontend → hand-edit the interface → discover the wrong field name during joint debugging → change again → repeat for every platform.
- Contract-driven: change `spec/movie/openapi/movie.yaml` → regenerate → Java / TS fail to compile → adapt following the errors → CI verifies the generated artifacts → commit, with no joint-debugging phase.

Contract-driven is no silver bullet: it solves consistency and coordination cost on interface boundaries, not the business implementation workload. A carelessly designed contract simply generates consistent but wrong code.

## IV. Industry Practice and Case Studies

Contract-first and Spec-Driven Development (SDD) are not whiteboard concepts — leading teams at home and abroad already run them as standard production workflows.

### 4.1 Production Practice in Global Companies

Global enterprises mostly land this idea through API Contract-First and consumer-driven contract testing.

| Company | Practice |
| --- | --- |
| Cisco | In the Cisco IQ platform, OpenAPI 3.2 is defined as the absolute boundary of the system: the API docs developers see, the underlying database fields, the index layer and the data exposed to AI agents must all stay strictly consistent. |
| Netflix | When evolving APIs across teams, Netflix runs Pact-based consumer-driven contract tests in CI to continuously verify upstream and downstream contracts, avoiding heavy inter-team approval gates. |
| GitLab | Its architecture decision records require modular HTTP APIs to ship with OpenAPI specs that meet a quality baseline, and treat this as a platform governance standard. |
| Shopify | Listed in public material as a representative adopter of Spec-Driven Development (SDD) and engineering tooling, emphasizing constraints at definition time to guarantee downstream delivery reliability. |

### 4.2 Scale Adoption in Chinese Tech Companies

Major Chinese companies — especially e-commerce and core internet businesses — have made Spec-Driven Development (SDD) a standard practice for AI coding and engineering efficiency in recent years.

| Company | Practice |
| --- | --- |
| Alibaba (Tmall / Taote) | The Tmall subsidy team uses Spec-Driven plus Copilot in server-side AI coding to deliver new requirements on legacy projects directly; the Taote team treats SDD as the path where the spec is the single source of truth driving code, tests and docs generation. |
| Baidu | Uses Rules to pin down engineering scope so AI stays on track, and treats "unified environment + spec-driven + engineering tooling" as the core means for AI to write reliable code. |
| Dewu | Published a full-stack practice built on Harness + SDD + multi-repo management, exploring generating both frontend and backend specs to constrain full-stack delivery. |
| Tencent | In systems such as CodeBuddy, contracts and specs serve as underlying infrastructure, pushing standardization and automation of the development process. |
| Xiaohongshu | After AI-generated code reached 85% internally, it adapted SDD and folded it into actual workflows. |

## V. Business Domain Mapping (Douban Movie Homepage Example)

| Homepage block | Contract module | Service | Key endpoints | Domain entities | Frontend pages |
| --- | --- | --- | --- | --- | --- |
| Now playing / Coming soon / Category tabs | `spec/movie`, `spec/tv` | `bieyuan-video` (:9210) | `GET /video/type/list`, `GET /video/info/list` | `VideoType`, `VideoInfo` | UniApp `pages/index/index`, Flutter `lib/pages/home_page.dart`, RN `src/views/(tabs)/home` |
| Video detail | `spec/movie` | `bieyuan-video` (:9210) | `GET /video/info/{vodId}` | `VideoInfo` | UniApp `pages/movie/detail.vue`, Flutter `lib/pages/movie_detail_page.dart`, RN `src/views/movie` |
| Annual charts | `spec/chart` | `bieyuan-chart` (:9203) | `GET /charts/now_playing`, `GET /charts/coming_soon`, `GET /charts/annual_{year}` | `ChartPage`, `ChartEntry` | Not implemented |
| Most popular reviews | `spec/review` | `bieyuan-review` (:9205) | `GET /reviews/best` | `Review`, `Author` | Not implemented |
| Want to watch / Watched | `spec/collection` | `bieyuan-collection` (:9207) | `GET /me/collections` | `CollectionItem` | Not implemented |

> The "domain entities" column refers to Java classes in each service's `domain` package, not database tables. The video domain is backed by MySQL (`services/java/sql/by_video_demo.sql`: categories + video info + 250 demo rows, table prefix `by_`), and `bieyuan-system` uses MySQL/MyBatis too; chart / review / collection still use in-memory stores (`ConcurrentHashMap` / `CopyOnWriteArrayList`) with no business table DDL yet. All clients (UniApp / Flutter / RN) and the admin sub-app `by-demo-video-management` currently consume the `/video/*` endpoints of `bieyuan-video`; the chart / review / collection contracts and services are ready but no page consumes them yet.

### 5.1 Business AI Domain (Enterprise Edition)

| Capability | Contract module | Service | Key endpoints |
| --- | --- | --- | --- |
| Model registry and unified chat egress | `spec/enterprise/ai-gateway` | `bieyuan-ai-gateway` (:9220) | `/api/app/ai-gateway/chat`, model enable/disable, usage query |
| Knowledge base and retrieval | `spec/enterprise/ai-rag` | `bieyuan-ai-rag` (:9221) | create knowledge base, ingest documents, search |
| Agents and tools | `spec/enterprise/ai-agent` | `bieyuan-ai-agent` (:9222) | `/tools` allowlist, orchestration runs |
| Data intelligence / analytics Q&A | `spec/enterprise/ai-bi` | `bieyuan-ai-bi` (:9223) | `/query` natural-language query (read-only, allowlisted tables) |
| AI customer service | `spec/enterprise/ai-customer` | `bieyuan-ai-customer` (:9224) | sessions, tickets, human hand-off |
| Marketing content | `spec/enterprise/ai-marketing` | `bieyuan-ai-marketing` (:9225) | copy generation and review |

## VII. Contract Consumption per Platform

| Platform | How it consumes the contract |
| --- | --- |
| Spring Cloud services | `openapi-generator-maven-plugin` generates interfaces and DTOs from `spec/`; controllers implement the generated interfaces, so a contract change breaks the Java build immediately |
| Vue3 Web / Electron / UniApp | Hand-written request layer plus the generated contract clients in `generated/clients/ts` (on demand, not committed); field mapping happens in the hand-written `src/api` layer |
| React Native | Hand-writes types and the request layer (fetch / axios) against `spec/`; no extra shared TS package |
| Flutter | `openapi-generator` Dart templates output into `generated/clients/flutter` (not committed); `lib` holds the hand-written models and clients |
| Kotlin Multiplatform | Kotlin templates output into `generated/clients/kotlin` (not committed); `shared` hand-writes the network layer and models, reused by Android / iOS / Web hosts |
| Shared guardrails | `redocly` lints contracts; CI detects drift in generated artifacts and fails the pipeline on any mismatch |

## VIII. Dual-Engine Overview

**One foundation** (contract + Monorepo + multi-language services + multi-platform apps + gateway / cache / search / BFF / MQ / release gates) carries both engines, and both engines share one governance layer.

| Engine | Service | Port | Responsibility | Contract |
| --- | --- | --- | --- | --- |
| Business AI | `bieyuan-ai-gateway` | 9220 | Model registry / enablement, routing and fallback, tenant quota and token accounting | `spec/enterprise/ai-gateway` |
| Business AI | `bieyuan-ai-rag` | 9221 | Knowledge base creation, document chunking and ingestion, retrieval | `spec/enterprise/ai-rag` |
| Business AI | `bieyuan-ai-agent` | 9222 | Agent orchestration, OpenAPI→MCP, `/tools` allowlist only | `spec/enterprise/ai-agent` |
| Business AI | `bieyuan-ai-bi` | 9223 | Natural-language analytics (Text2SQL), allowlisted tables, read-only | `spec/enterprise/ai-bi` |
| Business AI | `bieyuan-ai-customer` | 9224 | AI customer service: Q&A, tickets, human hand-off | `spec/enterprise/ai-customer` |
| Business AI | `bieyuan-ai-marketing` | 9225 | Marketing copy generation, review before publishing | `spec/enterprise/ai-marketing` |
| Development AI | In-contract coding flow | — | Type sync, test drafts, compile and release gates | `spec/**` |

**Governance shared by both engines**: gateway auth, `X-User-Id` / `X-Tenant-Id` passthrough, RBAC and tenant isolation, field masking, rate limiting and circuit breaking, audit trails, evaluation gates.

> Ports do not clash with the base edition: base Java services 9200-9210, other language samples 9211-9217, enterprise AI services 9220-9225. The Python sample `bieyuan-ai-agent :9216` and the Java enterprise `bieyuan-ai-agent :9222` share a name but differ — the former is a development-side sample, the latter is the business agent.

## IX. Business AI Onboarding

### 9.1 Deployment Prerequisites

1. Unzip the enterprise bundle and start gateway / auth / system plus the business modules following the base-edition flow
2. Import `sql/base/` first, then the three `sql/enterprise/` scripts (menus, permissions and AI tables)
3. Merge `enterprise/deploy/nacos/enterprise-routes.yaml` into the Nacos gateway configuration and publish
4. Fill deployment environment variables from a copy of `enterprise/deploy/env.example.sh` (secrets are injected on the deployment host only — never committed or packaged)
5. Start the six AI services (9220-9225) and confirm every instance is online in Nacos
6. Sign in with an enterprise management role account and confirm the "AI Platform" menu is visible

### 9.2 Key Environment Variables

| Variable | Description |
| --- | --- |
| `AI_PROVIDER_ENDPOINT` / `AI_PROVIDER_API_KEY` | Model provider address and key, injected on the deployment host |
| `AI_QUOTA_TOKENS` | Per-tenant token quota, `0` means unlimited |
| `AI_GATEWAY_PORT` … `AI_MARKETING_PORT` | Ports of the six AI services, default 9220-9225 |

### 9.3 Onboarding Flow

1. **Models**: register and enable models in the admin "model gateway"; token consumption per tenant is shown in the usage tab
2. **Knowledge base**: create bases per business scope; uploaded documents are chunked and ingested, and only `status=0` bases participate in retrieval
3. **Tools**: only tools returned by `/tools` can be selected; unregistered tools cannot be called
4. **Customer service and marketing**: sensitive requests (refunds, account security) are handed off to humans automatically; marketing copy must pass review before publishing
5. **Analytics Q&A**: only allowlisted tables and read-only statements; every query is written to the audit table
6. **Evaluation**: run a baseline with the evaluation set; per-case verdicts are stored in the evaluation records table

### 9.4 Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| 401 / 403 | Gateway did not pass identity through | Check `X-User-Id` / `X-Tenant-Id` |
| 503 `AI_PROVIDER_MISSING` | No provider registered for that engine | Register and enable it in the model gateway |
| 429 | Tenant token quota exhausted | Adjust `AI_QUOTA_TOKENS` or usage |
| No retrieval results | Knowledge base disabled or not ingested | Confirm `status=0` and that content was chunked |
| Evaluation below target | Insufficient samples or prompt issues | Inspect the per-case verdicts in the evaluation records table, then add samples or revise prompts |

### 9.5 Enterprise vs Base Edition

| Capability | Source base edition | Dual-engine enterprise edition |
| --- | --- | --- |
| Contract foundation / multi-language services / multi-platform apps | ✅ | ✅ |
| Development AI (in-contract coding, test drafts, compile checks) | ✅ | ✅ (plus release gates) |
| Business AI (model gateway / RAG / MCP / customer service / analytics / marketing) | ❌ | ✅ |
| Governance and evaluation (auth, tenancy, masking, audit, evaluation gates) | ❌ | ✅ |
| Delivery support | 1 month of Q&A | 3 months of Q&A + deployment training |

> The enterprise edition adds three directories on top of the base edition: `services/java/enterprise/`, `spec/enterprise/` and `enterprise/`. The base-edition package does not include them.

### 9.6 AI Platform Capabilities (What Is Live)

The AI platform in the enterprise admin is not a chat box — it pulls AI **capability, permission and evidence** into the console at the same time; capability registration, risk tiers and audit trails are all required.

| Menu group | Pages | Capabilities |
| --- | --- | --- |
| Knowledge base | Knowledge base list / Documents / Retrieval audit | Create a base, ingest text or files, rebuild the index, soft delete; text-ingested documents can be previewed and downloaded under control without the original file; retrieval audit records the hit `docId`, citation snippets and **structured refusal reasons** |
| Data Q&A | Natural-language questions / Metric definitions / Q&A audit | Natural language → DSL → deterministic SQL, executed with a dedicated read-only account; metric definitions are maintained in the console; every question is audited |
| Agents | Agent management / Agent list / Session testing / Run records | Definition and version are separated; run records keep the intent, steps, toolchain, hit documents, model, approvals and tokens |
| Intelligent apps | MCP tools / Approval center / AI audit center | Tools are graded into **`READ` / `REVERSIBLE_WRITE` / `CRITICAL` / `BLOCKED`** tiers, declaring approval policy, allowed roles and allowed tenants; write operations require approval plus an idempotency key; `by_ai_mcp_tool` is the single authority for exposure, so unregistered means denied; the audit center aggregates, filters, exports and replays traces |

**One interaction = one traceable evidence chain** (keyed by `traceId`, from entry to result):

```
Entry request (gateway generates or passes X-Trace-Id, writes it back in the response header, forwards X-User-Id / X-Tenant-Id)
  → Agent run (agentId / sessionId / intent / steps)
  → Knowledge retrieval (kbId / question digest / hitDocIds / citations / refusedReason)
  → Model gateway (model / provider / token / latency / degradation flag)
  → MCP tool (toolName / argument digest / riskLevel / approvalStatus / idempotency key)
  → Data Q&A (DSL / SQL digest / rowCount / latency / needsReview)
  → Approval (approvalId / decision / approver / reason)
  → Written per link, aggregated into a timeline by traceId in the AI audit center
```

Four hard constraints decide whether this can run in production:

- **Masked evidence**: only digests are stored — no AK/SK, API keys, long-lived signed URLs or full text; tool arguments are kept as `args_digest`; file preview and download are proxied by the backend under authorization, so signed URLs never leave the service.
- **Refusals carry reasons**: `NO_HIT` / `FILTERED` / `LOW_RELEVANCE` / `ENGINE_ERROR` — a bare "no basis" is not acceptable.
- **Approval before writes**: approval tickets carry `trace_id` and `idempotency_key`, so approvals, rejections and rollbacks all join the same trace.
- **Costs are attributable**: per-call model audit (token / latency / degradation / rate limiting) sits alongside daily usage tables, supporting both per-trace tracing and per-tenant billing.

### 9.7 MCP Tool Governance and Legacy-System Adapters (Implemented)

Legacy HIS/ERP/CRM/EMR systems stay as they are — nothing is rewritten or migrated. Their capabilities are registered as governed tools through an **adapter → MCP tool → governance gateway** chain, so agents, Dify and external MCP clients all call through a single exit.

| Layer | What is in place |
| --- | --- |
| Tool registry | `by_ai_mcp_tool` is now the registry: `adapter_type`, `target_system`, `endpoint_ref`, input/output schema, `allowed_tenants`, `idempotent`, `timeout_ms`, `retry_times`, `rate_limit`, `status`. A tool is exposed **only when the row exists and the code implements it**; deleting the row makes calls fail with `MCP_TOOL_NOT_REGISTERED` plus a denial audit record |
| Risk tiers | Four tiers — `READ` / `REVERSIBLE_WRITE` / `CRITICAL` / `BLOCKED`. High-risk tools are rejected at construction time, write tools must declare approval, and legacy `WRITE` / `HIGH_RISK` values are mapped in code |
| Adapter layer | The REST adapter is live: tools only reference `endpoint_ref`, while addresses and host allowlists live in server-side config. Outbound calls pass scheme validation → host allowlist → cloud-metadata/link-local blocking → explicit loopback/private-network switches, otherwise failing with `MCP_TARGET_FORBIDDEN`. Read endpoints retry a bounded number of times; write endpoints never retry. Responses expose only the `data` business node |
| No direct database access | Agents and models never receive connection strings or SQL. Read-only database/middle-table access goes through parameterised `by_ai_mcp_sql_template` entries (table created, implementation in a later phase) |
| Rollback switches | `MCP_ADAPTERS_ENABLED` (fall back to direct calls), `MCP_WRITE_ENABLED` (write channel), `MCP_AUDIT_HASH_ENABLED` (audit hash chain) — flip the switch first, then roll back the jar |

Verified online on 2027-01-02: registry metadata is visible in the admin console; deleting a registry row blocks calls and restoring it recovers them; three read tools return real data through the REST adapter (including path parameters and identity passthrough); argument injection and missing identity return `MCP_ARGUMENT_INVALID` and `MCP_IDENTITY_FORBIDDEN`, all written to the audit table. The gap analysis and the seven-phase plan live in `docs/enterprise/his-erp-mcp-governance-plan.md`.

## X. Automated AI Testing

The positioning of AI testing: **use the contract as the oracle and turn test generation from manual labour into a reviewable pipeline step**. AI provides throughput, the contract provides correctness, and humans adjudicate what is uncertain.

AI-generated tests carry a "false pass" risk (high coverage with hollow assertions, oracle hallucination). The contract happens to provide exactly what AI lacks: a machine-readable, reviewed "correct answer".

**How AI splits work across four test layers**:

| Layer | AI's role | How the contract participates | What humans do |
| --- | --- | --- | --- |
| Contract | Not applicable (hand-maintained) | `redocly lint` + `oasdiff` breaking-change detection | Review contract changes |
| Backend | Generate contract-conformance tests and unit test drafts from the spec | `swagger-request-validator` validates responses against the spec | Review assertion coverage, add edge cases |
| Frontend | Generate component tests and E2E from spec + component descriptions | Contract-generated mocks share the interface definition's origin | Remove "false pass" scenarios |
| End-to-end | Generate Playwright scenarios from user stories + contracts | `operationId` and status codes as assertion anchors | Spot-check high-risk flows |

**Three quality gates**:

1. **Contract consistency** — assertions must be grounded in the spec's Schema / status codes / operationId; deviations are rejected.
2. **Assertion strength** — call-only tests without assertions, or mutation scores below the threshold (reference 0.79), are flagged as weak and must be strengthened.
3. **Human adjudication** — high-risk paths (payment, authorization, data deletion) require a named sign-off; no sign-off, no merge.

Workflow: edit `spec/` → `ai-test-generate.sh` produces drafts (under `apps/*/ai-tests/`) → `ai-test-gate.sh` filters them → humans review high-risk cases → promoted into the official test suites and run in full by CI. **Contract-driven, AI-accelerated, human-backed**.

## XI. Automated AI Deployment

AI deployment answers "dare we ship". The premise is that **AI autonomy is constrained inside explicit governance boundaries** — AI deployment without boundaries accelerates incidents, not delivery.

**The contract is the operating boundary of AI deployment**: the pipeline derives from the `spec/` diff which services need redeployment, which platforms need rebuilding, and whether breaking changes exist. A contract change is itself the starting point of the deployment plan.

**Deployment agent tiers (autonomy decreases as risk increases)**:

| Tier | What AI does | Autonomy |
| --- | --- | --- |
| Change analysis | Read the spec diff, identify affected services/clients, flag breaking changes | Fully autonomous |
| Deployment plan | Produce rollout order, canary strategy, rollback plan and impact report | Autonomous, plan requires human review |
| Execution and observation | Canary release to staging, automatic rollback when metrics breach thresholds | Bounded autonomy (within the canary window) |
| Production release | Produce release recommendation and evidence chain | Advisory only, **humans approve** |

**Four deployment gates**: contract drift (spec vs generated artifacts / runtime contract), policy compliance (OPA / Kyverno), canary thresholds (error rate / P99 / contract test pass rate), human sign-off (production release, data migration, permission changes).

Multi-platform deployment: AI decides from the contract diff "which platforms need rebuilding", generates per-platform pipeline configuration (Electron three platforms / RN Android + iOS / Flutter / UniApp), coordinates release order once artifacts are ready, and finally uses GitOps (Argo CD / Kargo) as the execution and audit layer.

## XII. Quick Start

```bash
# 1. Start infrastructure (nacos / redis; MySQL is a remote instance, address from env vars)
docker compose up -d

# 2. Install frontend dependencies (pnpm workspace; only the admin and its deps, to avoid non-npm uniapp versions)
pnpm install --filter "by-demo-main..." --filter "by-demo-video-management..."

# 3. Backend contract generation + compilation
./scripts/gen-backend.sh

# 4. Frontend and multi-platform contract generation
./scripts/gen-frontend.sh

# 5. Start the Web main app (host; split-column layout by default)
pnpm dev:m     # or pnpm dev:all to start host and sub app together
```

> The enterprise edition additionally imports the `sql/enterprise/` scripts, merges the Nacos routes and starts the six AI services (9220-9225); see section IX "Business AI Onboarding" for the full flow.

Database connections are injected through environment variables (`MYSQL_HOST / MYSQL_PORT / MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD`); addresses and passwords are never committed — configure them in a local `.env`. Run `ry_20261117.sql` to initialize the RuoYi system tables, and `by_video_demo.sql` for the video-management demo data.

### Local Development Notes (Windows)

- Prerequisites: Maven 3.8+, JDK 17, Nacos (standalone 8848), Redis (6379).
- PowerShell 5 caveat: quote `-D` JVM/Maven arguments; `&&` is not supported.
- Auth and user management use MySQL/MyBatis: `bieyuan-system` exposes RuoYi-style users / roles / menus / departments / posts / dictionaries / parameters / notices / logs / online users, and `bieyuan-auth` calls system through the Feign `RemoteUserService`; captcha and tokens live in Redis; the administrator account is created when initializing the database, and its password is set by you and never published here.
- Re-run `mvn package` and restart after changing gateway routes (the jar packages the old configuration).

### Frontend Layout and Theme

- **Layout modes** (`layoutMode` in `packages/by-core/config/theme.ts`): `column` (default), `vertical`, `horizontal`, `comprehensive`, `fall`.
- **Theme presets** (`themePreset`): `default`, `plain`; the tech theme has been removed — code and styles must not reference the `technology` skin.
- **Dark mode**: enabled by default (`enableDarkMode: true`), controlled by the settings drawer switch and `by-dim-mode`; `useDarkMode` maintains the `dark` class on `html`, styles live in `packages/by-ui/styles/dark.scss`. All clients (RN / Flutter / UniApp / KMP(Kotlin+Swift)) persist dark mode and language switches. Do not assume `--el-color-white` is white when writing styles (it is a dark colour in dark mode).
- **Language switch**: `by-locale-switch` only updates the store and i18n locale without a page reload; messages live in `packages/by-core/i18n/*.json`.

### One-Click Deploy and Local Services (scripts/deploy.mjs)

The single entry point `scripts/deploy.mjs` handles **starting backends locally** (`dev:be:*`) and **remote deployment** (`ship:fe:*` / `ship:be:*`) for Java / Node / Python / Go / PHP / Rust / .NET services. Mode and segment are parsed from pnpm's `npm_lifecycle_event` (the script name such as `ship:fe:prod`): `dev:` starts services locally, `ship:` deploys (an explicit `fe|be|all` is also accepted).

**Backend commands must pass a language argument** (`java` / `node` / `python` / `go` / `php` / `rust` / `dotnet`; environment and language order does not matter). Omitting the language or passing `all` fails; `all` only keeps the frontend/backend mixed-segment meaning of `fe|be|all`:

```bash
# ── Start backends locally (language argument required) ──
pnpm dev:be:dev java                        # local dev environment: local Redis/Nacos + all Java services
pnpm dev:be:dev java system auth gateway    # only the three Java core services
pnpm dev:be:dev node                        # only Node services (python / go / php / rust / dotnet likewise)
pnpm dev:be:test java                       # local Java services against the test env nacos/redis
pnpm dev:be:prod java                       # local Java services against the prod env nacos/redis

# ── Deploy backends (language + optional service names) ──
pnpm ship:be:prod java                      # all Java services in production
pnpm ship:be:prod java system               # only system under the java language
pnpm ship:be:prod java gateway auth         # only gateway/auth under the java language
pnpm ship:be:prod node                      # deploy Node services in production
node scripts/deploy.mjs java prod           # equivalent direct call (java prod / prod java both work)

# ── Deploy frontends (fe, no language argument) ──
pnpm ship:fe:prod                           # all frontends (by-demo-main + video-management, sub app first)
pnpm ship:fe:prod by-demo-main              # only the host frontend

# ── Skip the build (artifacts already present, deploys in seconds) ──
$env:SKIP_BUILD='1'; pnpm ship:be:prod java system    # PowerShell
SKIP_BUILD=1 pnpm ship:fe:prod by-demo-main           # bash
```

- **Language configuration**: `dev:be:*` / `ship:be:*` in `package.json` stay generic (no language) and receive it at call time, so switching backend language is just a parameter change. New non-Java services are declared in `serviceDefs` of `deploy/bt/deploy.config.js` with type, directory, port, build/start/upload (template in `deploy.config.example.js`, directory convention `services/<language>/<service>/`).

**Supported languages and ports**:

| Language | Directory | Stack | Sample ports |
| --- | --- | --- | --- |
| `java` | `services/java/` | Spring Boot 3.2.10 + Spring Cloud Alibaba (JDK 17) | gateway 8080, auth 9200, system 9206, chart 9203, review 9205, collection 9207, video 9210 |
| `node` | `services/node/` | NestJS | sample `web` 9211 |
| `python` | `services/python/` | uv workspace (Django + DRF / FastAPI) | `bieyuan-report` 9210, `bieyuan-ai-agent` 9216 |
| `go` | `services/go/` | Gin | sample `core` 9212 |
| `php` | `services/php/` | Laravel (not ThinkPHP) | sample `admin` 9213 |
| `rust` | `services/rust/` | Axum (high-performance / edge services only, not regular CRUD admin) | sample `edge` 9214 |
| `dotnet` | `services/dotnet/` | ASP.NET Core (.NET 8) | `bieyuan-admin` 9217 |

Current status: Java runs the full microservice set; Python has `bieyuan-report`, `bieyuan-ai-agent` and `shared/bieyuan_contract` (pure Python shared contract models); Node / Go / PHP / Rust / .NET directories are reserved skeletons that join once declared in `serviceDefs`.

- **Mode detection**: script names starting with `dev:` run services locally; `ship:` means deploy. The segment is parsed from `:fe` / `:be` in the script name (bare `node scripts/deploy.mjs` defaults to `be`, and an explicit `fe|be|all` is also accepted; `all` may mix frontend and backend targets). In dev mode the environment name `dev` (or `local`) means **local development** (local Redis/Nacos + local services), while `test`/`prod` connect to that remote environment's nacos/redis.
- **Parameter order**: environment and language can come in any order (`java prod` equals `prod java`); backend commands may append service names to narrow the scope; frontend targets are app names (`by-demo-main` / `by-demo-video-management`).
- **Configuration**: `deploy/bt/deploy.config.js` (gitignored, template in `deploy.config.example.js`). Each environment configures connection and deployment parameters (server credentials, database, Nacos / Redis, JVM memory); credentials exist only locally and on the deployment host; `serviceDefs` declares non-Java services; frontend sites are configured in the `apps` block (build command / artifact directory / remote directory / domain). **The desktop app (bieyuan-electron) and mobile apps do not deploy via ship.** Nacos / Redis of the remote environment must be reachable from the deployment host.
- **Automated flow**: backend = build per language (Java runs `mvn -f services/java/pom.xml`, others run `serviceDefs.build`) → collect artifacts (Java jars into `jars/`, others packed as `artifacts/<service>.tgz`) → SSH upload → generate env remotely (credentials injected, never committed) → start (with PID files, logs and port readiness waits) → per-port health checks; frontend = local build → pack and upload → extract into the site directory → (when a domain is configured) generate the site reverse-proxy configuration.
- **Note**: `pnpm deploy` is a reserved pnpm command and cannot be used; the deploy command is `pnpm ship`.
- **Service management**: services run as `nohup` processes with logs and PIDs under the deployment directory (`logs/`, `pids/`); they are not registered in the server panel's "Java Project" entry, to avoid conflicting with the script's kill/restart logic.
- **Resource warning**: on machines with modest memory, running Nacos + all Java services + MySQL can hit the limit (login timeouts / HTTP 500 / `Connection refused`); stop non-core services to free memory when needed.

### Manual Server Deployment (Fallback, Java Services)

Upload `deploy.sh` and `jars/` from `deploy/bt/` to the server deployment directory (e.g. `~/bieyuan-deploy`), and create `env.sh` in the same directory (mirroring what `deploy.mjs` generates: database settings, `NACOS_ADDR`, etc.); non-Java services are packed and managed by the `deploy-multi.sh` that `deploy.mjs` generates:

```bash
cd ~/bieyuan-deploy
chmod +x deploy.sh && chmod 600 env.sh
./deploy.sh                       # all Java services
./deploy.sh gateway auth system   # selected Java services only
```

Server prerequisites: JDK 17, Nacos (standalone), Redis, MySQL; prepare the matching runtime per language for non-Java services (Node / Python / PHP / .NET 8 ASP.NET Core Runtime, etc. — Go / Rust only need the compiled artifacts).

### Frontend Deployment (Same-Origin Static Site)

The frontend uses a "same-origin static site + `/prod-api/` reverse proxy" setup to avoid CORS:

```bash
pnpm --filter by-demo-main build:pro   # main app artifacts in dist/by-demo-main/
```

**Deployment layout**:

| Item | Value |
| --- | --- |
| Site | Primary domain + `www` subdomain (301 normalized) |
| Site root | Pure static; upload everything from `dist/by-demo-main/` |
| Artifact asset prefix | `/by-demo-main/` (wujie micro-frontend convention; build base is fixed to `/{appName}/`, do not change) |
| API reverse proxy | `/prod-api/` → gateway `127.0.0.1:8080` (trailing slash strips the prefix) |
| WebSocket | `/prod-api/ws/` → gateway `/ws/` (Upgrade headers) |
| history fallback | `try_files $uri $uri/ /index.html` |
| Sub app | `by-demo-video-management` under `/by-demo-video-management/`, same domain, direct access |

**Environment URLs**: edit `VITE_APP_BY_BASE_API` in `apps/bieyuan-admin/by-demo-main/.env.production` and rebuild (the runtime `preload.js` / `window.g` config has been removed; the gateway address comes from environment variables).

**Site configuration notes**:

- The static site and reverse-proxy configuration are generated by `scripts/deploy.mjs` from the `domain` field in `deploy.config.js`, uploaded and applied by reloading the site
- ⚠️ If the server panel ships a `\.js$` cache rule, the `/by-demo-main/` mapping must use `location ^~` to raise priority, otherwise JS requests 404 into the HTML fallback and trigger MIME errors
- ⚠️ PWA is disabled (`packages/by-core/config/build.ts` `enablePwa: false`): Service Workers cannot register over http, and because vite.config does not forward `enablePwa` to the VitePWA plugin, the bare `virtual:pwa-register` import breaks in production

**Security notes**:

- `deploy.config.js`, `env.sh`, `jars/`, `artifacts/` and `bieyuan-deploy.zip` are gitignored — never commit them
- Replace the server SSH password, database password and model provider keys before open-sourcing
- Frontend production API address: change `VITE_APP_BY_BASE_API` in each app's `.env.production` to point at the gateway and rebuild

## XIII. Legend

### 13.1 Symbols

| Symbol | Meaning | Description |
| --- | --- | --- |
| ✅ | Hand-edited | Maintained by developers: business controllers/services, page components, deployment config — safe to modify |
| ❌ | Generated | Generated from `spec/`; never edit (`src/api/`, `generated/clients/`, `lib/api/`) — regeneration overwrites it |
| ★ | New module | Contract modules or services added on top of the RuoYi base, e.g. video / chart / review / collection |
| 🤖 | AI generated / AI gate | AI-generated test drafts and deployment plans, plus AI test quality gates and deployment gates |
| ⚠️ | Risk warning | Configurations that commonly break builds or deployments, e.g. a server panel's `\.js$` cache rule, PWA disabled |
| 📜 | Contract layer | OpenAPI YAML under `spec/`, the single source of truth, reviewed by both sides |
| ☕ | Service layer | Multi-language backends under `services/`, all routed through gateway 8080 |
| 🧠 | Business AI | The six enterprise AI services (9220-9225): model gateway, RAG, agent, analytics, customer service, marketing |
| 🛡️ | Governance | Auth, tenant isolation, masking, audit and evaluation shared by both engines |
| 🖥️ | Application layer | Multi-platform apps under `apps/` (Web / Electron / RN / Flutter / UniApp / KMP(Kotlin+Swift)) |

### 13.2 Architecture Diagram Legend

| Element | Meaning |
| --- | --- |
| Solid green arrow | Main path: contract → generation → services / apps → gates → release |
| Dashed arrow | Same-source reference, e.g. Node / Go / PHP / Rust / .NET consuming the same contract directly |
| Dashed group box | Layer boundary: generation, service, application, gate layers |
| Gold group box | AI test and deployment gate layer, autonomy decreasing as risk rises |
| Orange group box | Development AI engine: implements inside the contract, output passes compile and gates |
| Blue group box | Business AI engine: one model gateway egress plus five business AI services |
| Grey node | External model providers: every model call egresses through ai-gateway |
| Purple node | End-to-end governance: auth, tenancy, masking, audit and evaluation shared by both engines |
| Dark green terminal | Production release after human sign-off |

### 13.3 Directory and Documentation Conventions

| Convention | Description |
| --- | --- |
| Contract path | `spec/{module}/openapi/*.yaml`, split by business module and reviewed by both sides |
| Service directory | `services/<language>/<service>/`, language is one of `java / node / python / go / php / rust / dotnet` |
| Port plan | Gateway 8080; Java business services in the 9200-9210 range; other language samples in 9211-9217; enterprise AI services in 9220-9225 |
| Deploy entry | `pnpm ship:fe:*` deploys frontends, `pnpm ship:be:* <language> [service]` deploys backends; desktop and mobile apps do not use ship |
| Change flow | Edit `spec/` → regenerate → compile-time errors → adapt → CI verifies generated-artifact drift |

> The legend stays in sync with the document structure: the same symbol means the same thing in the README, the directory tree and the architecture diagram; new symbols must also be added to this section and to [Introduction / Legend](/en/introduction.html#legend).

---

> **Base attribution**: The frontend is built on the open-source **RuoYi** framework, and the microservice base is likewise derived from the open-source **RuoYi** project, following its original license (see the official site/repository LICENSE for details). Thanks to the original authors. This project rebuilds it into a contract-driven architecture; copyright of the differences from the original project belongs to this project.
