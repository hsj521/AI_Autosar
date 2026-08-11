---
id: "service-layer"
title: "Service Layer"
type: "concept"
layer: "BSW / Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Service Layer"
tags:
  - "autosar/classic"
  - "knowledge-graph/concept"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "提供系统、通信、存储、诊断和其他基础服务。"
---

# Service Layer

## Definition

提供系统、通信、存储、诊断和其他基础服务。

## Connected Modules

- [[Mcu|MCU Driver (Mcu)]] ([MCU Driver (Mcu)](../05_MCAL/Mcu.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))

## Boundary

- 上下层关系表示架构依赖，不表示每条运行路径都直接函数调用。
- 硬件资源的具体寄存器、IRQ 和 DMA 名称属于芯片/供应商实现。

## Source

- [AUTOSAR Classic Platform](https://www.autosar.org/standards/classic-platform/)
