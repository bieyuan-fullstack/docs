# Python（Django + FastAPI） %{#python}%

`services/python/` 是一个 uv workspace（Python 3.15），包含一个共享契约包与两个可运行服务：Django + DRF 报表后台、FastAPI AI Agent。

## 目录结构 %{#structure}%

```
services/python/
├── pyproject.toml                 uv workspace 根；dev 依赖：pytest>=8.0、httpx>=0.27
├── shared/
│   └── bieyuan_contract/          纯 Python 共享契约包（包名 bieyuan-contract）
│       └── src/bieyuan_contract/{__init__,models,validators}.py
├── bieyuan-report/                Django + DRF 报表后台（端口 9210）
│   ├── manage.py
│   ├── config/{settings/{base,dev,prod,test},urls,wsgi,asgi}.py
│   ├── core/{contract,exceptions,middleware,pagination,permissions}.py
│   ├── apps/{movie,report}/{models,serializers,views,urls}.py
│   ├── tests/{test_api,test_contract}.py
│   ├── scripts/entrypoint.sh
│   ├── Dockerfile
│   └── .env.example
└── bieyuan-ai-agent/              FastAPI AI Agent（端口 9216）
    ├── app/{main.py,api/routes.py,core/config.py}
    ├── tests/test_agent.py
    └── Dockerfile
```

workspace 成员在根 `pyproject.toml` 中声明：

```toml
[tool.uv.workspace]
members = ["shared/bieyuan_contract", "bieyuan-report", "bieyuan-ai-agent"]

[dependency-groups]
dev = ["pytest>=8.0", "httpx>=0.27"]
```

## 服务一：bieyuan-report（Django + DRF） %{#report}%

**依赖与打包**（`bieyuan-report/pyproject.toml`）：`django>=5.0,<6.0`、`djangorestframework>=3.15`、`gunicorn>=22.0`、`pymysql>=1.1`、`bieyuan-contract`（workspace 依赖）；构建后端 `hatchling`，wheel 打包目录 `config`、`core`、`apps`。

**路由**

| 路径 | 说明 |
| --- | --- |
| `/health/` | 健康检查，返回 `{ status: 'ok', service: 'bieyuan-report' }` |
| `/api/movies/` | 电影列表（`apps.movie`） |
| `/api/reports/` | 报表列表（`apps.report`） |

**核心能力**

| 模块 | 作用 |
| --- | --- |
| `core/middleware.py` | `TenantMiddleware`（租户识别）、`ContractValidationMiddleware`（契约校验） |
| `core/pagination.py` | `StandardPagination`，默认每页 20 条 |
| `core/permissions.py` | `TenantHeaderPermission`，校验租户请求头 |
| `core/exceptions.py` | 统一异常处理 `api_exception_handler` |
| `core/contract.py` | `validate_contract(model, data)`，用共享契约模型校验入参 |

**配置**：`DJANGO_SETTINGS_MODULE` 切换 `config.settings.dev/test/prod`；未设置 `MYSQL_HOST` 时数据库回退 SQLite（`db.sqlite3`），生产用 MySQL；时区 `Asia/Shanghai`，语言 `zh-hans`。`.env.example` 给出 `DJANGO_*`、`MYSQL_*`、`REDIS_*` 模板。

**契约消费**：通过 workspace 依赖 `bieyuan-contract`，复用 `MovieBrief`、`ApiEnvelope`、`normalize_title` 等模型与校验函数，不重复手写 DTO。

## 服务二：bieyuan-ai-agent（FastAPI） %{#ai-agent}%

**接口**

| 方法与路径 | 入参 | 出参 |
| --- | --- | --- |
| `GET /health` | — | `{ status: 'ok', service: 'bieyuan-ai-agent' }` |
| `POST /api/ai/chat` | `ChatRequest { prompt, model? }` | `ChatResponse { reply, model }` |

**配置**（`app/core/config.py`）：`app_name`、`service_name`、`host`（`HOST`，默认 `0.0.0.0`）、`port`（`PORT`，默认 `8000`）、`default_model`（`AI_DEFAULT_MODEL`，默认 `bieyuan-ai`）。

