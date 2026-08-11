---
id: "linif"
title: "LIN Interface (LinIf)"
type: "module"
layer: "BSW / Communication Hardware Abstraction"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "LinIf"
  - "LIN Interface"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf"
summary: "向上提供 LIN 帧和调度表服务，向下协调 LIN Driver 与可选 LIN Transceiver Driver。"
---

# LIN Interface (LinIf)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Hardware Abstraction

## Purpose

向上提供 LIN 帧和调度表服务，向下协调 LIN Driver 与可选 LIN Transceiver Driver。

## Upper Layer Dependency

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Lower Layer Dependency

- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../../00_Architecture/MCAL_Layer.md))

## Configuration

- LinIfGlobalConfig / LinIfChannel
- LinIfScheduleTable、LinIfEntry、LinIfFrame
- LinIfNodeType 与主/从节点配置
- 收发器和唤醒映射

## Initialization Flow

1. LIN Driver 初始化完成后调用 LinIf_Init()
2. 对各通道调用 LinIf_InitChannel()
3. 主节点通过 LinIf_ScheduleRequest() 选择调度表

## Runtime Flow

1. LinIf_MainFunction_<channel>() 驱动主节点调度
2. LinIf_HeaderIndication() 决定从节点响应动作
3. LinIf_RxIndication()/LinIf_TxConfirmation() 向上转发帧结果

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `LinIf_Init` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_InitChannel` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_DeInitChannel` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_Transmit` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_ScheduleRequest` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_GotoSleep` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_Wakeup` | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | LinIf 固定标准服务。 |
| `LinIf_MainFunction_<channel>` | AUTOSAR-generated API pattern | BSW Scheduler | LinIf | 通道相关 MainFunction 名称由配置生成。 |
| `LinIf_HeaderIndication` | Standard AUTOSAR API | LIN Driver | LinIf | LIN Driver 对 LinIf 的指示和确认。 |
| `LinIf_RxIndication` | Standard AUTOSAR API | LIN Driver | LinIf | LIN Driver 对 LinIf 的指示和确认。 |
| `LinIf_TxConfirmation` | Standard AUTOSAR API | LIN Driver | LinIf | LIN Driver 对 LinIf 的指示和确认。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Callee

- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../../00_Architecture/MCAL_Layer.md))

## Interrupt and Callback Flow

1. LIN timer/ISR -> LIN Driver -> LinIf_HeaderIndication
2. frame complete -> LinIf_RxIndication/LinIf_TxConfirmation -> upper route

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    linif["LIN Interface (LinIf)"]
    pdur["PDU Router (PduR)"] --> linif
    linif --> mcal_layer["Microcontroller Abstraction Layer"]
```

## Related Nodes

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))
- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../../00_Architecture/MCAL_Layer.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf)
