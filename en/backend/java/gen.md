# Code Generation %{#gen}%

Code generation provides an "import tables → configure → preview → download / write back" flow, generating a complete frontend and backend set in one go (Java backend + TS API + Vue3 page + menu SQL). **The implementation lives in `bieyuan-system`** (`/tool/gen` endpoints, permission prefix `tool:gen:`); `bieyuan-gen` is only a standalone bootstrap shell module.

## Endpoint List %{#endpoints}%

`GenController` (`@RequestMapping("/tool/gen")`):

| Endpoint | Permission | Description |
| --- | --- | --- |
| `GET /tool/gen/list` | `tool:gen:list` | Paginated list of generation configs |
| `GET /tool/gen/{tableId}` | `tool:gen:query` | Config details (info + column rows + optional tables) |
| `GET /tool/gen/column/{tableId}` | `tool:gen:list` | Column list |
| `POST /tool/gen/importTable` | `tool:gen:import` | Import tables from the database (optional `tplWebType`), blocked in demo mode |
| `PUT /tool/gen` | `tool:gen:edit` | Update the generation config |
| `DELETE /tool/gen/{tableIds}` | `tool:gen:remove` | Delete configs |
| `GET /tool/gen/preview/{tableId}` | `tool:gen:preview` | Preview the generated code (template name → content) |
| `GET /tool/gen/download/{tableName}` | `tool:gen:download` | Download the zip |
| `GET /tool/gen/genCode/{tableName}` | `tool:gen:code` | Generate and write back to a local path (`genType=1`) |
| `GET /tool/gen/synchDb/{tableName}` | `tool:gen:edit` | Sync the database table structure into the config |
| `GET /tool/gen/batchGenCode?tables=` | `tool:gen:code` | Batch download |
| `GET /tool/gen/db/list`, `/dataSrc` | `tool:gen:list` | Database table query, data source selection |

## Generated Artifacts %{#output}%

`GenCodeUtil.generateCode(table)` always outputs 9 files:

| Template | Artifact |
| --- | --- |
| `vm/java/domain.java.vm` | Entity class (extends `BaseEntity`, fields automatically annotated with `@Excel`, parent class fields excluded) |
| `vm/java/mapper.java.vm` | Mapper interface |
| `vm/java/service.java.vm` | `I<Name>Service` interface |
| `vm/java/serviceImpl.java.vm` | ServiceImpl |
| `vm/java/controller.java.vm` | Controller (extends BaseController, see below) |
| `vm/xml/mapper.xml.vm` | MyBatis XML |
| `vm/sql/sql.vm` | Menu SQL (`sys_menu` insert statements, file name `<businessName>Menu.sql`) |
| `vm/ts/api.ts.vm` | Frontend API module `<vuePath>/api/<moduleName>/<businessName>.ts` |
| `vm/vue/v3ts/index.vue.vm` | Vue3 + TS list page `<vuePath>/views/<moduleName>/<businessName>/index.vue` |

The templates are not Velocity files; they are produced directly by the code concatenator inside `GenCodeUtil` (customization difference: standard RuoYi uses the Velocity templates under the `vm/` directory).

## Generated Code Rules %{#rules}%

The generated Controller follows the conventions described in the chapters of this handbook:

- Routing: `@RequestMapping("/{moduleName}/{businessName}")`;
- Permission codes: `<moduleName>:<businessName>:list / query / add / edit / remove` (`@RequiresPermissions`);
- Pagination: `startPage()` + `getDataTable(list)`;
- Logging: add / edit / delete are annotated with `@Log(title = "<functionName>", businessType = ...)`;
- Entity: fields carry `@Excel(name = "<column comment>")` except the primary key; type mapping supports automatic imports for Date / BigDecimal.

Package paths and generation locations are determined by the `GenTable` config:

| Field | Description |
| --- | --- |
| `packageName` | Java package prefix (the domain / mapper / service / controller sub-packages are filled in by the concatenator) |
| `moduleName` / `businessName` | Route segment, permission prefix, TS / Vue directory names |
| `functionName` / `functionAuthor` | Function name (log title, comments), author |
| `tplCategory` / `tplWebType` | Generation template category (single table / tree table, etc.) and frontend form |
| `genType` / `genPath` | Download a zip or write back to the specified path |
| `options` | Extended options JSON |

Column-level configuration lives in `GenTableColumn`: primary key / auto increment / required / insert / edit / list / query flags, query type, HTML type, dictionary type, sorting.

## Usage Flow %{#flow}%

1. In "System Tools → Code Generation → Import Table", select the business database tables (you can choose `tplWebType` when importing);
2. Edit the generation info (module name, business name, function name, package path, column form types, dictionary bindings);
3. Preview and confirm the contents of the nine artifacts;
4. Download the zip or write back directly (when `genType=1`, files are written to disk according to `genPath`);
5. Execute the generated `<businessName>Menu.sql` to mount the menu (the menu automatically carries `system:xxx:*` permission codes);
6. Restart the corresponding service; frontend routes / button permissions are driven by the menu.

:::warning
The generated artifacts include RuoYi-style pages outside the contract modules (hand-written request calls), coexisting with the modules generated from the `spec/` contract (movie / tv / chart / review / collection); **the generated `api` / `model` code must not be edited by hand**, regenerating will overwrite it.
:::
