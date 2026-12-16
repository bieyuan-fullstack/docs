# Introduction %{#introduction}%

<MasteringPiniaLink
  href="https://play.gumlet.io/embed/6938e0277aaaf18e07cbd40b"
  mp-link="https://www.bilibili.com/video/BV1bD2UBiEMS/"
  title="Watch Video Introduction"
/>

**BieYuan Full-Stack Architecture · Contract-Driven Full-Stack Development**

> One leaf reveals its source; one contract seals its bond.
> As grass buds break the soil, living waters flow.

> **Base Origin Statement**: The frontend of this project is secondary-developed from the **RuoYi** series of open-source frameworks, and the backend microservice base also originates from the **RuoYi** open-source project, following its original open-source license (see the corresponding website/repository LICENSE). Thanks to the original authors. This project re-architects it into a contract-driven architecture; the parts that differ from the original project are copyrighted by this project.

A multi-platform movie platform with **OpenAPI contracts as the single source of truth**; the business example aligns with the Douban Movie homepage.

**Bie** (bié) in ancient times referred to the tally of a contract — a document written in the center, split apart so each party held half; joined together, they proved trust. The name means "one contract, split across platforms, verified by fulfillment". Code prefix: `bieyuan_`.

## I. Core Idea %{#core-idea}%

OpenAPI YAML under `spec/` serves as the single source of truth. Interface types and client code for the backend, frontend and all clients (Web, Electron, React Native, Flutter, UniApp, KMP) are generated from the contract. Humans maintain only the contract and business implementation — no hand-written interface types, no manual frontend-backend synchronization.

## II. Frontend-Backend Fusion %{#fusion}%

"Fusion" in the BieYuan architecture does not mean putting Java and TypeScript into the same file — it happens at the **contract layer**: frontend and backend evolve independently in implementation, yet are forcibly aligned at the interface boundary by the same machine-readable contract.

The **contract layer** (`spec/{module}/openapi/*.yaml`) is the single source of truth, jointly reviewed by both sides; downward it generates the **service layer** (Spring Cloud microservices via openapi-generator), upward it generates the **frontend** (Vue3 Admin via orval) and **multi-platform clients** (Electron, RN, Flutter, UniApp, KMP — all sharing the same contract types).

| Effect | Traditional Mode | After Contract Fusion |
| --- | --- | --- |
| Type alignment | Hand-written on both sides, kept consistent by human discipline | Generated on both sides from the same YAML — consistent by construction |
| Change propagation | Change a field → notify → edit manually → debug | Change spec → regenerate → both sides fail compilation simultaneously |
| Multi-platform consistency | N platforms, N definitions | Every platform generates from the same spec (TS / Dart / Kotlin) |

Fusion does not mean the boundary disappears: services still implement business logic, transactions and authorization; the frontend still builds pages, interactions and state management. The contract defines "what is correct"; each platform implements it.

## III. Traditional Development vs Contract-Driven Full-Stack Development %{#comparison}%

| Dimension | Traditional Development | Contract-Driven Full-Stack |
| --- | --- | --- |
| Interface definition carrier | Controller code + hand-written Swagger annotations, prone to drift | OpenAPI YAML under `spec/` — singular and machine-readable |
| Alignment timing | Integration-testing stage; problems surface late | Aligned once the contract is reviewed; parallel development enabled |
| Type consistency | Manually maintained interfaces / DTOs | Generated from one source, verified at compile time |
| Change propagation | Human communication; omissions become incidents | Enforced by the compiler; drift detected in CI |
| Documentation state | Often out of sync with code | Documentation is the contract — always consistent |
| Multi-platform consumption | Each platform hand-writes request layers and types | One spec generates types for all platforms |
| Regression risk | Exposed only at runtime | Risk shifted left to compile time |
| Suitable scale | Solo projects, small teams | Multi-team, multi-platform, fast-evolving interfaces |

The contract model is not a silver bullet: it solves consistency and coordination cost at the interface boundary, and does not reduce business implementation work. A poorly designed contract merely generates consistently wrong code.

## IV. Business Domain Mapping (Douban Movie Homepage) %{#domains}%

| Homepage Section | Contract Module | Microservice | Key Endpoints |
| --- | --- | --- | --- |
| Now Playing / Coming Soon | `spec/chart` | `bieyuan-chart` | `GET /charts/now_playing`, `GET /charts/coming_soon` |
| Trending Movies (category tabs) | `spec/movie` | `bieyuan-movie` | `GET /movies?category=&region=` |
| Trending TV Series (category tabs) | `spec/tv` | `bieyuan-tv` | `GET /tv?category=&sort=` | 
| Most Popular Reviews | `spec/review` | `bieyuan-review` | `GET /reviews/best` |
| Annual Charts | `spec/chart` | `bieyuan-chart` | `GET /charts/annual_2025` |
| Watchlist / Watched | `spec/collection` | `bieyuan-collection` | `GET /me/collections` |

