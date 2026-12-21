﻿<p align="center">
  <img alt="logo" src="https://www.bieyuan.cc/logo.svg" width="160">
</p>

<h1 align="center">BieYuan Full-Stack Architecture · Contract-Driven Full-Stack Development</h1>

<h3 align="center">One leaf reveals its source; one contract seals its bond.</h3>
<h3 align="center">As grass buds break the soil, living waters flow.</h3>

<p align="center">
  <strong>Contract-Driven Multi-Language Full-Stack Development System</strong><br>
  OpenAPI contracts as the single source of truth, unifying multi-language services and multi-platform apps in a Monorepo. Change a contract once — types stay in sync across the stack and are validated at compile time; AI spans generation, testing and secure release. Compatible with mainstream microservice and multi-language backend frameworks.
</p>

<p align="center">
  <a href="https://www.bieyuan.cc"><img src="https://img.shields.io/badge/%E5%AE%98%E7%BD%91-bieyuan.cc-27876c?logo=googlechrome&logoColor=white" alt="官网"></a>
  <a href="https://www.bieyuan.cc/introduction.html"><img src="https://img.shields.io/badge/%E6%96%87%E6%A1%A3-introduction-27876c?logo=readme&logoColor=white" alt="文档"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-English-27876c?logo=translate&logoColor=white" alt="语言"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.x-75b96a?logo=vuedotjs&logoColor=white" alt="Vue3">
  <img src="https://img.shields.io/badge/Pinia-2.x-8fcb7e?logo=vue&logoColor=black" alt="Pinia">
  <img src="https://img.shields.io/badge/Vite-5.x-27876c?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/TypeScript-5.x-4a9d6e?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Element_Plus-2.x-d4a855?logo=element&logoColor=white" alt="Element Plus">
</p>

> **100k+ enterprise internal system frontend architecture**, proven by dozens of well-known enterprise mid-to-back-end practices. The latest 2026 architecture improves development efficiency by **8–10 times**.
>
> Rome was not built in a day; mountains are formed by accumulated earth. Ten years of grinding the sword to achieve sharpness — knowledge from books is shallow, true understanding comes from practice.

> ⚠️ **Disclaimer**: This project is provided for **architectural reference and learning purposes only**. No source code, downloads, or commercial licenses are available. Thank you for your understanding.

---

## 🏛️ Architecture Layers Overview

