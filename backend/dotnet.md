# .NET（ASP.NET Core） %{#dotnet}%

.NET 服务约定使用 **ASP.NET Core（.NET 8）**，典型用途是后台管理骨架（`bieyuan-admin`）。目录为 `services/dotnet/<服务名>/`，当前仅有 `.gitkeep`。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 目录 | `services/dotnet/`（仅 `.gitkeep`） |
| 框架 | ASP.NET Core（.NET 8） |
| 编排默认值 | `build: dotnet publish -c Release -o out`、`artifact: out`、`start: dotnet out/<dll> --urls http://0.0.0.0:{port}`、`devStart: dotnet run --no-launch-profile --urls http://0.0.0.0:{port}` |
| 示例端口 | 9217 |

## 接入步骤 %{#setup}%

1. **建目录**：`services/dotnet/bieyuan-admin/`；
   ```bash
   dotnet new webapi -n BieYuan.Admin -o services/dotnet/bieyuan-admin
   ```
2. **声明服务**（`dll` 指定入口程序集，`start` 里通过 `{port}` 注入端口）：
   ```js
   serviceDefs: {
     'bieyuan-admin': {
       type: 'dotnet',
       dir: 'services/dotnet/bieyuan-admin',
       port: 9217,
       build: 'dotnet publish -c Release -o out',
       artifact: 'out',
       dll: 'BieYuan.Admin.dll',
       start: 'dotnet out/BieYuan.Admin.dll --urls http://0.0.0.0:{port}',
     },
   }
   ```
3. **契约消费**：用 `openapi-generator` 的 `csharp` / `aspnetcore` 模板生成模型与接口，Controller 实现生成接口。

## 构建与启动 %{#build}%

```bash
cd services/dotnet/bieyuan-admin

# 发布（自包含产物在 out/）
dotnet publish -c Release -o out

# 运行发布产物
dotnet out/BieYuan.Admin.dll --urls http://0.0.0.0:9217
```

本地开发直接 `dotnet run`（编排脚本的 `devStart` 即此方式，免去先 publish）。

## 测试 %{#test}%

```bash
cd services/dotnet/bieyuan-admin
dotnet test                    # xUnit / NUnit 测试项目
dotnet test --collect:"XPlat Code Coverage"
```

建议首批用例：`/health` 端点、契约模型绑定校验、鉴权中间件、网关前缀路由。

## 部署 %{#deploy}%

```bash
pnpm dev:be:dev dotnet                 # 本地启动全部 .NET 服务
pnpm ship:be:prod dotnet bieyuan-admin # 部署指定服务
```

- 产物：`out/` 目录整体打包上传，远端解压到 `services/bieyuan-admin/app/`；
- 远端需安装 **.NET 8 Runtime**（`dotnet out/BieYuan.Admin.dll` 需要宿主运行时）；
- 启动命令由 `start` 模板注入端口，日志与 PID 在 `logs/` / `pids/`。
