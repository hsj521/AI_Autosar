---
id: "call-graph-diagnostic_rx"
title: "Diagnostic Request Call Graph"
type: "call-graph"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Diagnostic Request Call Graph"
tags:
  - "autosar/classic"
  - "knowledge-graph/call-graph"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf"
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "Tester 请求进入 Dcm 的接收和服务分发路径。"
---

# Diagnostic Request Call Graph

## Ordered Chain

1. Tester request
2. CAN Bus / CAN Controller
3. Can Driver RX interrupt/poll
4. CanIf_RxIndication
5. CanTp_RxIndication
6. PduR_CanTpStartOfReception
7. Dcm_StartOfReception
8. PduR_CanTpCopyRxData
9. Dcm_CopyRxData
10. PduR_CanTpRxIndication
11. Dcm_TpRxIndication
12. Dcm_MainFunction
13. Dem query or SWC application service

## Mermaid Graph

```mermaid
flowchart TD
    N0["Tester request"]
    N1["CAN Bus / CAN Controller"]
    N0 --> N1
    N2["Can Driver RX interrupt/poll"]
    N1 --> N2
    N3["CanIf_RxIndication"]
    N2 --> N3
    N4["CanTp_RxIndication"]
    N3 --> N4
    N5["PduR_CanTpStartOfReception"]
    N4 --> N5
    N6["Dcm_StartOfReception"]
    N5 --> N6
    N7["PduR_CanTpCopyRxData"]
    N6 --> N7
    N8["Dcm_CopyRxData"]
    N7 --> N8
    N9["PduR_CanTpRxIndication"]
    N8 --> N9
    N10["Dcm_TpRxIndication"]
    N9 --> N10
    N11["Dcm_MainFunction"]
    N10 --> N11
    N12["Dem query or SWC application service"]
    N11 --> N12
```

## Transport Boundary

`StartOfReception/CopyRxData/TpRxIndication` 属于 TP 接收契约。CanIf 先把 N-PDU 交给 CanTp，CanTp 再通过生成的 `PduR_CanTp*` buffer/callback 接口进入 Dcm；不能把 CanIf 直接画成 Dcm caller。`CanTp_MainFunction()` 并行维护协议计时与状态机，但不是每次 `RxIndication` 到 buffer callback 之间必经的固定同步调用。

## Participating Modules

- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../05_MCAL/Can.md))
- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](../03_BSW/Communication/CanTp.md))
- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](../03_BSW/Communication/PduR.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../03_BSW/Diagnostic/Dcm.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](../03_BSW/Diagnostic/Dem.md))
- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))

## Interpretation

- `call`、`callback`、`data buffer` 和 `hardware event` 是不同边类型，详见 [[Relationship_Types|Relationship Types]] ([Relationship Types](../00_Architecture/Relationship_Types.md))。
- 生成 API 的最终符号必须从目标 ECU 的生成代码确认。
