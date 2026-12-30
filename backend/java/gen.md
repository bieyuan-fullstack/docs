# 代码生成 %{#gen}%

代码生成提供「导入表 → 配置 → 预览 → 下载 / 写回」流程，一次生成前后端全套代码（Java 后端 + TS 接口 + Vue3 页面 + 菜单 SQL）。**实现位于 `bieyuan-system`**（`/tool/gen` 端点，权限前缀 `tool:gen:`），`bieyuan-gen` 只是独立启动壳模块。

## 端点清单 %{#endpoints}%

`GenController`（`@RequestMapping("/tool/gen")`）：

| 端点 | 权限码 | 说明 |
| --- | --- | --- |
| `GET /tool/gen/list` | `tool:gen:list` | 生成配置分页列表 |
| `GET /tool/gen/{tableId}` | `tool:gen:query` | 配置详情（info + 字段 rows + 可选表） |
| `GET /tool/gen/column/{tableId}` | `tool:gen:list` | 字段列表 |
| `POST /tool/gen/importTable` | `tool:gen:import` | 从数据库导入表（可传 `tplWebType`），演示模式拦截 |
| `PUT /tool/gen` | `tool:gen:edit` | 修改生成配置 |
| `DELETE /tool/gen/{tableIds}` | `tool:gen:remove` | 删除配置 |
| `GET /tool/gen/preview/{tableId}` | `tool:gen:preview` | 预览生成代码（模板名 → 内容） |
| `GET /tool/gen/download/{tableName}` | `tool:gen:download` | 下载 zip |
| `GET /tool/gen/genCode/{tableName}` | `tool:gen:code` | 生成并写回本地路径（`genType=1`） |
| `GET /tool/gen/synchDb/{tableName}` | `tool:gen:edit` | 同步库表结构到配置 |
| `GET /tool/gen/batchGenCode?tables=` | `tool:gen:code` | 批量下载 |
| `GET /tool/gen/db/list`、`/dataSrc` | `tool:gen:list` | 库表查询、数据源选择 |

## 生成物清单 %{#output}%

`GenCodeUtil.generateCode(table)` 固定输出 9 个文件：

| 模板名 | 生成物 |
| --- | --- |
| `vm/java/domain.java.vm` | 实体类（继承 `BaseEntity`，字段自动加 `@Excel`，排除父类字段） |
| `vm/java/mapper.java.vm` | Mapper 接口 |
| `vm/java/service.java.vm` | `I<Name>Service` 接口 |
| `vm/java/serviceImpl.java.vm` | ServiceImpl |
| `vm/java/controller.java.vm` | Controller（继承 BaseController，见下） |
| `vm/xml/mapper.xml.vm` | MyBatis XML |
| `vm/sql/sql.vm` | 菜单 SQL（`sys_menu` 插入语句，文件名 `<businessName>Menu.sql`） |
| `vm/ts/api.ts.vm` | 前端接口模块 `<vuePath>/api/<moduleName>/<businessName>.ts` |
| `vm/vue/v3ts/index.vue.vm` | Vue3 + TS 列表页 `<vuePath>/views/<moduleName>/<businessName>/index.vue` |

模板不是 Velocity 文件，而是 `GenCodeUtil` 内的代码拼接器直接产出（二开差异：标准若依用 `vm/` 目录下的 Velocity 模板）。

## 生成代码规则 %{#rules}%

生成的 Controller 遵循本手册各章节的约定：

- 路由：`@RequestMapping("/{moduleName}/{businessName}")`；
- 权限码：`<moduleName>:<businessName>:list / query / add / edit / remove`（`@RequiresPermissions`）；
- 分页：`startPage()` + `getDataTable(list)`；
- 日志：新增 / 修改 / 删除标 `@Log(title = "<functionName>", businessType = ...)`；
- 实体：字段带 `@Excel(name = "<列注释>")`，主键除外；类型映射支持 Date / BigDecimal 自动补 import。

包路径与生成位置由 `GenTable` 配置决定：

| 字段 | 说明 |
| --- | --- |
| `packageName` | Java 包前缀（domain / mapper / service / controller 子包由拼接器补齐） |
| `moduleName` / `businessName` | 路由段、权限码前缀、TS / Vue 目录名 |
| `functionName` / `functionAuthor` | 功能名（日志 title、注释）、作者 |
| `tplCategory` / `tplWebType` | 生成模板类别（单表 / 树表等）与前端形态 |
| `genType` / `genPath` | 下载 zip 还是写回指定路径 |
| `options` | 扩展选项 JSON |

字段级配置在 `GenTableColumn`：主键 / 自增 / 必填 / 插入 / 编辑 / 列表 / 查询标识、查询方式、HTML 类型、字典类型、排序。

## 使用流程 %{#flow}%

1. 「系统工具 → 代码生成 → 导入表」选择业务库表（导入时可选 `tplWebType`）；
2. 编辑生成信息（模块名、业务名、功能名、包路径、字段表单类型、字典绑定）；
3. 预览确认九件套内容；
4. 下载 zip 或直接写回（`genType=1` 时按 `genPath` 落盘）；
5. 执行生成的 `<businessName>Menu.sql` 挂菜单（菜单自动带 `system:xxx:*` 权限码）；
6. 重启对应服务，前端路由 / 按钮权限由菜单驱动。

:::warning
生成物包含契约模块之外的 RuoYi 风格页面（手写 request 调用），与 `spec/` 契约生成的模块（movie / tv / chart / review / collection）并存；**生成的 `api` / `model` 代码禁止手改**，重新生成会覆盖。
:::
