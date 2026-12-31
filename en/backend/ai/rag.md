# RAG Knowledge Base %{#ai-rag}%

The knowledge base service (`bieyuan-ai-rag`, port 9221) handles knowledge base creation, document registration, permissions and retrieval orchestration — the basis for Business AI answering "with evidence". Chunking and vector retrieval run on an interchangeable engine: **Dify is wired up, RAGFlow is switchable, and you can plug in a knowledge base of your own**. This service only talks to MySQL; the vector store stays on the engine side.

## Split of responsibilities %{#engine}%

| Layer | What it holds | Disposable |
| --- | --- | --- |
| MySQL | Knowledge bases, document records, visibility and permissions, engine bindings, retrieval audits | No — single source of truth |
| Object storage | Original files (`object_key`) | No — used for preview, download and rebuild |
| Dify / RAGFlow / custom knowledge base | Chunking, vector index and retrieval | Yes — a derived index that can be dropped and rebuilt |

The Dify / RAGFlow console is not a business upload entry: creation, ingestion, deletion and rebuild all go through this service, and the engine only keeps a derived index.

A knowledge base carries `engineType` (`DIFY` / `RAGFLOW`); that is the only abstraction exposed by the contract — no engine-native fields such as dataset or document appear in the API:

```json
{
  "kbId": 1,
  "name": "R&D standards",
  "engineType": "DIFY",
  "docCount": 12,
  "chunkCount": 386,
  "status": "0",
  "visibility": "0"
}
```

- **Switching engines**: change environment variables and bindings only; business code, contracts and frontend stay untouched
- **Custom knowledge base**: if you would rather not use Dify or RAGFlow, plug a self-built engine in through the same knowledge base registration and retrieval API — it also holds only a rebuildable index, while permissions, audits and originals stay with this service
- **Bindings**: `GET·POST /bindings` stores only the key reference name `apiKeyRef` (`env:XXX` / `nacos:dataId#key`); plaintext keys are never returned
- **No silent fallback**: when the engine is not enabled, ask and upload return `503`, defaulting to RAGFlow

```json
{ "data": null, "msg": "RAGFLOW 未启用或未配置", "code": 503 }
```

- **Dataset self-healing**: the remote dataset is checked before upload and ask; if missing it is created and written back, and a clear error is returned when auto-creation is disabled
- **Tenant**: one instance per company, so `X-Tenant-Id` may be omitted and falls back to `bieyuan.ai.rag.default-tenant`

## Flow %{#flow}%

```
Create knowledge base (name + engineType)
   → Ingest documents (text / upload, first stored in MySQL as pending)
   → Engine chunks and indexes, writes back remote_doc_id / chunk_count / index_status
   → Ask (question + optional kbId + topK)
   → Return answer + citations (re-checked against local records by docId)
```

