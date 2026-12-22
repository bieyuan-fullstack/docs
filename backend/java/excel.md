# 导入导出 %{#excel}%

导入导出由注解驱动：在实体属性上标注 `@Excel`，由 `ExcelUtil`（`bieyuan-common-core` 的 `com.bieyuan.common.core.utils.poi` 包）完成读写，底层 Apache POI。

## 注解参数 %{#annotation}%

`@Excel`（`com.bieyuan.common.core.annotation.Excel`）参数：

| 参数 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- |
| sort | int | Integer.MAX_VALUE | 导出时在 Excel 中排序，值越小越靠前 |
| name | String | 空 | 导出到 Excel 中的列名 |
| dateFormat | String | 空 | 日期格式，如 `yyyy-MM-dd` |
| dictType | String | 空 | 字典类型（如 `sys_user_sex`），由字典转换器翻译 |
| readConverterExp | String | 空 | 内容转表达式（如 `0=男,1=女,2=未知`） |
| separator | String | `,` | 分隔符，读取字符串组内容 |
| scale | int | -1 | BigDecimal 精度，-1 表示不开启格式化 |
| roundingMode | int | ROUND_HALF_EVEN | BigDecimal 舍入规则 |
| height | double | 14 | 列高（字符单位） |
| width | double | 16 | 列宽（字符单位） |
| suffix | String | 空 | 文字后缀，如 `%` |
| defaultValue | String | 空 | 值为空时的默认值 |
| prompt | String | 空 | 提示信息 |
| wrapText | boolean | false | 是否允许内容换行 |
| combo | String[] | {} | 下拉可选内容（只能选择不能输入） |
| comboReadDict | boolean | false | 是否从字典读数据填充 combo（需同时设置 dictType） |
| needMerge | boolean | false | 是否纵向合并单元格（含子列表时使用） |
| isExport | boolean | true | 是否导出数据（false 时只导标题，用于生成模板） |
| targetAttr | String | 空 | 另一个类中的属性名，支持多级（小数点分隔） |
| isStatistics | boolean | false | 是否在最后追加一行统计总和 |
| cellType | ColumnType | STRING | 单元格类型（NUMERIC / STRING / IMAGE / TEXT） |
| headerBackgroundColor / headerColor | IndexedColors | 灰底 / 白字 | 列头背景 / 字体颜色 |
| backgroundColor / color | IndexedColors | 白底 / 黑字 | 单元格背景 / 字体颜色 |
| align | HorizontalAlignment | CENTER | 对齐方式 |
| handler | Class | ExcelHandlerAdapter.class | 自定义数据处理器 |
| args | String[] | {} | 自定义数据处理器参数 |
| type | Type | ALL | 字段类型：ALL（导出导入）/ EXPORT（仅导出）/ IMPORT（仅导入） |

子对象导出用 `@Excels` 组合多个 `@Excel`，通过 `targetAttr` 指向嵌套属性：

```java
/** 部门对象：导出部门名称与负责人 */
@Excels({
    @Excel(name = "部门名称", targetAttr = "deptName", type = Type.EXPORT),
    @Excel(name = "部门负责人", targetAttr = "leader", type = Type.EXPORT)
})
private SysDept dept;
```

## 导出实现流程 %{#export}%

以用户导出（`SysUserController`）为例：

```java
@Log(title = "用户管理", businessType = BusinessType.EXPORT)
@RequiresPermissions("system:user:export")
@PostMapping("/export")
public void export(HttpServletResponse response, SysUser user)
{
    List<SysUser> list = userService.selectUserList(user);
    ExcelUtil<SysUser> util = new ExcelUtil<SysUser>(SysUser.class);
    util.exportExcel(response, list, "用户数据");
}
```

- 前端用封装的 `download('/system/user/export', params, '用户数据.xlsx')` 以 POST + blob 下载；
- 导出带标题行的版本使用 `util.exportExcel(response, list, "用户数据", "用户列表")` 重载；
- 多个集合导出到同一文件的不同 Sheet：`ExcelUtil.exportMultiSheet(sheets)`，sheet 用 `ExcelSheet<T>(名称, 数据, 类型)` 构造。

## 导入实现流程 %{#import}%

```java
@Log(title = "用户管理", businessType = BusinessType.IMPORT)
@RequiresPermissions("system:user:import")
@PostMapping("/importData")
public AjaxResult importData(MultipartFile file, boolean updateSupport) throws Exception
{
    if (BieYuanConfig.isDemoEnabled())
    {
        throw new DemoModeException();
    }
    ExcelUtil<SysUser> util = new ExcelUtil<SysUser>(SysUser.class);
    List<SysUser> userList = util.importExcel(file.getInputStream());
    String operName = SecurityUtils.getUsername();
    String message = userService.importUser(userList, updateSupport, operName);
    return success(message);
}
```

- `importExcel(InputStream)` 默认读第一个 sheet；带标题行时用 `importExcel(is, titleNum)` 指定标题占用行数；
- `updateSupport` 表示已存在记录是否覆盖更新；
- 业务校验与落库在 Service 层（如 `importUser` 逐条校验部门 / 岗位 / 账号唯一性）。

## 下载导入模板 %{#template}%

```java
@PostMapping("/importTemplate")
public void importTemplate(HttpServletResponse response) throws IOException
{
    ExcelUtil<SysUser> util = new ExcelUtil<SysUser>(SysUser.class);
    util.importTemplateExcel(response, "用户数据");
}
```

模板只包含标题行。等价做法：给所有字段标注 `@Excel(isExport = false)`，导出时只有表头没有数据。

## 字典转换 %{#dict}%

`dictType` 指定字典类型后，导入导出经字典转换器翻译（`ExcelDictDataConverter` / security 模块的 `DictDataConverter`），字典数据来自 Redis 缓存 `bieyuan:sys_dict:<dictType>`，无需手工配置 `readConverterExp`。两者选其一即可：固定枚举值用 `readConverterExp`，运营可维护的用 `dictType`。

## 自定义数据处理器 %{#handler}%

需要特殊格式或样式时，在注解上指定 `handler` 并编写处理器：

```java
@Excel(name = "用户名称", handler = MyDataHandler.class, args = { "aaa", "bbb" })
private String userName;
```

```java
public class MyDataHandler implements ExcelHandlerAdapter
{
    @Override
    public Object format(Object value, String[] args, Cell cell, Workbook wb)
    {
        // value 为单元格值，args 为注解传入的参数，可直接操作样式
        return value;
    }
}
```

图片导出使用 `cellType = ColumnType.IMAGE`（配合 `ExcelImageHandler`），头像类字段导入导出已支持。
