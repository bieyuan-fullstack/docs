# RAG 知识库 %{#ai-rag}%

知识库服务（`bieyuan-ai-rag`，端口 9221）负责建库、文档登记、权限与检索编排，是业务 AI 回答「有据可依」的基础。切块与向量检索交给可选引擎：**Dify 已打通，RAGFlow 可切换，也可以自定义知识库**；本服务只连 MySQL，向量库由引擎侧维护。

## 与检索引擎的分工 %{#engine}%

| 位置 | 存放什么 | 是否可丢弃 |
| --- | --- | --- |
| MySQL | 知识库、文档登记、可见范围与权限、引擎绑定、检索审计 | 否，唯一事实源 |
| 对象存储 | 文档原件（`object_key`） | 否，供预览、下载与重建 |
| Dify / RAGFlow / 自定义知识库 | 切块、向量索引与检索 | 是，可丢弃、可重建的派生索引 |

Dify / RAGFlow 控制台不作为业务上传入口：建库、入库、删除、重建都在本服务完成，引擎侧只是派生索引。

知识库对象带 `engineType`（`DIFY` / `RAGFLOW`），契约里只有这一层抽象，不出现 dataset / document 等引擎原生字段：

```json
{
  "kbId": 1,
  "name": "研发规范库",
  "engineType": "DIFY",
  "docCount": 12,
  "chunkCount": 386,
  "status": "0",
  "visibility": "0"
}
```

- **切换引擎**：只改环境变量与绑定，不改业务代码、契约与前端页面
- **自定义知识库**：不想用 Dify / RAGFlow 时，按同一套知识库登记与检索接口接入自建引擎即可——引擎侧同样只存可重建的索引，权限、审计与原件仍由本服务收口
- **绑定**：`GET·POST /bindings`，只存密钥引用名 `apiKeyRef`（`env:XXX` / `nacos:dataId#key`），接口永不返回明文 Key
- **未启用不静默回退**：引擎未启用时问答与上传直接返回 `503`，默认按 RAGFlow 判定

```json
{ "data": null, "msg": "RAGFLOW 未启用或未配置", "code": 503 }
```

- **数据集自愈**：上传与问答前校验远端数据集，缺失则自动创建并回写；关闭自动创建时返回明确错误
- **租户**：单公司一套实例，`X-Tenant-Id` 可省略，缺省取 `bieyuan.ai.rag.default-tenant`

## 流程 %{#flow}%

```
建库（name + engineType）
   → 文档入库（text / upload，先落 MySQL 为 pending）
   → 引擎切块建索引，回写 remote_doc_id / chunk_count / index_status
   → 问答（question + 可选 kbId + topK）
   → 返回 answer + citations（按 docId 回查本地登记并二次过滤）
```

只有 `status = "0"`（正常）的知识库参与检索；停用（`"1"`）后立即退出检索范围，可用于灰度替换。

## 管理端接口 %{#admin-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| GET | `/knowledge-bases` | `listAiRagKnowledgeBases` | 知识库分页列表 |
| POST | `/knowledge-bases` | `createAiRagKnowledgeBase` | 新建知识库，同时写入默认引擎绑定 |
| PUT | `/knowledge-bases/{kbId}` | `updateAiRagKnowledgeBase` | 改名、描述与可见范围 |
| DELETE | `/knowledge-bases/{kbId}` | `deleteAiRagKnowledgeBase` | 软删文档，清理绑定与远端数据集 |
| GET | `/knowledge-bases/{kbId}/documents` | `listAiRagDocuments` | 文档分页列表（含索引状态） |
| POST | `/knowledge-bases/{kbId}/documents/text` | `addAiRagDocumentText` | 正文入库 |
| POST | `/knowledge-bases/{kbId}/documents/upload` | `uploadAiRagDocument` | 文件入库，原件留对象存储 |
| DELETE | `/knowledge-bases/{kbId}/documents/{docId}` | `deleteAiRagDocument` | 软删文档 + 删引擎文档 |
| POST | `/knowledge-bases/{kbId}/documents/{docId}/reindex` | `reindexAiRagDocument` | 单篇重建索引 |
| POST | `/knowledge-bases/{kbId}/rebuild` | `rebuildAiRagKnowledgeBase` | 整库重建 |
| GET | `/knowledge-bases/{kbId}/documents/{docId}/preview` | `previewAiRagDocument` | 鉴权后流式代理预览 |
| GET | `/knowledge-bases/{kbId}/documents/{docId}/download` | `downloadAiRagDocument` | 鉴权后流式代理下载 |
| GET·POST | `/bindings` | `listAiRagBindings` / `saveAiRagBinding` | 引擎绑定查询与保存 |
| GET | `/rag/audit` | `listAiRagAudit` | 检索审计分页（不返回正文与密钥） |

