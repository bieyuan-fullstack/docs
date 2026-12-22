# 数据脱敏 %{#sensitive}%

接口返回 JSON 时对敏感字段脱敏，由 `bieyuan-common-sensitive` 提供：`@Sensitive` 注解 + Jackson 序列化器实现，只影响出参序列化，不影响数据库存储。

## 注解用法 %{#usage}%

```java
import com.bieyuan.common.sensitive.annotation.Sensitive;
import com.bieyuan.common.sensitive.enums.DesensitizedType;

public class SysUser extends BaseEntity
{
    private String userName;

    /** 手机号：138****5678 */
    @Sensitive(desensitizedType = DesensitizedType.PHONE)
    private String phonenumber;

    /** 邮箱：a****@qq.com */
    @Sensitive(desensitizedType = DesensitizedType.EMAIL)
    private String email;
}
```

`@Sensitive` 通过 `@JacksonAnnotationsInside` + `@JsonSerialize(using = SensitiveJsonSerializer.class)` 组合实现，标注在字段或 getter 上。序列化时若用户为管理员（`SecurityUtils.isAdmin()`）则不做脱敏，其余用户按策略转换。

## 脱敏策略 %{#types}%

`DesensitizedType` 枚举实际提供 5 种：

| 策略 | 效果 | 实现 |
| --- | --- | --- |
| `PASSWORD` | `********` | `DesensitizedUtil.password` |
| `ID_CARD` | 前 4 位 + `** **** ****` + 后 4 位 | 正则替换 |
| `PHONE` | `138****5678` | 正则替换 |
| `EMAIL` | 首字符 + `****` + `@域名` | 正则替换 |
| `BANK_CARD` | 后 3 位可见，其余 `**** **** **** ****` | 正则替换 |

## 注意事项 %{#notes}%

- 脱敏发生在**所有出参**上：`getInfo`、列表接口返回的实体都会生效；管理端确需明文展示时（如用户管理编辑页回显），由前端单独走编辑详情接口或调整字段注解；
- 导出 Excel 不经过 Jackson 序列化，`@Sensitive` 不影响导出内容；导出敏感列的脱敏需在 `@Excel` 层用自定义 `handler` 处理；
- 新增敏感字段时优先复用 5 种策略；策略枚举可扩展（在 `DesensitizedType` 中加 lambda）。

:::tip 与若依标准版差异
标准 RuoYi-Cloud 的敏感策略枚举包含十余种（地址、固话、车牌等），本项目收敛为 5 种实际使用的策略；实现方式一致（Jackson 自定义序列化器）。
:::
