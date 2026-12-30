# Node（NestJS） %{#node}%

Node 服务约定使用 **NestJS**，目录为 `services/node/<服务名>/`。当前 `services/node/` 仅保留 `.gitkeep`，尚未落地具体服务；本文档说明约定与接入步骤。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 目录 | `services/node/`（仅 `.gitkeep`） |
| 框架 | NestJS（TypeScript） |
| 编排默认值 | `build: pnpm build`、`start: node dist/main.js`、`artifact: dist`、`upload: ['package.json', 'pnpm-lock.yaml', 'yarn.lock', 'package-lock.json']` |
| 示例端口 | 9211（避开 8080 与 9200–9217 已占用段） |

## 接入步骤 %{#setup}%

1. **建目录**：`services/node/bieyuan-web/`，用 Nest CLI 初始化：
   ```bash
   npx @nestjs/cli new bieyuan-web --package-manager pnpm
   ```
2. **声明服务**：在 `deploy/bt/deploy.config.js` 的 `serviceDefs` 登记：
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
3. **网关路由**：在 `bieyuan-gateway` 的 `application.yml` 增加 `Path=/<前缀>/**` 路由（`StripPrefix=1`），与契约 `servers.url` 对齐；
4. **契约消费**：用 `openapi-generator` 的 `typescript-axios` 或 `typescript-nestjs` 模板从 `spec/` 生成客户端/类型到 `src/api/`，不手写接口 DTO。

## 构建与启动 %{#build}%

```bash
# 本地构建（在服务目录内）
pnpm install
pnpm build            # → dist/

# 生产启动
node dist/main.js
```

默认监听端口由环境变量 `PORT` 控制（Nest `main.ts` 中读取），编排脚本会注入 `PORT=9211`。

## 测试 %{#test}%

Nest 脚手架默认带 Jest：

```bash
pnpm test             # 单元测试
pnpm test:e2e         # e2e（supertest）
pnpm test:cov         # 覆盖率
```

建议首批用例：健康检查 `GET /health`、契约字段反序列化、鉴权守卫拒绝无 token 请求。

## 部署 %{#deploy}%

```bash
pnpm dev:be:dev node                   # 本地启动全部 Node 服务
pnpm dev:be:dev node web               # 只启动指定服务
pnpm ship:be:prod node                 # 部署全部 Node 服务
pnpm ship:be:prod node web             # 只部署指定服务
```

- 产物：`dist/` + `package.json` / 锁文件打成 `artifacts/web.tgz`，远端解压到 `services/web/app/`；
- 远端：先执行 `install`（`pnpm install --prod`）再 `start`，硬编码为 `node dist/main.js`；
- 运行时：服务器需安装 Node 20+ 与 pnpm。
