# Authentication and Login %{#auth}%

Authentication is provided by `bieyuan-auth` (port 9200); user data is fetched from `bieyuan-system` via Feign, and session tokens are stored in Redis. Stateless JWT plus a Redis session provides double assurance: the JWT carries the user identity, while Redis stores the complete session (permissions, roles, login information).

## Endpoint List %{#endpoints}%

| Method | Path | Implementation Class | Description |
| --- | --- | --- | --- |
| POST | `/login` | TokenController | Login, returns a top-level `token` field |
| DELETE | `/logout` | TokenController | Logout (deletes the Redis session) |
| POST | `/refresh` | TokenController | Refresh the token validity period |
| POST | `/register` | TokenController | Registration (controlled by a parameter switch) |
| POST | `/unlockscreen` | TokenController | Unlock the screen lock (verifies the password) |
| GET | `/captchaImage` | SysIndexController | Arithmetic expression captcha |
| GET | `/getInfo` | SysIndexController → Feign system | Current user info, roles, permissions |
| GET | `/getRouters` | SysIndexController → Feign system | Dynamic route menus |

Gateway routes connect the above paths directly to `bieyuan-auth` (see the `auth` entry in the gateway `routes`).

## Login Flow %{#login}%

`SysLoginService.login(username, password)` executes the following in sequence:

1. **Parameter validation**: username / password must not be empty, and their lengths must fit the range in `UserConstants`;
2. **IP blacklist**: reads the parameter cache `bieyuan:sys_config:sys.login.blackIPList` and rejects the login on a hit;
3. **Remote user lookup**: `remoteUserService.getUserInfo(username, INNER)` (an `@InnerAuth` interface) returns LoginUser (including role / permission sets); accounts that are deleted (`delFlag`) or disabled (`status`) are rejected directly;
4. **Password validation**: `SysPasswordService.validate()`, BCrypt comparison; failures are counted in Redis `bieyuan:pwd_err_cnt:<username>` (expires in 10 minutes), and the account is **locked after 5 failures** (`CacheConstants.PASSWORD_MAX_RETRY_COUNT / PASSWORD_LOCK_TIME`); the counter is cleared on success;
5. **Log recording**: both successful and failed logins write a login log (`SysRecordLogService.recordLogininfor` → Feign to system for persistence), and the login IP and time in the user table are updated.

After `TokenService.createToken(loginUser)` succeeds:

- A UUID is generated as `user_key` and written into LoginUser together with the IP, location, browser, and OS;
- Redis writes `bieyuan:login_tokens:<user_key>` with a validity of **720 minutes**;
- JWT claims only contain `user_key` / `user_id` / `username`, returning `{ access_token, expires_in }`, which the Controller assembles into a top-level `token` field (consistent with the frontend contract).

```json
// POST /login response
{ "code": 200, "msg": "操作成功", "token": "<jwt>" }
```

## Captcha %{#captcha}%

`GET /captchaImage` returns an arithmetic expression image (e.g. `12 + 3 = ?`, Base64 GIF):

- The result is written to Redis `bieyuan:captcha_codes:<uuid>` and expires in 2 minutes (`Constants.CAPTCHA_EXPIRATION`);
- The switch reads the parameter cache `bieyuan:sys_config:sys.account.captchaEnabled`, enabled by default;
- At login, if `code` / `uuid` are passed they are validated (one-time, deleted after validation); if not passed, validation is skipped, and the frontend can disable the captcha through a parameter.

## Token Renewal and Session %{#token}%

| Behavior | Trigger Condition | Result |
| --- | --- | --- |
| `verifyToken` | When a request carrying a token enters a business service | If the remaining validity is under 120 minutes or the last access was more than 1 minute ago, `refreshToken` is called automatically to renew |
| `refreshToken` | Login / refresh / permission change | Rewrites the Redis session and resets the expiry to 720 minutes |
| `delLoginUser` | logout / force logout | Deletes the Redis session, and the gateway returns 401 on the next request |

The frontend clears the login session and redirects to the login page on 401; `POST /refresh` is used for silent refresh (the frontend state is kept even if the refresh fails).

## Registration and Unlock %{#register}%

- Registration is controlled by the parameter `sys.account.registerUser` (Redis cache with the ` bieyuan:sys_config:` prefix) and is rejected when not enabled;
- The registration password is BCrypt-encrypted on the auth side and written into the system user table through the `@InnerAuth` interface, and a registration log is recorded;
- Screen unlock `POST /unlockscreen` verifies the password of the currently logged-in user (BCrypt comparison) without checking the failure count.

:::tip Differences from Standard RuoYi
The top-level field of the login response is `token` rather than `access_token`; the captcha is the arithmetic expression implementation built into auth (no character captcha abstraction); Redis key prefixes uniformly use `bieyuan:`.
:::
