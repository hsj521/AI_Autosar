---
id: "canif"
title: "CAN Interface (CanIf)"
type: "module"
layer: "BSW / Communication Hardware Abstraction"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "CanIf"
  - "CAN Interface"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
summary: "抽象一个或多个 CAN Driver，为 PduR/CanTp 等上层提供统一 L-PDU 发送、接收、控制器和收发器状态接口。"
---

# CAN Interface (CanIf)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Hardware Abstraction

## Purpose

抽象一个或多个 CAN Driver，为 PduR/CanTp 等上层提供统一 L-PDU 发送、接收、控制器和收发器状态接口。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [PDU Router (PduR)](PduR.md) | IF route / signal I-PDU | CAN signal | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf) |
| <- incoming | `DEPENDS_ON` | [CAN Transport Layer (CanTp)](CanTp.md) | CAN N-PDU transport | CAN diagnostic | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf) |
| outgoing -> | `DEPENDS_ON` | [CAN Driver (Can)](../../05_MCAL/Can.md) | CAN L-PDU / controller | CAN | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf) |
| <- incoming | `CALLBACK_TO` | [CAN Driver (Can)](../../05_MCAL/Can.md) | Rx / Tx / Bus-Off indication | CAN callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf) |

## Upper Layer Dependency

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](CanTp.md))

## Lower Layer Dependency

- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../../05_MCAL/Can.md))

## Configuration

- CanIfInitCfg / CanIfPublicCfg
- CanIfCtrlDrvCfg 与 controller-to-driver 映射
- CanIfTxPduCfg、CanIfRxPduCfg 与 HTH/HRH 映射
- CanIfPduMode、dynamic Tx ID 与 notification 配置

## Initialization Flow

1. Can_Init() 已完成底层驱动初始化
2. CanIf_Init() 建立 PDU 与 controller 映射
3. CanIf_SetControllerMode() / CanIf_SetPduMode() 开放通信路径

## Runtime Flow

1. 发送：PduR -> CanIf_Transmit() -> Can_Write()
2. 接收：Can Driver -> CanIf_RxIndication() -> PduR_CanIfRxIndication() 或 CanTp_RxIndication()
3. 控制器 Bus-Off/Mode indication 被上报给 CanSM 等状态管理用户

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `CanIf_Init` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_DeInit` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_Transmit` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_SetControllerMode` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_GetControllerMode` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_SetPduMode` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_GetPduMode` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_SetDynamicTxId` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_ReadRxPduData` | Standard AUTOSAR API | PduR/状态管理 | CanIf | CanIf 对上服务接口。 |
| `CanIf_RxIndication` | Standard AUTOSAR API | Can Driver | CanIf | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanIf_TxConfirmation` | Standard AUTOSAR API | Can Driver | CanIf | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanIf_ControllerBusOff` | Standard AUTOSAR API | Can Driver | CanIf | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanIf_ControllerModeIndication` | Standard AUTOSAR API | Can Driver | CanIf | MCAL CAN Driver 对 CanIf 的回调。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](CanTp.md))

## Callee

- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../../05_MCAL/Can.md))

## Interrupt and Callback Flow

1. CAN RX ISR -> CanIf_RxIndication -> PduR_CanIfRxIndication 或 CanTp_RxIndication
2. CAN TX ISR -> CanIf_TxConfirmation -> PduR_CanIfTxConfirmation
3. Bus-Off ISR/polling -> CanIf_ControllerBusOff

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    canif["CAN Interface (CanIf)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · IF route / signal I-PDU"| canif["CAN Interface (CanIf)"]
    cantp["CAN Transport Layer (CanTp)"] -->|"DEPENDS_ON · CAN N-PDU transport"| canif["CAN Interface (CanIf)"]
    canif["CAN Interface (CanIf)"] -->|"DEPENDS_ON · CAN L-PDU / controller"| can["CAN Driver (Can)"]
    can["CAN Driver (Can)"] -.->|"CALLBACK_TO · Rx / Tx / Bus-Off indication"| canif["CAN Interface (CanIf)"]
```

## Related Nodes

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](CanTp.md))
- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../../05_MCAL/Can.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf)
