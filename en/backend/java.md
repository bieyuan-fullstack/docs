# Java (Spring Cloud) %{#java}%

Java is the reference backend implementation: Spring Boot 3.2.10 + Spring Cloud 2023.0.3 + Spring Cloud Alibaba 2023.0.1.2, JDK 17, Maven multi-module project.

## Modules and ports %{#modules}%

```
services/java/
├── pom.xml                     Aggregate: com.bieyuan:BieYuan-backend:1.0.0
├── bieyuan-gateway/            Gateway 8080 (routes in the backend overview)
├── bieyuan-auth/               Auth 9200 (/login /captchaImage /getInfo /getRouters /logout /register)
├── bieyuan-api/                Feign remote interfaces and DTOs (bieyuan-api-system)
├── bieyuan-common/             Shared libraries (core / datascope / security / redis / log …)
├── bieyuan-modules/
│   ├── bieyuan-system/         Users / roles / menus / depts / posts / dicts / config / notices (MySQL + MyBatis)
│   ├── bieyuan-video/          Video management demo: VideoType categories + VideoInfo items (MySQL + MyBatis)
│   ├── bieyuan-review/         Reviews (spec/review)
│   ├── bieyuan-chart/          Charts (spec/chart)
│   └── bieyuan-collection/     Want-to-watch / watched (spec/collection)
├── bieyuan-visual/
│   └── bieyuan-monitor/        Monitoring 9100
└── sql/                        Database scripts (ry_20261117.sql, by_video_demo.sql, quartz, ry_config, ry_seata)
```

Ports in each service's `application.yml`:

| Service | Port | Service | Port |
| --- | --- | --- | --- |
| `bieyuan-gateway` | 8080 | `bieyuan-system` | 9206 |
| `bieyuan-auth` | 9200 | `bieyuan-chart` | 9203 |
| `bieyuan-review` | 9202 | `bieyuan-collection` | 9205 |
| `bieyuan-video` | 9210 | `bieyuan-monitor` | 9100 |

Deployment overrides them via `-Dserver.port` (see `deploy/bt/deploy.sh` and `scripts/deploy.mjs`): review 9205, collection 9207.

`bieyuan-video` is the reference business module: `VideoType` (categories) and `VideoInfo` (items) persisted with MyBatis in the `by_video_type` / `by_video` tables (prefix `by_`), serving `/video/type/list`, `/video/info/list` and `/video/info/{videoId}` behind the gateway. Demo data comes from `services/java/sql/by_video_demo.sql`.

## Contract-driven %{#contract}%

Version properties in the root `pom.xml`:

| Property | Value |
| --- | --- |
| `java.version` | 17 |
| `spring-boot.version` | 3.2.10 |
| `spring-cloud.version` | 2023.0.3 |
| `spring-cloud-alibaba.version` | 2023.0.1.2 |
| `openapi-generator-maven-plugin.version` | 7.8.0 |
| `springdoc.version` | 2.6.0 |
| `mybatis-spring-boot.version` | 3.0.3 |
| `druid.version` | 1.2.23, `dynamic-ds.version` 4.3.1, `pagehelper.boot.version` 2.1.0 |

Each contract-driven business module embeds the generator (`bieyuan-chart`):

```xml
<plugin>
  <groupId>org.openapitools</groupId>
  <artifactId>openapi-generator-maven-plugin</artifactId>
  <executions>
    <execution>
      <id>generate-chart-contract</id>
      <goals><goal>generate</goal></goals>
      <configuration>
        <inputSpec>${project.basedir}/../../../../spec/chart/openapi/chart.yaml</inputSpec>
        <generatorName>spring</generatorName>
        <apiPackage>com.bieyuan.chart.api</apiPackage>
        <modelPackage>com.bieyuan.chart.model</modelPackage>
        <configOptions>
          <interfaceOnly>true</interfaceOnly>
          <useSpringBoot3>true</useSpringBoot3>
        </configOptions>
      </configuration>
    </execution>
  </executions>
</plugin>
```

