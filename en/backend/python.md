# Python (Django + FastAPI) %{#python}%

`services/python/` is a uv workspace (Python 3.15) with one shared contract package and two runnable services: a Django + DRF report backend and a FastAPI AI agent.

## Structure %{#structure}%

```
services/python/
├── pyproject.toml                 uv workspace root; dev deps: pytest>=8.0, httpx>=0.27
├── shared/
│   └── bieyuan_contract/          Pure-Python shared contract package (name: bieyuan-contract)
│       └── src/bieyuan_contract/{__init__,models,validators}.py
├── bieyuan-report/                Django + DRF report backend (port 9210)
│   ├── manage.py
│   ├── config/{settings/{base,dev,prod,test},urls,wsgi,asgi}.py
│   ├── core/{contract,exceptions,middleware,pagination,permissions}.py
│   ├── apps/{movie,report}/{models,serializers,views,urls}.py
│   ├── tests/{test_api,test_contract}.py
│   ├── scripts/entrypoint.sh
│   ├── Dockerfile
│   └── .env.example
└── bieyuan-ai-agent/              FastAPI AI Agent (port 9216)
    ├── app/{main.py,api/routes.py,core/config.py}
    ├── tests/test_agent.py
    └── Dockerfile
```

Workspace members (`pyproject.toml`):

```toml
[tool.uv.workspace]
members = ["shared/bieyuan_contract", "bieyuan-report", "bieyuan-ai-agent"]

[dependency-groups]
dev = ["pytest>=8.0", "httpx>=0.27"]
```

## Service 1: bieyuan-report (Django + DRF) %{#report}%

**Dependencies** (`bieyuan-report/pyproject.toml`): `django>=5.0,<6.0`, `djangorestframework>=3.15`, `gunicorn>=22.0`, `pymysql>=1.1`, `bieyuan-contract` (workspace); build backend `hatchling`, wheel packages `config`, `core`, `apps`.

**Routes**

| Path | Description |
| --- | --- |
| `/health/` | Health check, returns `{ status: 'ok', service: 'bieyuan-report' }` |
| `/api/movies/` | Movie list (`apps.movie`) |
| `/api/reports/` | Report list (`apps.report`) |

**Core modules**

| Module | Purpose |
| --- | --- |
| `core/middleware.py` | `TenantMiddleware` (tenant resolution), `ContractValidationMiddleware` (contract validation) |
| `core/pagination.py` | `StandardPagination`, 20 items per page |
| `core/permissions.py` | `TenantHeaderPermission` validates the tenant header |
| `core/exceptions.py` | Unified handler `api_exception_handler` |
| `core/contract.py` | `validate_contract(model, data)` using shared contract models |

**Configuration**: `DJANGO_SETTINGS_MODULE` selects `config.settings.dev/test/prod`; without `MYSQL_HOST` the database falls back to SQLite (`db.sqlite3`); timezone `Asia/Shanghai`, language `zh-hans`. `.env.example` documents `DJANGO_*`, `MYSQL_*`, `REDIS_*`.

**Contract consumption**: depends on `bieyuan-contract` to reuse `MovieBrief`, `ApiEnvelope`, `normalize_title` instead of redefining DTOs.

## Service 2: bieyuan-ai-agent (FastAPI) %{#ai-agent}%

**Endpoints**

| Method & path | Request | Response |
| --- | --- | --- |
| `GET /health` | — | `{ status: 'ok', service: 'bieyuan-ai-agent' }` |
| `POST /api/ai/chat` | `ChatRequest { prompt, model? }` | `ChatResponse { reply, model }` |

**Settings** (`app/core/config.py`): `app_name`, `service_name`, `host` (`HOST`, default `0.0.0.0`), `port` (`PORT`, default `8000`), `default_model` (`AI_DEFAULT_MODEL`, default `bieyuan-ai`).

**Contract consumption**: `ChatRequest` / `ChatResponse` / `normalize_prompt` come from `bieyuan_contract`.

## Build %{#build}%

```bash
cd services/python
uv sync                                        # create .venv and install all workspace members
python -m compileall bieyuan-report bieyuan-ai-agent shared
```

Deployment build commands (`deploy.config.example.js`):

| Service | build |
| --- | --- |
| `bieyuan-report` | `python -m compileall apps config core` |
| `bieyuan-ai-agent` | `python -m compileall app` |

## Local startup %{#dev}%

```bash
# Report backend (development)
cd services/python/bieyuan-report
DJANGO_SETTINGS_MODULE=config.settings.dev uv run python manage.py runserver 0.0.0.0:9210

# AI Agent (development)
cd services/python/bieyuan-ai-agent
uv run uvicorn app.main:app --host 0.0.0.0 --port 9216 --reload
```

Through the orchestrator (after declaring both services in `serviceDefs`):

```bash
pnpm dev:be:dev python                        # all Python services
pnpm dev:be:dev python bieyuan-report         # one service
```

## Production %{#run}%

**Report backend**: `entrypoint.sh` runs `manage.py migrate --noinput`, then `gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers ${WEB_CONCURRENCY:-2}`.

**AI Agent**: `uvicorn app.main:app --host 0.0.0.0 --port 9216`.

```bash
gunicorn config.wsgi:application --bind 0.0.0.0:9210
uvicorn app.main:app --host 0.0.0.0 --port 9216
```

## Testing %{#test}%

```bash
cd services/python
uv sync

# Django tests (Django TestCase + DRF APIClient)
uv run python bieyuan-report/manage.py test

# AI Agent tests (pytest + FastAPI TestClient)
uv run pytest bieyuan-ai-agent/tests
```

Committed tests:

| File | Coverage |
| --- | --- |
| `bieyuan-report/tests/test_api.py` | `/health/`; `/api/movies/` list (with `HTTP_X_TENANT_ID`); `/api/reports/` list |
| `bieyuan-report/tests/test_contract.py` | `MovieBrief` validation, `ApiEnvelope` defaults (`code=0`, `message='ok'`), `normalize_title` rejects blanks |
| `bieyuan-ai-agent/tests/test_agent.py` | `/health`; `POST /api/ai/chat` echoes model and prompt |

Django tests use SQLite by default; point `DJANGO_SETTINGS_MODULE=config.settings.test` at a test database to verify MySQL behavior.

## Docker %{#docker}%

Build context is `services/python` (workspace root):

```bash
docker build -f bieyuan-report/Dockerfile -t bieyuan-report services/python
docker build -f bieyuan-ai-agent/Dockerfile -t bieyuan-ai-agent services/python

docker run -p 9210:8000 --env-file bieyuan-report/.env bieyuan-report
docker run -p 9216:8000 bieyuan-ai-agent
```

Images use `python:3.15-slim`, install `shared/bieyuan_contract` and the service with uv, and listen on 8000 (`PORT`).

## Deployment %{#deploy}%

```bash
pnpm ship:be:prod python                      # all services of this language
pnpm ship:be:prod python bieyuan-report       # one service
SKIP_BUILD=1 pnpm ship:be:prod python         # skip build (bash)
```

- Artifacts: the service directory is packed as `artifacts/<name>.tgz` (excluding `.venv`, `__pycache__`, `.pytest_cache`) and extracted to `services/<name>/app/`;
- Start: `serviceDefs.start` (gunicorn / uvicorn) with `{port}` substituted;
- Logs and PIDs: remote `logs/<name>.log`, `pids/<name>.pid`;
- The server needs a Python runtime and an `install` command (e.g. `uv pip install -r requirements.txt`).
