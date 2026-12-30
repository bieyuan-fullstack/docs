# MCP Tools %{#ai-mcp}%

The agent service (`bieyuan-ai-agent`, port 9222) registers existing OpenAPI endpoints as MCP tools so the model can call business systems inside an **allowlist**. The core principle: tools can only come from contracts, and unregistered tools cannot be called out.

## Scope %{#scope}%

| Can | Cannot |
| --- | --- |
| Pick tools from the `/tools` list and orchestrate calls | Call unregistered tools or arbitrary HTTP addresses |
| Record every tool step (tool, input, output, cost) | Carry its own privileges in the body (identity comes only from headers) |
| Cite knowledge bases as evidence (with RAG) | Connect to the database directly or bypass business APIs |

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/agents` | `listAiAgents` | Paginated agent list |
| POST | `/agents` | `createAiAgent` | Create an agent |
| GET | `/tools` | `listMcpTools` | Registered MCP tool list |
| GET | `/runs/{runId}` | `getAiAgentRun` | Run details, including tool call trace |

Creating an agent:

```json
{
  "name": "Contract review assistant",
  "engine": "rnd",
  "systemPrompt": "You are the BieYuan contract review assistant. Answer only from retrieved standards.",
  "tools": ["spec.lookup"]
}
```

> `tools` may only reference tool names returned by `/tools`; unregistered names have no effect.

## Run endpoint %{#run-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| POST | `/agents/{agentId}/runs` | `runAiAgent` | Run an agent |

```json
{ "input": "Check collection.yaml for breaking changes" }
```

Response structure:

| Field | Description |
| --- | --- |
| `runId` / `agentId` | Run identifiers |
| `status` | Run status (for example `succeeded`) |
| `answer` | Final answer |
| `steps[]` | Tool call trace: `tool`, `input`, `output`, `costMs` |
| `usage` | Token usage of this run |

## Where tools come from %{#how-tools-work}%

1. The business endpoint is first written into the OpenAPI contract (`spec/**`)
2. MCP tool descriptors (name, description, input schema) are generated from the contract
3. Allowed tools are selected in the agent
4. At runtime only selected tools may be called, and the trace is persisted

So "what AI may call" is decided by the contract, not by the prompt — if an endpoint is not in the contract, no prompt can make the system execute it.

## FAQ %{#faq}%

| Symptom | Where to look |
| --- | --- |
| Tool list is empty | Confirm the contract is registered and picked up by the tooling pipeline |
| Agent never calls tools | Check that `tools` references real tool names and that `systemPrompt` asks for tool use |
| Call rejected | The tool is not authorized in the agent, or the caller lacks the matching business permission |

## Related pages %{#related}%

- Service list and governance constraints: [Business AI Overview](./index.html)
- Where knowledge comes from: [RAG Knowledge Base](./rag.html)
- Permissions and audit: [Governance & Audit](./governance.html)
