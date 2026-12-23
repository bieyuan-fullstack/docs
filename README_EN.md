<p align="center">
  <a href="./README.md">简体中文</a> · <a href="./README_EN.md">English</a>
</p>

<p align="center">
  <img alt="bieyuan logo" src="https://www.bieyuan.cc/logo.svg" width="160">
</p>

<h1 align="center">Bieyuan · Contract-Driven Full-Stack Delivery for Multi-Language, Multi-Platform Monorepos</h1>

<h3 align="center">One leaf reveals its source; one contract seals its bond</h3>
<h3 align="center">As grass buds break the soil, living waters flow</h3>

> A multi-platform movie platform with **OpenAPI contracts as the single source of truth**; the business example aligns with the Douban Movie homepage.
>
> **Bie** (bié) in ancient times was the tally of a contract — a document written in the center and split apart so each party held half; joined together, they proved trust. The name means "one contract, split across platforms, verified by fulfillment". English name **Bieyuan Full-Stack Architecture**, code prefix `bieyuan_`.

## I. Core Idea

The OpenAPI YAML files under `spec/` are the single source of truth. Interface types and client code for the backend, frontend and every client (Web, Electron, React Native, Flutter, UniApp, KMP) are all generated from the contract. Humans maintain only the contract and the business implementation — no hand-written interface types, no manual frontend/backend syncing.

```
spec/{module}/openapi/*.yaml
  → openapi-generator (service layer)
  + orval / dart / kotlin generation (frontend and multi-platform)
  → compile-time type validation
```

## Architecture Diagram

```mermaid
flowchart TB
    SPEC{{"📜 Contract layer spec/<br/>OpenAPI YAML · single source of truth · hand-maintained"}}

    subgraph GEN["⚙️ Contract generation layer"]
        direction LR
        GJ["openapi-generator<br/>Java interfaces + DTO"]
        GP["bieyuan-contract<br/>Python shared contract models"]
        GT["orval<br/>vue-query + TS types"]
        GD["Dart templates<br/>Flutter client"]
        GK["Kotlin templates<br/>KMP shared layer"]
    end

    subgraph SVC["☕ Service layer services/ · multi-language backends"]
        direction LR
        GW["bieyuan-gateway<br/>:8080 unified routing"]
        JAV["java · Spring Cloud<br/>auth :9200 / system :9206<br/>movie :9202 / tv :9204 / chart :9203<br/>review :9205 / collection :9207"]
        PY["python · uv workspace<br/>Django + DRF / FastAPI<br/>bieyuan-report :9210 / ai-agent :9216"]
        NODE["node · NestJS<br/>sample web :9211"]
        GO["go · Gin<br/>sample core :9212"]
        PHP["php · Laravel<br/>sample admin :9213"]
        RUST["rust · Axum<br/>sample edge :9214"]
        DOTNET["dotnet · ASP.NET Core<br/>bieyuan-admin :9217"]
        ORCH["scripts/deploy.mjs<br/>local start / remote deploy orchestration"]
    end

    subgraph APP["🖥️ Application layer apps/ · multi-platform"]
        direction LR
        ADM["Vue3 admin<br/>+ Electron desktop"]
        MOB["React Native / UniApp"]
        XPL["Flutter / KMP"]
    end

    subgraph GATE["🤖 AI test and deploy gates"]
        direction LR
        T["Contract consistency + assertion strength<br/>+ human sign-off on high risk"]
        D["Canary rollout<br/>+ automatic rollback"]
    end

    SHIP(["🚀 Production release · human sign-off"])

    SPEC ==>|"contract review"| GEN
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
    GT --> ADM
    GT -.-> MOB
    GD --> XPL
    GK --> XPL
    SVC ==>|"REST · gateway routing"| APP
    APP ==> T
    T --> D
    D ==> SHIP

    style SPEC fill:#eaf6e0,stroke:#27876c,stroke-width:2px,color:#27876c
    style SHIP fill:#27876c,stroke:#27876c,color:#ffffff
    style GEN fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style SVC fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style APP fill:#f6faf2,stroke:#75b96a,stroke-dasharray: 6 4
    style GATE fill:#faf6ea,stroke:#d4a855,stroke-dasharray: 6 4
```

> **Legend**: solid green = the main path (contract → generation → services/apps → gates → release); dashed groups = layer boundaries; gold = AI gate layer; dark green terminal = release after human sign-off. All multi-language backends are routed by the gateway on 8080; Java / Python / Node / Go / PHP / Rust / .NET share one contract, and local startup plus remote deployment are orchestrated by `scripts/deploy.mjs`.

