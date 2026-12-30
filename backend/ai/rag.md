# RAG 知识库 %{#ai-rag}%

知识库服务（`bieyuan-ai-rag`，端口 9221）负责建库、文档切块入库与检索，是业务 AI 回答「有据可依」的基础。检索结果按相关度倒序返回，上游的客服、智能体都通过它取上下文。

## 流程 %{#flow}%

```
建库（engine + 名称）
   → 写入文档（按标题与段落自动切块）
   → 检索（query + 可选 kbId + topK）
   → 返回带 score 的知识片段
```

只有 `status = "0"`（正常）的知识库参与检索；停用（`"1"`）后立即退出检索范围，可用于灰度替换。

## 管理端接口 %{#admin-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| GET | `/knowledge-bases` | `listAiRagKnowledgeBases` | 知识库分页列表 |
| POST | `/knowledge-bases` | `createAiRagKnowledgeBase` | 新建知识库 |
| POST | `/knowledge-bases/{kbId}/documents` | `addAiRagDocument` | 写入文档，正文按标题与段落切块 |

建库示例：

```json
{
  "name": "研发规范库",
  "engine": "rnd",
  "description": "仓库契约、编码规范与部署手册"
}
```

知识库对象包含 `docCount`、`chunkCount`、`status`、`updateTime`，用于确认文档是否已入库、切块是否生效。

写入文档示例（`content` 上限 200000 字符）：

```json
{
  "title": "契约驱动开发规范",
  "content": "先改 spec，再改后端，再改全部客户端。"
}
```

## C 端检索接口 %{#retrieve-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| POST | `/retrieve` | `retrieveAiRagChunks` | 检索知识片段 |

```json
{
  "kbId": 1,
  "query": "契约变更流程",
  "topK": 5
}
```

- `kbId` 为空时检索本租户全部知识库
- `topK` 取值 1-20，默认 5
- 返回 `chunks[]`，每个片段含 `kbId`、`docId`、`title`、`content`、`score`（0-1）

## 常见问题 %{#faq}%

| 现象 | 排查方向 |
| --- | --- |
| 检索无结果 | 确认知识库 `status="0"`；确认 `chunkCount > 0`（文档已切块） |
| 召回不准 | 调整文档粒度（标题与段落结构）、调大 `topK`，或拆分知识库按业务域隔离 |
| 内容更新未生效 | 重新写入文档；旧片段随文档覆盖更新，不残留 |

## 相关页面 %{#related}%

- 服务清单与治理约束：[业务 AI 总览](./index.html)
- 工具化调用：[MCP 工具化](./mcp.html)
