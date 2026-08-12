---
id: "mcal-layer"
title: "Microcontroller Abstraction Layer"
type: "concept"
layer: "MCAL"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Microcontroller Abstraction Layer"
tags:
  - "autosar/classic"
  - "knowledge-graph/concept"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "以标准驱动 API 隔离 MCU 外设和寄存器差异。"
---

# Microcontroller Abstraction Layer

## Definition

以标准驱动 API 隔离 MCU 外设和寄存器差异。

## Connected Modules

- 无。

## Boundary

- 上下层关系表示架构依赖，不表示每条运行路径都直接函数调用。
- 硬件资源的具体寄存器、IRQ 和 DMA 名称属于芯片/供应商实现。

## Source

- [AUTOSAR Classic Platform](https://www.autosar.org/standards/classic-platform/)
