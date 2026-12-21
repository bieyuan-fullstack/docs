# Rust（Axum） %{#rust}%

Rust 服务约定使用 **Axum**，只用于高性能 / 边缘服务，不用于常规 CRUD 后台（CRUD 交给 Java / Python / Node）。目录为 `services/rust/<服务名>/`，当前仅有 `.gitkeep`。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 目录 | `services/rust/`（仅 `.gitkeep`） |
| 框架 | Axum（tokio 运行时） |
| 编排默认值 | `build: cargo build --release`、`artifact: target/release/<name>`、`start: ./target/release/<name>` |
| 示例端口 | 9214 |

## 接入步骤 %{#setup}%

1. **建目录**：`services/rust/bieyuan-edge/`；
   ```bash
   cargo new services/rust/bieyuan-edge
   cd services/rust/bieyuan-edge
   cargo add axum tokio --features tokio/full
   cargo add serde --features derive
   ```
2. **入口**：`src/main.rs` 读取 `PORT`（缺省 9214），注册 `/health` 与业务路由；
3. **声明服务**：
   ```js
   serviceDefs: {
     edge: {
       type: 'rust',
       port: 9214,
       build: 'cargo build --release',
       artifact: 'target/release/edge',
       start: './target/release/edge',
     },
   }
   ```
4. **契约消费**：用 `openapi-generator` 的 `rust` / `rust-axum` 模板生成模型与 handler，业务实现生成的结构体。

## 构建与启动 %{#build}%

```bash
cd services/rust/bieyuan-edge
cargo build --release            # → target/release/edge
PORT=9214 ./target/release/edge
```

生产建议在统一工具链下交叉编译到 Linux（如 `cargo build --release --target x86_64-unknown-linux-gnu`，或使用 `cross`），避免服务器安装 Rust 工具链。

## 测试 %{#test}%

```bash
cd services/rust/bieyuan-edge
cargo test
cargo clippy -- -D warnings
cargo fmt --check
```

建议首批用例：`/health`、路由 404、契约 JSON 反序列化、错误响应的 `Problem` 结构。

## 部署 %{#deploy}%

```bash
pnpm dev:be:dev rust                  # 本地启动全部 Rust 服务
pnpm ship:be:prod rust edge           # 部署指定服务
```

- 产物只有 release 二进制，远端无需 Rust 工具链；
- 脚本会为二进制 `chmod +x`，日志与 PID 在 `logs/` / `pids/`；
- 修改后必须重新 `cargo build --release`（`SKIP_BUILD=1` 会直接上传旧产物）。
