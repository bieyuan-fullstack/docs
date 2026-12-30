# 智能客服 %{#ai-customer}%

客服服务（`bieyuan-ai-customer`，端口 9224）把知识库问答做成可控的客服流程：机器人先答（`bot`），遇到敏感诉求转人工（`human`），会话结束关闭（`closed`）。

## 会话状态 %{#session-status}%

| 状态 | 含义 | 进入方式 |
| --- | --- | --- |
| `bot` | 机器人接待中 | 创建会话默认状态 |
| `human` | 已转人工，等待或进行人工处理 | 命中转人工规则，或人工手动转接 |
| `closed` | 已结束 | 业务侧关闭 |

退款、账号安全等在契约层的判定会直接置 `needHandoff=true`，不依赖提示词「恳求」模型自觉——这类诉求必须落到人。

## C 端接口 %{#app-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| POST | `/sessions` | `createAiCustomerSession` | 创建会话（`topic` 必填，≤128） |
| POST | `/sessions/{sessionId}/messages` | `sendAiCustomerMessage` | 发送消息并取回复 |

```json
{ "topic": "会员权益咨询" }
```

发消息（`content` 上限 2048）：

```json
{ "content": "会员能看 4K 吗" }
```

回复结构：

| 字段 | 说明 |
| --- | --- |
| `answer` | 回复内容 |
| `intent` | 识别到的意图（如 `membership`） |
| `needHandoff` | 是否需要转人工 |
| `usage` | 本次令牌用量 |

## 管理端接口 %{#admin-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| GET | `/sessions` | `listAiCustomerSessions` | 会话列表，可按 `status` 过滤 |
| POST | `/sessions/{sessionId}/handoff` | `handoffAiCustomerSession` | 转人工（`reason` 必填，≤256） |

```json
{ "reason": "用户要求人工处理退款" }
```

权限点：查看会话 `ai:customer:list`，转人工 `ai:customer:handoff`。

## 为什么客服是「可控」的 %{#controllable}%

- 回答依据来自知识库检索结果，不是模型自由发挥；知识库停用即失效
- 敏感诉求由规则判定转人工，不留「模型自己决定」的口子
- 每次会话与消息入库，可回溯谁在什么时候问了什么、机器人答了什么
- 模型与知识库变更可回滚，客服链路不牵扯业务接口改造

## 常见问题 %{#faq}%

| 现象 | 排查方向 |
| --- | --- |
| 回复落在知识库之外 | 检查知识库是否覆盖该业务口径，补文档后重新入库 |
| 该转人工却没转 | 确认诉求是否命中转人工规则；必要时人工调用 `handoff` |
| 会话查不到 | 确认 `X-Tenant-Id` 与创建时一致 |

## 相关页面 %{#related}%

- 知识来源配置：[RAG 知识库](./rag.html)
- 权限与审计：[治理与审计](./governance.html)
