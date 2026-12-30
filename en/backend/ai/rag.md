# RAG Knowledge Base %{#ai-rag}%

The knowledge base service (`bieyuan-ai-rag`, port 9221) handles knowledge base creation, document chunking and ingestion, and retrieval — the basis for Business AI answering "with evidence". Results are returned in descending relevance order, and both customer support and agents pull context through it.

## Flow %{#flow}%

```
Create knowledge base (engine + name)
   → Ingest documents (auto-chunked by headings and paragraphs)
   → Retrieve (query + optional kbId + topK)
   → Return knowledge chunks with score
```

Only knowledge bases with `status = "0"` (normal) participate in retrieval; once disabled (`"1"`) they leave the retrieval scope immediately, which is useful for canary replacement.

## Admin endpoints %{#admin-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| GET | `/knowledge-bases` | `listAiRagKnowledgeBases` | Paginated knowledge base list |
| POST | `/knowledge-bases` | `createAiRagKnowledgeBase` | Create a knowledge base |
| POST | `/knowledge-bases/{kbId}/documents` | `addAiRagDocument` | Ingest a document; body is chunked by headings and paragraphs |

Creating a knowledge base:

```json
{
  "name": "R&D standards",
  "engine": "rnd",
  "description": "Repository contract, coding standards and deployment runbook"
}
```

A knowledge base object contains `docCount`, `chunkCount`, `status` and `updateTime`, so you can confirm whether documents are ingested and chunking took effect.

Ingesting a document (`content` up to 200000 characters):

```json
{
  "title": "Contract-driven development standards",
  "content": "Change the spec first, then the backend, then every client."
}
```

## Retrieval endpoint %{#retrieve-api}%

| Method | Path | operationId | Description |
| --- | --- | --- | --- |
| POST | `/retrieve` | `retrieveAiRagChunks` | Retrieve knowledge chunks |

```json
{
  "kbId": 1,
  "query": "contract change process",
  "topK": 5
}
```

- When `kbId` is empty, all knowledge bases of the tenant are searched
- `topK` ranges from 1 to 20, default 5
- `chunks[]` is returned; each chunk has `kbId`, `docId`, `title`, `content` and `score` (0-1)

## FAQ %{#faq}%

| Symptom | Where to look |
| --- | --- |
| No retrieval results | Confirm the knowledge base has `status="0"` and `chunkCount > 0` (documents were chunked) |
| Poor recall | Adjust document granularity (headings and paragraph structure), raise `topK`, or split knowledge bases per business domain |
| Content updates not taking effect | Re-ingest the document; old chunks are replaced along with the document and do not linger |

## Related pages %{#related}%

- Service list and governance constraints: [Business AI Overview](./index.html)
- Tool-based invocation: [MCP Tools](./mcp.html)
