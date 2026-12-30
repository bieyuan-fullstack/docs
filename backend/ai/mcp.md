# MCP 工具化 %{#ai-mcp}%

智能体服务（`bieyuan-ai-agent`，端口 9222）把现有 OpenAPI 接口登记成 MCP 工具，让模型在**白名单**内调用业务系统。核心原则：工具只能来自契约，未登记的工具无法外呼。

## 能力边界 %{#scope}%

| 能做 | 不能做 |
| --- | --- |
| 按 `/tools` 清单选择工具并编排调用 | 调用未登记的工具或任意 HTTP 地址 |
| 记录每一步工具调用轨迹（工具、入参、出参、耗时） | 在请求体里自带招权限（身份只认请求头） |
| 引用知识库做依据（配合 RAG） | 直连数据库或绕过业务接口 |

## 管理端接口 %{#admin-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| GET | `/agents` | `listAiAgents` | 智能体分页列表 |
| POST | `/agents` | `createAiAgent` | 新建智能体 |
| GET | `/tools` | `listMcpTools` | 已注册的 MCP 工具清单 |
| GET | `/runs/{runId}` | `getAiAgentRun` | 运行详情，含工具调用轨迹 |

新建智能体示例：

```json
{
  "name": "契约评审助手",
  "engine": "rnd",
  "systemPrompt": "你是 BieYuan 契约评审助手，只依据检索到的规范回答。",
  "tools": ["spec.lookup"]
}
```

> `tools` 只能引用 `/tools` 返回值里的工具名；填了未登记的名字不会生效。

## C 端运行接口 %{#run-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| POST | `/agents/{agentId}/runs` | `runAiAgent` | 运行智能体 |

```json
{ "input": "检查 collection.yaml 的破坏性变更" }
```

返回结构：

| 字段 | 说明 |
| --- | --- |
| `runId` / `agentId` | 运行标识 |
| `status` | 运行状态（`succeeded` 等） |
| `answer` | 最终回答 |
| `steps[]` | 工具调用轨迹：`tool`、`input`、`output`、`costMs` |
| `usage` | 本次令牌用量 |

## 工具是怎么来的 %{#how-tools-work}%

1. 业务接口先写进 OpenAPI 契约（`spec/**`）
2. 从契约生成 MCP 工具描述（工具名、说明、入参 schema）
3. 在智能体里勾选允许的工具
4. 运行时只允许调用勾选过的工具，调用轨迹入库

这样「AI 能调什么」由契约决定，而不是由提示词决定——契约里没有的接口，模型无论如何都说不动系统去执行。

## 常见问题 %{#faq}%

| 现象 | 排查方向 |
| --- | --- |
| 工具列表为空 | 确认契约已登记并被工具化流程扫描到 |
| 智能体不调工具 | 检查 `tools` 是否引用了真实工具名；检查 `systemPrompt` 是否明确要求 |
| 调用被拒绝 | 该工具未在智能体中授权，或调用方缺少对应业务权限 |

## 相关页面 %{#related}%

- 服务清单与治理约束：[业务 AI 总览](./index.html)
- 知识依据来源：[RAG 知识库](./rag.html)
- 权限与审计：[治理与审计](./governance.html)
