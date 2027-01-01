# Get the Architecture %{#pricing}%

<MasteringPiniaLink
  href="https://play.gumlet.io/embed/6b37a55b07ea664f1796fe97"
  title="Bieyuan · AI-Native Full-Stack Architecture"
/>

<section class="product-hero">
  <p class="product-name">Bieyuan Dual-Engine Enterprise Edition</p>
  <p class="product-sub">Let AI into engineering and into the business — one contract, one governance layer</p>
  <p class="product-desc">One delivery covering the two main lines of enterprise AI adoption — Development AI writes the code right, Business AI plugs AI into the business, and both share the same contract boundary and governance gates.</p>
</section>

> **In one line**: do not change existing systems at will, do not wire business interfaces at will, do not leak enterprise data — so AI can genuinely enter engineering and the business, and stay deliverable and auditable.
>
> We do not compete with model training, data platforms or general-purpose LLM platforms; we build only the layer AI adoption lacks most: contract boundaries, engineering integration and a governance foundation.

<div class="price-glance">
  <div class="price-glance-item">
    <span class="price-glance-name">Dual-Engine Enterprise Edition</span>
    <span class="price-glance-value"><em>¥</em>10,000<small>/ set</small></span>
    <span class="price-glance-note">Development AI + Business AI + governance &amp; evaluation</span>
  </div>
  <div class="price-glance-item">
    <span class="price-glance-name">Source Base Edition</span>
    <span class="price-glance-value"><em>¥</em>5,000<small>/ set</small></span>
    <span class="price-glance-note">Contract development foundation, source code delivered</span>
  </div>
  <div class="price-glance-item">
    <span class="price-glance-name">Custom Implementation</span>
    <span class="price-glance-value price-glance-value--text">Assessed on request</span>
    <span class="price-glance-note">Private deployment, legacy system integration</span>
  </div>
  <a class="price-glance-link" href="#price">View editions and pricing details →</a>
</div>

## I. AI Adoption: Development and the Business Are Stuck on the Same Thing %{#bottleneck}%

<section class="pain-grid">

  <div class="pain-card">
    <h4>Interfaces scattered, no contract</h4>
    <p>Code produced by models cannot connect to existing systems: fields do not match, types are copied by hand, and problems only surface during integration.</p>
  </div>

  <div class="pain-card">
    <h4>Written again for every client</h4>
    <p>Web, desktop, RN, Flutter, UniApp, UniAppX and KMP(Kotlin+Swift) each write their own request layer and types; one interface change has to be synced several times.</p>
  </div>

  <div class="pain-card">
    <h4>Every language goes its own way</h4>
    <p>When Java / Node / Python / Go / PHP / Rust / .NET coexist, types and interface definitions have no common baseline.</p>
  </div>

  <div class="pain-card">
    <h4>AI sees only partial code</h4>
    <p>One repository per app and fragmented context: AI can change a single file, but cannot follow the full chain from front end to back end.</p>
  </div>

  <div class="pain-card">
    <h4>Business AI cannot plug into systems</h4>
    <p>Support, data Q&amp;A and workflow agents each connect their own model and retrieval stack; knowledge bases are built twice and permissions are managed separately.</p>
  </div>

  <div class="pain-card">
    <h4>Agents call interfaces beyond their scope</h4>
    <p>Direct database access and script-built endpoints make it unclear who can call what; audit, masking and rate limiting are missing entirely.</p>
  </div>

</section>

What these problems share: **no single source of truth running through the whole stack**. Development AI can only patch the fragments, and Business AI can only hard-wire scattered endpoints — however capable the model is, it cannot go around the boundary.

## II. One Foundation + Dual Engines + End-to-End Governance %{#foundation}%

This is not a "dual foundation" but **one foundation carrying two engines**:

- **One Foundation**: OpenAPI contracts + Monorepo + multi-language services + multi-client apps + gateway / cache / search / BFF / MQ / release gates
- **Dual Engines**: the Development AI engine takes care of "writing the code right", the Business AI engine takes care of "plugging AI into the business"
- **End-to-end governance**: both engines share the same boundary — no leaks, no arbitrary changes, no arbitrary calls; auditable, rollback-able and evaluable

### One Foundation %{#base}%

The foundation has four layers:

