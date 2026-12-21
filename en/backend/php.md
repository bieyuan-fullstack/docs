# PHP (Laravel) %{#php}%

PHP services use **Laravel** (not ThinkPHP) and live in `services/php/<service>/`. The directory currently holds only `.gitkeep`.

## Status %{#status}%

| Item | Current state |
| --- | --- |
| Directory | `services/php/` (only `.gitkeep`) |
| Framework | Laravel |
| Orchestration defaults | `build: composer install --no-dev --optimize-autoloader`, `upload: ['.']`, `start: php artisan serve --host=0.0.0.0 --port={port}` |
| Example port | 9213 |

## Onboarding %{#setup}%

1. **Create the directory**: `services/php/bieyuan-admin/`
   ```bash
   composer create-project laravel/laravel bieyuan-admin
   ```
2. **Declare the service**:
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
3. **Contract consumption**: generate models/interfaces with the `php` template and implement the generated interfaces.

## Build and start %{#build}%

```bash
cd services/php/bieyuan-admin

composer install --no-dev --optimize-autoloader

php artisan config:cache
php artisan route:cache

php artisan serve --host=0.0.0.0 --port=9213       # dev / simple setups
# production: php-fpm behind nginx, document root = public/
```

:::warning
`php artisan serve` is the built-in server and is suitable only for low traffic and integration testing. Use php-fpm + nginx in production.
:::

## Testing %{#test}%

```bash
php artisan test
php artisan test --coverage
```

Suggested first tests: `/health`, contract field validation (FormRequest), auth middleware, routes reachable under the gateway prefix.

## Deployment %{#deploy}%

```bash
pnpm dev:be:dev php                   # all PHP services locally
pnpm ship:be:prod php admin           # deploy one service
```

- Artifacts: the whole service directory is uploaded and extracted to `services/admin/app/`;
- The server needs PHP + Composer;
- `storage/` and `bootstrap/cache/` must stay writable.
