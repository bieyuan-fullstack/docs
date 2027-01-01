# Data Masking %{#sensitive}%

Sensitive fields are masked when an API returns JSON; this is provided by `bieyuan-common-sensitive` through the `@Sensitive` annotation plus a Jackson serializer, and it only affects output serialization, not database storage.

## Using the annotation %{#usage}%

```java
import com.bieyuan.common.sensitive.annotation.Sensitive;
import com.bieyuan.common.sensitive.enums.DesensitizedType;

public class SysUser extends BaseEntity
{
    private String userName;

    /** Phone number: 138****5678 */
    @Sensitive(desensitizedType = DesensitizedType.PHONE)
    private String phonenumber;

    /** Email: a****@qq.com */
    @Sensitive(desensitizedType = DesensitizedType.EMAIL)
    private String email;
}
```

`@Sensitive` is composed of `@JacksonAnnotationsInside` + `@JsonSerialize(using = SensitiveJsonSerializer.class)` and can be placed on a field or a getter. During serialization, if the user is an administrator (`SecurityUtils.isAdmin()`) masking is skipped; other users get the strategy-based conversion.

## Masking strategies %{#types}%

The `DesensitizedType` enum actually provides 5:

| Strategy | Effect | Implementation |
| --- | --- | --- |
| `PASSWORD` | `********` | `DesensitizedUtil.password` |
| `ID_CARD` | first 4 digits + `** **** ****` + last 4 digits | Regex replacement |
| `PHONE` | `138****5678` | Regex replacement |
| `EMAIL` | first character + `****` + `@domain` | Regex replacement |
| `BANK_CARD` | last 3 digits visible, the rest `**** **** **** ****` | Regex replacement |

## Notes %{#notes}%

- Masking applies to **all output**: entities returned by `getInfo` and by list endpoints are both affected; when the admin side really needs plaintext (for example to prefill the user edit page), the frontend should call the dedicated edit-detail endpoint or the field annotations should be adjusted;
- Excel export does not go through Jackson serialization, so `@Sensitive` does not affect the exported content; masking a sensitive column in an export must be handled with a custom `handler` at the `@Excel` level;
- When adding a new sensitive field, prefer reusing the 5 strategies; the strategy enum is extensible (add a lambda in `DesensitizedType`).

:::tip Difference from the RuoYi standard edition
The sensitive strategy enum in standard RuoYi-Cloud has a dozen or more entries (address, landline, license plate, etc.); this project narrows it down to the 5 strategies actually in use, with the same implementation approach (a custom Jackson serializer).
:::
