---
id: "use-case-can-to-cluster"
title: "CAN Signal to Instrument Cluster Display"
type: "use-case"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "CAN Signal to Instrument Cluster Display"
tags:
  - "autosar/classic"
  - "knowledge-graph/use-case"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "一个 CAN 信号从总线到仪表显示的工程链路。"
---

# CAN Signal to Instrument Cluster Display

## Answer

CAN Bus -> CAN Controller -> CAN Driver -> CanIf -> PduR -> Com -> RTE -> Cluster SWC Runnable -> display state/render pipeline。

## Detailed Flow

1. CAN Controller 收帧并产生 RX interrupt，或由 `Can_MainFunction_Read()` 轮询检出。
2. Can Driver 构造 `Can_HwType`/`PduInfoType` 并调用 `CanIf_RxIndication()`。
3. CanIf 完成 HRH、CAN ID 和 Rx L-PDU 匹配，调用生成的 `PduR_CanIfRxIndication()`。
4. PduR 按 route destination 调用 `Com_RxIndication()`。
5. Com 解包 signal、执行 update-bit/filter/invalid/timeout 处理并更新 signal buffer。
6. DataReceivedEvent 或周期 Task 激活 Cluster SWC Runnable。
7. Runnable 用 `Rte_Read_<port>_<data>()` 读取；RTE 映射到底层 `Com_ReceiveSignal()` 或优化缓冲区。
8. SWC 处理 validity、timeout、power mode、竞争规则后更新显示状态。

## Engineering Checks

- 同时审计总线 cycle、Com timeout、RTE event、Task period 和 display refresh period。
- timeout/invalid value 与“信号未更新”不是同一状态。
- 仪表显示还可能受 power mode、animation、telltale priority 和 diagnostic override 影响。
