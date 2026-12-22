# 定时任务 %{#job}%

定时任务提供「任务配置管理 + 立即执行一次」能力，实现在 `bieyuan-system`（`/job` 端点，权限前缀 `monitor:job:`），`bieyuan-job` 只是独立启动壳模块。

:::warning 二开差异：无自动调度
本项目**未接入 Quartz Scheduler**（标准若依 Cloud 的 `ruoyi-quartz` 模块未迁移，代码中无 `org.quartz` 引用与 `@Scheduled`）。任务只存在 `sys_job` 表中，不会按 cron 自动触发；`sql/quartz.sql` 是遗留脚本。需要真实调度时需自行引入 Quartz 或 Spring 调度，并复用本页的 `invokeTarget` 约定。
:::

## 端点清单 %{#endpoints}%

| 端点 | 权限码 | 说明 |
| --- | --- | --- |
| `GET /job/list` | `monitor:job:list` | 任务分页列表（附下次执行时间预览） |
| `POST /job/export` | `monitor:job:export` | 导出任务（ExcelUtil） |
| `GET /job/{jobId}` | `monitor:job:query` | 任务详情 |
| `POST /job` / `PUT /job` | `monitor:job:add` / `edit` | 新增 / 修改（演示模式拦截） |
| `PUT /job/changeStatus` | `monitor:job:changeStatus` | 启停状态切换 |
| `PUT /job/run` | `monitor:job:changeStatus` | 立即执行一次 |
| `DELETE /job/{jobIds}` | `monitor:job:remove` | 删除任务 |
| `/job/log/list`、`/job/log/{jobLogId}` 等 | `monitor:job:*` | 调度日志查询（SysJobLogController） |

## invokeTarget 约定 %{#invoke}%

调用目标字符串格式 `beanName.methodName(args)`，由 `SysJobServiceImpl.invokeMethod()` 反射执行：

```text
bieyuanTask.noParams()                // 无参
bieyuanTask.params('bieyuan')         // 单参，字符串引号可省
bieyuanTask.multipleParams('a', 1, true, 100L)
```

- `beanName` 从 Spring 容器取 Bean，找不到抛「找不到调用目标 bean」；
- 方法按**名字 + 参数个数**匹配（同名重载靠个数区分）；
- 参数只支持 `String` / `boolean` / `int` / `long` / `double`，带引号参数剥离引号后按目标类型转换（数字支持 `1L` / `1D` 后缀）；
- 执行前校验 cron（`CronExpression.parse`，兼容 Quartz 的 `?` 占位符，替换为 `*`）。

## 任务类写法 %{#bean}%

任务就是一个普通的 Spring Bean，方法无返回值要求：

```java
@Component("bieyuanTask")
public class BieYuanTask
{
    public void noParams() { /* 定时逻辑 */ }

    public void params(String param) { /* 传参任务 */ }
}
```

## 执行与日志 %{#run}%

「立即执行」`run(jobId)`：

1. 读取任务并按 `invokeTarget` 反射调用；
2. 成功：写 `SysJobLog`（status=0，jobMessage「执行成功」）；
3. 失败：写 status=1、异常信息截断 1800 字符，并抛 `ServiceException` 通知前端。

任务列表 / 详情会把 cron 换算出的**下次执行时间**（`CronExpression.next()`）一并返回，便于核对表达式。

:::tip
由于没有调度器，`status` 字段目前只作为预留开关记录，不控制自动触发；新增任务后需接入调度器或由外部系统（如 xxl-job、k8s CronJob）按 cron 调 `PUT /job/run` 触发。
:::
