# Java（Spring Cloud） %{#java}%

Java 是莂源后端的基准实现：Spring Boot 3.2.10 + Spring Cloud 2023.0.3 + Spring Cloud Alibaba 2023.0.1.2，JDK 17，Maven 聚合工程。

## 模块与端口 %{#modules}%

```
services/java/
├── pom.xml                     聚合：com.bieyuan:BieYuan-backend:1.0.0
├── bieyuan-gateway/            网关 8080（路由见后端总览「网关路由」）
├── bieyuan-auth/               认证 9200（/login /captchaImage /getInfo /getRouters /logout /register）
├── bieyuan-api/                Feign 远程接口与 DTO（bieyuan-api-system）
├── bieyuan-common/             公共库（core / datascope / security / redis / log 等）
├── bieyuan-modules/            业务模块
│   ├── bieyuan-system/         用户 / 角色 / 菜单 / 部门 / 岗位 / 字典 / 参数 / 公告 等
│   ├── bieyuan-gen/            代码生成
│   ├── bieyuan-job/            定时任务
│   ├── bieyuan-file/           文件服务
│   ├── bieyuan-movie/          电影条目、搜索、详情（spec/movie）
│   ├── bieyuan-review/         影评（spec/review）
│   ├── bieyuan-chart/          榜单（spec/chart）
│   ├── bieyuan-tv/             电视剧（spec/tv）
│   └── bieyuan-collection/     想看 / 看过（spec/collection）
├── bieyuan-visual/
│   └── bieyuan-monitor/        监控 9100
└── sql/                        数据库脚本（ry_20261117.sql、quartz、seata、config）
```

各服务 `src/main/resources/application.yml` 中的实际端口：

| 服务 | 端口 | 服务 | 端口 |
| --- | --- | --- | --- |
| `bieyuan-gateway` | 8080 | `bieyuan-system` | 9206 |
| `bieyuan-auth` | 9200 | `bieyuan-movie` | 9201 |
| `bieyuan-review` | 9202 | `bieyuan-chart` | 9203 |
| `bieyuan-tv` | 9204 | `bieyuan-collection` | 9205 |
| `bieyuan-gen` | 9207 | `bieyuan-job` | 9208 |
| `bieyuan-file` | 9209 | `bieyuan-monitor` | 9100 |

部署编排会用 `-Dserver.port` 覆盖为：movie 9202、review 9205、collection 9207、gen 9207（详见后端总览的端口说明）。

## 契约驱动 %{#contract}%

顶层 `pom.xml` 统一管理版本属性：

| 属性 | 值 |
| --- | --- |
| `java.version` | 17 |
| `spring-boot.version` | 3.2.10 |
| `spring-cloud.version` | 2023.0.3 |
| `spring-cloud-alibaba.version` | 2023.0.1.2 |
| `openapi-generator-maven-plugin.version` | 7.8.0 |
| `springdoc.version` | 2.6.0 |
| `mybatis-spring-boot.version` | 3.0.3 |
| `druid.version` | 1.2.23、`dynamic-ds.version` 4.3.1、`pagehelper.boot.version` 2.1.0 |

业务模块在自身 `pom.xml` 内嵌生成插件（以 `bieyuan-movie` 为例）：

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

- `interfaceOnly=true`：只生成接口与 DTO，Controller 实现接口、写业务逻辑；
- 契约变更后重新构建，实现类不匹配会**编译期报错**；
- 生成目录（`api` / `model` 包）禁止手改。

单独触发契约生成：

```bash
./scripts/gen-backend.sh
# 等价于在 services/java 下对 movie/tv/chart/review/collection 执行
# mvn -pl bieyuan-modules/bieyuan-movie ... clean generate-sources
```

## 构建与打包 %{#build}%

```bash
# 仓库根：全量构建（产物在 services/java/<模块>/target/）
mvn -f services/java/pom.xml clean package

# 跳过测试（部署脚本的默认方式）
mvn -f services/java/pom.xml clean package -DskipTests

# 只构建某个模块及其依赖
mvn -f services/java/pom.xml -pl bieyuan-modules/bieyuan-movie -am clean package
```

产物命名由各模块 `finalName` 决定：`bieyuan-<name>-1.0.0.jar`，例如 `target/bieyuan-movie-1.0.0.jar`。

