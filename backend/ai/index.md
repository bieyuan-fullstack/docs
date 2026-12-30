# 业务 AI 总览 %{#ai-overview}%

业务 AI 是双引擎企业版在**契约底座**之上提供的第二个引擎：不推翻现有系统，通过模型网关、知识库与工具化接入现有接口，把 AI 接进客服、问数与流程场景，并且全程受身份、权限与审计约束。

> 一句话区分两个引擎：**研发 AI** 在契约边界内写代码、改多端；**业务 AI** 在契约边界内调接口、做业务。两者共用同一份契约与同一套治理。

## 在架构中的位置 %{#position}%

```
业务 AI 引擎（6 个服务）
  模型网关 → RAG 知识库 / MCP 工具化 / 客服 / 问数 / 营销
        ↑ 统一经网关（8080）路由，模型调用只从模型网关出网
契约底座（OpenAPI + Monorepo + 多语言服务 + 多端应用）
        ↑ 治理收口：鉴权、身份透传、RBAC、脱敏、限流、审计、评测
```

基础版 Java 业务服务占用 9200-9210，其他语言示例 9211-9217，业务 AI 服务固定使用 9220-9225，互不冲突。

## 服务与契约 %{#services}%

| 服务 | 端口 | 职责 | 契约 |
| --- | --- | --- | --- |
| `bieyuan-ai-gateway` | 9220 | 模型注册 / 启停、路由与降级、租户配额与令牌记账 | `spec/enterprise/ai-gateway` |
| `bieyuan-ai-rag` | 9221 | 知识库建库、文档切块入库、检索 | `spec/enterprise/ai-rag` |
| `bieyuan-ai-agent` | 9222 | 智能体编排，OpenAPI→MCP，只允许 `/tools` 白名单 | `spec/enterprise/ai-agent` |
| `bieyuan-ai-bi` | 9223 | 自然语言问数（Text2SQL），白名单表 + 只读 | `spec/enterprise/ai-bi` |
| `bieyuan-ai-customer` | 9224 | 智能客服：知识问答、工单流转、转人工 | `spec/enterprise/ai-customer` |
| `bieyuan-ai-marketing` | 9225 | 营销内容生成，审核通过才可对外 | `spec/enterprise/ai-marketing` |

> 注意同名不同物：Python 示例服务 `bieyuan-ai-agent` 使用 **9216**，是研发侧示例；Java 企业版 `bieyuan-ai-agent` 使用 **9222**，是业务智能体。

## 治理收口 %{#governance}%

两个引擎共用同一套治理，业务 AI 侧的具体约束：

| 约束 | 落地方式 |
| --- | --- |
| 不泄密 | 敏感字段脱敏；模型调用只从模型网关出网，不直连数据库 |
| 不乱调 | 工具按契约授权，只有 `/tools` 登记过的接口可被 Agent 调用 |
| 可审计 | 每次 AI 调用留痕，可追溯到调用人、租户、时间与参数 |
| 可评测 | 用评测集跑基线，逐条判定入库，不达标不发布 |
| 可回滚 | 模型与知识库均可停用回退，变更不影响既有业务接口 |

## 版本差异 %{#editions}%

| 能力 | 源码基础版 | 双引擎企业版 |
| --- | --- | --- |
| 契约底座 / 多语言服务 / 多端应用 | ✅ | ✅ |
| 研发 AI（契约内编码、测试草稿、编译校验） | ✅ | ✅（另含发布门禁） |
| 业务 AI（模型网关 / RAG / MCP / 客服 / 问数 / 营销） | ❌ | ✅ |
| 治理与评测（鉴权、租户、脱敏、审计、评测门禁） | ❌ | ✅ |

企业版在基础版之上增加 `services/java/enterprise/`、`spec/enterprise/`、`enterprise/` 三个目录，基础版交付包不含。

## 下一步 %{#next}%

- 模型注册与配额：[模型网关](./gateway.html)
- 知识库建库与检索：[RAG 知识库](./rag.html)
- 工具白名单与智能体：[MCP 工具化](./mcp.html)
- 机器人客服与转人工：[智能客服](./customer.html)
- 自然语言问数：[数据智能（问数）](./bi.html)
- 文案生成与审核：[营销内容](./marketing.html)
- 权限、审计与评测门禁：[治理与审计](./governance.html)
- 启动顺序与环境变量：[部署与排错](./onboarding.html)
- 交付内容与价格：[获取架构](/pricing.html)
