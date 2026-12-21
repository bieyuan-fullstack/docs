# Rust (Axum) %{#rust}%

Rust services use **Axum** for high-performance / edge workloads, not regular CRUD backends (use Java / Python / Node for those). The directory currently holds only `.gitkeep`.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Directory | `services/rust/` (only `.gitkeep`) |
| Framework | Axum (tokio runtime) |
| Orchestration defaults | `build: cargo build --release`, `artifact: target/release/<name>`, `start: ./target/release/<name>` |
| Example port | 9214 |

## Onboarding %{#setup}%

1. **Create the directory**: `services/rust/bieyuan-edge/`
   ```bash
   cargo new services/rust/bieyuan-edge
   cd services/rust/bieyuan-edge
   cargo add axum tokio --features tokio/full
   cargo add serde --features derive
   ```
2. **Entry point**: `src/main.rs` reads `PORT` (default 9214) and registers `/health` plus business routes;
3. **Declare the service**:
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
4. **Contract consumption**: generate with the `rust` / `rust-axum` template and implement the generated structs and handlers.

## Build and start %{#build}%

```bash
cd services/rust/bieyuan-edge
cargo build --release            # → target/release/edge
PORT=9214 ./target/release/edge
```

For production, cross-compile to Linux under a pinned toolchain (e.g. `cargo build --release --target x86_64-unknown-linux-gnu` or `cross`) so the server needs no Rust toolchain.

## Testing %{#test}%

```bash
cd services/rust/bieyuan-edge
cargo test
cargo clippy -- -D warnings
cargo fmt --check
```

Suggested first tests: `/health`, 404 routing, contract JSON deserialization, `Problem` error shape.

## Deployment %{#deploy}%

```bash
pnpm dev:be:dev rust                  # all Rust services locally
pnpm ship:be:prod rust edge           # deploy one service
```

- Only the release binary is shipped; no Rust toolchain on the server;
- The script `chmod +x`s the binary; logs and PIDs go to `logs/` and `pids/`;
- Rebuild after changes (`SKIP_BUILD=1` uploads the previous binary).
