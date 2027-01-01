---
name: bilingual-docs-sync
description: Keep Chinese and English docs in sync after every Chinese page change, covering anchors, links, sidebar and encoding. Use when editing a docs page or updating nav in this VitePress repo.
---

# Bilingual Docs Sync

中文是主文档（仓库根目录），英文是镜像（`en/` 下）。**任何中文页面的改动都必须在同一轮里同步到英文页**，不允许只改一半。用户明确说"只改中文"时才例外。

## 路径映射

| 中文 | 英文 |
| --- | --- |
| `xxx.md` | `en/xxx.md` |
| `frontend/admin/xxx.md` | `en/frontend/admin/xxx.md` |
| `backend/java/xxx.md` | `en/backend/java/xxx.md` |
| `backend/ai/xxx.md` | `en/backend/ai/xxx.md` |
| `README.md` | `README_EN.md` |
| `/demo-*.html`（public 下演示页） | 共用同一份，无需翻译 |

`pricing.md` ↔ `en/pricing.md` 属于同路径映射，不要漏。英文页不存在时，先按本 skill 的"缺失页"流程补建，再改内容。

## 必须保持一致（不翻译）

- 标题末尾锚点标记 `%{#id}%` 的 id，一个都不能改，中英文必须逐字相同
- 代码块整段内容（含字符串字面量）；仅代码里的中文注释可译为英文注释
- 表格行数、列数、`| --- |` 分隔行数量
- 列表条目数量、`:::tip / :::warning` 等容器数量与语法
- HTML 标签、`class` 名、`<script setup>`、`<style>` 整段
- 行内 `code` 包裹的类名、方法名、路径、配置键、SQL 片段
- 图片、视频素材路径

## 必须翻译

正文、标题文字、表格中的说明单元格、容器标题（`:::warning 注意` → `:::warning Note`）、`alt` 文案、frontmatter 里的 `title` / `description` / `tagline`。

## 链接规则

- 站内绝对链接：中文 `/frontend/admin/data.html` ↔ 英文 `/en/frontend/admin/data.html`
- 路内锚点（`#price`、`#token`）两侧相同
- 外链、演示站（`http://demo.bieyuan.cc/`）、`/demo-*.html` 两侧相同
- 视频链接按语言区分：中文用 B 站，英文用 YouTube；`home-links.css` 用双选择器兼容两种地址

## 侧边栏与配置

改 `.vitepress/config/zh.ts` 时必须同步 `.vitepress/config/en.ts`：

- 条目数量、顺序、层级（`collapsed` / `items`）与中文一一对应
- 英文 `link` 加 `/en` 前缀，英文 `text` 用对应英文术语
- 中英文条目数量应相等（可用脚本核对）

## 缺失页

英文页不存在时：先读中文原文，再写英文版；量少直接改，量大（≥5 篇）按 3～5 篇一批并行委派子代理，并在指令里写清锚点保留、代码块不动、术语表、无 BOM 等硬性要求。补完后同步侧边栏，并回报新增文件与校验结果。

## 硬性禁止

- **绝对不要写入 BOM（U+FEFF）**：文件第一个字节必须是 `#` 或 `---`。历史事故：`en/index.md` 开头 4 个 BOM 导致 frontmatter 失效，整页把 YAML 渲染成正文
- 统一 UTF-8 无 BOM、LF 换行
- 不要为了让英文通顺而增删段落、合并表格行、加原文没有的结论
- 面向企业客户的表述不得绝对化（no guaranteed / zero manual effort / no regression needed）

## 收尾校验

改完必须跑一遍，任一不通过就修到通过：

```powershell
# 1) 锚点与中文一致 + 无 BOM
$zh = "frontend\admin\data.md"; $en = "en\" + $zh
$za = ([regex]::Matches((Get-Content $zh -Raw), "%\{#([^}]+)\}%") | % { $_.Groups[1].Value }) -join ','
$ea = ([regex]::Matches((Get-Content $en -Raw), "%\{#([^}]+)\}%") | % { $_.Groups[1].Value }) -join ','
"锚点一致: " + ($za -eq $ea)
$b = [System.IO.File]::ReadAllBytes((Resolve-Path $en))
"有BOM: " + ($b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF)

# 2) 正文中文残留（排除代码块）
$noCode = [regex]::Replace((Get-Content $en -Raw), '(?s)```.*?```', '')
"正文中文残留: " + ([regex]::Matches($noCode, "[\u4e00-\u9fff]")).Count

# 3) 新页面内部链接可达
[regex]::Matches((Get-Content $en -Raw), "\]\((/(?:en/)?[^)#\s]+\.html)") | % {
  $p = $_.Groups[1].Value.TrimStart('/') -replace '\.html$','.md'
  if (-not (Test-Path $p)) { "失效链接: " + $_.Groups[1].Value }
}
```

最后在回复里说明：改了哪些中文页、对应改了哪些英文页、锚点/结构是否一致、是否构建部署（构建部署需用户单独确认）。

## 常见英文术语

Dual-Engine Enterprise Edition、Source Base Edition、Custom Implementation、Development AI、Business AI、One Foundation、Component Levels、Data Display Components、Search and Form Components、Overlay and Feedback Components、Utility and Enhancement Components、App-Local Shared Components、Shared Methods、Page Patterns、Permission Control、Authentication and Login、Data Permissions and Multiple Data Sources、Data Masking、Import and Export、Code Generation、Scheduled Jobs、API Documentation。