:::tip Windows 环境
PowerShell 5 下 JVM / Maven 的 `-D` 参数需加引号，且不支持 `&&`；jar 被运行进程锁住时先停进程再编译（必要时先删 `target`）。
:::

## 本地启动 %{#dev}%

前置：MySQL（`MYSQL_*`）、Redis、Nacos 可用，且已完成 `mvn package`（`dev` 模式直接运行已构建的 jar，不做构建）。

```bash
pnpm dev:be:dev java                          # 全部 Java 服务
pnpm dev:be:dev java system auth gateway      # 只启动指定服务
pnpm dev:be:test java                         # 连 test 环境的 Nacos / Redis
```

脚本行为要点：

- 读取 `JAVA_HOME` 定位 java（未设置时回退本机约定路径），缺少 jar 会提示先构建；
- 默认连本地 Nacos / Redis；不可达时尝试 SSH 隧道复用 `deploy.config.js` 中 `prod` 环境实例；
- 本地统一使用独立 Nacos 命名空间 `dev`，避免与生产实例互相发现；
- 进程日志直接输出到当前终端，`Ctrl+C` 停止脚本启动的全部服务；带 `logDir` 的服务额外写 `logs/<logDir>/`。

## 测试 %{#test}%

当前仓库的 Java 模块**未提交 `src/test` 测试代码**，`mvn test` 只会跑空测试集；因此部署脚本默认 `-DskipTests`。质量保障主要来自：

1. **契约编译期校验**：改 `spec/` → 重新生成 → Controller 未适配即编译失败；
2. **契约 lint**：`redocly lint`（`spec/redocly.yaml`）；
3. 手工回归：网关路由 + 认证链路 + 业务接口联调。

补齐测试的推荐做法：

```bash
# 单元测试（JUnit 5 + Spring Boot Test）
mvn -f services/java/pom.xml -pl bieyuan-modules/bieyuan-movie test

# 契约一致性（可选引入 swagger-request-validator，用 spec 校验响应）
# 在模块 pom 增加依赖后，对 Controller 加 MockMvc 断言
```

## 部署 %{#deploy}%

```bash
pnpm ship:be:prod java                        # 生产环境全部 Java 服务
pnpm ship:be:prod java system gateway         # 只部署指定服务
pnpm ship:be:test java system                 # 部署到 test 环境
```

```powershell
# PowerShell 跳过构建，直接用已有 jar
$env:SKIP_BUILD='1'; pnpm ship:be:prod java system
```

执行细节：

- 构建：`mvn -q -T 1C clean package -DskipTests -f services/java/pom.xml`；
- 产物：jar 收集到 `deploy/bt/jars/`，上传到远端 `jars/`；
- 启动：远端 `deploy.sh`（纯 Java）或生成的 `deploy-multi.sh`，`nohup java -Xms.. -Xmx.. -Dserver.port=<port> -jar ...`；
- 日志：远端 `logs/<服务名>.log`，PID：`pids/<服务名>.pid`；
- `auth`、`system` 额外写 `logs/BieYuan-auth` / `logs/BieYuan-system`（`-Dbieyuan.log.path`）。

状态排查（服务器终端）：

```bash
jps -l | grep bieyuan
ss -tlnp | grep 8080
tail -f logs/system.log
```

## 常见问题 %{#faq}%

| 现象 | 原因与处理 |
| --- | --- |
| 网关新路由不生效 | jar 内是旧 yml，重新 `mvn package` 并重启 |
| 服务注册到错误命名空间 | 检查 `SPRING_CLOUD_NACOS_*_NAMESPACE`，本地应为 `dev` |
| 登录超时 / `Communications link failure` | MySQL 不可达，先确认远端 `mysqld` 存活 |
| 端口被占用 | 部署编排会覆盖端口；本地以 `application.yml` 为准，冲突时先停旧进程 |

## 后台开发手册 %{#handbook}%

分页、导入导出、权限控制、认证登录、异常处理、日志、缓存、数据权限、脱敏、上传、代码生成、定时任务、系统接口等后端开发能力，按若依「后台手册」的形式分章整理在下一级目录 **[后端开发手册](/backend/java/index.html)**，内容全部对照 `services/java` 实际代码编写，并标注了与若依标准版的二开差异。
