# PHP（Laravel） %{#php}%

PHP 服务约定使用 **Laravel**（不是 ThinkPHP），目录为 `services/php/<服务名>/`。当前 `services/php/` 仅保留 `.gitkeep`。

## 现状 %{#status}%

| 项 | 当前状态 |
| --- | --- |
| 目录 | `services/php/`（仅 `.gitkeep`） |
| 框架 | Laravel |
| 编排默认值 | `build: composer install --no-dev --optimize-autoloader`、`upload: ['.']`、`start: php artisan serve --host=0.0.0.0 --port={port}` |
| 示例端口 | 9213 |

## 接入步骤 %{#setup}%

1. **建目录**：`services/php/bieyuan-admin/`；
   ```bash
   composer create-project laravel/laravel bieyuan-admin
   ```
2. **声明服务**：
   ```js
   serviceDefs: {
     admin: {
       type: 'php',
       port: 9213,
       build: 'composer install --no-dev --optimize-autoloader',
       start: 'php artisan serve --host=0.0.0.0 --port={port}',
       upload: ['.'],
     },
   }
   ```
3. **契约消费**：用 `openapi-generator` 的 `php` 模板生成模型与接口，Controller 实现生成接口；不要手写第二份 DTO。

## 构建与启动 %{#build}%

```bash
cd services/php/bieyuan-admin

# 安装依赖（生产）
composer install --no-dev --optimize-autoloader

# 配置缓存（部署后执行）
php artisan config:cache
php artisan route:cache

# 启动
php artisan serve --host=0.0.0.0 --port=9213       # 开发/简单环境
php-fpm + nginx 反代                                # 生产推荐
```

:::warning
`php artisan serve` 是 PHP 内置服务器，仅适合低流量与联调；生产建议 php-fpm + nginx，并把 `public/` 作为站点根目录。
:::

## 测试 %{#test}%

```bash
php artisan test                # PHPUnit / Pest
php artisan test --coverage
```

建议首批用例：`/health` 路由、契约字段校验（FormRequest）、鉴权中间件、网关前缀下路由可达。

## 部署 %{#deploy}%

```bash
pnpm dev:be:dev php                   # 本地启动全部 PHP 服务
pnpm ship:be:prod php admin           # 部署指定服务
```

- 产物：整个服务目录打包上传（排除 vendor 外无额外产物），远端 `services/admin/app/`；
- 远端需 PHP + Composer；启动命令由 `start` 模板注入端口；
- `storage/`、`bootstrap/cache/` 需保持可写。
