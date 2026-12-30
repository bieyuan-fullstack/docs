# Data Q&A %{#ai-bi}%

The data Q&A service (`bieyuan-ai-bi`, port 9223) translates natural-language questions such as "what is the favorite conversion rate over the last 7 days" into **controlled read-only SQL** and executes it: allowlisted tables only, queries only, and every query is persisted for audit.

## Security boundary %{#boundary}%

| Allowed | Not allowed |
| --- | --- |
| Build SQL from the metric catalog and allowlisted tables | Access unregistered tables / views |
| Read-only queries | Any write, DDL or cross-database access |
| Return rows and columns and record query history | Expose connection details outside the response |

Metric definitions are maintained in one metric catalog (`code` / `name` / `expression` / `unit`); when the model builds SQL it may only reference these controlled expressions, so definitions do not drift apart.

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/metrics` | `listAiBiMetrics` | Metric catalog |
| POST | `/query` | `queryAiBi` | Natural-language question (builds controlled SQL and executes it) |
| GET | `/queries` | `listAiBiQueries` | Query history (paginated) |

Asking a question:

```json
{ "question": "What is the favorite conversion rate over the last 7 days?" }
```

Response structure:

| Field | Description |
| --- | --- |
| `queryId` | Query identifier, usable for tracing |
| `sql` | The read-only statement that passed allowlist validation |
| `columns[]` | Column names and types |
| `rows[]` | Data rows, expanded in `columns` order |
| `status` | Execution status |

The response includes the SQL that actually ran — intentionally: the business side must be able to verify the definition instead of receiving a bare number.

## Failure semantics %{#errors}%

| Status code | Meaning | Handling |
| --- | --- | --- |
| `422` | The question cannot be mapped to a metric or allowlisted table | Extend the metric definition or ask a more specific question |
| `403` | Missing `ai:bi:query` / `ai:bi:exec` permission | Have an administrator assign the permission point |
| `429` | Tenant token quota exhausted | Adjust `AI_QUOTA_TOKENS` |

## Permission points %{#perms}%

| Permission point | Purpose |
| --- | --- |
| `ai:bi:query` | View query results and history |
| `ai:bi:exec` | Execute queries |

Grant "execute" and "view" separately: business users read numbers, the data team executes.

## FAQ %{#faq}%

| Symptom | Where to look |
| --- | --- |
| Returns 422 | The fields in the question are not in the metric catalog / allowlisted tables; add the definition first |
| Numbers do not match reports | Check whether the metric `expression` and the report use the same definition |
| Query times out | Narrow the time range, or ask the DBA to optimize the underlying view |

## Related pages %{#related}%

- Permissions and audit: [Governance & Audit](./governance.html)
- Service list: [Business AI Overview](./index.html)