- `interfaceOnly=true`: only interfaces and DTOs are generated; controllers implement them;
- Contract changes break compilation when an implementation no longer matches;
- Generated `api` / `model` packages must not be edited.

Generate contracts on demand:

```bash
./scripts/gen-backend.sh
# Equivalent to `mvn ... clean generate-sources` for chart/review/collection under services/java
```

## Build and packaging %{#build}%

```bash
# From the repo root: full build (output in services/java/<module>/target/)
mvn -f services/java/pom.xml clean package

# Skip tests (deployment default)
mvn -f services/java/pom.xml clean package -DskipTests

# Single module with dependencies
mvn -f services/java/pom.xml -pl bieyuan-modules/bieyuan-video -am clean package
```

Artifact names come from each module's `finalName`: `bieyuan-<name>-1.0.0.jar` (e.g. `target/bieyuan-video-1.0.0.jar`).

:::tip Windows
PowerShell 5 needs quotes around `-D` arguments and does not support `&&`. Stop running processes (and delete `target` if necessary) when a jar is locked.
:::

## Local startup %{#dev}%

Prerequisites: reachable MySQL (`MYSQL_*`), Redis, Nacos, and a completed `mvn package` (dev mode runs existing jars and does not build).

```bash
pnpm dev:be:dev java                          # all Java services
pnpm dev:be:dev java system auth gateway      # selected services
pnpm dev:be:test java                         # use the test Nacos / Redis
```

Behavior:

- resolves `java` from `JAVA_HOME` (falls back to a local path) and errors when jars are missing;
- defaults to local Nacos / Redis; falls back to an SSH tunnel to `deploy.config.js` `prod` when unreachable;
- uses the `dev` Nacos namespace locally to avoid cross-discovery with production;
- streams logs to the terminal; `Ctrl+C` stops everything it started, and services with `logDir` also write `logs/<logDir>/`.

## Testing %{#test}%

Java modules currently contain **no `src/test` sources**, so `mvn test` runs an empty suite and deployment uses `-DskipTests`. Quality is enforced by:

1. **Compile-time contract validation** — change `spec/`, regenerate, and an unadapted controller fails compilation;
2. **Contract lint** — `redocly lint` (`spec/redocly.yaml`);
3. Manual regression across gateway routes, authentication and business endpoints.

Recommended additions:

```bash
mvn -f services/java/pom.xml -pl bieyuan-modules/bieyuan-video test

# Optional: swagger-request-validator to assert responses against the spec via MockMvc
```

## Deployment %{#deploy}%

```bash
pnpm ship:be:prod java                        # all Java services in production
pnpm ship:be:prod java system gateway         # selected services
pnpm ship:be:test java system                 # deploy to the test environment
```

```powershell
# Skip build in PowerShell
$env:SKIP_BUILD='1'; pnpm ship:be:prod java system
```

Details:

- Build: `mvn -q -T 1C clean package -DskipTests -f services/java/pom.xml`;
- Artifacts: jars to `deploy/bt/jars/`, uploaded to remote `jars/`;
- Start: remote `deploy.sh` (pure Java) or generated `deploy-multi.sh` using `nohup java -Xms.. -Xmx.. -Dserver.port=<port> -jar ...`;
- Logs: remote `logs/<name>.log`, PIDs: `pids/<name>.pid`;
- `auth` and `system` also write `logs/BieYuan-auth` / `logs/BieYuan-system` (`-Dbieyuan.log.path`).

Troubleshooting on the server:

```bash
jps -l | grep bieyuan
ss -tlnp | grep 8080
tail -f logs/system.log
```

## FAQ %{#faq}%

| Symptom | Cause and fix |
| --- | --- |
| New gateway route ignored | The jar embeds the old YAML; rebuild and restart |
| Service registers in the wrong namespace | Check `SPRING_CLOUD_NACOS_*_NAMESPACE`; local should be `dev` |
| Login timeout / `Communications link failure` | MySQL unreachable; verify `mysqld` is running |
| Port already in use | Deployment overrides ports; locally the YAML wins — stop the old process |
