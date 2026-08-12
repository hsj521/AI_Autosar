---
id: "cantp"
title: "CAN Transport Layer (CanTp)"
type: "module"
layer: "BSW / Communication Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "CanTp"
  - "CAN Transport Layer"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf"
summary: "在 CAN/CAN FD N-PDU 上实现 ISO-TP 分段、流控、重组和 N_As/N_Bs/N_Cs 等超时，为 Dcm 等上层提供长报文传输。"
---

# CAN Transport Layer (CanTp)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Services

## Purpose

在 CAN/CAN FD N-PDU 上实现 ISO-TP 分段、流控、重组和 N_As/N_Bs/N_Cs 等超时，为 Dcm 等上层提供长报文传输。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [PDU Router (PduR)](PduR.md) | TP route / diagnostic N-SDU | CAN diagnostic | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf) |
| outgoing -> | `DEPENDS_ON` | [CAN Interface (CanIf)](CanIf.md) | CAN N-PDU transport | CAN diagnostic | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf) |

## Upper Layer Dependency

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Lower Layer Dependency

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](CanIf.md))

## Configuration

- CanTpConfig / CanTpGeneral
- CanTpRxNSdu、CanTpTxNSdu 与 channel
- addressing format、padding、block size、STmin
- N_As/N_Ar/N_Bs/N_Br/N_Cs/N_Cr timers 与 CAN FD payload

## Initialization Flow

1. CanIf 与 OS/time base 可用后调用 CanTp_Init()
2. PduR 路由建立 Dcm <-> CanTp 的 TP N-SDU 映射
3. 周期调度 CanTp_MainFunction() 处理 protocol timers 和 segmented transfer

## Runtime Flow

1. 接收：CanIf -> CanTp_RxIndication() -> reassembly/buffer callbacks -> PduR_CanTp* -> Dcm
2. 发送：PduR -> CanTp_Transmit() -> CanIf_Transmit() -> CanTp_TxConfirmation()
3. CanTp_MainFunction() 推进 timeout、flow control 和连续帧状态机

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `CanTp_Init` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_Shutdown` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_Transmit` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_CancelTransmit` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_CancelReceive` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_ChangeParameter` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_ReadParameter` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_MainFunction` | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | TP service 与 protocol state machine API。 |
| `CanTp_RxIndication` | Standard AUTOSAR API | CanIf | CanTp | CanIf 向 CanTp 交付 N-PDU 和发送确认。 |
| `CanTp_TxConfirmation` | Standard AUTOSAR API | CanIf | CanTp | CanIf 向 CanTp 交付 N-PDU 和发送确认。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Callee

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](CanIf.md))

## Interrupt and Callback Flow

1. CAN RX -> CanIf_RxIndication -> CanTp_RxIndication
2. CanTp -> PduR_CanTpStartOfReception/CopyRxData/TpRxIndication -> Dcm
3. CAN TX complete -> CanTp_TxConfirmation -> next segment or PduR confirmation

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    cantp["CAN Transport Layer (CanTp)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · TP route / diagnostic N-SDU"| cantp["CAN Transport Layer (CanTp)"]
    cantp["CAN Transport Layer (CanTp)"] -->|"DEPENDS_ON · CAN N-PDU transport"| canif["CAN Interface (CanIf)"]
```

## Related Nodes

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))
- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](CanIf.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf)
