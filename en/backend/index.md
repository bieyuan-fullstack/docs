# Backend %{#backend}%

Backends are organized per language under `services/`. All services are exposed through the gateway (8080) by path prefix, while internally each runs as its own process on its own port. Local startup and remote deployment are orchestrated by `scripts/deploy.mjs`. The OpenAPI contracts in `spec/` remain the single source of truth — language is only an implementation choice.

Each language page covers contract generation, build/packaging, local startup, testing and deployment.

## Services %{#services}%

| Language | Directory | Stack | Build | Start | Ports (`application.yml` / orchestration) |
| --- | --- | --- | --- | --- | --- |
| `java` | `services/java/` | Spring Boot 3.2.10 + Spring Cloud Alibaba (JDK 17) | `mvn clean package` | `java -jar target/bieyuan-<name>-1.0.0.jar` | gateway 8080, auth 9200, system 9206, movie 9201 / 9202, review 9202 / 9205, chart 9203, tv 9204, collection 9205 / 9207, gen 9207, job 9208, file 9209, monitor 9100 |
| `python` | `services/python/` | uv workspace: Django + DRF / FastAPI (Python 3.15) | `uv sync` + `python -m compileall` | `gunicorn config.wsgi:application` / `uvicorn app.main:app` | `bieyuan-report` 9210, `bieyuan-ai-agent` 9216 |
| `node` | `services/node/` | NestJS | `pnpm build` | `node dist/main.js` | example 9211 (scaffold only) |
| `go` | `services/go/` | Gin | `go build -o bin/<name> .` | `./bin/<name>` | example 9212 (scaffold only) |
| `php` | `services/php/` | Laravel | `composer install --no-dev --optimize-autoloader` | `php artisan serve --host=0.0.0.0 --port={port}` | example 9213 (scaffold only) |
| `rust` | `services/rust/` | Axum (high-performance / edge) | `cargo build --release` | `./target/release/<name>` | example 9214 (scaffold only) |
| `dotnet` | `services/dotnet/` | ASP.NET Core (.NET 8) | `dotnet publish -c Release -o out` | `dotnet out/<dll> --urls http://0.0.0.0:{port}` | example 9217 (scaffold only) |

Status: Java runs the full microservice set; Python ships two runnable services plus a shared contract package; Node / Go / PHP / Rust / .NET hold only `.gitkeep` and are enabled by declaring entries in `serviceDefs`.

:::warning Ports
Java local `application.yml` ports differ from the deployment orchestration table (movie, review, collection, gen). Deployment overrides them with `-Dserver.port`; local `dev:be:dev` uses the YAML values. Trust the startup log when diagnosing. In the orchestration table both `collection` and `gen` are currently registered as 9207, so adjust the config before deploying both.
:::

## Gateway routes %{#gateway}%

From `services/java/bieyuan-gateway/src/main/resources/application.yml`; route keys map 1:1 to contract `servers.url` prefixes:

| Route id | Path predicate | Target | Filter |
| --- | --- | --- | --- |
| `auth` | `/login`, `/logout`, `/captchaImage`, `/getInfo`, `/getRouters`, `/register` | `bieyuan-auth` | none (no prefix) |
| `movie` | `/movie/**` | `bieyuan-movie` | `StripPrefix=1` |
| `tv` | `/tv/**` | `bieyuan-tv` | `StripPrefix=1` |
| `chart` | `/chart/**` | `bieyuan-chart` | `StripPrefix=1` |
| `review` | `/review/**` | `bieyuan-review` | `StripPrefix=1` |
| `collection` | `/collection/**` | `bieyuan-collection` | `StripPrefix=1` |
| `system` | `/system/**` | `bieyuan-system` | `StripPrefix=1` |
| `system-druid` | `/druid/**` | `bieyuan-system` | none |
| `system-docs` | `/bieyuan-system/v3/api-docs` | `bieyuan-system` | `StripPrefix=1` |

Gateway whitelist (`security.ignore.whites`): `/login`, `/logout`, `/captchaImage`, `/register`, `/swagger-ui/**`, `/webjars/**`, `/v3/api-docs/**`, `/*/v3/api-docs`, `/druid/**`.

:::tip
Rebuild (`mvn package`) and restart after changing gateway routes — the jar embeds the old YAML.
:::

## Environment variables %{#env}%

