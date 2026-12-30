# 营销内容 %{#ai-marketing}%

营销服务（`bieyuan-ai-marketing`，端口 9225）按渠道生成文案，**全部先落为待审状态，审核通过才可对外**。它解决的是「AI 生成很快，但发出去出事很快」的问题。

## 审核状态 %{#status}%

| 状态 | 含义 | 能否对外 |
| --- | --- | --- |
| `"0"` | 待审 | 否 |
| `"1"` | 通过 | 是 |
| `"2"` | 驳回（附审核意见） | 否 |

生成接口一次性返回「每个渠道 × 每个版本」的待审文案，不会出现「生成即上线」。

## 管理端接口 %{#admin-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| POST | `/copies` | `createAiMarketingCopy` | 生成文案（多渠道多版本，均为待审） |
| GET | `/copies` | `listAiMarketingCopies` | 文案列表，可按 `status` 过滤 |
| POST | `/copies/{copyId}/approve` | `approveAiMarketingCopy` | 审核：通过 / 驳回 |

生成示例：

```json
{
  "topic": "元旦片单",
  "channels": ["app_push", "sms"],
  "tone": "轻松",
  "variants": 2
}
```

| 参数 | 说明 |
| --- | --- |
| `topic` | 主题，≤128 |
| `channels` | 投放渠道，至少一个：`app_push` / `sms` / `wechat` / `web_banner` |
| `tone` | 语气，≤32 |
| `variants` | 每个渠道的版本数，1-5，默认 2 |

审核示例：

```json
{ "status": "1", "reviewRemark": "" }
```

驳回时建议写清原因，例如「文案提及未上线影片，驳回」，驳回记录可作为下一次生成的约束输入。

## C 端接口 %{#app-api}%

| 方法 | 路径 | operationId | 说明 |
| --- | --- | --- | --- |
| GET | `/copies/{copyId}` | `getAiMarketingCopy` | 读取文案（仅已通过的对外可见） |

## 权限点 %{#perms}%

| 权限点 | 用途 |
| --- | --- |
| `ai:marketing:list` | 查看文案与审核状态 |
| `ai:marketing:audit` | 审核文案 |

生成与审核可以分给不同角色：运营生成，品牌/法务审核。

## 常见问题 %{#faq}%

| 现象 | 排查方向 |
| --- | --- |
| C 端取不到文案 | 确认 `status="1"`；待审与驳回状态不对外 |
| 文案风格跑偏 | 优化 `topic` 与 `tone` 描述，或在驳回意见里明确要求 |
| 同一主题反复不合格 | 把驳回意见沉淀为规范，纳入知识库供后续生成引用 |

## 相关页面 %{#related}%

- 权限与审计：[治理与审计](./governance.html)
- 知识依据：[RAG 知识库](./rag.html)
