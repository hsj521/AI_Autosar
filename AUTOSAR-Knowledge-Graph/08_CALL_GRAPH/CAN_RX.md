---
id: "call-graph-can_rx"
title: "CAN Receive Call Graph"
type: "call-graph"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "CAN Receive Call Graph"
tags:
  - "autosar/classic"
  - "knowledge-graph/call-graph"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
  - "https://www.autosar.org/standards/classic-platform/"
summary: "从 CAN 接收事件到 SWC Runnable 读取信号的 callback 与数据流。"
---

# CAN Receive Call Graph

## Ordered Chain

1. CAN RX interrupt/poll
2. CanIf_RxIndication
3. PduR_CanIfRxIndication
4. Com_RxIndication
5. Com signal buffer
6. RTE event / OS Task activation
7. SWC Runnable
8. Rte_Read_<port>_<data>
9. Com_ReceiveSignal or optimized RTE buffer
10. Signal value returned to SWC

## Mermaid Graph

```mermaid
flowchart TD
    N0["CAN RX interrupt/poll"]
    N1["CanIf_RxIndication"]
    N0 --> N1
    N2["PduR_CanIfRxIndication"]
    N1 --> N2
    N3["Com_RxIndication"]
    N2 --> N3
    N4["Com signal buffer"]
    N3 --> N4
    N5["RTE event / OS Task activation"]
    N4 --> N5
    N6["SWC Runnable"]
    N5 --> N6
    N7["Rte_Read_<port>_<data>"]
    N6 --> N7
    N8["Com_ReceiveSignal or optimized RTE buffer"]
    N7 --> N8
    N9["Signal value returned to SWC"]
    N8 --> N9
```

## Normative Correction

- `CanIf_RxIndication()` 是 Can Driver 调用的标准 CanIf callback。
- PduR 的相邻模块入口按配置生成，CAN IF 路径使用 `PduR_CanIfRxIndication()`，不是泛化的 `PduR_RxIndication()`。
- `Com_RxIndication()` 更新 COM I-PDU/Signal 状态；RTE/OS 激活 Runnable 后，由 Runnable 调用 `Rte_Read_<port>_<data>()`。数据返回方向是 buffer -> SWC，函数 caller 方向是 SWC -> RTE；接收链不应画成固定的 `Com -> Rte_Write -> SWC`。

## Participating Modules

- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../05_MCAL/Can.md))
- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md))
- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](../03_BSW/Communication/PduR.md))
- [[Com|Communication (Com)]] ([Communication (Com)](../03_BSW/Communication/Com.md))
- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))

## Interpretation

- `call`、`callback`、`data buffer` 和 `hardware event` 是不同边类型，详见 [[Relationship_Types|Relationship Types]] ([Relationship Types](../00_Architecture/Relationship_Types.md))。
- 生成 API 的最终符号必须从目标 ECU 的生成代码确认。
