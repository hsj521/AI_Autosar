---
id: "call-graph-can_tx"
title: "CAN Transmit Call Graph"
type: "call-graph"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "CAN Transmit Call Graph"
tags:
  - "autosar/classic"
  - "knowledge-graph/call-graph"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
summary: "从 SWC 写信号到 CAN Controller 发帧请求的标准调用方向。"
---

# CAN Transmit Call Graph

## Ordered Chain

1. SWC Runnable
2. Rte_Write_<port>_<data>
3. Com_SendSignal
4. PduR_ComTransmit
5. CanIf_Transmit
6. Can_Write
7. CAN Controller TX request

## Mermaid Graph

```mermaid
flowchart TD
    N0["SWC Runnable"]
    N1["Rte_Write_<port>_<data>"]
    N0 --> N1
    N2["Com_SendSignal"]
    N1 --> N2
    N3["PduR_ComTransmit"]
    N2 --> N3
    N4["CanIf_Transmit"]
    N3 --> N4
    N5["Can_Write"]
    N4 --> N5
    N6["CAN Controller TX request"]
    N5 --> N6
```

## Participating Modules

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))
- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Com|Communication (Com)]] ([Communication (Com)](../03_BSW/Communication/Com.md))
- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](../03_BSW/Communication/PduR.md))
- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md))
- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../05_MCAL/Can.md))

## Interpretation

- `call`、`callback`、`data buffer` 和 `hardware event` 是不同边类型，详见 [[Relationship_Types|Relationship Types]] ([Relationship Types](../00_Architecture/Relationship_Types.md))。
- 生成 API 的最终符号必须从目标 ECU 的生成代码确认。