```mermaid
flowchart TB
    SPEC{{"📜 Contract Layer spec/<br/>OpenAPI YAML · Single Source of Truth · Human-maintained"}}

    subgraph GEN["⚙️ Contract Generation Layer"]
        direction LR
        GJ["openapi-generator<br/>Java interfaces + DTOs"]
        GP["bieyuan-contract<br/>Python shared contract models"]
        GT["orval<br/>vue-query + TS types"]
        GD["Dart template<br/>Flutter client"]
        GK["Kotlin template<br/>KMP shared layer"]
    end

    subgraph SVC["☕ Service Layer services/ · Multi-Language Backend"]
        direction LR
        GW["bieyuan-gateway<br/>:8080 unified routing"]
        JAV["java · Spring Cloud<br/>auth :9200 / system :9206<br/>movie :9202 / tv :9204 / chart :9203<br/>review :9205 / collection :9207"]
        PY["python · uv workspace<br/>Django + DRF / FastAPI<br/>bieyuan-report :9210 / ai-agent :9216"]
        NODE["node · NestJS<br/>example web :9211"]
        GO["go · Gin<br/>example core :9212"]
        PHP["php · Laravel<br/>example admin :9213"]
        RUST["rust · Axum<br/>example edge :9214"]
        DOTNET["dotnet · ASP.NET Core<br/>bieyuan-admin :9217"]
        ORCH["scripts/deploy.mjs<br/>local start / remote deploy orchestration"]
    end

    subgraph APP["🖥️ Application Layer apps/ · Multi-Platform"]
        direction LR
        ADM["Vue3 Admin<br/>+ Electron Desktop"]
        MOB["React Native / UniApp"]
        XPL["Flutter / KMP"]
    end

    subgraph GATE["🤖 AI Testing & Deployment Gates"]
        direction LR
        T["Contract consistency + assertion strength<br/>+ human review for high risk"]
        D["Canary rollout<br/>+ auto rollback"]
    end

    SHIP(["🚀 Production Release · Human Sign-off"])

    SPEC ==>|"Contract review"| GEN
    GJ --> JAV
    GP --> PY
    SPEC -.->|"Same contract"| NODE
    SPEC -.->|"Same contract"| GO
    SPEC -.->|"Same contract"| PHP
    SPEC -.->|"Same contract"| RUST
    SPEC -.->|"Same contract"| DOTNET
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
    SVC ==>|"REST · Gateway routing"| APP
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

> **Legend**: Solid green main path = Contract → Generation → Services/Apps → Gates → Release; dashed groups = layer boundaries; gold = AI gate layer; dark-green endpoint = release after human sign-off. Multi-language services are uniformly routed by gateway 8080 — Java / Python / Node / Go / PHP / Rust / .NET share the same contract, and local startup / remote deployment is orchestrated by `scripts/deploy.mjs`.

| Layer | Module | Core Capabilities |
| --- | --- | --- |
| **🎨 Product Design Layer** | Design-to-Code | Feed designs/prototypes directly into AI to generate multi-platform page code; design tokens and component specs reused with generation; design finalization triggers generation in parallel with development |
| **⚙️ Engineering Layer** | Contract-Driven Generation | OpenAPI contracts as the single source of truth; Java → contract → TS one-way generation; contract changes trigger codegen and expose type mismatches at compile time; AI performs cross-platform atomic changes |
| **🚀 Delivery Pipeline Layer** | AI-Augmented DevOps | Dual pipelines + contract-triggered linkage; affected-only builds; contract tests + E2E validate fusion consistency; AI generates tests, reviews code and deployment configs |
| **🏗️ Target Architecture Layer** | Multi-Platform Unified Full-Stack | Micro-frontends unify multi-platform; multi-language backend services split by business domain (supporting microservice architectures such as Spring Cloud); BFF adapts each client; one backend serves all platforms with independent deployment |
| **☁️ Infrastructure Layer** | Cloud-Native Architecture | K8s orchestration + service mesh + IaC; codified, reproducible environments; elastic scaling, rolling updates and self-healing |
| **🧩 Engineering Collaboration Layer** | Monorepo | pnpm workspace + Gradle multi-module + Nx in one repository; a single commit covers frontend, backend and contracts; AI performs atomic cross-platform changes with full-stack context |
| **🔗 Tri-State Collaborative Debugging** | Full-Platform AI-Driven | Frontend, backend and database in the same contract and code view — AI generates, changes and validates all three states in sync; debugging shifts to pre-commit with automated pipeline validation |

---

## 📁 Core Directory Structure

```text
apps/                                          ✅ All independently runnable applications
├── bieyuan_admin/                             Vue3 + Vite admin
│   ├── by-demo-main/                          Main app (host)
│   └── by-demo-member-management/             Sub-app (micro-frontend)
├── bieyuan_desktop/                           Electron desktop (reuses admin pages)
├── bieyuan_reactNative/                       React Native (Expo)
├── bieyuan_flutter/                           Flutter (lib/api generated by the Dart template)
├── bieyuan_uniapp/                            UniApp cross-platform (incl. legacy-wechat mini-program)
└── bieyuan_kmp/                               Kotlin Multiplatform (androidApp / iosApp / shared)

