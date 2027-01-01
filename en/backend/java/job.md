# Scheduled Jobs %{#job}%

Scheduled jobs provide "job configuration management + run once now", implemented in `bieyuan-system` (the `/job` endpoints, permission prefix `monitor:job:`); `bieyuan-job` is only a standalone launcher shell module.

:::warning Customization difference: no auto-scheduling
This project **does not wire in Quartz Scheduler** (the `ruoyi-quartz` module of standard RuoYi Cloud was not migrated; there is no `org.quartz` reference or `@Scheduled` in the code). Jobs only exist in the `sys_job` table and are never triggered automatically by cron; `sql/quartz.sql` is a legacy script. When real scheduling is needed, bring in Quartz or Spring scheduling yourself and reuse the `invokeTarget` conventions on this page.
:::

## Endpoints %{#endpoints}%

| Endpoint | Permission code | Description |
| --- | --- | --- |
| `GET /job/list` | `monitor:job:list` | Paged job list (with next-fire-time preview) |
| `POST /job/export` | `monitor:job:export` | Export jobs (ExcelUtil) |
| `GET /job/{jobId}` | `monitor:job:query` | Job details |
| `POST /job` / `PUT /job` | `monitor:job:add` / `edit` | Create / update (blocked in demo mode) |
| `PUT /job/changeStatus` | `monitor:job:changeStatus` | Toggle enabled / disabled status |
| `PUT /job/run` | `monitor:job:changeStatus` | Run once now |
| `DELETE /job/{jobIds}` | `monitor:job:remove` | Delete jobs |
| `/job/log/list`, `/job/log/{jobLogId}` etc. | `monitor:job:*` | Scheduler log queries (SysJobLogController) |

## invokeTarget conventions %{#invoke}%

The invoke target string has the form `beanName.methodName(args)` and is executed reflectively by `SysJobServiceImpl.invokeMethod()`:

```text
bieyuanTask.noParams()                // no arguments
bieyuanTask.params('bieyuan')         // single argument, quotes around strings are optional
bieyuanTask.multipleParams('a', 1, true, 100L)
```

- `beanName` resolves the bean from the Spring container; if it is missing, "invoke target bean not found" is thrown;
- methods are matched by **name + argument count** (overloads with the same name are told apart by the count);
- arguments support only `String` / `boolean` / `int` / `long` / `double`; quoted arguments are stripped of quotes and then converted to the target type (numbers accept the `1L` / `1D` suffixes);
- the cron expression is validated before execution (`CronExpression.parse`, compatible with Quartz's `?` placeholder, which is replaced by `*`).

## Writing a job class %{#bean}%

A job is just an ordinary Spring Bean; no return value is required:

```java
@Component("bieyuanTask")
public class BieYuanTask
{
    public void noParams() { /* scheduled logic */ }

    public void params(String param) { /* job with an argument */ }
}
```

## Execution and logs %{#run}%

"Run now" `run(jobId)`:

1. Load the job and invoke it reflectively through `invokeTarget`;
2. On success: write a `SysJobLog` (status=0, jobMessage "execution succeeded");
3. On failure: write status=1 with the exception message truncated to 1800 characters, and throw a `ServiceException` to notify the frontend.

The job list / details also return the **next fire time** computed from the cron expression (`CronExpression.next()`), making it easy to verify the expression.

:::tip
Because there is no scheduler, the `status` field is currently only recorded as a reserved switch and does not control automatic triggering; after adding a job you must wire in a scheduler, or have an external system (such as xxl-job or a k8s CronJob) call `PUT /job/run` on the cron schedule.
:::
