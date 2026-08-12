---
id: "graph-export"
title: "Neo4j Graph Export"
type: "export-guide"
layer: "Knowledge graph"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Graph Export"
  - "Neo4j Export"
tags:
  - "autosar/classic"
  - "knowledge-graph/export-guide"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "nodes.csv 和 edges.csv 的 Neo4j 导入说明。"
---

# Neo4j Graph Export

## Files

- `nodes.csv` 使用 `id:ID(Entity)` 和 `:LABEL`，包含 Module、API、Concept、FlowStep。
- `edges.csv` 使用 `:START_ID(Entity)`、`:END_ID(Entity)`、`:TYPE`，并保留 `label`、`profile`、`description` 与 evidence。
- CSV 编码为 UTF-8 with BOM，兼容 Excel；Neo4j 可直接识别 UTF-8。

## Full Import

```powershell
neo4j-admin database import full autosar `
    --nodes=nodes.csv `
    --relationships=edges.csv `
    --overwrite-destination=true
```

完整导入适合新数据库。生产数据库请先备份，并按 Neo4j 版本确认命令参数。

## Online Import

将 CSV 放入 Neo4j `import` 目录，然后执行 `import.cypher`。在线导入统一使用 `:Entity` 和 `:RELATES_TO`，原始关系类型保存在 `r.kind`；full import 会保留 CSV 的动态 relationship type。
