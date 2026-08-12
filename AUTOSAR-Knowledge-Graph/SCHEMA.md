---
id: "schema"
title: "Knowledge Graph Schema"
type: "schema"
layer: "Knowledge graph"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Schema"
  - "知识图谱 Schema"
tags:
  - "autosar/classic"
  - "knowledge-graph/schema"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "Obsidian、AI 检索与 Neo4j 导出的统一 schema。"
---

# Knowledge Graph Schema

## Markdown Node Contract

每页 frontmatter 至少包含：`id`、`title`、`type`、`layer`、`autosar_release`、`status`、`reviewed_on`、`aliases`、`tags`、`sources`、`summary`。

模块页固定包含：`AUTOSAR Layer`、`Purpose`、`Upper Layer Dependency`、`Lower Layer Dependency`、`Configuration`、`Initialization Flow`、`Runtime Flow`、`API Reference`、`Caller`、`Callee`、`Mermaid Graph`。

## Link Contract

- Obsidian internal link（带 alias）供 Graph View 解析。
- 紧随其后的相对 Markdown link 供 GitHub、通用 Markdown 和 AI Agent 跟随。
- 文件名在 vault 内保持唯一，避免 Obsidian shortest-path 歧义。

## Machine Export

- `11_GRAPH_EXPORT/nodes.csv`：Neo4j `:ID`、name、type、layer、release、classification、source。
- `11_GRAPH_EXPORT/edges.csv`：`:START_ID`、`:END_ID`、`:TYPE`、label、profile、description、evidence、release。
- `11_GRAPH_EXPORT/import.cypher`：不依赖 APOC 的通用导入示例。

## Version Policy

事实基线是 `R22-11`。`R20-11` 仅作为对比 release 字段；没有显式差异证据时，不声明两个版本完全一致。
