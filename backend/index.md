# 后端 %{#backend}%

后端按语言分目录组织在 `services/` 下：所有服务对外统一由网关（8080）按路径前缀路由，对内各自独立进程与端口；本地启动与远程部署由 `scripts/deploy.mjs` 统一编排。`spec/` 中的 OpenAPI 契约是唯一事实来源，语言只是实现手段。

本文档按语言拆分，每页包含该语言的契约生成、构建打包、本地启动、测试与部署。

## 服务一览 %{#services}%

| 语言 | 目录 | 技术栈 | 构建 | 启动 | 端口（`application.yml` / 编排） |
| --- | --- | --- | --- | --- | --- |
| `java` | `services/java/` | Spring Boot 3.2.10 + Spring Cloud Alibaba（JDK 17） | `mvn clean package` | `java -jar target/bieyuan-<name>-1.0.0.jar` | gateway 8080、auth 9200、system 9206、movie 9201 / 9202、review 9202 / 9205、chart 9203、tv 9204、collection 9205 / 9207、gen 9207、job 9208、file 9209、monitor 9100 |
| `python` | `services/python/` | uv workspace：Django + DRF / FastAPI（Python 3.15） | `uv sync` + `python -m compileall` | `gunicorn config.wsgi:application` / `uvicorn app.main:app` | `bieyuan-report` 9210、`bieyuan-ai-agent` 9216 |
| `node` | `services/node/` | NestJS | `pnpm build` | `node dist/main.js` | 示例 9211（骨架未落地） |
| `go` | `services/go/` | Gin | `go build -o bin/<name> .` | `./bin/<name>` | 示例 9212（骨架未落地） |
| `php` | `services/php/` | Laravel | `composer install --no-dev --optimize-autoloader` | `php artisan serve --host=0.0.0.0 --port={port}` | 示例 9213（骨架未落地） |
| `rust` | `services/rust/` | Axum（高性能 / 边缘服务） | `cargo build --release` | `./target/release/<name>` | 示例 9214（骨架未落地） |
| `dotnet` | `services/dotnet/` | ASP.NET Core（.NET 8） | `dotnet publish -c Release -o out` | `dotnet out/<dll> --urls http://0.0.0.0:{port}` | 示例 9217（骨架未落地） |

落地情况：Java 为完整微服务；Python 已有两个可运行服务与共享契约包；Node / Go / PHP / Rust / .NET 目录仅保留 `.gitkeep`，按需在 `deploy.config.js` 的 `serviceDefs` 中声明后接入。

:::warning 端口说明
Java 服务的本地 `application.yml` 端口与部署编排表存在差异（movie、review、collection、gen）。部署时由启动脚本用 `-Dserver.port` 覆盖，本地 `dev:be:dev` 直接读 yml；排查端口时以启动日志为准。编排表中 `collection` 与 `gen` 当前都登记为 9207，同时部署这两个服务前需先调整配置。
:::

## 网关路由 %{#gateway}%

`services/java/bieyuan-gateway/src/main/resources/application.yml`，路由键与契约 `servers.url` 前缀一一对应：

| 路由 id | 路径断言 | 目标服务 | 过滤 |
| --- | --- | --- | --- |
| `auth` | `/login`、`/logout`、`/captchaImage`、`/getInfo`、`/getRouters`、`/register` | `bieyuan-auth` | 无（无前缀直连） |
| `movie` | `/movie/**` | `bieyuan-movie` | `StripPrefix=1` |
| `tv` | `/tv/**` | `bieyuan-tv` | `StripPrefix=1` |
| `chart` | `/chart/**` | `bieyuan-chart` | `StripPrefix=1` |
| `review` | `/review/**` | `bieyuan-review` | `StripPrefix=1` |
| `collection` | `/collection/**` | `bieyuan-collection` | `StripPrefix=1` |
| `system` | `/system/**` | `bieyuan-system` | `StripPrefix=1` |
| `system-druid` | `/druid/**` | `bieyuan-system` | 无 |
| `system-docs` | `/bieyuan-system/v3/api-docs` | `bieyuan-system` | `StripPrefix=1` |

