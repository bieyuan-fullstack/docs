# 数据缓存 %{#cache}%

缓存统一走 `bieyuan-common-redis` 的 `RedisService`（StringRedisTemplate 封装），值经 **FastJson2** 序列化（`FastJson2JsonRedisSerializer`），所有 key 以 `bieyuan:` 为前缀。

## RedisService 方法 %{#service}%

| 方法 | 说明 |
| --- | --- |
| `setCacheObject(key, value)` / 带 timeout + TimeUnit | 写对象（可带过期时间） |
| `getCacheObject(key)` | 读对象 |
| `deleteObject(key)` / `deleteObject(Collection)` | 删 key / 批量删 |
| `expire(key, timeout[, unit])` | 设置过期时间 |
| `getExpire(key)` | 获取剩余过期时间 |
| `hasKey(key)` | 判断 key 是否存在 |
| `keys(pattern)` | 按模式匹配 key |
| `setCacheList(key, List)` / `getCacheList(key)` | List 读写 |
| `setCacheSet(key, Set)` / `getCacheSet(key)` | Set 读写（返回 BoundSetOperations） |
| `setCacheMap(key, Map)` / `getCacheMap(key)` | Hash 整体读写 |
| `setCacheMapValue(key, hKey, value)` / `getCacheMapValue(key, hKey)` | Hash 单字段读写 |
| `getMultiCacheMapValue(key, hKeys)` | Hash 批量取值 |
| `deleteCacheMapValue(key, hKey)` | 删除 Hash 字段 |

```java
redisService.setCacheObject(CacheConstants.CAPTCHA_CODE_KEY + uuid, result, 2, TimeUnit.MINUTES);
LoginUser user = redisService.getCacheObject(getTokenKey(userkey));
redisService.deleteObject(getTokenKey(userkey));
```

## 缓存 key 约定 %{#keys}%

常量在 `CacheConstants`（`bieyuan-common-core`）：

| key | 内容 | 有效期 |
| --- | --- | --- |
| `bieyuan:login_tokens:<user_key>` | 登录会话（LoginUser：权限、角色、登录信息） | 720 分钟，空闲续期 |
| `bieyuan:captcha_codes:<uuid>` | 验证码结果 | 2 分钟 |
| `bieyuan:sys_config:<configKey>` | 参数缓存（如 `sys.account.registerUser`） | 持久，参数管理页刷新重建 |
| `bieyuan:sys_dict:<dictType>` | 字典缓存 | 持久，字典管理页刷新重建 |
| `bieyuan:pwd_err_cnt:<username>` | 密码错误次数 | 10 分钟 |
| `bieyuan:sys_config:sys.login.blackIPList` | 登录 IP 黑名单（参数项） | 随参数缓存 |

各服务 Redis database 统一取环境变量 `REDIS_DATABASE`（本地默认 5），同一实例内靠 `bieyuan:` 前缀区分命名空间，多环境用不同 Redis 实例或 database 隔离。

## 业务缓存用法 %{#usage}%

- **字典**：`DictUtils`（security 模块）读写 `bieyuan:sys_dict:` 缓存；`SysDictTypeServiceImpl` 在字典变更后重建缓存；前端 `useDict` 经 `/system/dict/data/type/{dictType}` 读到同一份数据；
- **参数**：`SysConfigServiceImpl.selectConfigByKey()` 先查缓存再回源；黑名单、注册开关、验证码开关、演示模式等系统开关都走参数缓存；
- **会话**：`TokenService` 见 [认证与登录](/backend/java/auth.html#token)。

## 缓存监控 %{#monitor}%

`CacheController`（`/monitor/cache`，权限码 `monitor:cache:list`）提供缓存面板数据：

| 端点 | 说明 |
| --- | --- |
| `GET /monitor/cache` / `/getNames` | 扫描 `bieyuan:` 前缀 key 归类出缓存名称列表 |
| `GET /monitor/cache/getKeys/{cacheName}` | 某缓存下的全部 key |
| `GET /monitor/cache/getValue/{cacheName}/{cacheKey}` | 查看内容（FastJson2 反序列化） |
| `DELETE /monitor/cache/clearCacheName/{cacheName}` / `clearCacheKey/{cacheKey}` / `clearCacheAll` | 清理缓存（演示模式拦截） |

键扫描用 `scan` 而非 `keys *`，避免阻塞生产实例。