## II. Frontend-Backend Fusion

The "fusion" here is not about stuffing Java and TypeScript into one file — it happens at the **contract layer**: frontend and backend evolve independently in implementation, and are forcibly aligned on the interface boundary by one machine-readable contract.

```
Contract   spec/{module}/openapi/*.yaml — single source of truth, reviewed by both sides
   ↓ generate ↓
Backend    Spring Cloud services · openapi-generator produces interfaces and DTOs · Controllers implement them
Frontend   Vue3 Admin · orval generates vue-query clients · pages consume composables
Clients    Electron · RN · Flutter · UniApp · KMP — sharing the same contract types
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
| Now playing / Coming soon | `spec/chart` | `bieyuan-chart` | `GET /charts/now_playing`, `GET /charts/coming_soon` | `ChartPage`, `ChartEntry` | UniApp `pages/index/index`, Flutter `lib/pages/home_page.dart` |
| Popular movies (category tabs) | `spec/movie` | `bieyuan-movie` | `GET /movies?category=&region=&sort=` | `Movie`, `PagedMovies`, `Rating` | Detail: UniApp `pages/movie/detail.vue`, Flutter `lib/pages/movie_detail_page.dart`; list page not implemented |
| Popular TV series (category tabs) | `spec/tv` | `bieyuan-tv` | `GET /tv?category=&sort=` | `TvSeries` | Not implemented |
| Most popular reviews | `spec/review` | `bieyuan-review` | `GET /reviews/best` | `Review`, `Author` | Not implemented |
| Annual charts | `spec/chart` | `bieyuan-chart` | `GET /charts/annual_{year}` | `ChartPage`, `ChartEntry` | UniApp `pages/chart/list`, Flutter `lib/pages/chart_page.dart` |
| Want to watch / Watched | `spec/collection` | `bieyuan-collection` | `GET /me/collections?status=` | `CollectionItem` | Not implemented |

> The "domain entities" column refers to Java classes in each service's `domain` package, not database tables: business services currently use in-memory stores (`ConcurrentHashMap` / `CopyOnWriteArrayList` / hard-coded seed data), `services/java/sql/` only contains RuoYi system tables, and **there is no business table DDL yet**. The Vue admin (`apps/bieyuan_admin`) only ships system management pages; movie business UI lives in UniApp and Flutter; React Native only has the request layer (`src/api`) with no pages.

## VI. Core Directory Structure

```
apps/                                          ✅ Independently runnable apps
├── bieyuan_admin/                             Vue3 + Vite admin
│   ├── by-demo-main/                          Main app (host)
│   └── by-demo-member-management/             Sub app (micro-frontend)
├── bieyuan_desktop/                           Electron desktop (reuses admin pages)
├── bieyuan_reactNative/                       React Native (Expo)
├── bieyuan_flutter/                           Flutter (lib/api generated from Dart templates)
├── bieyuan_uniapp/                            UniApp cross-platform (incl. legacy-wechat mini program)
└── bieyuan_kmp/                               Kotlin Multiplatform (androidApp / iosApp / shared)

