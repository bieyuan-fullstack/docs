# 认证与登录 %{#auth}%

认证由 `bieyuan-auth` 提供（端口 9200），用户数据经 Feign 从 `bieyuan-system` 获取，会话令牌存 Redis。无状态 JWT + Redis 会话双保险：JWT 携带用户标识，Redis 存完整会话（权限、角色、登录信息）。

## 端点清单 %{#endpoints}%

| 方法 | 路径 | 实现类 | 说明 |
| --- | --- | --- | --- |
| POST | `/login` | TokenController | 登录，返回顶层 `token` 字段 |
| DELETE | `/logout` | TokenController | 注销（删除 Redis 会话） |
| POST | `/refresh` | TokenController | 刷新令牌有效期 |
| POST | `/register` | TokenController | 注册（受参数开关控制） |
| POST | `/unlockscreen` | TokenController | 锁屏解锁（校验密码） |
| GET | `/captchaImage` | SysIndexController | 数学表达式验证码 |
| GET | `/getInfo` | SysIndexController → Feign system | 当前用户信息、角色、权限 |
| GET | `/getRouters` | SysIndexController → Feign system | 动态路由菜单 |

网关路由把上述路径直连 `bieyuan-auth`（见网关 `routes` 的 `auth` 项）。

## 登录流程 %{#login}%

`SysLoginService.login(username, password)` 依次执行：

1. **参数校验**：用户名 / 密码非空，长度符合 `UserConstants` 范围；
2. **IP 黑名单**：读参数缓存 `bieyuan:sys_config:sys.login.blackIPList`，命中则拒绝；
3. **远程取用户**：`remoteUserService.getUserInfo(username, INNER)`（`@InnerAuth` 接口），返回 LoginUser（含角色 / 权限集合）；账号已删除（`delFlag`）或停用（`status`）直接拒绝；
4. **密码校验**：`SysPasswordService.validate()`，BCrypt 比对，失败计数写 Redis `bieyuan:pwd_err_cnt:<username>`（10 分钟过期），**5 次后锁定**（`CacheConstants.PASSWORD_MAX_RETRY_COUNT / PASSWORD_LOCK_TIME`）；成功则清计数；
5. **记录日志**：登录成功 / 失败都写登录日志（`SysRecordLogService.recordLogininfor` → Feign 到 system 落库），并更新用户表登录 IP 与时间。

`TokenService.createToken(loginUser)` 成功后：

- 生成 UUID 作为 `user_key`，连同 IP、归属地、浏览器、OS 写入 LoginUser；
- Redis 写入 `bieyuan:login_tokens:<user_key>`，有效期 **720 分钟**；
- JWT claims 只放 `user_key` / `user_id` / `username`，返回 `{ access_token, expires_in }`，Controller 组装为顶层 `token` 字段（与前端契约一致）。

```json
// POST /login 响应
{ "code": 200, "msg": "操作成功", "token": "<jwt>" }
```

## 验证码 %{#captcha}%

`GET /captchaImage` 返回数学表达式图片（如 `12 + 3 = ?`，Base64 GIF）：

- 结果写 Redis `bieyuan:captcha_codes:<uuid>`，2 分钟过期（`Constants.CAPTCHA_EXPIRATION`）；
- 开关读参数缓存 `bieyuan:sys_config:sys.account.captchaEnabled`，默认开启；
- 登录时若传了 `code` / `uuid` 则校验（一次性，校验后即删）；不传则跳过，前端可在参数里关闭验证码。

## 令牌续期与会话 %{#token}%

| 行为 | 触发条件 | 结果 |
| --- | --- | --- |
| `verifyToken` | 请求携带 token 进入业务服务时 | 剩余有效期 < 120 分钟或最后访问超过 1 分钟，自动 `refreshToken` 续期 |
| `refreshToken` | 登录 / 刷新 / 权限变更 | 重写 Redis 会话，过期时间重置为 720 分钟 |
| `delLoginUser` | logout / 强退 | 删除 Redis 会话，网关下个请求返回 401 |

前端在 401 时清除登录态并跳转登录页；`POST /refresh` 用于无感刷新（刷新失败也保持前端状态）。

## 注册与解锁 %{#register}%

- 注册受参数 `sys.account.registerUser` 控制（Redis 缓存，` bieyuan:sys_config:` 前缀），未开启时拒绝；
- 注册密码在 auth 侧 BCrypt 加密后经 `@InnerAuth` 接口写入 system 用户表，并记录注册日志；
- 锁屏解锁 `POST /unlockscreen` 校验当前登录用户密码（BCrypt 比对），不校验错误次数。

:::tip 与若依标准版差异
登录响应顶层字段是 `token` 而非 `access_token`；验证码为 auth 内置数学表达式实现（无字符验证码抽象）；Redis key 前缀统一 `bieyuan:`。
:::