services/                                      ✅ Multi-language backend services
├── java/                                      Spring Cloud microservices (BieYuan-Cloud structure, pure Boot3 stack)
│   ├── bieyuan-gateway/                       Gateway 8080: route prefixes aligned with each contract's servers.url
│   ├── bieyuan-auth/                          Auth 9200 (/login /captchaImage /getInfo /getRouters, RuoYi style)
│   ├── bieyuan-api/                           Feign remote interfaces
│   ├── bieyuan-common/                        Shared responses/utilities
│   ├── bieyuan-modules/
│   │   ├── bieyuan-system/                    Users/Roles/Menus
│   │   ├── bieyuan-gen/  bieyuan-job/  bieyuan-file/
│   │   └── bieyuan-movie/  bieyuan-review/  bieyuan-chart/  bieyuan-tv/  bieyuan-collection/
│   ├── bieyuan-visual/
│   └── sql/
├── python/                                    Python services (uv workspace, Python 3.15)
│   ├── pyproject.toml                         uv workspace root (shared dependencies and members)
│   ├── shared/bieyuan_contract/               Pure Python shared contract models and validation tools
│   ├── bieyuan-report/                        Django + DRF reporting backend (config/settings, core, apps, tests)
│   └── bieyuan-ai-agent/                      FastAPI AI Agent (app/main.py, app/api, app/core, tests)
├── go/                                        Go services (reserved)
├── node/                                      Node services (reserved)
├── php/                                       PHP services (reserved)
├── rust/                                      Rust services (reserved)
└── dotnet/                                    .NET services (reserved)
```

> **AI-driven tri-state collaboration across the full platform**: frontend, backend and database live in the same contract and the same code view — generated, changed and verified in sync by AI.

#### How the Three States Collaborate & Debug Together

| State | Traditional Debugging | AI-Driven Tri-State Collaboration |
| --- | --- | --- |
| **Data (Database)** | Backend creates tables first; frontend unaware of fields, waiting for API docs | Schema change triggers downstream: AI syncs entities, DTOs, contracts and frontend types |
| **Backend (Spring Cloud)** | Controllers written first, docs lag behind | Contract derived from Schema; backend implementation generated/modified with the contract |
| **Frontend (Multi-Platform)** | Handwritten API types; field mismatches found during debugging | Types generated from contracts; Schema field change → compile-time error on the frontend |
| **Debug Timing** | All three sides finished, then debug in a test environment | Consistency verified in the Monorepo pre-commit; debugging shifts earlier |
| **Validation** | Manual page clicks, log reading, field comparison | Contract tests + Schema migration tests + automated E2E |

> **Key change**: debugging is no longer "three people scheduling a meeting to align on APIs" — AI completes all three states in a single task and the pipeline automatically validates tri-state consistency. Humans review AI changes instead of acting as the "human synchronizer" between states.

#### Technical Anchors: Two Chains Between States

- **Chain 1: Schema → Backend → Contract** — Database migration scripts (Flyway/Liquibase) or ORM entity changes → AI generates/modifies Spring entities, DTOs, Repositories and Controllers → OpenAPI produced via springdoc-openapi or contract-first.
- **Chain 2: Contract → Frontend Types & Calls** — OpenAPI contract → openapi-typescript / orval generates TS types and API clients → consumed uniformly by all platforms (Web, mobile, mini-program, desktop) → field mismatches exposed at compile time.

The AI execution loop: **change Schema → change Java entities & DTOs → update contract → re-run codegen → fix frontend compile errors → run contract & migration tests → one commit**. This loop only works in a Monorepo — tri-state code, migration scripts, contract files and generated artifacts all live in one workspace, giving AI full context.

---

### Traditional Development vs. AI Full-Stack Fusion

| Layer | Traditional Development | AI Full-Stack Fusion | Core Difference |
| --- | --- | --- | --- |
| 🎨 Product Design | Designers deliver mockups, developers replicate them, details often drift | Hand the design to AI, get multi-platform pages directly | Designs become code directly, no manual translation |
| ⚙️ Engineering | Frontend and backend work separately, APIs synced verbally | Contracts defined once, code generated from them | Change an API once, both sides update together — no mismatches |
| 🚀 Delivery Pipeline | Separate pipelines; issues surface during debugging | Automated tests + only build what changed | Integration problems caught at commit time, not at launch |
| 🏗️ Target Architecture | One system per platform, reinventing the wheel | One set of microservices serves every platform | Write business logic once — Web, App and mini-programs all use it |
| ☁️ Infrastructure | Manual environment setup and scaling | Containers deploy and scale automatically | Environment config lives in code — runs the same everywhere |
| 🧩 Engineering Collaboration | Code split across several repos, constantly shuttled | All code managed in one repository | Change once, frontend and backend update together — no triple releases |

---

## 🔊 Multi-Platform Support

| Platform | Tech Stack | Editor |
| --- | --- | --- |
| **Web Frontend** | Vue3 + Pinia + Vite + TS + Element Plus | VSCode |
| **Mobile Solution 1** | Uniapp + Vue3 + Pinia + Vite + TS | VSCode |
| **Mobile Solution 2** | Flutter + GetX | VSCode |
| **Mobile Solution 3** | ReactNative + Expo | VSCode |
| **Mini-Program** | Uniapp + Vue3 + Pinia + Vite + TS (WeChat / Alipay / Douyin) | VSCode |
| **Desktop** | Electron + Vue3 + Pinia + Vite + TS + Element Plus | VSCode |

> All solutions are deeply integrated with the AI programming assistant Skill specification library: designs/prototypes → AI generates multi-platform page code, unified output by the same fusion system.

## 🔊 Installation Instructions

> This project is an **integrated full-stack system with both frontend and backend** — it includes not only multi-platform frontend applications but also a Spring Cloud microservice backend. Both must be deployed together.
>
> The backend adopts the **Spring Cloud standard architecture based on RuoYi admin system**: <https://doc.ruoyi.vip/>

```bash
# ========== Environment Preparation (Frontend) ==========
# Windows 10 install node: node-v20.19.1-x64.msi(https://nodejs.org/download/release/v20.19.1/node-v20.19.1-x64.msi)
# CSS compilation format validation: stylelint (must install)
# Vue3 TS formatting: Vue - Official (must install)
# Import auto-completion: Auto Import (must install)
# Auto-complete HTML tags: Auto Close Tag (recommended)
# Auto-rename HTML tags: Auto Rename Tag (recommended)
# View imported dependency module sizes: Import Cost (optional)
# View git commit history: Git History (optional)

