# Marketing Content %{#ai-marketing}%

The marketing service (`bieyuan-ai-marketing`, port 9225) generates copy per channel, and **everything first lands in a pending-review state — only approved copy can go public**. It solves the "AI generates fast, but a bad publish spreads faster" problem.

## Review status %{#status}%

| Status | Meaning | Public |
| --- | --- | --- |
| `"0"` | Pending review | No |
| `"1"` | Approved | Yes |
| `"2"` | Rejected (with review remark) | No |

The generation endpoint returns pending copy for "each channel × each variant" in one call, so "generate and go live" cannot happen.

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| POST | `/copies` | `createAiMarketingCopy` | Generate copy (multi-channel, multi-variant, all pending) |
| GET | `/copies` | `listAiMarketingCopies` | Copy list, filterable by `status` |
| POST | `/copies/{copyId}/approve` | `approveAiMarketingCopy` | Review: approve / reject |

Generation example:

```json
{
  "topic": "New Year viewing list",
  "channels": ["app_push", "sms"],
  "tone": "casual",
  "variants": 2
}
```

| Parameter | Description |
| --- | --- |
| `topic` | Topic, ≤128 |
| `channels` | Delivery channels, at least one: `app_push` / `sms` / `wechat` / `web_banner` |
| `tone` | Tone, ≤32 |
| `variants` | Variants per channel, 1-5, default 2 |

Review example:

```json
{ "status": "1", "reviewRemark": "" }
```

When rejecting, state the reason clearly, for example "copy mentions an unreleased title". Rejection remarks can become constraints for the next generation.

## App endpoints %{#app-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/copies/{copyId}` | `getAiMarketingCopy` | Read copy (only approved copy is visible publicly) |

## Permission points %{#perms}%

| Permission point | Purpose |
| --- | --- |
| `ai:marketing:list` | View copy and review status |
| `ai:marketing:audit` | Review copy |

Generation and review can be split across roles: operations generates, brand / legal reviews.

## FAQ %{#faq}%

| Symptom | Where to look |
| --- | --- |
| App cannot fetch copy | Confirm `status="1"`; pending and rejected copy are not public |
| Copy style drifts | Refine the `topic` and `tone` description, or state requirements in the rejection remark |
| Same topic keeps failing | Turn rejection remarks into guidelines and add them to the knowledge base for later generations |

## Related pages %{#related}%

- Permissions and audit: [Governance & Audit](./governance.html)
- Knowledge grounding: [RAG Knowledge Base](./rag.html)
