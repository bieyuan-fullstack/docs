# Go (Gin) %{#go}%

Go services use **Gin** and live in `services/go/<service>/`, targeting lightweight, high-concurrency business or edge APIs. The directory currently holds only `.gitkeep`.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Directory | `services/go/` (only `.gitkeep`) |
| Framework | Gin |
| Orchestration defaults | `build: go build -o bin/<name> .`, `artifact: bin/<name>`, `start: ./bin/<name>` |
| Example port | 9212 |

## Onboarding %{#setup}%

1. **Create the directory**: `services/go/bieyuan-core/`
   ```bash
   cd services/go/bieyuan-core
   go mod init github.com/bieyuan-fullstack/bieyuan/services/go/bieyuan-core
   go get github.com/gin-gonic/gin
   ```
2. **Entry point**: `main.go` reads `PORT` (default 9212) and registers `/health` plus business routes;
3. **Declare the service**:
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
4. **Contract consumption**: generate with the `go-gin-server` template and implement the generated handlers, or generate a `go` client for other services.

## Build and start %{#build}%

```bash
cd services/go/bieyuan-core
go build -o bin/core .                # local binary
PORT=9212 ./bin/core

# Cross-compile for deployment
GOOS=linux GOARCH=amd64 go build -o bin/core .
```

## Testing %{#test}%

```bash
cd services/go/bieyuan-core
go test ./...
go test ./... -race -cover
go vet ./...
```

Suggested first tests: health check, 404 routing, contract model JSON round-trip, auth middleware.

## Deployment %{#deploy}%

```bash
pnpm dev:be:dev go                    # all Go services locally
pnpm ship:be:prod go core             # deploy one service
```

- Only the compiled binary is shipped; no Go toolchain needed on the server;
- The script `chmod +x`s the binary; logs and PIDs go to `logs/` and `pids/`;
- Always cross-compile for Linux (`GOOS=linux`) when building on Windows/macOS.
