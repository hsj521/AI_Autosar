---
id: "runtime-interrupt-callback"
title: "Interrupt and Callback Flow"
type: "runtime-flow"
layer: "MCAL to Application"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Interrupt and Callback Flow"
tags:
  - "autosar/classic"
  - "knowledge-graph/runtime-flow"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "区分硬件 ISR、MCAL 标准 callback、BSW indication 与 SWC Runnable。"
---

# Interrupt and Callback Flow

## Boundary Rules

| Boundary | Standardized part | Hardware/vendor part |
|---|---|---|
| Hardware -> MCAL | 行为和上行通知契约 | vector、ISR 名称、register clear sequence |
| MCAL -> Interface | 如 `CanIf_RxIndication` | ISR 到 callback 的具体实现 |
| Interface -> Service | 如生成的 `PduR_CanIfRxIndication` | 零成本路由代码形态 |
| Service -> RTE/SWC | RTE event/data semantics | Task 映射和优化实现 |

## Safety Checks

- ISR 内只调用规范允许的 API，禁止未界定的阻塞调用。
- callback 必须明确执行上下文、重入性、数据生命周期和最大执行时间。
- polling 与 interrupt mode 只能按 ECUC 配置解释，不能仅从 API 名猜测。
- DMA completion 仍需通过受控 callback/event 路径交付上层。
