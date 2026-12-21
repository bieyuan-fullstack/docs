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
│   ├── bieyuan-system/         Users / roles / menus / depts / posts / dicts / config / notices
│   ├── bieyuan-gen/            Code generation
│   ├── bieyuan-job/            Scheduled jobs
│   ├── bieyuan-file/           File service
│   ├── bieyuan-movie/          Movies, search, detail (spec/movie)
│   ├── bieyuan-review/         Reviews (spec/review)
│   ├── bieyuan-chart/          Charts (spec/chart)
│   ├── bieyuan-tv/             TV series (spec/tv)
│   └── bieyuan-collection/     Want-to-watch / watched (spec/collection)
├── bieyuan-visual/
│   └── bieyuan-monitor/        Monitoring 9100
└── sql/                        Database scripts (ry_20261117.sql, quartz, seata, config)
```

Ports in each service's `application.yml`:

| Service | Port | Service | Port |
| --- | --- | --- | --- |
| `bieyuan-gateway` | 8080 | `bieyuan-system` | 9206 |
| `bieyuan-auth` | 9200 | `bieyuan-movie` | 9201 |
| `bieyuan-review` | 9202 | `bieyuan-chart` | 9203 |
| `bieyuan-tv` | 9204 | `bieyuan-collection` | 9205 |
| `bieyuan-gen` | 9207 | `bieyuan-job` | 9208 |
| `bieyuan-file` | 9209 | `bieyuan-monitor` | 9100 |

Deployment overrides them via `-Dserver.port`: movie 9202, review 9205, collection 9207, gen 9207.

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

Each business module embeds the generator (`bieyuan-movie`):

```xml
<plugin>
  <groupId>org.openapitools</groupId>
  <artifactId>openapi-generator-maven-plugin</artifactId>
  <executions>
    <execution>
      <id>generate-movie-contract</id>
      <goals><goal>generate</goal></goals>
      <configuration>
        <inputSpec>${project.basedir}/../../../../spec/movie/openapi/movie.yaml</inputSpec>
        <generatorName>spring</generatorName>
        <apiPackage>com.bieyuan.movie.api</apiPackage>
        <modelPackage>com.bieyuan.movie.model</modelPackage>
        <configOptions>
          <interfaceOnly>true</interfaceOnly>
          <useSpringBoot3>true</useSpringBoot3>
          <skipValidateSpec>false</skipValidateSpec>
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
# Equivalent to `mvn ... clean generate-sources` for movie/tv/chart/review/collection under services/java
```

## Build and packaging %{#build}%

```bash
# From the repo root: full build (output in services/java/<module>/target/)
mvn -f services/java/pom.xml clean package

# Skip tests (deployment default)
mvn -f services/java/pom.xml clean package -DskipTests

# Single module with dependencies
mvn -f services/java/pom.xml -pl bieyuan-modules/bieyuan-movie -am clean package
```

Artifact names come from each module's `finalName`: `bieyuan-<name>-1.0.0.jar` (e.g. `target/bieyuan-movie-1.0.0.jar`).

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
mvn -f services/java/pom.xml -pl bieyuan-modules/bieyuan-movie test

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
