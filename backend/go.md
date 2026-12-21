# Go（Gin） %{#go}%

Go 服务约定使用 **Gin**，目录为 `services/go/<服务名>/`，定位是轻量、高并发的业务或边缘接口。当前 `services/go/` 仅保留 `.gitkeep`。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 目录 | `services/go/`（仅 `.gitkeep`） |
| 框架 | Gin |
| 编排默认值 | `build: go build -o bin/<name> .`、`artifact: bin/<name>`、`start: ./bin/<name>` |
| 示例端口 | 9212 |

## 接入步骤 %{#setup}%

1. **建目录**：`services/go/bieyuan-core/`；
   ```bash
   cd services/go/bieyuan-core
   go mod init github.com/bieyuan-fullstack/bieyuan/services/go/bieyuan-core
   go get github.com/gin-gonic/gin
   ```
2. **入口**：`main.go` 读取 `PORT` 环境变量（缺省 9212）并注册 `/health` 与业务路由；
3. **声明服务**：
   ```js
   serviceDefs: {
     core: {
       type: 'go',
       port: 9212,
       build: 'go build -o bin/core .',
       artifact: 'bin/core',
       start: './bin/core',
     },
   }
   ```
4. **契约消费**：用 `openapi-generator` 的 `go-gin-server` 模板生成 handler 接口与模型，业务层实现生成接口；或生成 `go` client 供其他服务调用。

## 构建与启动 %{#build}%

```bash
cd services/go/bieyuan-core
go build -o bin/core .                # 本机二进制
PORT=9212 ./bin/core

# 交叉编译到 Linux（部署用）
GOOS=linux GOARCH=amd64 go build -o bin/core .
```

## 测试 %{#test}%

```bash
cd services/go/bieyuan-core
go test ./...                 # 全部单测
go test ./... -race -cover    # 竞态 + 覆盖率
go vet ./...
```

建议首批用例：健康检查、路由 404、契约模型 JSON 编解码、鉴权中间件。

## 部署 %{#deploy}%

```bash
pnpm dev:be:dev go                    # 本地启动全部 Go 服务
pnpm ship:be:prod go core             # 部署指定服务
```

- 产物只有编译好的二进制（`bin/core`），远端无需 Go 运行时；
- 远端启动前脚本会 `chmod +x`，日志与 PID 在 `logs/` / `pids/`；
- 交叉编译时必须产出 Linux 可执行文件（`GOOS=linux`）。
