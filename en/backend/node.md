# Node (NestJS) %{#node}%

Node services use **NestJS** and live in `services/node/<service>/`. The directory currently holds only `.gitkeep`; this page documents the conventions and onboarding steps.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Directory | `services/node/` (only `.gitkeep`) |
| Framework | NestJS (TypeScript) |
| Orchestration defaults | `build: pnpm build`, `start: node dist/main.js`, `artifact: dist`, `upload: ['package.json', 'pnpm-lock.yaml', 'yarn.lock', 'package-lock.json']` |
| Example port | 9211 (avoiding 8080 and the occupied 9200–9217 range) |

## Onboarding %{#setup}%

1. **Create the directory**: `services/node/bieyuan-web/`
   ```bash
   npx @nestjs/cli new bieyuan-web --package-manager pnpm
   ```
2. **Declare the service** in `deploy/bt/deploy.config.js` `serviceDefs`:
   ```js
   serviceDefs: {
     web: {
       type: 'node',
       port: 9211,
       build: 'pnpm build',
       install: 'pnpm install --prod',
       start: 'node dist/main.js',
       artifact: 'dist',
       upload: ['package.json', 'pnpm-lock.yaml'],
     },
   }
   ```
3. **Gateway route**: add `Path=/<prefix>/**` with `StripPrefix=1`, aligned with the contract `servers.url`;
4. **Contract consumption**: generate clients/types from `spec/` with the `typescript-axios` or `typescript-nestjs` template into `src/api/`; never hand-write DTOs.

## Build and start %{#build}%

```bash
pnpm install
pnpm build            # → dist/
node dist/main.js     # production
```

The port comes from `PORT` (injected by the orchestrator as 9211).

## Testing %{#test}%

```bash
pnpm test             # unit tests (Jest)
pnpm test:e2e         # e2e (supertest)
pnpm test:cov         # coverage
```

Suggested first tests: `GET /health`, contract deserialization, auth guard rejecting anonymous requests.

## Deployment %{#deploy}%

```bash
pnpm dev:be:dev node                   # all Node services locally
pnpm dev:be:dev node web               # one service
pnpm ship:be:prod node                 # deploy all Node services
pnpm ship:be:prod node web             # deploy one service
```

- Artifacts: `dist/` plus `package.json` and lockfile packed into `artifacts/web.tgz`, extracted to `services/web/app/`;
- Remote: runs `install` (`pnpm install --prod`) before `start`;
- Runtime: Node 20+ and pnpm on the server.