网关白名单（`security.ignore.whites`）：`/login`、`/logout`、`/captchaImage`、`/register`、`/swagger-ui/**`、`/webjars/**`、`/v3/api-docs/**`、`/*/v3/api-docs`、`/druid/**`。

:::tip
网关路由改动后必须重新 `mvn package` 并重启，jar 内打包的是旧 yml。
:::

## 环境变量 %{#env}%

| 变量 | 作用 | 默认值 / 示例 |
| --- | --- | --- |
| `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_DATABASE` / `MYSQL_USER` / `MYSQL_PASSWORD` | MySQL 连接 | 端口默认 3306，库默认 `bieyuan` |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_DATABASE` / `REDIS_PASSWORD` | Redis 连接 | `127.0.0.1:6379`，db 5 |
| `NACOS_ADDR` | Nacos 注册与配置中心 | `127.0.0.1:8848` |
| `SPRING_CLOUD_NACOS_DISCOVERY_NAMESPACE` / `..._CONFIG_NAMESPACE` | Nacos 命名空间（本地 dev 与生产隔离） | 默认 `public`，本地 `dev` |
| `SPRING_PROFILES_ACTIVE` | Spring 环境 | `dev` |
| `DJANGO_SETTINGS_MODULE` / `DJANGO_DEBUG` / `DJANGO_SECRET_KEY` / `DJANGO_ALLOWED_HOSTS` | Django 报表服务 | `config.settings.dev` |
| `PORT` / `WEB_CONCURRENCY` | Python 服务监听端口 / worker 数 | `8000`（容器内）/ `2` |
| `HOST` / `AI_DEFAULT_MODEL` | AI Agent 监听地址 / 默认模型 | `0.0.0.0` / `bieyuan-ai` |

数据库地址与密码只放在本地 `.env`（Python 服务）或 `deploy/bt/deploy.config.js` / 远端 `env.sh`（Java 与部署），严禁写入仓库。

## 基础设施 %{#infra}%

`docker-compose.yml` 只启动两个依赖：

| 服务 | 镜像 | 端口 |
| --- | --- | --- |
| nacos | `nacos/nacos-server:v2.3.2`（standalone） | 8848 |
| redis | `redis:7-alpine` | 6379 |

MySQL 使用环境变量指向的远程/本地实例，不在 compose 中。

```bash
docker compose up -d
```

本地 `pnpm dev:be:dev java` 在 Redis / Nacos 不可达时会尝试通过 SSH 隧道复用远程实例（读取 `deploy.config.js` 的 `prod` 环境），失败再回退本机安装。

## 部署编排 scripts/deploy.mjs %{#deploy}%

统一入口同时负责本地起后端与远程部署：

| 场景 | 命令 |
| --- | --- |
| 本地启动 | `pnpm dev:be:dev java [服务名...]`、`pnpm dev:be:test java` |
| 远程部署后端 | `pnpm ship:be:prod java [服务名...]`、`pnpm ship:be:prod python bieyuan-report` |
| 远程部署前端 | `pnpm ship:fe:prod [应用名]` |
| 前后端混搭 | `pnpm ship all prod ...`（`all` 只表示混搭段，不是语言分组） |

**参数规则**

- 后端命令必须显式指定语言：`java / node / python / go / php / rust / dotnet`，只传服务名会报错；
- 环境与语言顺序任意（`java prod` 与 `prod java` 等价），环境缺省 `prod`；
- 语言后追加服务名可限定范围，省略则部署该语言下全部服务；
- `fe` 段只收前端应用，`be` 段只收后端目标。

**自动流程**

1. **构建**：Java 走 `mvn -q -T 1C clean package -DskipTests -f services/java/pom.xml`；配置了 `build` 的服务在各自目录执行；`SKIP_BUILD=1` 可跳过；
2. **收集产物**：Java jar 复制到 `deploy/bt/jars/`；非 Java 服务按 `artifact` + `upload` 打成 `deploy/bt/artifacts/<服务名>.tgz`（默认排除 `node_modules` / `.git` / `__pycache__` / `.venv` 等）；
3. **上传**：jar 传到远端 `jars/`；tgz 解压到 `services/<服务名>/app/`；
4. **生成 `env.sh`**：注入 `MYSQL_*`、`NACOS_ADDR`、`REDIS_*`、`JAVA_BIN`、`XMS`、`XMX`，不上传仓库；
5. **启动**：纯 Java 用 `deploy.sh`；含非 Java 服务时生成 `deploy-multi.sh`（PID / 日志 / 端口健康等待）；
6. **健康检查**：逐端口探测，日志在远端 `logs/<服务名>.log`，PID 在 `pids/<服务名>.pid`；
7. **前端**：构建后 tar 上传解压，配置了 `domain` 时生成 nginx 反代到 8080 的站点配置。

**部署配置字段**（`deploy/bt/deploy.config.js`，模板 `deploy.config.example.js`）

| 字段 | 说明 |
| --- | --- |
| `envs.<env>.host/port/user/password` | SSH 目标；密码留空则用本机 ssh key |
| `envs.<env>.remoteDir` | 远端部署根目录 |
| `envs.<env>.db` | `{ host, port, name, user, password }`，用于生成 `env.sh` |
| `envs.<env>.nacos` / `redis` | Nacos 地址、Redis 连接 |
| `envs.<env>.domain` | 前端 API 域名（nginx 反代到网关），留空不生成 |
| `envs.<env>.xms/xmx` | JVM 堆参数 |
| `services` | 参与全量部署的 Java 服务名数组 |
| `serviceDefs.<name>` | 多语言服务：`type` / `dir` / `port` / `build` / `start` / `artifact` / `upload` / `install` / `jar` / `dll` / `devStart` / `exclude` |
| `apps.<name>` | 前端应用：`dir` / `build` / `dist` / `remoteDir` / `domain` |

`deploy.config.js`、`env.sh`、`jars/`、`artifacts/` 均已 gitignore，凭据严禁入库。

## 手动部署（备用） %{#manual}%

将 `deploy/bt/deploy.sh` 与 `jars/` 上传到服务器（如 `/www/wwwroot/bieyuan-deploy`），同目录创建 `env.sh`（内容同上面的自动生成版本）：

```bash
chmod +x deploy.sh && chmod 600 env.sh
./deploy.sh                       # 全部 Java 服务
./deploy.sh gateway auth system   # 只重启指定服务
```

`deploy.sh` 的服务表与端口：gateway 8080、auth 9200、system 9206、movie 9202、tv 9204、chart 9203、review 9205、collection 9207、file 9209、job 9208。启动方式为 `nohup java -Xms.. -Xmx.. -Dserver.port=<port> -jar ...`，不注册宝塔「Java 项目」面板。

## 各语言文档 %{#languages}%

| 文档 | 内容 |
| --- | --- |
| [Java（Spring Cloud）](/backend/java.html) | 模块划分、端口、契约生成、Maven 构建、启动与部署、测试现状 |
| [Python（Django + FastAPI）](/backend/python.html) | uv workspace、两个服务、共享契约包、pytest、Docker 镜像、部署 |
| [Node（NestJS）](/backend/node.html) | 骨架现状与接入步骤、构建启动测试约定 |
| [Go（Gin）](/backend/go.html) | 骨架现状与接入步骤、交叉编译、测试约定 |
| [PHP（Laravel）](/backend/php.html) | 骨架现状与接入步骤、composer 构建、测试约定 |
| [Rust（Axum）](/backend/rust.html) | 骨架现状与接入步骤、release 构建、测试约定 |
| [.NET（ASP.NET Core）](/backend/dotnet.html) | 骨架现状与接入步骤、publish、测试约定 |

## 注意事项 %{#notes}%

- `services/` 下禁止混入 RuoYi-Vue 单体源码（如 `ruoyi-modules`），业务实现参考若依但不引入其代码；
- 新增服务需在 `deploy.config.js` 的 `services` 或 `serviceDefs` 中声明，否则不参与全量部署；
- 远端服务器需准备对应运行时（Node / Python / PHP / .NET Runtime 等；Go / Rust 上传编译产物即可）；
- 新增多语言服务前先评估服务器内存，避免与 Nacos、MySQL 及 Java 服务争抢；
- 桌面端与 App 不走 `ship` 部署，保持各自打包方式。