# ========== Clone Project ==========
git clone https://github.com/bieyuan-fullstack/wit-fusion.git

# ========== Package Managers & Registry ==========
npm install -g pnpm                                  # Install pnpm
npm install -g cnpm --registry=https://registry.npmmirror.com  # Install Taobao mirror
npm install -g yarn                                  # Install yarn

npm config get registry                              # View current npm registry
npm set registry https://registry.npmmirror.com/     # Set npm registry
pnpm config get registry                             # View current pnpm registry
pnpm set config registry https://registry.npmmirror.com/  # Set pnpm registry
yarn config get registry                             # View current yarn registry
yarn config set registry https://registry.npmmirror.com/  # Set yarn registry

# ========== Install & Run ==========
pnpm i                                               # Install dependencies (pnpm, yarn, cnpm, npm all work, pnpm or cnpm recommended)
npm run dev                                          # Local development
npm run build                                        # Production build

# ========== Cache Management ==========
npm config get cache                                 # npm view cache path
npm cache clean --force                              # npm clear cache
pnpm store path                                      # pnpm view cache path
pnpm store prune                                     # pnpm clear cache
yarn cache dir                                       # yarn view cache path
yarn cache clean                                     # yarn clear cache
```

### Backend Deployment (Spring Cloud Microservices)

```bash
# ========== Environment Preparation (Backend) ==========
# JDK 17+, Maven 3.8+, MySQL 8.0, Redis 6+, Nacos 2.x (registry & config center)

# ========== Clone & Initialize ==========
git clone <backend-repo-url>                         # Clone backend project (Gradle multi-module)
# Execute initialization scripts in sql/ against MySQL
# Import config files from config/ into the Nacos console

# ========== Local Development ==========
# Start infrastructure first: MySQL, Redis, Nacos
# Start services in order: gateway -> auth -> system, then business modules

