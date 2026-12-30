# AI Customer Support %{#ai-customer}%

The support service (`bieyuan-ai-customer`, port 9224) turns knowledge base Q&A into a controllable support flow: the bot answers first (`bot`), sensitive requests are handed off to a human (`human`), and finished sessions are closed (`closed`).

## Session status %{#session-status}%

| Status | Meaning | How it is entered |
| --- | --- | --- |
| `bot` | Handled by the bot | Default status when a session is created |
| `human` | Handed off, waiting for or in human handling | Handoff rule matched, or manual handoff |
| `closed` | Finished | Closed by the business side |

Refunds, account security and similar cases are judged at the contract layer and directly set `needHandoff=true`, instead of relying on a prompt to make the model "beg" to behave — such requests must reach a human.

## App endpoints %{#app-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| POST | `/sessions` | `createAiCustomerSession` | Create a session (`topic` required, ≤128) |
| POST | `/sessions/{sessionId}/messages` | `sendAiCustomerMessage` | Send a message and get a reply |

```json
{ "topic": "Membership benefits" }
```

Sending a message (`content` up to 2048):

```json
{ "content": "Can members watch 4K?" }
```

Reply structure:

| Field | Description |
| --- | --- |
| `answer` | Reply content |
| `intent` | Detected intent (for example `membership`) |
| `needHandoff` | Whether a human handoff is required |
| `usage` | Token usage of this turn |

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/sessions` | `listAiCustomerSessions` | Session list, filterable by `status` |
| POST | `/sessions/{sessionId}/handoff` | `handoffAiCustomerSession` | Hand off to a human (`reason` required, ≤256) |

```json
{ "reason": "User asked for a human to handle the refund" }
```

Permission points: `ai:customer:list` to view sessions, `ai:customer:handoff` to hand off.

## Why support is "controllable" %{#controllable}%

- Answers are grounded in knowledge base retrieval results rather than free-form model output; disabling the knowledge base invalidates them
- Sensitive requests are routed to a human by rule, leaving no "the model decides" gap
- Every session and message is persisted, so you can trace who asked what, when, and what the bot answered
- Models and knowledge bases roll back independently, and the support chain never forces business API changes

## FAQ %{#faq}%

| Symptom | Where to look |
| --- | --- |
| Answer falls outside the knowledge base | Check whether the knowledge base covers that business policy; add documents and re-ingest |
| Handoff should have happened but did not | Verify the request matches a handoff rule; call `handoff` manually if needed |
| Session not found | Confirm `X-Tenant-Id` matches the one used at creation |

## Related pages %{#related}%

- Knowledge source configuration: [RAG Knowledge Base](./rag.html)
- Permissions and audit: [Governance & Audit](./governance.html)
