---
id: "use-case-impact-can-write"
title: "Impact Analysis for Can_Write"
type: "use-case"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Impact Analysis for Can_Write"
tags:
  - "autosar/classic"
  - "knowledge-graph/use-case"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf"
summary: "修改 Can_Write 时需要审计的上游、下游、回调、配置和实时性影响。"
---

# Impact Analysis for Can_Write

## Direct Impact

- Caller：`CanIf_Transmit()`。
- Hardware：HTH/mailbox selection、CAN ID、DLC、data copy、controller state、busy handling。
- Return contract：`E_OK/E_NOT_OK` 与错误报告必须保持规范语义。
- Completion contract：成功接受不等于发送完成；完成由 `CanIf_TxConfirmation()` 路径上报。

## Transitive Impact

- 上游：PduR、Com、RTE、所有发送 SWC。
- 状态管理：controller mode、Bus-Off recovery、PDU mode。
- 配置：CanHardwareObject/HTH、controller、FD/XL payload、polling/interrupt mode。
- 并发：多 core、ISR/Task 竞争、interrupt disable nesting、mailbox ownership。
- 性能：critical section、copy length、queue/backpressure 和 bus load。

## Required Regression Evidence

1. 单元测试：参数、controller 状态、busy、非法 HTH/DLC、CAN FD 边界。
2. 集成测试：`CanIf_Transmit -> Can_Write -> CanIf_TxConfirmation`。
3. 总线抓包：CAN ID/DLC/data/周期和失败恢复。
4. Stress：高负载、Bus-Off、并发发送、mailbox exhaustion。
5. Timing：ISR latency、critical section 和 task jitter。