services/                                      ✅ Multi-language backends
├── java/                                      Spring Cloud services (bieyuan-Cloud layout, pure Boot 3)
│   ├── bieyuan-gateway/                       Gateway 8080: route prefixes aligned with each contract's servers.url
│   ├── bieyuan-auth/                          Auth 9200 (/login /captchaImage /getInfo /getRouters, RuoYi style)
│   ├── bieyuan-api/                           Feign remote interfaces
│   ├── bieyuan-common/                        Shared responses / utilities
│   ├── bieyuan-modules/
│   │   ├── bieyuan-system/                    Users / roles / menus
│   │   ├── bieyuan-gen/  bieyuan-job/  bieyuan-file/
│   │   └── bieyuan-movie/  bieyuan-review/  bieyuan-chart/  bieyuan-tv/  bieyuan-collection/
│   ├── bieyuan-visual/
│   └── sql/
├── python/                                    Python backends (uv workspace, Python 3.15)
│   ├── pyproject.toml                         uv workspace root (dependencies and members)
│   ├── shared/bieyuan_contract/               Pure Python shared contract models and validators
│   ├── bieyuan-report/                        Django + DRF reporting backend (config/settings, core, apps, tests)
│   └── bieyuan-ai-agent/                      FastAPI AI agent (app/main.py, app/api, app/core, tests)
├── go/                                        Go backend (reserved)
├── node/                                      Node backend (reserved)
├── php/                                       PHP backend (reserved)
├── rust/                                      Rust backend (reserved)
└── dotnet/                                    .NET backend (reserved)
```

> ✅ hand-maintained　❌ generated from contracts (do not edit)　🤖 AI generated / gates　★ new module

## VII. Contract Consumption per Platform

| Platform | How it consumes the contract |
| --- | --- |
| Spring Cloud services | `openapi-generator-maven-plugin` generates interfaces and DTOs from `spec/`; controllers implement the generated interfaces, so a contract change breaks the Java build immediately |
| Vue3 Web / Electron / UniApp | `orval` generates `vue-query` composables and TS types into the shared `packages/contract` package |
| React Native | Depends directly on the TS types from `@bieyuan/contract`; request layer is custom (fetch / axios) |
| Flutter | `openapi-generator` Dart templates generate models and clients from the same `spec/` into `lib/api/` |
| Kotlin Multiplatform | Kotlin templates generate the shared network layer into `shared/commonMain`, reused by Android/iOS hosts |
| Shared guardrails | `redocly` lints contracts; CI detects drift in generated artifacts and fails the pipeline on any mismatch |

## VIII. Automated AI Testing

The positioning of AI testing: **use the contract as the oracle and turn test generation from manual labour into a reviewable pipeline step**. AI provides throughput, the contract provides correctness, and humans adjudicate what is uncertain.

AI-generated tests carry a "false pass" risk (high coverage with hollow assertions, oracle hallucination). The contract happens to provide exactly what AI lacks: a machine-readable, reviewed "correct answer".

**How AI splits work across four test layers**:

| Layer | AI's role | How the contract participates | What humans do |
| --- | --- | --- | --- |
| Contract | Not applicable (hand-maintained) | `redocly lint` + `oasdiff` breaking-change detection | Review contract changes |
| Backend | Generate contract-conformance tests and unit test drafts from the spec | `swagger-request-validator` validates responses against the spec | Review assertion coverage, add edge cases |
| Frontend | Generate component tests and E2E from spec + component descriptions | MSW mocks generated by orval share the contract source | Remove "false pass" scenarios |
| End-to-end | Generate Playwright scenarios from user stories + contracts | `operationId` and status codes as assertion anchors | Spot-check high-risk flows |

**Three quality gates**:

1. **Contract consistency** — assertions must be grounded in the spec's Schema / status codes / operationId; deviations are rejected.
2. **Assertion strength** — call-only tests without assertions, or mutation scores below the threshold (reference 0.79), are flagged as weak and must be strengthened.
3. **Human adjudication** — high-risk paths (payment, authorization, data deletion) require a named sign-off; no sign-off, no merge.

Workflow: edit `spec/` → `ai-test-generate.sh` produces drafts (under `apps/*/ai-tests/`) → `ai-test-gate.sh` filters them → humans review high-risk cases → promoted into the official test suites and run in full by CI. **Contract-driven, AI-accelerated, human-backed**.

## IX. Automated AI Deployment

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

## X. Quick Start

```bash
# 1. Start infrastructure (nacos / redis; MySQL is a remote instance, address from env vars)
docker compose up -d

# 2. Install frontend dependencies (pnpm workspace)
pnpm install --filter "BieYuan-admin" --filter "@BieYuan/contract" --filter "@BieYuan/ui"

# 3. Backend contract generation + compilation
./scripts/gen-services.sh

# 4. Frontend and multi-platform contract generation
./scripts/gen-frontend.sh

# 5. Start the Web main app
pnpm --filter BieYuan-admin dev
```

Database connections are injected through environment variables (`MYSQL_HOST / MYSQL_PORT / MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD`); addresses and passwords are never committed — configure them in a local `.env`. Run `ry.sql` to initialize the schema (the full RuoYi `sys_*` table set).

### Local Development Notes (Windows)

- Prerequisites: Maven 3.8+, JDK 17, Nacos (standalone 8848), Redis (6379).
- PowerShell 5 caveat: quote `-D` JVM/Maven arguments; `&&` is not supported.
- Re-run `mvn package` and restart after changing gateway routes (the jar packages the old configuration).

### One-Click Deploy and Local Services (scripts/deploy.mjs)

The single entry point `scripts/deploy.mjs` handles **starting backends locally** (`dev:be:*`) and **remote deployment** (`ship:fe:*` / `ship:be:*`). The deploy target segment (fe/be) is parsed from pnpm's `npm_lifecycle_event` (i.e. the script name such as `ship:fe:prod`), so the command only passes the environment name:

```bash
# ── Start backends locally (connect to the matching env's nacos/redis, run local jars) ──
pnpm dev:be:dev        # local dev environment: local Redis/Nacos + local jars (no remote)
pnpm dev:be:test
pnpm dev:be:prod

# ── Deploy backends (be) ──
pnpm ship:be:dev       # all 11 backend services in the dev environment
pnpm ship:be:test
pnpm ship:be:prod      # all backends in production
pnpm ship:be:prod system        # only system in production
pnpm ship:be:prod gateway auth  # selected services in production

# ── Deploy frontends (fe) ──
pnpm ship:fe:prod                   # all frontends (by-demo-main + member, sub app first)
pnpm ship:fe:prod by-demo-main      # only the host frontend

# ── Skip the build (artifacts already present, deploys in seconds) ──
$env:SKIP_BUILD='1'; pnpm ship:be:prod system    # PowerShell
SKIP_BUILD=1 pnpm ship:fe:prod by-demo-main      # bash
```

- **Mode detection**: script names starting with `dev:` run services locally; `ship:` means deploy. The segment is parsed from `:fe` / `:be` in the script name (bare `node scripts/deploy.mjs` defaults to `be`, and an explicit `fe|be|all` is also accepted; `all` may mix frontend and backend targets). In dev mode the environment name `dev` (or `local`) means **local development** (local Redis/Nacos + local jars), while `test`/`prod` connect to that remote environment's nacos/redis.
- **Environment argument**: trailing `dev/test/prod`; defaults to prod. With targets, only those targets deploy; without targets, the whole segment deploys. Backend targets are service names (gateway/auth/system/movie/tv/chart/review/collection/file/job/gen); frontend targets are app names (`by-demo-main` / `by-demo-member-management`).
- **Configuration**: `deploy/bt/deploy.config.js` (gitignored, template in `deploy.config.example.js`). Each environment configures server IP / SSH password / deploy directory / database / Nacos / Redis / JVM memory; frontend sites are configured in the `apps` block (build command / artifact directory / remote directory / domain). **The desktop app (bieyuan_desktop) and mobile apps do not deploy via ship.** Fill nacos/redis with the server's public IP (local dev:be:prod connects directly, so open ports 8848/6379).
- **Automated flow**: backend = Maven build → collect jars → SSH upload (password mode uses plink/pscp, requiring PuTTY; with an SSH key it uses native ssh/scp) → generate `env.sh` remotely (credentials injected, never committed) → restart → per-port health checks; frontend = local build → tar and upload → extract → (when a domain is configured) generate and upload the static site nginx conf, then enable and reload it in BT panel.
- **Note**: `pnpm deploy` is a reserved pnpm command and cannot be used; the deploy command is `pnpm ship`.
- **Service management**: services run as `nohup` processes and are **not registered in the BT panel's "Java Project" panel** (to avoid conflicting with the script's kill/restart logic). Check status on the server with `jps -l | grep bieyuan` or `ss -tlnp | grep 8080`; logs live in `logs/<service>.log` under the remote deploy directory.

### Manual Server Deployment (Fallback)

Upload `deploy.sh` and `jars/` from `deploy/bt/` to the server (e.g. `/www/wwwroot/bieyuan-deploy`), and create `env.sh` in the same directory (mirroring what `deploy.mjs` generates: `MYSQL_HOST/PORT/NAME/USER/PASSWORD`, `NACOS_ADDR`, etc.):

```bash
cd /www/wwwroot/bieyuan-deploy
chmod +x deploy.sh && chmod 600 env.sh
./deploy.sh                       # all services
./deploy.sh gateway auth system   # selected services only
```

Server prerequisites: JDK 17, Nacos (standalone), Redis, MySQL.

### Frontend Deployment (BT Static Site)

The frontend uses a "same-origin static site + `/prod-api/` reverse proxy" setup to avoid CORS; the main app is deployed on `www.bieyuan.cc`:

```bash
pnpm --filter by-demo-main build:pro   # main app artifacts in dist/by-demo-main/
```

**Deployment layout** (option A):

| Item | Value |
| --- | --- |
| Site domains | `bieyuan.cc` (301 → www) + `www.bieyuan.cc` |
| BT site root | `/www/wwwroot/www.bieyuan.cc/` (pure static; upload everything from `dist/by-demo-main/`) |
| Artifact asset prefix | `/by-demo-main/` (wujie micro-frontend convention; build base is fixed to `/{appName}/`, do not change) |
| API reverse proxy | `location /prod-api/` → `http://127.0.0.1:8080/` (gateway, trailing slash strips the prefix) |
| WebSocket | `location /prod-api/ws/` → `http://127.0.0.1:8080/ws/` (Upgrade headers) |
| history fallback | `location / { try_files $uri $uri/ /index.html; }` |
| Sub app (not deployed) | Future home: `/by-demo-member-management/`, same domain, direct access |

**Environment URLs**: edit `apps/bieyuan_admin/by-demo-main/.env.production` and rebuild (four values such as `VITE_APP_BASE_URL=http://www.bieyuan.cc/prod-api`). During the build, `createConfig` in `packages/by-build` generates `preload.js` automatically (base64 into `window.g`) — **never hand-edit the generated preload.js**.

**Where the nginx configuration lives**:

- Site main config: the vhost config generated by the BT panel (server_name keeps only `www.bieyuan.cc`)
- The nginx conf is generated by `scripts/deploy.mjs` from the `domain` field in `deploy/bt/deploy.config.js` and uploaded (static site + `/prod-api/` proxy to gateway 8080); enable it in the BT vhost directory
- ⚠️ The BT default regex `\.js$` cache rule hijacks static assets; the `/by-demo-main/` mapping must use `location ^~` to raise priority, otherwise JS requests 404 into the HTML fallback and trigger MIME errors
- ⚠️ PWA is disabled (`packages/by-core/config/build.ts` `enablePwa: false`): Service Workers cannot register over http, and because vite.config does not forward `enablePwa` to the VitePWA plugin, the bare `virtual:pwa-register` import breaks in production

**Security notes**:

- `deploy.config.js`, `env.sh`, `jars/` and `bieyuan-deploy.zip` are gitignored — never commit them
- Replace the server SSH password and database password before open-sourcing
- Frontend production API address: change the base64-encoded baseURL in `public/preload.js` to point at the gateway

## XI. Legend

### 11.1 Symbols

| Symbol | Meaning | Description |
| --- | --- | --- |
| ✅ | Hand-edited | Maintained by developers: business controllers/services, page components, deployment config — safe to modify |
| ❌ | Generated | Generated from `spec/`; never edit (`src/api/`, `packages/contract/`, `lib/api/`) — regeneration overwrites it |
| ★ | New module | Contract modules or services added on top of the RuoYi base, e.g. movie / tv / chart / review / collection |
| 🤖 | AI generated / AI gate | AI-generated test drafts and deployment plans, plus AI test quality gates and deployment gates |
| ⚠️ | Risk warning | Configurations that commonly break builds or deployments, e.g. the BT `\.js$` cache rule, PWA disabled |
| 📜 | Contract layer | OpenAPI YAML under `spec/`, the single source of truth, reviewed by both sides |
| ☕ | Service layer | Multi-language backends under `services/`, all routed through gateway 8080 |
| 🖥️ | Application layer | Multi-platform apps under `apps/` (Web / Electron / RN / Flutter / UniApp / KMP) |

### 11.2 Architecture Diagram Legend

| Element | Meaning |
| --- | --- |
| Solid green arrow | Main path: contract → generation → services / apps → gates → release |
| Dashed arrow | Same-source reference, e.g. Node / Go / PHP / Rust / .NET consuming the same contract directly |
| Dashed group box | Layer boundary: generation, service, application, gate layers |
| Gold group box | AI test and deployment gate layer, autonomy decreasing as risk rises |
| Dark green terminal | Production release after human sign-off |

### 11.3 Directory and Documentation Conventions

| Convention | Description |
| --- | --- |
| Contract path | `spec/{module}/openapi/*.yaml`, split by business module and reviewed by both sides |
| Service directory | `services/<language>/<service>/`, language is one of `java / node / python / go / php / rust / dotnet` |
| Port plan | Gateway 8080; Java business services use 9200-9209; other language samples use 9210-9217 |
| Deploy entry | `pnpm ship:fe:*` deploys frontends, `pnpm ship:be:*` deploys backends; desktop and mobile apps do not use ship |
| Change flow | Edit `spec/` → regenerate → compile-time errors → adapt → CI verifies generated-artifact drift |

> The legend stays in sync with the document structure: the same symbol means the same thing in the README, the directory tree and the architecture diagram; new symbols must also be added to this section and to [Introduction / Legend](/en/introduction.html#legend).

---

> **Base attribution**: The frontend is built on the open-source **RuoYi** framework, and the microservice base is likewise derived from the open-source **RuoYi** project, following its original license (see the official site/repository LICENSE for details). Thanks to the original authors. This project rebuilds it into a contract-driven architecture; copyright of the differences from the original project belongs to this project.