建库示例：

```json
{
  "name": "研发规范库",
  "engineType": "DIFY",
  "description": "仓库契约、编码规范与部署手册"
}
```

知识库对象包含 `docCount`、`chunkCount`、`status`、`visibility`、`updateTime`，用于确认文档是否已入库、切块是否生效。

正文入库示例（`content` 上限 200000 字符）：

```json
{
  "title": "契约驱动开发规范",
  "content": "先改 spec，再改后端，再改全部客户端。"
}
```

## 入库、重建与原件 %{#ingest}%

`indexStatus` 依次为 `pending` → `indexing` → `completed` / `error`；入库后看 `chunkCount` 与 `indexStatus` 判断是否真正生效。

| 操作 | 行为 |
| --- | --- |
| 删除 | 本地软删即成功，尽力删除引擎文档；引擎侧失败返回 `engineDeleted=false`，可重试；原件默认保留 |
| 单篇重建 | `reindex`：dataset 缺失先自愈建库，再按对象存储原件或正文重灌，就地回写索引状态 |
| 整库重建 | `rebuild`：逐篇返回 `succeeded` / `failed` / `skipped`；`skipped` 表示缺原件或正文，需重新上传 |
| 预览 / 下载 | 后端鉴权后流式代理，返回的是业务路径，不含对象键、长期 URL 与签名参数 |

## 问答与引用 %{#ask}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| POST | `/rag/ask` | `askAiRagQuestion` | 知识问答（含引用，无命中则拒答） |

管理端 `/api/admin/ai-rag/rag/ask` 与 C 端 `/api/app/ai-rag/rag/ask` 共用同一实现，身份只取网关注入的请求头：

```json
{
  "kbId": 1,
  "question": "契约变更流程是什么",
  "topK": 5
}
```

```json
{
  "data": {
    "answer": "契约变更流程分为三步……",
    "citations": [
      {
        "docId": 7,
        "source": "契约驱动开发规范",
        "chunkIndex": 3,
        "score": 0.86,
        "snippet": "先改 spec，再改后端，再改全部客户端。",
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

- `kbId` 为空或 0 表示本租户全部可见知识库；`topK` 取值 1-20，默认 5
- `citations` 已按 `docId` 回查本地登记做二次过滤：未登记、已删除或无权访问的文档不会出现在引用里
- 无命中或低于阈值时 `refused=true`、`answer` 为空，不编造；拒答原因码 `NO_HIT` / `FILTERED` / `LOW_RELEVANCE` / `ENGINE_ERROR` 随检索审计落库

## 常见问题 %{#faq}%

| 现象 | 排查方向 |
| --- | --- |
| 检索无结果 | 确认知识库 `status="0"`、文档 `indexStatus=completed` 且 `chunkCount > 0` |
| 返回 503 | 引擎未启用或未配置；核对 `engineType`、绑定与环境变量，本服务不会静默切换引擎 |
| 想用自己的检索引擎 | 按同一套登记与检索接口接入自定义知识库；索引可重建，权限与审计仍走本服务 |
| 召回不准 | 调整文档粒度（标题与段落结构）、调大 `topK`，或拆分知识库按业务域隔离 |
| 内容更新未生效 | 重新入库或调用 `reindex`；旧片段随文档覆盖更新，不残留 |
| 删除后引擎仍能检索到 | 查看返回的 `engineDeleted`，为 `false` 说明引擎侧删除失败，重试删除即可 |

## 相关页面 %{#related}%

- 服务清单与治理约束：[业务 AI 总览](./index.html)
- 工具化调用：[MCP 工具化](./mcp.html)
- 引擎、绑定与环境变量：[部署与排错](./onboarding.html)
