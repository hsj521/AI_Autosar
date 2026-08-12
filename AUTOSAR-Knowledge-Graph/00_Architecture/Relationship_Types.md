---
id: "relationship-types"
title: "Relationship Types"
type: "schema"
layer: "Knowledge graph"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Graph Edge Types"
  - "关系类型"
tags:
  - "autosar/classic"
  - "knowledge-graph/schema"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "本知识图谱使用的模块、API、数据流、初始化、回调和配置边类型。"
---

# Relationship Types

| Edge | Direction | Meaning | Example |
|---|---|---|---|
| `DEPENDS_ON` | upper -> lower | 静态模块依赖，必须指向具体模块或 Hardware | `Com -> PduR` |
| `SCHEDULES_OR_ACTIVATES` | scheduler -> runtime target | Task/Event 调度或激活 | `OS -> RTE` |
| `SPECIAL_ACCESS` | exceptional client -> driver/resource | 项目或厂商特定的例外访问 | `CDD -> Spi` |
| `EXPOSES` | module -> API | 模块定义或生成 API | `CanIf -> CanIf_Transmit` |
| `CALLS_OR_FLOWS_TO` | API/step -> API/step | 运行期调用或数据流 | `CanIf_Transmit -> Can_Write` |
| `INITIALIZES_BEFORE` | prerequisite -> dependent | 初始化先后约束 | `Fls -> Fee` |
| `CALLBACK_TO` | lower -> upper | 指示/确认/通知 | `Can -> CanIf` |
| `CONFIGURED_BY` | runtime node -> config | ECUC/ARXML 生成关系 | `RTE API -> port mapping` |

## Rules

- `DEPENDS_ON` 不等同于 C 函数直接调用。
- Application Software、Service Layer、ECU Abstraction Layer 和 Microcontroller Abstraction Layer 是架构分区，禁止作为普通 `DEPENDS_ON` 目标。
- `Hardware` 是物理资源终点，可以作为 MCAL Driver 和 CDD 例外访问的目标。
- CAN signal、CAN diagnostic、LIN、Ethernet 等并行链路必须使用 `profile` 与 `label` 区分。
- 接收路径必须使用下层到上层的 callback/indication 方向。
- Generated API pattern 必须保留占位符语义，不能冒充链接期固定函数。
- Vendor/MCAL hardware-specific 符号只有在项目证据存在时才能加入。
