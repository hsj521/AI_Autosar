---
id: "com"
title: "Communication (Com)"
type: "module"
layer: "BSW / Communication Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "COM"
  - "AUTOSAR COM"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf"
summary: "在信号与 I-PDU 之间打包、解包，并处理过滤、更新位、失效、超时监控和发送模式。"
---

# Communication (Com)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Services

## Purpose

在信号与 I-PDU 之间打包、解包，并处理过滤、更新位、失效、超时监控和发送模式。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Runtime Environment (RTE)](../../02_RTE/RTE.md) | Signal / I-PDU mapping | Communication signal | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf) |
| outgoing -> | `DEPENDS_ON` | [PDU Router (PduR)](PduR.md) | I-PDU signal routing | Signal I-PDU | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf) |

## Upper Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))

## Lower Layer Dependency

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Configuration

- ComConfig / ComGeneral
- ComIPdu、ComSignal、ComSignalGroup
- ComIPduGroup、ComTxMode、ComFilter
- ComTimeout、ComNotification 与 callout

## Initialization Flow

1. Com_Init() 装载配置并建立 I-PDU/Signal 初值
2. Com_IpduGroupStart() 启用指定 I-PDU Group
3. 调度 Com_MainFunctionRx()/Com_MainFunctionTx()

## Runtime Flow

1. 发送：RTE -> Com_SendSignal() -> I-PDU buffer -> PduR_ComTransmit()
2. 接收：Com_RxIndication() -> 解包/过滤/超时状态 -> Com_ReceiveSignal()
3. 周期处理由 MainFunctionRx/Tx 完成 deadline monitoring 与发送模式处理

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Com_Init` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_DeInit` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_SendSignal` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_ReceiveSignal` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_SendSignalGroup` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_ReceiveSignalGroup` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_IpduGroupStart` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_IpduGroupStop` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_TriggerIPDUSend` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_MainFunctionRx` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_MainFunctionTx` | Standard AUTOSAR API | RTE/BSW Scheduler | Com | COM 对上服务与周期处理 API。 |
| `Com_RxIndication` | Standard AUTOSAR API | PduR | Com | PduR 对 COM 的上行指示/确认接口。 |
| `Com_TxConfirmation` | Standard AUTOSAR API | PduR | Com | PduR 对 COM 的上行指示/确认接口。 |
| `Com_TriggerTransmit` | Standard AUTOSAR API | PduR | Com | PduR 对 COM 的上行指示/确认接口。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))

## Callee

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Interrupt and Callback Flow

1. CanIf_RxIndication -> PduR_CanIfRxIndication -> Com_RxIndication
2. Com Tx confirmation <- PduR_CanIfTxConfirmation <- CanIf_TxConfirmation

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    com["Communication (Com)"]
    rte["Runtime Environment (RTE)"] -->|"DEPENDS_ON · Signal / I-PDU mapping"| com["Communication (Com)"]
    com["Communication (Com)"] -->|"DEPENDS_ON · I-PDU signal routing"| pdur["PDU Router (PduR)"]
```

## Related Nodes

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf)
