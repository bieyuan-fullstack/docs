# .NET (ASP.NET Core) %{#dotnet}%

.NET services use **ASP.NET Core (.NET 8)**, typically for admin skeletons such as `bieyuan-admin`. The directory currently holds only `.gitkeep`.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Directory | `services/dotnet/` (only `.gitkeep`) |
| Framework | ASP.NET Core (.NET 8) |
| Orchestration defaults | `build: dotnet publish -c Release -o out`, `artifact: out`, `start: dotnet out/<dll> --urls http://0.0.0.0:{port}`, `devStart: dotnet run --no-launch-profile --urls http://0.0.0.0:{port}` |
| Example port | 9217 |

## Onboarding %{#setup}%

1. **Create the directory**: `services/dotnet/bieyuan-admin/`
   ```bash
   dotnet new webapi -n BieYuan.Admin -o services/dotnet/bieyuan-admin
   ```
2. **Declare the service** (`dll` is the entry assembly, `{port}` is substituted):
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
3. **Contract consumption**: generate models/interfaces with the `csharp` / `aspnetcore` template and implement them in controllers.

## Build and start %{#build}%

```bash
cd services/dotnet/bieyuan-admin

dotnet publish -c Release -o out

dotnet out/BieYuan.Admin.dll --urls http://0.0.0.0:9217
```

For local development use `dotnet run` (the orchestrator's `devStart`), which avoids publishing first.

## Testing %{#test}%

```bash
cd services/dotnet/bieyuan-admin
dotnet test
dotnet test --collect:"XPlat Code Coverage"
```

Suggested first tests: `/health` endpoint, contract model binding validation, auth middleware, gateway-prefix routing.

## Deployment %{#deploy}%

```bash
pnpm dev:be:dev dotnet                 # all .NET services locally
pnpm ship:be:prod dotnet bieyuan-admin # deploy one service
```

- Artifacts: the `out/` directory is packed and extracted to `services/bieyuan-admin/app/`;
- The server needs the **.NET 8 Runtime**;
- The `start` template injects the port; logs and PIDs go to `logs/` and `pids/`.