**契约消费**：`ChatRequest` / `ChatResponse` / `normalize_prompt` 来自 `bieyuan_contract`，请求与响应结构与契约保持一致。

## 构建 %{#build}%

```bash
cd services/python
uv sync                                        # 创建 .venv 并安装 workspace 全部成员
python -m compileall bieyuan-report bieyuan-ai-agent shared
```

部署脚本对两个服务的构建命令（`deploy.config.example.js`）：

| 服务 | build |
| --- | --- |
| `bieyuan-report` | `python -m compileall apps config core` |
| `bieyuan-ai-agent` | `python -m compileall app` |

## 本地启动 %{#dev}%

```bash
# 报表后台（开发）
cd services/python/bieyuan-report
DJANGO_SETTINGS_MODULE=config.settings.dev uv run python manage.py runserver 0.0.0.0:9210

# AI Agent（开发）
cd services/python/bieyuan-ai-agent
uv run uvicorn app.main:app --host 0.0.0.0 --port 9216 --reload
```

通过编排脚本统一启动（需先在 `deploy.config.js` 的 `serviceDefs` 声明这两个服务）：

```bash
pnpm dev:be:dev python                        # 全部 Python 服务
pnpm dev:be:dev python bieyuan-report         # 只启动指定服务
```

## 生产运行 %{#run}%

**报表后台**：`entrypoint.sh` 先执行 `manage.py migrate --noinput`，再 `gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers ${WEB_CONCURRENCY:-2}`。

**AI Agent**：`uvicorn app.main:app --host 0.0.0.0 --port 9216`。

```bash
# 手工启动示例
gunicorn config.wsgi:application --bind 0.0.0.0:9210
uvicorn app.main:app --host 0.0.0.0 --port 9216
```

## 测试 %{#test}%

```bash
cd services/python
uv sync

# Django 测试（Django TestCase + DRF APIClient）
uv run python bieyuan-report/manage.py test

# AI Agent 测试（pytest + FastAPI TestClient）
uv run pytest bieyuan-ai-agent/tests
```

已提交的用例：

| 文件 | 覆盖内容 |
| --- | --- |
| `bieyuan-report/tests/test_api.py` | `/health/` 返回 ok；`/api/movies/` 列表（带 `HTTP_X_TENANT_ID`）；`/api/reports/` 列表 |
| `bieyuan-report/tests/test_contract.py` | `MovieBrief` 校验、`ApiEnvelope` 默认值（`code=0`、`message='ok'`）、`normalize_title` 拒绝空串 |
| `bieyuan-ai-agent/tests/test_agent.py` | `/health`；`POST /api/ai/chat` 返回 `model` 且 `reply` 含输入 |

Django 测试默认使用 SQLite，不依赖 MySQL；需要验证 MySQL 行为时通过 `DJANGO_SETTINGS_MODULE=config.settings.test` 指向测试库。

## Docker %{#docker}%

构建上下文为 `services/python`（workspace 根）：

```bash
docker build -f bieyuan-report/Dockerfile -t bieyuan-report services/python
docker build -f bieyuan-ai-agent/Dockerfile -t bieyuan-ai-agent services/python

docker run -p 9210:8000 --env-file bieyuan-report/.env bieyuan-report
docker run -p 9216:8000 bieyuan-ai-agent
```

镜像基于 `python:3.15-slim`，用 uv 安装 `shared/bieyuan_contract` 与目标服务，容器内监听 8000（由 `PORT` 控制）。

## 部署 %{#deploy}%

```bash
pnpm ship:be:prod python                      # 该语言下全部服务
pnpm ship:be:prod python bieyuan-report       # 只部署指定服务
SKIP_BUILD=1 pnpm ship:be:prod python         # 跳过构建（bash）
```

- 产物：整个服务目录打成 `artifacts/<服务名>.tgz`（排除 `.venv` / `__pycache__` / `.pytest_cache` 等），远端解压到 `services/<服务名>/app/`；
- 启动：按 `serviceDefs.start` 执行（gunicorn / uvicorn），端口由 `{port}` 注入；
- 日志与 PID：远端 `logs/<服务名>.log`、`pids/<服务名>.pid`；
- 远端需准备 Python 运行时与依赖安装方式（`install` 字段，如 `uv pip install -r requirements.txt`）。
