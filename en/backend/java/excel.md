# Import and Export %{#excel}%

Import and export are annotation-driven: annotate entity fields with `@Excel`, and `ExcelUtil` (the `com.bieyuan.common.core.utils.poi` package of `bieyuan-common-core`) performs the reading and writing on top of Apache POI.

## Annotation parameters %{#annotation}%

Parameters of `@Excel` (`com.bieyuan.common.core.annotation.Excel`):

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| sort | int | Integer.MAX_VALUE | Sort order in the exported Excel; smaller values come first |
| name | String | empty | Column header in the exported Excel |
| dateFormat | String | empty | Date format, e.g. `yyyy-MM-dd` |
| dictType | String | empty | Dictionary type (e.g. `sys_user_sex`), translated by the dictionary converter |
| readConverterExp | String | empty | Value-to-label expression (e.g. `0=男,1=女,2=未知`) |
| separator | String | `,` | Separator for reading string arrays |
| scale | int | -1 | BigDecimal precision; -1 disables formatting |
| roundingMode | int | ROUND_HALF_EVEN | BigDecimal rounding rule |
| height | double | 14 | Column height (character units) |
| width | double | 16 | Column width (character units) |
| suffix | String | empty | Text suffix, e.g. `%` |
| defaultValue | String | empty | Value used when the field is empty |
| prompt | String | empty | Prompt message |
| wrapText | boolean | false | Whether content may wrap |
| combo | String[] | {} | Dropdown options (selectable only, not editable) |
| comboReadDict | boolean | false | Whether to fill combo from a dictionary (requires `dictType` as well) |
| needMerge | boolean | false | Whether to merge cells vertically (used when child lists are included) |
| isExport | boolean | true | Whether to export data (false exports headers only, useful for templates) |
| targetAttr | String | empty | Property name in another class, supports multiple levels (dot separated) |
| isStatistics | boolean | false | Whether to append a final row with the totals |
| cellType | ColumnType | STRING | Cell type (NUMERIC / STRING / IMAGE / TEXT) |
| headerBackgroundColor / headerColor | IndexedColors | grey background / white text | Header background / font color |
| backgroundColor / color | IndexedColors | white background / black text | Cell background / font color |
| align | HorizontalAlignment | CENTER | Alignment |
| handler | Class | ExcelHandlerAdapter.class | Custom data handler |
| args | String[] | {} | Arguments for the custom data handler |
| type | Type | ALL | Field type: ALL (export and import) / EXPORT (export only) / IMPORT (import only) |

Use `@Excels` to combine several `@Excel` annotations for child objects, pointing at nested properties with `targetAttr`:

```java
/** Department object: export the department name and its leader */
@Excels({
    @Excel(name = "部门名称", targetAttr = "deptName", type = Type.EXPORT),
    @Excel(name = "部门负责人", targetAttr = "leader", type = Type.EXPORT)
})
private SysDept dept;
```

## Export flow %{#export}%

Taking the user export (`SysUserController`) as an example:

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

- The frontend downloads through the wrapped `download('/system/user/export', params, '用户数据.xlsx')` using POST + blob;
- For a version with a title row, use the `util.exportExcel(response, list, "用户数据", "用户列表")` overload;
- To export several collections into different sheets of one file use `ExcelUtil.exportMultiSheet(sheets)`, where each sheet is built with `ExcelSheet<T>(name, data, type)`.

## Import flow %{#import}%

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

- `importExcel(InputStream)` reads the first sheet by default; when there is a title row, use `importExcel(is, titleNum)` to declare how many rows the title occupies;
- `updateSupport` controls whether existing records are overwritten;
- Business validation and persistence live in the service layer (e.g. `importUser` validates department / post / account uniqueness row by row).

## Download an import template %{#template}%

```java
@PostMapping("/importTemplate")
public void importTemplate(HttpServletResponse response) throws IOException
{
    ExcelUtil<SysUser> util = new ExcelUtil<SysUser>(SysUser.class);
    util.importTemplateExcel(response, "用户数据");
}
```

The template contains the header row only. An equivalent approach: annotate every field with `@Excel(isExport = false)`, so the export carries headers but no data.

## Dictionary conversion %{#dict}%

Once `dictType` names a dictionary type, values are translated during import and export by the dictionary converters (`ExcelDictDataConverter` / the security module's `DictDataConverter`); the dictionary data comes from the Redis cache `bieyuan:sys_dict:<dictType>`, so `readConverterExp` does not have to be configured by hand. Pick one of the two: `readConverterExp` for fixed enum values, `dictType` for dictionaries that operations teams maintain.

## Custom data handler %{#handler}%

When a special format or style is required, set `handler` on the annotation and implement the handler:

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
        // value is the cell value, args are the arguments passed from the annotation; styles can be changed directly
        return value;
    }
}
```

Image export uses `cellType = ColumnType.IMAGE` (together with `ExcelImageHandler`); import and export of avatar-like fields is already supported.