Only knowledge bases with `status = "0"` (normal) participate in retrieval; once disabled (`"1"`) they leave the retrieval scope immediately, which is useful for canary replacement.

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/knowledge-bases` | `listAiRagKnowledgeBases` | Paginated knowledge base list |
| POST | `/knowledge-bases` | `createAiRagKnowledgeBase` | Create a knowledge base and its default engine binding |
| PUT | `/knowledge-bases/{kbId}` | `updateAiRagKnowledgeBase` | Update name, description and visibility |
| DELETE | `/knowledge-bases/{kbId}` | `deleteAiRagKnowledgeBase` | Soft-delete documents, clean bindings and the remote dataset |
| GET | `/knowledge-bases/{kbId}/documents` | `listAiRagDocuments` | Paginated document list with index status |
| POST | `/knowledge-bases/{kbId}/documents/text` | `addAiRagDocumentText` | Ingest document text |
| POST | `/knowledge-bases/{kbId}/documents/upload` | `uploadAiRagDocument` | Upload a file; the original stays in object storage |
| DELETE | `/knowledge-bases/{kbId}/documents/{docId}` | `deleteAiRagDocument` | Soft-delete the document and its engine document |
| POST | `/knowledge-bases/{kbId}/documents/{docId}/reindex` | `reindexAiRagDocument` | Rebuild a single document index |
| POST | `/knowledge-bases/{kbId}/rebuild` | `rebuildAiRagKnowledgeBase` | Rebuild the whole knowledge base |
| GET | `/knowledge-bases/{kbId}/documents/{docId}/preview` | `previewAiRagDocument` | Authenticated streaming preview |
| GET | `/knowledge-bases/{kbId}/documents/{docId}/download` | `downloadAiRagDocument` | Authenticated streaming download |
| GET·POST | `/bindings` | `listAiRagBindings` / `saveAiRagBinding` | Query and save engine bindings |
| GET | `/rag/audit` | `listAiRagAudit` | Paginated retrieval audit (no body text or keys) |

Creating a knowledge base:

```json
{
  "name": "R&D standards",
  "engineType": "DIFY",
  "description": "Repository contract, coding standards and deployment runbook"
}
```

A knowledge base object contains `docCount`, `chunkCount`, `status`, `visibility` and `updateTime`, so you can confirm whether documents are ingested and chunking took effect.

Ingesting document text (`content` up to 200000 characters):

```json
{
  "title": "Contract-driven development standards",
  "content": "Change the spec first, then the backend, then every client."
}
```

## Ingestion, rebuild and originals %{#ingest}%

`indexStatus` goes `pending` → `indexing` → `completed` / `error`; check `chunkCount` and `indexStatus` to confirm ingestion really took effect.

| Operation | Behavior |
| --- | --- |
| Delete | Local soft delete succeeds immediately and engine deletion is best effort; a failed engine delete returns `engineDeleted=false` and can be retried; originals are kept by default |
| Single reindex | `reindex`: the dataset is self-healed if missing, content is reloaded from the stored original or the text body, and index status is written back in place |
| Full rebuild | `rebuild`: returns `succeeded` / `failed` / `skipped` per document; `skipped` means the original or text is missing and must be re-uploaded |
| Preview / download | Streaming proxy after backend authentication; only business paths are returned, never object keys, long-lived URLs or signature parameters |

## Ask and citations %{#ask}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| POST | `/rag/ask` | `askAiRagQuestion` | Knowledge Q&A with citations; refuses when nothing is found |

The admin path `/api/admin/ai-rag/rag/ask` and the client path `/api/app/ai-rag/rag/ask` share one implementation, and identity comes only from gateway headers:

```json
{
  "kbId": 1,
  "question": "What is the contract change process?",
  "topK": 5
}
```

```json
{
  "data": {
    "answer": "The contract change process has three steps...",
    "citations": [
      {
        "docId": 7,
        "source": "Contract-driven development standards",
        "chunkIndex": 3,
        "score": 0.86,
        "snippet": "Change the spec first, then the backend, then every client.",
        "previewUrl": "/api/admin/ai-rag/knowledge-bases/1/documents/7/preview"
      }
    ],
    "engine": "dify",
    "refused": false,
    "latencyMs": 1280
  },
  "msg": "ok",
  "code": 200
}
```

- An empty or zero `kbId` searches every visible knowledge base of the tenant; `topK` ranges from 1 to 20, default 5
- `citations` are re-checked against local records by `docId`, so unregistered, deleted or unauthorized documents never appear
- When nothing matches or scores fall below the threshold, `refused=true` with an empty `answer` — nothing is fabricated; the refusal reason `NO_HIT` / `FILTERED` / `LOW_RELEVANCE` / `ENGINE_ERROR` is stored with the retrieval audit

## FAQ %{#faq}%

| Symptom | Where to look |
| --- | --- |
| No retrieval results | Confirm the knowledge base has `status="0"`, documents have `indexStatus=completed` and `chunkCount > 0` |
| `503` returned | The engine is not enabled or configured; check `engineType`, bindings and environment variables — the service never switches engines silently |
| Want to use your own retrieval engine | Plug a custom knowledge base in through the same registration and retrieval API; the index stays rebuildable and permissions and audits still run through this service |
| Poor recall | Adjust document granularity (headings and paragraph structure), raise `topK`, or split knowledge bases per business domain |
| Content updates not taking effect | Re-ingest or call `reindex`; old chunks are replaced along with the document and do not linger |
| Deleted documents still retrievable | Check `engineDeleted` in the response; `false` means engine-side deletion failed and should be retried |

## Related pages %{#related}%

- Service list and governance constraints: [Business AI Overview](./index.html)
- Tool-based invocation: [MCP Tools](./mcp.html)
- Engines, bindings and environment variables: [Business AI Deployment & Troubleshooting](./onboarding.html)