# ========== Production Deployment ==========
mvn clean package -DskipTests                        # Maven packaging (or gradle bootJar)
# Each microservice deployed as a jar, exposed via the gateway
# Recommended: Docker images + Kubernetes orchestration (health checks, autoscaling, rolling updates)
```

#### Standard Microservice Deployment

The backend is based on the RuoYi-Cloud standard microservice architecture. Full deployment docs: <https://doc.ruoyi.vip/ruoyi-cloud/>

Standard deployment steps:

```bash
# 1. Start infrastructure (MySQL, Redis, Nacos)
#    Use the docker-compose.yml above to launch them in one command

# 2. Initialize databases
#    Run sql/ry-cloud/ry_config_*.sql (Nacos config database)
#    Run sql/ry-cloud/ry_*.sql (business databases)

# 3. Import Nacos configuration
#    Import configs from sql/ry-cloud/ry_config_*.sql into the Nacos console
#    Update MySQL/Redis connections in application-dev.yml

# 4. Package
mvn clean package -DskipTests

# 5. Start services in order
#    Nacos -> gateway -> auth -> system -> other business modules
```

#### Recommended Component Versions

| Component | Recommended Version | Notes |
| --- | --- | --- |
| JDK | 17 / 21 (LTS) | Spring Cloud 2023.x requires JDK 17+ |
| Maven | 3.8+ | Or Gradle 8.x multi-module build |
| MySQL | 8.0+ | Master-slave optional, depends on business scale |
| Redis | 6.2+ / 7.x | Cache, distributed locks, token storage |
| Nacos | 2.2+ | Registry + config center, cluster deployment recommended |
| Sentinel | 1.8+ | Flow control & degradation (optional) |

#### Launch Infrastructure with Docker Compose

```yaml
# docker-compose.yml —— Quickly spin up MySQL + Redis + Nacos for local/testing
version: "3.8"
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root123
    ports: ["3306:3306"]
    volumes:
      - ./sql:/docker-entrypoint-initdb.d   # Auto-run init scripts on first start
  redis:
    image: redis:7
    ports: ["6379:6379"]
  nacos:
    image: nacos/nacos-server:v2.2.3
    environment:
      MODE: standalone
    ports: ["8848:8848", "9848:9848"]
```

```bash
docker compose up -d                                  # Launch infrastructure in one command
```

#### Hosting Frontend Assets (Nginx)

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;                       # Frontend build output (npm run build)
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;             # History router fallback
    }

    location /api/ {
        proxy_pass http://gateway:8080/;              # Reverse proxy to Spring Cloud gateway
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🔊 Startup Process

Understanding the entire framework workflow will greatly help our future development. The following is the framework workflow for accessing a webpage, logic code `src/wit/plugins/permissions.js`.

![Route guard permission flow](https://www.bieyuan.cc/flowchart.svg)

- After the website starts, it loads global configuration
- When a user visits a page (e.g., `/index`), it verifies if there is a token, if not, redirects to `/login` page
- After holding the token, it gets user information through `/userInfo` interface (including: username, avatar, guard)
- According to global configuration, choose frontend export routes or backend export routes, filter based on user roles and ability, put into vue router
- Open `/index` page

## 🔊 Browser Support

Modern browsers and Internet Explorer 11+.

| [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/edge/edge_48x48.png" alt="IE / Edge" width="24px" height="24px" />](http://godban.github.io/browser-support-badge/)</br>IE / Edge | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/firefox/firefox_48x48.png" alt="Firefox" width="24px" height="24px" />](http://godban.github.io/browser-support-badge/)</br>Firefox | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/chrome/chrome_48x48.png" alt="Chrome" width="24px" height="24px" />](http://godban.github.io/browser-support-badge/)</br>Chrome | [<img src="https://raw.githubusercontent.com/alrra/browser-logos/master/src/safari/safari_48x48.png" alt="Safari" width="24px" height="24px" />](http://godban.github.io/browser-support-badge/)</br>Safari |
| --------- | --------- | --------- | --------- |
| IE11, Edge | last 2 versions | last 2 versions | last 2 versions |

## 🔊 License

[MIT](https://github.com/bieyuan-fullstack/wit-fusion/blob/main/LICENSE)

Copyright (c) 2019-present bieyuan