| Variable | Purpose | Default / example |
| --- | --- | --- |
| `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_DATABASE` / `MYSQL_USER` / `MYSQL_PASSWORD` | MySQL connection | port 3306, database `bieyuan` |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_DATABASE` / `REDIS_PASSWORD` | Redis connection | `127.0.0.1:6379`, db 5 |
| `NACOS_ADDR` | Nacos discovery and config | `127.0.0.1:8848` |
| `SPRING_CLOUD_NACOS_DISCOVERY_NAMESPACE` / `..._CONFIG_NAMESPACE` | Nacos namespaces (local vs prod isolation) | `public`, local `dev` |
| `SPRING_PROFILES_ACTIVE` | Spring profile | `dev` |
| `DJANGO_SETTINGS_MODULE` / `DJANGO_DEBUG` / `DJANGO_SECRET_KEY` / `DJANGO_ALLOWED_HOSTS` | Django report service | `config.settings.dev` |
| `PORT` / `WEB_CONCURRENCY` | Python port / workers | `8000` (in container) / `2` |
| `HOST` / `AI_DEFAULT_MODEL` | AI Agent bind host / default model | `0.0.0.0` / `bieyuan-ai` |

DB credentials live only in local `.env` (Python) or `deploy/bt/deploy.config.js` / remote `env.sh` (Java and deployment); never commit them.

## Infrastructure %{#infra}%

`docker-compose.yml` starts only the two dependencies:

| Service | Image | Port |
| --- | --- | --- |
| nacos | `nacos/nacos-server:v2.3.2` (standalone) | 8848 |
| redis | `redis:7-alpine` | 6379 |

MySQL is an external/local instance referenced by environment variables.

```bash
docker compose up -d
```

When Redis / Nacos are unreachable, `pnpm dev:be:dev java` tries an SSH tunnel to the remote instances from `deploy.config.js` (`prod` env) before falling back to local binaries.

## Deployment orchestration %{#deploy}%

| Scenario | Command |
| --- | --- |
| Local startup | `pnpm dev:be:dev java [services...]`, `pnpm dev:be:test java` |
| Deploy backend | `pnpm ship:be:prod java [services...]`, `pnpm ship:be:prod python bieyuan-report` |
| Deploy frontend | `pnpm ship:fe:prod [app]` |
| Mixed | `pnpm ship all prod ...` (`all` is only the mixed section, not a language group) |

**Argument rules**

- Backend commands must specify a language: `java / node / python / go / php / rust / dotnet`; a bare service name errors;
- Environment and language may come in any order (`java prod` ≡ `prod java`), environment defaults to `prod`;
- Service names after the language narrow the scope; omit them to deploy all services of that language;
- `fe` accepts only frontend apps; `be` accepts only backend targets.

**Pipeline**

1. **Build**: Java runs `mvn -q -T 1C clean package -DskipTests -f services/java/pom.xml`; services with `build` run in their own directory; `SKIP_BUILD=1` skips this;
2. **Collect**: Java jars are copied to `deploy/bt/jars/`; non-Java services are packed as `deploy/bt/artifacts/<name>.tgz` from `artifact` + `upload` (excluding `node_modules`, `.git`, `__pycache__`, `.venv` …);
3. **Upload**: jars go to remote `jars/`; tarballs extract to `services/<name>/app/`;
4. **Generate `env.sh`**: injects `MYSQL_*`, `NACOS_ADDR`, `REDIS_*`, `JAVA_BIN`, `XMS`, `XMX`; never committed;
5. **Start**: pure Java uses `deploy.sh`; with non-Java services a `deploy-multi.sh` is generated (PID, logs, port health wait);
6. **Health check**: per-port probing; logs at remote `logs/<name>.log`, PIDs at `pids/<name>.pid`;
7. **Frontend**: build, tar upload, extract; generates an nginx reverse-proxy site when `domain` is set.

**Config fields** (`deploy/bt/deploy.config.js`, template `deploy.config.example.js`)

| Field | Description |
| --- | --- |
| `envs.<env>.host/port/user/password` | SSH target; empty password uses the local ssh key |
| `envs.<env>.remoteDir` | Remote deployment root |
| `envs.<env>.db` | `{ host, port, name, user, password }` for `env.sh` |
| `envs.<env>.nacos` / `redis` | Nacos address, Redis connection |
| `envs.<env>.domain` | Frontend API domain (nginx → gateway); empty means no config |
| `envs.<env>.xms/xmx` | JVM heap |
| `services` | Java services included in full deployment |
| `serviceDefs.<name>` | Multi-language service: `type` / `dir` / `port` / `build` / `start` / `artifact` / `upload` / `install` / `jar` / `dll` / `devStart` / `exclude` |
| `apps.<name>` | Frontend app: `dir` / `build` / `dist` / `remoteDir` / `domain` |

`deploy.config.js`, `env.sh`, `jars/`, `artifacts/` are gitignored.

## Manual deployment %{#manual}%

Upload `deploy/bt/deploy.sh` and `jars/` to the server (e.g. `/www/wwwroot/bieyuan-deploy`) and create `env.sh` beside them:

```bash
chmod +x deploy.sh && chmod 600 env.sh
./deploy.sh                       # all Java services
./deploy.sh gateway auth system   # selected services
```

`deploy.sh` service table: gateway 8080, auth 9200, system 9206, movie 9202, tv 9204, chart 9203, review 9205, collection 9207, file 9209, job 9208. It starts services with `nohup java -Xms.. -Xmx.. -Dserver.port=<port> -jar ...` (not registered as a BT “Java project”).

## Language docs %{#languages}%

| Document | Contents |
| --- | --- |
| [Java (Spring Cloud)](/en/backend/java.html) | Modules, ports, contract generation, Maven build, startup, deploy, tests |
| [Python (Django + FastAPI)](/en/backend/python.html) | uv workspace, two services, shared contract package, pytest, Docker, deploy |
| [Node (NestJS)](/en/backend/node.html) | Scaffold status, onboarding steps, build/start/test conventions |
| [Go (Gin)](/en/backend/go.html) | Scaffold status, onboarding, cross-compilation, tests |
| [PHP (Laravel)](/en/backend/php.html) | Scaffold status, onboarding, composer build, tests |
| [Rust (Axum)](/en/backend/rust.html) | Scaffold status, onboarding, release build, tests |
| [.NET (ASP.NET Core)](/en/backend/dotnet.html) | Scaffold status, onboarding, publish, tests |

## Notes %{#notes}%

- Never mix RuoYi-Vue monolith sources (e.g. `ruoyi-modules`) into `services/`; business code references RuoYi but does not vendor it;
- Declare new services in `services` or `serviceDefs`, otherwise they are excluded from full deployment;
- Provision the matching runtime on the server (Node / Python / PHP / .NET Runtime; Go / Rust upload binaries);
- Size the server before adding services — Nacos, MySQL and Java services compete for memory;
- Desktop and mobile apps are not deployed via `ship`.