<section class="layer-grid">

  <div class="layer-card">
    <span class="layer-index">01</span>
    <h4>Contract foundation</h4>
    <p><code>spec/{module}/openapi/*.yaml</code> is the single source of truth: humans review the contract, and both AI engines work inside the same boundary.</p>
  </div>

  <div class="layer-card">
    <span class="layer-index">02</span>
    <h4>Multi-language services</h4>
    <p>Java Spring Cloud microservices as the main body, with Node / Python / Go / PHP / Rust / .NET skeletons in place; interfaces and DTOs are generated by <code>openapi-generator</code>.</p>
  </div>

  <div class="layer-card">
    <span class="layer-index">03</span>
    <h4>Multi-client apps</h4>
    <p>Vue3 admin + Electron/NWjs/Tauri desktop + RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS projects.</p>
  </div>

  <div class="layer-card">
    <span class="layer-index">04</span>
    <h4>Integration and delivery</h4>
    <p>Gateway / cache / search / BFF / MQ and release gates in place; impact analysis, on-demand builds and GitOps releases, backed by documentation and deployment scripts.</p>
  </div>

</section>

Across the four layers there is only one boundary: **the contract**. Above it, each client evolves independently; below it, each implementation stands on its own — exactly the engineering shape that AI can pick up and verify most easily. Once the foundation holds, enterprise AI adoption is no longer about connecting a model to each system one at a time.

### Engine 1: Development AI %{#engine-dev}%

Write code and change multi-client and multi-language services inside the contract boundary:

- **Type sync**: change the contract in one place and server DTOs plus TS / Dart / Kotlin clients are generated together, so AI does not copy types by hand
- **Multi-client, multi-language**: one requirement reaches Web, desktop, RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) and the multi-language services in one pass
- **Test drafts**: generate API and page test drafts from the contract, so people only add assertions and scenarios
- **Gate fallback**: compile checks, contract drift detection, test and release gates, with key changes confirmed by humans
- **No arbitrary changes**: artifacts share one source, so AI changes land only in the implementation layer and cannot touch the contract boundary

### Engine 2: Business AI %{#engine-biz}%

Plug AI into existing business, with calls allowed only inside the contract:

- **Model gateway**: unified access, routing, fallback and usage control for multiple models, with keys never spread out
- **RAG knowledge base**: enterprise documents, product material and policy procedures are ingested and retrieved, with answers traceable to the source text; **Dify is already connected, RAGFlow is switchable, and custom knowledge bases are supported**
- **In-house agents**: agent definitions and versions are kept separate; toolchains, matched documents, approvals and tokens are all recorded, and you orchestrate by business scenario
- **OpenAPI→MCP**: contract endpoints are turned into tools, so an agent can only call endpoints listed in the contract
- **AI support**: knowledge-base answers + ticket flow + human handoff, with out-of-scope questions escalated to a human
- **Data Q&amp;A BI**: natural language is first parsed into a metric DSL, then the server renders deterministic SQL and charts, with row and column permissions issued by tenant and role
- **Workflow / marketing agents**: orchestration and execution for approvals, reminders and campaigns, with write operations confirmed by humans

#### How Knowledge Bases and Agents Connect %{#engine-biz-rag}%

| Integration point | Form | Notes |
| --- | --- | --- |
| Knowledge base engine | Dify connected · RAGFlow switchable · custom knowledge bases supported | The business database stores knowledge base registration, permissions, bindings and audit, while originals stay in object storage; Dify / RAGFlow serve only as disposable, rebuildable derived indexes, and their consoles are not the business upload entry point. If you prefer not to use them, integrate your own knowledge base through the same registration and retrieval engine interface |
| Engine switching | Only environment variables and bindings change | Switching to RAGFlow changes no business code, contract or frontend page; when it is not enabled, Q&amp;A returns `503` directly and does not silently fall back to Dify |
| In-house agents | MCP tool orchestration inside the contract | An agent can only call endpoints registered in the contract; write operations are approved first and carry an idempotency key, and run records keep `agentId / sessionId / intent / step / toolchain / token` |
| Traceable retrieval | Reference lookup + structured refusal | References carry the local `docId / source / snippet`; with no evidence it returns `refused=true` and states `NO_HIT / FILTERED / LOW_RELEVANCE / ENGINE_ERROR` |

### Governance and Evaluation %{#governance}%

Both engines share the same trust boundary:

<section class="feature-grid">

  <div class="feature-item">
    <strong>No leaks</strong>
    <span>Gateway authentication, identity passthrough, RBAC / tenant isolation and masking, so models only see data they are authorized to see.</span>
  </div>

  <div class="feature-item">
    <strong>No arbitrary changes</strong>
    <span>Development AI output must pass contract validation and test gates; code that cannot merge into the main branch does not reach the main branch.</span>
  </div>

  <div class="feature-item">
    <strong>No arbitrary calls</strong>
    <span>Business AI can only call interfaces through tools (MCP) listed in the contract, with permissions, rate limiting and circuit breaking consolidated.</span>
  </div>

  <div class="feature-item">
    <strong>Auditable</strong>
    <span>Model calls, tool calls, SQL and code changes are recorded end to end, so who changed what can be traced back.</span>
  </div>

  <div class="feature-item">
    <strong>Rollback-able</strong>
    <span>Build and release per module, so a failure only rolls back the affected part.</span>
  </div>

  <div class="feature-item">
    <strong>Evaluable</strong>
    <span>AI evaluation sets + CI gates: the development side looks at compilation and tests, the business side at answer accuracy and effect regression.</span>
  </div>

  <div class="feature-item">
    <strong>Human confirmation</strong>
    <span>Write operations, high-risk releases and out-of-scope requests require human confirmation; AI does not decide on its own.</span>
  </div>

</section>

### Capability Structure %{#capabilities}%

| Layer | Role | Core capabilities |
| --- | --- | --- |
| Contract foundation | Single source of truth | OpenAPI contracts, multi-language services, multi-client apps, Monorepo, generation chain |
| Development AI engine | Controllable AI coding and delivery | Contract first, full-stack type sync, compile checks, test drafts, release validation, human fallback |
| Business AI engine | Controllable AI business integration | Model gateway, RAG knowledge base (Dify connected / RAGFlow switchable), in-house agents, OpenAPI→MCP, AI support, data Q&amp;A BI, marketing / workflow agents |
| Governance hub | Trust boundary | Gateway authentication, identity passthrough, RBAC / tenant isolation, masking, audit, rate limiting and circuit breaking, evaluation gates |
| Multi-client delivery | Unified exit | Vue3 admin, BFF, App, desktop, H5, multi-language backend services |

> **One contract as the boundary, two AIs in concert; development stays controllable, business stays trustworthy.**

In one line: **one contract constrains both Development AI and Business AI, and runs through multi-language services and multi-client apps.**

## III. Three Principles for Landing the Dual Engines %{#steps}%

<section class="step-grid">

  <div class="step-card">
    <span class="step-no">Principle 01</span>
    <h4>The contract defines the boundary</h4>
    <p>Who can be called, what type each field is, and which endpoints AI is allowed to use are all written in <code>spec/</code>. Until the contract passes review, neither engine acts.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Principle 02</span>
    <h4>Each stays inside its own boundary</h4>
    <p>Development AI changes only the implementation layer and does not touch the contract; Business AI calls interfaces only through the model gateway and MCP and does not connect to the database directly. Anything outside the boundary is handled by humans.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Principle 03</span>
    <h4>Gates up front</h4>
    <p>Compilation, tests, permissions, rate limiting and evaluation all move ahead of commit and release. A change that cannot pass the gates neither reaches the main branch nor goes live.</p>
  </div>

</section>

## IV. Advantages %{#advantages}%

<section class="feature-grid">

  <div class="feature-item">
    <strong>Single source of truth</strong>
    <span>The contract is reviewed first, and the server and every client generate from it, so "docs and code disagreeing" does not happen.</span>
  </div>

  <div class="feature-item">
    <strong>Artifacts share one source</strong>
    <span>TS / Dart / Kotlin clients are produced from the same contract, so changing a field needs no manual sync client by client.</span>
  </div>

  <div class="feature-item">
    <strong>Full stack in one repository</strong>
    <span>Monorepo lets AI see contracts, services, pages and scripts at once, so a change can run through front end and back end.</span>
  </div>

  <div class="feature-item">
    <strong>Clients and languages are replaceable</strong>
    <span>Java leads on the backend with skeletons for the other languages in place; clients can be added or removed, the contract stays and the implementation can be swapped.</span>
  </div>

  <div class="feature-item">
    <strong>On-demand builds</strong>
    <span>Impact analysis builds only the modules that changed, so the pipeline no longer runs everything every time.</span>
  </div>

  <div class="feature-item">
    <strong>Docs ship with the code</strong>
    <span>Architecture, component, deployment and troubleshooting docs are maintained in the same repository, so handover does not rely on word of mouth.</span>
  </div>

</section>

## V. Outcomes: What You Can See Right Away %{#results}%

| Scenario | Traditional approach | With Bieyuan |
| --- | --- | --- |
| An API field changes | Sync interface / DTO by hand, relying on discipline | Change the contract in one place, types sync across all clients, and mismatches surface at compile time |
| A new client is needed | Write the request layer, types and login state from scratch | Wire up the generated artifacts; the request layer only needs business field mapping |
| A backend language has to change | Rewrite interface definitions and types | The contract stays; swap the skeleton implementation |
| Let AI take part in development | AI sees only partial files and cannot verify its changes | Full stack in one repository + the generation chain, so AI changes are compilable and traceable |
| Release | Full builds and manual regression | Impact analysis + on-demand builds, with unchanged modules skipped |
| Business AI needs a knowledge base | Each app connects its own model and retrieval, with permissions managed separately | Model gateway + RAG consolidated, with identity and permissions passed through |
| You already run Dify / RAGFlow | Each business integrates once, leaving permissions and audit outside the platform | Knowledge bases consolidate into the RAG service, and Dify / RAGFlow serve only as disposable, rebuildable indexes; if you prefer not to use them, a custom knowledge base can be integrated, and switching changes no code or contract |
| You want to build your own agents | Each team writes its own tool calls and authentication, leaving out-of-scope access and cost unclear | In-house agents orchestrate MCP tools inside the contract, with approvals, tokens and run records recorded in one place |
| An agent needs to call internal APIs | Direct database access or script-built endpoints, with out-of-scope access unstoppable | OpenAPI→MCP tooling, callable only inside the contract boundary |

> Note: the table describes the **structural change** the architecture brings, not a promise of specific multiples. Real gains depend on your business scale and the current state of your team.

With the source code in hand you can do four things (item 4 requires the Dual-Engine Enterprise Edition):

1. Run the admin console demo site and the H5 demos for each client — see the result first, then decide what to change
2. Use the scripts to generate contracts, build the multi-language services and package the H5 builds for each client in one step
3. Follow the docs to take your first business module from contract to page and validate the whole chain
4. Walk through the Business AI demo chain: model gateway → RAG knowledge base → MCP tool calls → AI support / data Q&amp;A

## VI. What It Brings to the Enterprise %{#value}%

<section class="value-grid">

  <div class="value-card">
    <h4>Lower cost</h4>
    <p>One contract generates the TS / Dart / Kotlin clients, removing the duplicated request layer and type definitions on every client; multi-language skeletons are already in place, so you do not scaffold from scratch.</p>
  </div>

  <div class="value-card">
    <h4>Higher efficiency</h4>
    <p>The contract is reviewed first and development then runs in parallel, so front end and back end no longer wait on each other; field alignment goes to the generator and people focus on business logic.</p>
  </div>

  <div class="value-card">
    <h4>Controlled risk</h4>
    <p>Contract drift is caught in CI and artifacts share one source, so docs and code do not tell different stories; problems surface at compile time rather than after go-live.</p>
  </div>

  <div class="value-card">
    <h4>Evolvable</h4>
    <p>Replace and upgrade module by module; the backend language can follow your team's stack, clients can be added or removed, and nothing needs a full rewrite.</p>
  </div>

  <div class="value-card">
    <h4>AI ready for production</h4>
    <p>Gates on the development side and evaluation on the business side, out-of-scope access blocked and operations audited — that is what lets AI actually reach business colleagues.</p>
  </div>

</section>

The difference between the three paths is not only price:

| Dimension | Hire and build in-house | Outsource custom development | Buy Bieyuan |
| --- | --- | --- | --- |
| Starting point | Build the framework first, then write business code | Submit requirements and wait for delivery | Write business code directly |
| Architectural consistency | Depends on the team's level | Depends on the vendor | Contract-enforced, consistent by nature |
| Multi-client / multi-language | Every addition needs more people | Every addition costs more | Built in, enabled on demand |
| Source code and control | Yours | Usually restricted | Source code delivered, deployed by you |
| Long-term evolution | People leave and the architecture scatters | Depends on the vendor | Replace by module, with docs alongside |

## VII. Editions and Pricing %{#price}%

<p class="pricing-lead">Start from the engineering source code, or go straight to the dual engines in one step; if you have dedicated business needs and private deployment requirements, take custom implementation. ¥10,000 is roughly one month of a single engineer's fully loaded cost, and in return you get a runnable dual-engine foundation, a governance and evaluation skeleton, and deployment training.</p>

<section class="pricing-grid pricing-grid--split">

  <article class="pricing-card pricing-card--featured">
    <div class="pricing-flag">Recommended</div>
    <h3 class="pricing-title">Bieyuan Dual-Engine Enterprise Edition</h3>
    <p class="pricing-desc">The foundation for enterprise AI adoption: Development AI + Business AI + governance + evaluation + deployment training</p>
    <div class="pricing-price"><span class="pricing-symbol">¥</span>10,000<span class="pricing-unit">/ set</span></div>
    <p class="pricing-note">One-time payment, source code delivered; includes deployment training, evaluation templates and governance configuration, with no subscription and no usage-based billing</p>
    <ul class="pricing-list">
      <li>Contract foundation: <code>spec/</code> OpenAPI contracts + Monorepo + full-client code generation chain</li>
      <li>Frontend Web: Vue3 + Vite + TypeScript + Element Plus admin console (including wujie micro-frontend sub-apps)</li>
      <li>Multi-language backend: Java Spring Cloud microservices as the main body, with Node / Python / Go / PHP / Rust / .NET skeletons in place</li>
      <li>Multi-client apps: RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS project skeletons</li>
      <li>Desktop: Electron/NWjs/Tauri projects that reuse admin pages</li>
      <li>Development AI: coding inside the contract, multi-client / multi-language sync, test drafts, compile and release gates</li>
      <li>Business AI: model gateway, RAG knowledge base (Dify connected / RAGFlow switchable / custom knowledge bases), in-house agents (MCP tool orchestration), AI support, data Q&amp;A BI, workflow / marketing agents</li>
      <li>Governance and evaluation: identity, permissions, tenant isolation, masking, audit, rate limiting and circuit breaking, evaluation gates, human confirmation</li>
      <li>Delivery services: deployment scripts, docs site, demo sites, deployment training and basic technical Q&amp;A</li>
    </ul>
    <div class="pricing-cta">WeChat: bie-yuan</div>
  </article>

  <article class="pricing-card">
    <div class="pricing-flag pricing-flag--ghost">Starter</div>
    <h3 class="pricing-title">Source Base Edition</h3>
    <p class="pricing-desc">Contract-driven multi-language, multi-client engineering source code — get the foundation in hand first</p>
    <div class="pricing-price"><span class="pricing-symbol">¥</span>5,000<span class="pricing-unit">/ set</span></div>
    <p class="pricing-note">Source code delivered, deployed by you; includes Development AI and can be upgraded to the Enterprise Edition later</p>
    <ul class="pricing-list">
      <li>Vue3 + Vite + TypeScript + Element Plus admin console (including wujie micro-frontend sub-apps)</li>
      <li>Core admin capabilities: permissions, menus, dictionaries, logs, file uploads, with a video management business example</li>
      <li>Multi-language backend services (Java Spring Cloud as the main body, plus Node / Python / Go / PHP / Rust / .NET skeletons)</li>
      <li>Multi-client apps (RN / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS project skeletons)</li>
      <li>Electron/NWjs/Tauri desktop (reusing admin pages)</li>
      <li>OpenAPI contract library + full-client code generation chain (openapi-generator + orval)</li>
      <li>Deployment scripts, the full docs site and demo sites, multi-client H5 demos</li>
      <li>Development AI: coding inside the contract, multi-client / multi-language sync, test drafts and compile checks</li>
      <li>Upgradable later to the Dual-Engine Enterprise Edition for the price difference</li>
    </ul>
    <div class="pricing-cta pricing-cta--ghost">WeChat: bie-yuan</div>
  </article>

  <article class="pricing-card pricing-card--wide">
    <div class="pricing-flag pricing-flag--ghost">On request</div>
    <h3 class="pricing-title">Custom Implementation</h3>
    <p class="pricing-desc">Land and extend it for your own business</p>
    <div class="pricing-price pricing-price--custom">Quoted on request</div>
    <p class="pricing-note">For teams that already run business systems and need migration or private deployment</p>
    <ul class="pricing-list">
      <li>Turn existing interfaces into OpenAPI contracts</li>
      <li>Business domain splitting and microservice customization</li>
      <li>Integration of specified clients (Web / desktop / mobile / mini program)</li>
      <li>Business AI scenario customization (support / data Q&amp;A / agents)</li>
      <li>Private deployment and model selection and integration</li>
      <li>CI/CD migration, go-live support and team training</li>
    </ul>
    <div class="pricing-cta pricing-cta--ghost">WeChat: bie-yuan</div>
  </article>

</section>

> The Source Base Edition is the low-barrier starting point: engineering source code + Development AI; Business AI, governance and evaluation, and deployment training belong to the Dual-Engine Enterprise Edition. Enterprise-specific business customization, private hardware and long-term on-site support are outside the standard editions and are quoted after assessment.

## What the Dual-Engine Enterprise Edition Includes %{#included}%

| Module | Content |
| --- | --- |
| Demo business | Video / favorites / watchlist / comments / users — Java Spring Cloud + Vue3 admin console, fully runnable |
| Frontend Web | Vue3 + Vite + TypeScript + Element Plus admin console, including wujie micro-frontend sub-apps |
| Backend services | Java Spring Cloud microservices as the main body; Node / Python / Go / PHP / Rust / .NET as contract-aligned skeletons |
| Multi-client apps | React Native / Flutter / UniApp / UniAppX / KMP(Kotlin+Swift) / HarmonyOS project skeletons |
| Desktop | Electron/NWjs/Tauri projects that reuse admin pages directly |
| Contract layer | OpenAPI contracts under `spec/`, split by business domain — the single source of truth |
| Generation chain | `openapi-generator` (server / Dart / Kotlin) + `orval` (frontend) generation scripts |
| Development AI | In-contract coding flow, test draft generation, multi-client / multi-language sync, compile and release gates |
| Business AI | Runnable demo chain: model gateway, RAG knowledge base (Dify connected / RAGFlow switchable / custom knowledge bases), in-house agents, OpenAPI→MCP tooling, AI support, data Q&amp;A BI |
| Governance configuration | Gateway authentication, identity passthrough, RBAC / tenant isolation, masking, audit, rate limiting and circuit breaking |
| Evaluation templates | AI evaluation set skeleton + CI gate configuration; the development side looks at compilation and tests, the business side at effect regression |
| Delivery services | Deployment scripts, docs site (this site), demo sites and H5 demos for each client, deployment training, basic technical Q&amp;A |

## Delivery Boundaries (Stated Explicitly) %{#boundary}%

- The demo business is **Java Spring Cloud + Vue3 admin console + video / favorites / watchlist / comments / users**, fully runnable
- **The Source Base Edition includes the engineering foundation and Development AI**; it does not include Business AI, governance and evaluation, or deployment training
- **In the Enterprise Edition, Development AI and Business AI ship with runnable demo chains and a governance skeleton**, not unlimited customization
- The knowledge base demo chain is connected and verified with **Dify**; **the RAGFlow adapter and bindings are ready**, and switching requires your RAGFlow environment plus a joint integration test (part of the implementation scope)
- Other languages and clients are **contract-aligned engineering skeletons / basic examples**, which you can extend along the skeleton or take through Custom Implementation
- **Model fees, third-party APIs, private hardware and enterprise-specific business customization are billed separately**
- **Delivery support**: the Dual-Engine Enterprise Edition includes 3 months of deployment Q&amp;A and defect fixes after delivery, the Source Base Edition 1 month, both with weekday response; long-term operations and on-site support are billed separately
- Deployment training covers startup, configuration, contract generation, and instructions for the AI gateway / RAG (Dify, RAGFlow) / MCP integration, and **does not include long-term on-site support**

## Implementation: From Signing to Go-Live %{#rollout}%

It does not end with handing you the source code. The **Dual-Engine Enterprise Edition** proceeds through the six stages below, each with clear deliverables and acceptance criteria; your side only needs to assign a business owner and one technical contact.

<section class="step-grid">

  <div class="step-card">
    <span class="step-no">Stage 01</span>
    <h4>Contract inventory and review</h4>
    <p>Review existing interfaces and business processes and turn them into OpenAPI under <code>spec/</code>; at the same time define which capabilities AI is allowed to call.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Stage 02</span>
    <h4>Foundation setup</h4>
    <p>Monorepo, multi-language service skeletons, the generation chain, gateway and environment configuration are put in place, and builds and generation run through in the test environment.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Stage 03</span>
    <h4>Development AI onboarding</h4>
    <p>Connect the in-contract coding flow, test draft generation and compile / release gates, and run one real business module end to end first.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Stage 04</span>
    <h4>Business AI onboarding</h4>
    <p>Connect the model gateway and RAG knowledge base (Dify connected, RAGFlow switchable through bindings), tool the contract endpoints as MCP, and run the AI support and data Q&amp;A demo chains.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Stage 05</span>
    <h4>Governance and evaluation</h4>
    <p>Put identity passthrough, permissions and tenant isolation, masking, audit, rate limiting and circuit breaking in place; run one effect baseline with the evaluation set.</p>
  </div>

  <div class="step-card">
    <span class="step-no">Stage 06</span>
    <h4>Go-live and handover</h4>
    <p>Deliver deployment scripts and demo sites, complete deployment training and code walkthroughs, and have your team complete one change and release on its own.</p>
  </div>

</section>

| Stage | Key deliverables | Acceptance criteria |
| --- | --- | --- |
| Contract inventory and review | `spec/` contracts, business domain split, list of AI-callable tools | Contract review passed and the tool list confirmed by both sides |
| Foundation setup | Runnable project, generation scripts, environment and gateway configuration | Generation and builds all pass in the test environment |
| Development AI onboarding | Coding flow, test drafts, compile and release gates | One business module goes from contract to page and passes the gates |
| Business AI onboarding | Model gateway, RAG knowledge base, MCP toolset, demo agent | One chain each runs through for support Q&amp;A and data Q&amp;A |
| Governance and evaluation | Governance configuration, audit trail, evaluation set and baseline report | Out-of-scope requests blocked, operations traceable, evaluation targets met |
| Go-live and handover | Production deployment, docs site, training material and Q&amp;A records | Your side completes one change and releases it successfully on its own |

> If enterprise-specific business beyond the standard edition scope is found during implementation, we assess and quote it first and start only after confirmation — no price increases mid-project.

## What Is Not Included %{#excluded}%

- Servers, domains, cloud resources and third-party service fees
- Model call fees, third-party API fees and private deployment hardware
- Third-party commercial licenses (such as maps, SMS and payments)
- Custom development for your enterprise-specific business (that belongs to "Custom Implementation", quoted on request)
- Long-term on-site operations and SLA hosting
- Authorized use of trademarks and brand assets

## Who It Fits / Who It Does Not %{#fit}%

<section class="fit-grid">

  <div class="fit-card fit-card--yes">
    <h4>Fits</h4>
    <ul class="fit-list">
      <li>Teams that want AI in both the development process and business systems and need one shared contract boundary and governance layer</li>
      <li>Teams that have committed to enterprise AI adoption but lack the engineering foundation, governance rules and evaluation means</li>
      <li>Teams that need to deliver support / data Q&amp;A / workflow agents without letting agents call internal APIs beyond their scope</li>
      <li>Teams delivering Web / desktop / mobile at the same time that do not want to rewrite the request layer and types for every client</li>
      <li>Backends with several languages in place (Java as the main body, Node / Python / Go / PHP / Rust / .NET integrated as needed)</li>
      <li>Teams preparing to split a monolith into microservices by business domain and wanting AI to take part</li>
    </ul>
  </div>

  <div class="fit-card fit-card--no">
    <h4>Does not fit</h4>
    <ul class="fit-list">
      <li>Teams that only want an account on an off-the-shelf SaaS and do not plan to build anything themselves</li>
      <li>A single small page tool with no backend or multi-client needs</li>
      <li>Teams that do not need the source code and do not intend to own deployment and secondary development</li>
      <li>Teams that need a vendor for long-term on-site operations and SLA coverage (this architecture is source code delivery and does not include managed operations)</li>
    </ul>
  </div>

</section>

## FAQ %{#faq}%

**How does this architecture relate to large language models and AI coding tools?**
Complementary. Model platforms provide model capability and AI coding tools speed up writing code; Bieyuan does not replace them, it prepares the landing environment for them — the contract is the interface truth AI can read, the Monorepo lets AI see full-stack context, and the generation chain plus governance gates keep the output compilable, verifiable and releasable.

**How many editions are there?**
Two formal editions: the Source Base Edition (¥5,000, engineering source code + Development AI) and the Dual-Engine Enterprise Edition (¥10,000, adding Business AI, governance and evaluation, and deployment training). Dedicated business and private deployment go through custom implementation quoted on request.

**Can I buy the Base Edition first and upgrade later?**
Yes. The Base Edition can later be upgraded to the Dual-Engine Enterprise Edition for the price difference, without buying again.

**Is Business AI just "a shell that can chat"?**
No. It has to sit inside the contract boundary: the model gateway controls everything, RAG retrieves only authorized knowledge, agents can only call tools listed in the contract, and write operations and high-risk actions require human confirmation.

**Must the knowledge base use Dify or RAGFlow?**
No. Registration, permissions, bindings and audit for knowledge bases all live in the business database, with originals in object storage; the Dify chain is connected (knowledge base creation, ingestion, retrieval Q&amp;A, reindexing and soft-delete sync), and the RAGFlow adapter and bindings are ready — enabling it only changes environment variables and bindings, not business code, the contract or the frontend. If you prefer neither, you can integrate a custom knowledge base through the same registration and retrieval engine interface. When it is not enabled, Q&amp;A returns `503` directly and does not silently fall back to Dify.

**Are agents implemented in-house, or is there another platform?**
The Enterprise Edition ships with its own agent service: agents orchestrate MCP tools inside the contract and can only call endpoints registered in the contract; write operations are approved first and carry idempotency keys. Every run records intent, steps, toolchain, matched documents and token usage, and can be replayed by `traceId` in the audit center.

**Why is the Enterprise Edition priced this way?**
¥10,000 corresponds to a runnable engineering project and governance skeleton, not a feature list: contract foundation + dual engines + governance and evaluation + deployment training — any single item alone would come to more than this if sourced separately.

**Can the Enterprise Edition be customized further?**
Yes. Enterprise-specific business, private deployment and specified client integration belong to "Custom Implementation" and are quoted separately; the standard Enterprise Edition price is fixed at ¥10,000.

**Is there support after delivery?**
The Dual-Engine Enterprise Edition includes 3 months of deployment Q&amp;A and defect fixes after delivery, the Source Base Edition 1 month, both with weekday response; beyond that, support can be renewed per case or per year.

**In what form is it delivered?**
The whole Git repository source code plus the docs site, including contracts, server, client apps, scripts and deployment configuration; the Enterprise Edition additionally includes the AI dual-engine demo chains, governance configuration, evaluation templates and deployment training.

**Can the tech stack be changed?**
Yes. The backend supports Java / Node / Python / Go / PHP / Rust / .NET, each with a skeleton; as long as the contract stays the same, the implementation can be replaced.

**Can it be used commercially as is?**
The architecture and code can be used directly in your own projects; for redistribution or a team-wide internal rollout, we suggest confirming the scope with us first.

**What about later upgrades?**
The architecture is layered by module, so upgrades replace module by module without a full rewrite; custom implementation can assist with migration.

**Can we deploy it without an operations team?**
The deployment scripts and docs already cover builds, uploads and nginx configuration; if you want us to deploy it for you, that belongs to "Custom Implementation".

## Next Steps %{#next}%

- To see the result first: [Admin console demo](http://demo.bieyuan.cc/)｜[Mobile demo](/demo-reactnative.html)
- Contact the author on WeChat: bie-yuan

<style>
.pain-grid,
.layer-grid,
.value-grid {
  display: grid;
  gap: 16px;
  margin: 24px 0 8px;
}

.pain-grid,
.value-grid {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.layer-grid {
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.pain-card,
.layer-card,
.value-card {
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.pain-card h4,
.layer-card h4,
.value-card h4 {
  margin: 0 0 8px;
  border-top: none;
  padding-top: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.layer-card h4 {
  color: var(--vp-c-brand-1);
}

.pain-card p,
.layer-card p,
.value-card p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.7;
}

.layer-index {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.fit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin: 24px 0 8px;
}

.fit-card {
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.fit-card--yes {
  border-color: var(--vp-c-brand-1);
}

.fit-card h4 {
  margin: 0 0 10px;
  border-top: none;
  padding-top: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.fit-card--yes h4 {
  color: var(--vp-c-brand-1);
}

.fit-card--no h4 {
  color: var(--vp-c-text-2);
}

.fit-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.fit-list li {
  position: relative;
  margin: 0 0 8px;
  padding-left: 20px;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.65;
}

.fit-list li::before {
  position: absolute;
  left: 0;
  font-weight: 700;
}

.fit-card--yes .fit-list li::before {
  content: "✓";
  color: var(--vp-c-brand-1);
}

.fit-card--no .fit-list li::before {
  content: "×";
  color: var(--vp-c-text-3);
}

.product-hero {
  margin: 24px 0 28px;
  padding: 28px 26px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.product-name {
  margin: 0 0 10px;
  color: var(--vp-c-brand-1);
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1.3;
}

.product-sub {
  margin: 0 0 10px;
  font-size: 1rem;
  font-weight: 600;
}

.product-desc {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.88rem;
  line-height: 1.7;
}

.step-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin: 24px 0 8px;
}

.step-card {
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.step-no {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--vp-c-brand-1);
}

.step-card h4 {
  margin: 0 0 8px;
  border-top: none;
  padding-top: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.step-card p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.7;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px 24px;
  margin: 24px 0 8px;
}

.feature-item {
  position: relative;
  padding-left: 20px;
}

.feature-item::before {
  content: "◆";
  position: absolute;
  top: 0.3em;
  left: 0;
  color: var(--vp-c-brand-1);
  font-size: 0.7rem;
}

.feature-item strong {
  display: block;
  margin-bottom: 4px;
  font-size: 0.9rem;
}

.feature-item span {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  line-height: 1.65;
}

.pricing-lead {
  margin: 12px 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.92rem;
}

.price-glance {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin: 24px 0 8px;
  padding: 18px 22px;
  border: 1px solid var(--vp-c-divider);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 40%, var(--vp-c-divider));
  border-radius: 14px;
  background:
    linear-gradient(135deg, var(--vp-c-brand-soft), transparent 62%),
    var(--vp-c-bg-soft);
  box-shadow:
    0 12px 30px rgba(15, 23, 42, 0.14),
    0 1px 0 rgba(255, 255, 255, 0.06) inset;
}

.dark .price-glance {
  box-shadow:
    0 16px 38px rgba(0, 0, 0, 0.42),
    0 1px 0 rgba(255, 255, 255, 0.04) inset;
}

.price-glance-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.price-glance-name {
  font-size: 0.8rem;
  color: var(--vp-c-text-2);
}

.price-glance-value {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--vp-c-text-1);
}

.price-glance-value em {
  font-size: 0.9rem;
  font-style: normal;
  margin-right: 1px;
}

.price-glance-value small {
  margin-left: 2px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.price-glance-value--text {
  font-size: 1.05rem;
  padding-top: 4px;
}

.price-glance-note {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}

.price-glance-link {
  margin-left: auto;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.pricing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin: 20px 0 40px;
}

.pricing-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 28px 26px;
  border: 1px solid var(--vp-c-divider);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 26%, var(--vp-c-divider));
  border-radius: 14px;
  background:
    linear-gradient(135deg, var(--vp-c-brand-soft), transparent 58%),
    var(--vp-c-bg-soft);
  box-shadow:
    0 12px 30px rgba(15, 23, 42, 0.12),
    0 1px 0 rgba(255, 255, 255, 0.05) inset;
}

.dark .pricing-card {
  box-shadow:
    0 16px 38px rgba(0, 0, 0, 0.4),
    0 1px 0 rgba(255, 255, 255, 0.04) inset;
}

.pricing-card--featured {
  border-color: var(--vp-c-brand-1);
  background:
    linear-gradient(135deg, var(--vp-c-brand-soft), transparent 52%),
    var(--vp-c-bg-soft);
  box-shadow:
    0 18px 44px rgba(15, 23, 42, 0.2),
    0 0 0 1px color-mix(in srgb, var(--vp-c-brand-1) 45%, transparent) inset;
}

.dark .pricing-card--featured {
  box-shadow:
    0 22px 50px rgba(0, 0, 0, 0.5),
    0 0 0 1px color-mix(in srgb, var(--vp-c-brand-1) 45%, transparent) inset;
}

.pricing-flag {
  position: absolute;
  top: -1px;
  right: 24px;
  padding: 4px 12px;
  border-radius: 0 0 8px 8px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.pricing-flag--ghost {
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
}

.pricing-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 600;
  border-top: none;
  padding-top: 0;
}

.pricing-desc {
  margin: 0 0 16px;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.7;
  min-height: 3em;
}

.pricing-price {
  color: var(--vp-c-brand-1);
  font-size: 2.4rem;
  font-weight: 700;
  line-height: 1;
}

.pricing-price--custom {
  font-size: 1.8rem;
}

.pricing-symbol {
  margin-right: 2px;
  font-size: 1.2rem;
  font-weight: 600;
}

.pricing-unit {
  margin-left: 6px;
  color: var(--vp-c-text-3);
  font-size: 0.9rem;
  font-weight: 500;
}

.pricing-note {
  margin: 8px 0 18px;
  color: var(--vp-c-text-3);
  font-size: 0.82rem;
}

.pricing-list {
  flex: 1;
  margin: 0 0 24px;
  padding: 0;
  list-style: none;
}

.pricing-list li {
  position: relative;
  margin: 0 0 10px;
  padding-left: 22px;
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  line-height: 1.6;
}

.pricing-list li::before {
  content: "✓";
  position: absolute;
  left: 0;
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.vp-doc .pricing-cta {
  display: block;
  padding: 12px 18px;
  border-radius: 8px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 0.92rem;
  font-weight: 600;
  text-align: center;
  transition: opacity 0.2s ease;
}

.vp-doc .pricing-cta:hover {
  opacity: 0.88;
  color: #fff;
}

.vp-doc .pricing-cta--ghost {
  border: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-1);
}

.vp-doc .pricing-cta--ghost:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.pricing-grid--split {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
}

.pricing-card--wide {
  grid-column: 1 / -1;
}

.pricing-card--wide .pricing-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 4px 24px;
}

@media (max-width: 720px) {
  .pricing-grid,
  .pricing-grid--split {
    grid-template-columns: 1fr;
  }

  .pricing-card--wide {
    grid-column: auto;
  }

  .pricing-desc {
    min-height: 0;
  }

  .price-glance {
    gap: 14px 20px;
  }

  .price-glance-link {
    margin-left: 0;
  }
}
</style>
