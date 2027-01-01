# Data Caching %{#cache}%

Caching goes uniformly through `RedisService` in `bieyuan-common-redis` (a StringRedisTemplate wrapper); values are serialized with **FastJson2** (`FastJson2JsonRedisSerializer`), and every key is prefixed with `bieyuan:`.

## RedisService methods %{#service}%

| Method | Description |
| --- | --- |
| `setCacheObject(key, value)` / with timeout + TimeUnit | Write an object (optionally with a TTL) |
| `getCacheObject(key)` | Read an object |
| `deleteObject(key)` / `deleteObject(Collection)` | Delete a key / delete in batch |
| `expire(key, timeout[, unit])` | Set the TTL |
| `getExpire(key)` | Get the remaining TTL |
| `hasKey(key)` | Check whether a key exists |
| `keys(pattern)` | Match keys by pattern |
| `setCacheList(key, List)` / `getCacheList(key)` | Read / write a List |
| `setCacheSet(key, Set)` / `getCacheSet(key)` | Read / write a Set (returns BoundSetOperations) |
| `setCacheMap(key, Map)` / `getCacheMap(key)` | Read / write a whole Hash |
| `setCacheMapValue(key, hKey, value)` / `getCacheMapValue(key, hKey)` | Read / write a single Hash field |
| `getMultiCacheMapValue(key, hKeys)` | Read several Hash fields at once |
| `deleteCacheMapValue(key, hKey)` | Delete a Hash field |

```java
redisService.setCacheObject(CacheConstants.CAPTCHA_CODE_KEY + uuid, result, 2, TimeUnit.MINUTES);
LoginUser user = redisService.getCacheObject(getTokenKey(userkey));
redisService.deleteObject(getTokenKey(userkey));
```

## Cache key conventions %{#keys}%

Constants live in `CacheConstants` (`bieyuan-common-core`):

| key | Content | TTL |
| --- | --- | --- |
| `bieyuan:login_tokens:<user_key>` | Login session (LoginUser: permissions, roles, login info) | 720 minutes, renewed while idle |
| `bieyuan:captcha_codes:<uuid>` | Captcha result | 2 minutes |
| `bieyuan:sys_config:<configKey>` | Parameter cache (e.g. `sys.account.registerUser`) | Persistent, rebuilt from the parameter management page |
| `bieyuan:sys_dict:<dictType>` | Dictionary cache | Persistent, rebuilt from the dictionary management page |
| `bieyuan:pwd_err_cnt:<username>` | Wrong-password count | 10 minutes |
| `bieyuan:sys_config:sys.login.blackIPList` | Login IP blacklist (a parameter item) | Follows the parameter cache |

Every service takes its Redis database from the `REDIS_DATABASE` environment variable (default 5 locally); within one instance the `bieyuan:` prefix separates namespaces, and multiple environments are isolated with different Redis instances or databases.

## Business cache usage %{#usage}%

- **Dictionaries**: `DictUtils` (security module) reads and writes the `bieyuan:sys_dict:` cache; `SysDictTypeServiceImpl` rebuilds the cache after a dictionary change; the frontend `useDict` reads the same data via `/system/dict/data/type/{dictType}`;
- **Parameters**: `SysConfigServiceImpl.selectConfigByKey()` reads the cache first and falls back to the source; system switches such as the blacklist, the registration switch, the captcha switch and demo mode all go through the parameter cache;
- **Sessions**: see [Authentication and Login](/en/backend/java/auth.html#token) for `TokenService`.

## Cache monitoring %{#monitor}%

`CacheController` (`/monitor/cache`, permission code `monitor:cache:list`) provides the cache dashboard data:

| Endpoint | Description |
| --- | --- |
| `GET /monitor/cache` / `/getNames` | Scans keys with the `bieyuan:` prefix and groups them into a list of cache names |
| `GET /monitor/cache/getKeys/{cacheName}` | All keys under one cache |
| `GET /monitor/cache/getValue/{cacheName}/{cacheKey}` | View the content (FastJson2 deserialization) |
| `DELETE /monitor/cache/clearCacheName/{cacheName}` / `clearCacheKey/{cacheKey}` / `clearCacheAll` | Clear caches (blocked in demo mode) |

Key scanning uses `scan` rather than `keys *` to avoid blocking production instances.