## V. Full Directory Structure %{#structure}%

```
bieyuan-platform/
│
├── spec/                                      ✅ Single source of truth (human-maintained)
│   ├── redocly.yaml                           Contract lint config
│   ├── _shared/openapi/problem-details.yaml   RFC 7807 unified errors
│   ├── movie/openapi/movie.yaml               Movie entries, details, search
│   ├── review/openapi/review.yaml             Short/long reviews, ratings
│   ├── chart/openapi/chart.yaml               Now playing, coming soon, trending charts
│   ├── tv/openapi/tv.yaml                     ★ TV entries and categories
│   └── collection/openapi/collection.yaml     Watchlist/watched, playlists
│
├── services/                                  Spring Cloud microservices (BieYuan-Cloud structure, pure Boot3 stack)
│   ├── pom.xml                                  com.bieyuan:BieYuan-backend, Boot 3.2.10 + Spring Cloud Alibaba, Java 17
│   ├── bieyuan-gateway/                         Gateway 8080: route prefixes aligned with each contract's servers.url
│   ├── bieyuan-auth/                            Auth 9200 (/login /captchaImage /getInfo /getRouters, RuoYi style)
│   ├── bieyuan-api/                             Feign remote interfaces
│   ├── bieyuan-common/                          Shared responses/utilities
│   ├── bieyuan-modules/
│   │   ├── bieyuan-system/  ★ 9206 Users/Roles/Menus (interface shape aligned with RuoYi /system/user/*)
│   │   ├── bieyuan-gen/     bieyuan-job/    bieyuan-file/
│   │   ├── bieyuan-movie/   ★ api/ ❌generated · controller/ service/ ✅ · test/ ✅incl. contract-consistency tests
│   │   ├── bieyuan-review/  ★
│   │   ├── bieyuan-chart/   ★
│   │   ├── bieyuan-tv/      ★
│   │   └── bieyuan-collection/ ★
│   └── bieyuan-visual/
│
│   # Note: services/ keeps only the microservice Boot3 stack; the RuoYi-Vue monolith source stays
│   # outside the repository. Business implementation "references RuoYi" but does not import its code;
│   # mixing in monolith modules is forbidden.
│
├── packages/                                  ✅ Shared frontend packages across apps
│   ├── contract/                              ❌ Generated TS types (shared across platforms)
│   │   ├── movie/  review/  chart/  tv/  collection/
│   └── ui/                                    ✅ Shared Vue components
│
├── apps/                                      ✅ All independently runnable applications
│   ├── bieyuan_admin/                         Vue3 + Vite (BieYuan-Cloud-Vue3 structure)
│   │   ├── src/api/                           ❌ orval-generated
│   │   ├── src/views/                         ✅ Hand-written pages (incl. __tests__/ Vitest + MSW)
│   │   ├── e2e/                               ✅ Playwright E2E
│   │   └── ai-tests/                          🤖 AI-generated test drafts (merged after human review)
│   ├── bieyuan_desktop/                       Electron desktop (reuses admin pages)
│   ├── bieyuan_rn/                            React Native (Expo, depends on @bieyuan/contract)
│   ├── bieyuan_flutter/                       Flutter (lib/api generated by the Dart template)
│   ├── bieyuan_uniapp/                        UniApp cross-platform (incl. legacy-wechat mini-program)
│   └── bieyuan_kmp/                           Kotlin Multiplatform
│
├── deploy/                                    ✅ Deployment configuration (human-maintained)
│   ├── bt/                                    BaoTa one-click deployment (deploy.config.js multi-env + deploy.sh + deploy.mjs)
│   ├── helm/                                  Helm charts (services & frontends)
│   ├── k8s/                                   Kustomize overlays (staging / prod)
│   ├── argocd/                                Argo CD Application / ApplicationSet
│   └── policies/                              🤖 OPA / Kyverno policies (deployment gates)
│
├── scripts/
│   ├── gen-services.sh                        Service-layer contract generation
│   ├── gen-frontend.sh                        redocly lint + orval / dart / kotlin generation
│   ├── test-contract.sh                       ✅ Contract lint + breaking-change detection
│   ├── ai-test-generate.sh                    🤖 Trigger AI test drafts from spec
│   ├── ai-test-gate.sh                        🤖 AI test quality gate (assertion strength / contract consistency)
│   ├── ai-deploy-plan.sh                      🤖 AI-generated deployment plan (impact analysis + rollback plan)
│   └── ai-deploy-gate.sh                      🤖 Deployment gate (contract drift + policy + canary thresholds)
│
├── pnpm-workspace.yaml
├── docker-compose.yml
└── README.md
```

## VI. How Each Platform Consumes the Contract %{#consumption}%

| Platform | Approach |
| --- | --- |
| Spring Cloud services | `openapi-generator-maven-plugin` generates interfaces and DTOs from `spec/`; Controllers implement the generated interfaces — contract changes fail Java compilation immediately |
| Vue3 Web / Electron / UniApp | `orval` generates vue-query composables and TS types; type output goes to the shared `packages/contract` package |
| React Native | Depends directly on TS types from `@bieyuan/contract`; request layer wrapped separately (fetch / axios) |
| Flutter | Dart template of `openapi-generator` generates models and clients from the same `spec/` into `lib/api/` |
| Kotlin Multiplatform | Kotlin template generates the shared network layer into `shared/commonMain`, reused by Android/iOS hosts |
| Common guardrails | `redocly` for contract lint; CI detects drift in generated artifacts — any mismatch fails the pipeline |

## VII. Automated AI Testing %{#ai-test}%

The role of AI testing: **take the contract as the ground truth and turn test generation from manual labor into a reviewable pipeline step**. AI provides capacity, the contract provides correctness, and humans adjudicate the uncertain parts.

AI-generated tests carry the risk of "false passes" (high coverage but hollow assertions, oracle hallucinations). The contract provides exactly what AI lacks: a machine-readable, reviewed "answer key".

**AI's role in the four-layer test system**:

| Layer | AI's Role | How the Contract Participates | What Humans Do |
| --- | --- | --- | --- |
| Contract layer | N/A (human-maintained) | `redocly lint` + `oasdiff` breaking-change detection | Review contract changes |
| Server side | Generate contract-consistency tests and unit-test drafts from spec | `swagger-request-validator` validates responses against spec | Review assertion coverage, add edge cases |
| Frontend | Generate component tests and E2E from spec + component descriptions | orval-generated MSW mocks share the contract's origin | Remove "false-pass" scenarios |
| End-to-end | Generate Playwright scenarios from user stories + contract | `operationId` and status codes as assertion anchors | Spot-check high-risk flows |

**Quality gates (three)**:

1. **Contract consistency** — Assertions must cite Schemas / status codes / operationId from the spec; deviations are rejected.
2. **Assertion strength** — Calls without assertions, or with mutation-test scores below threshold (reference: 0.79), are flagged as weak and must be strengthened.
3. **Human adjudication** — High-risk paths (payment, permissions, data deletion) require sign-off from a designated reviewer before merging.

Workflow: change `spec/` → AI generates test drafts (in `apps/*/ai-tests/`) → quality gates filter → humans review high-risk cases → move into the formal test suites; CI runs them in full. **Contract-driven, AI-accelerated, human-backed**.

## VIII. Automated AI Deployment %{#ai-deploy}%

AI deployment answers "do we dare ship it". The prerequisite is that **AI autonomy is constrained within explicit governance boundaries** — boundary-free AI deployment accelerates incidents, not delivery.

**The contract is the operating boundary for AI deployment**: the pipeline derives from `spec/` diffs which services need redeployment, which clients need repackaging, and whether breaking changes exist. The contract change itself is the starting point of the deployment plan.

**Deployment agent layers (autonomy decreases as risk rises)**:

| Layer | What AI Does | Autonomy |
| --- | --- | --- |
| Change analysis | Read spec diff, identify affected services/clients, flag breaking changes | Fully autonomous |
| Deployment plan | Generate deployment order, canary strategy, rollback plan and impact report | Fully autonomous; plan requires human review |
| Execution & observation | Staging canary release; auto-rollback when metrics breach thresholds | Bounded autonomy (within the canary window) |
| Production release | Produce release recommendations and evidence chain | Recommendations only; **humans give final approval** |

**Deployment gates (four)**: contract drift (spec vs generated artifacts / runtime contract), policy compliance (OPA / Kyverno), canary thresholds (error rate / P99 / contract-test pass rate), human sign-off (production release, data migration, permission changes).

Multi-platform deployment: AI determines "which platforms need rebuilding" from the contract diff, generates pipeline configurations for each platform (Electron ×3 / RN Android+iOS / Flutter / UniApp), coordinates the release order once artifacts are ready, and uses GitOps (Argo CD / Kargo) as the execution and audit layer.

## IX. Legend %{#legend}%

- ✅ Human-edited
- ❌ Generated (do not modify by hand)
- ★ New module
- 🤖 AI-generated / AI gate
