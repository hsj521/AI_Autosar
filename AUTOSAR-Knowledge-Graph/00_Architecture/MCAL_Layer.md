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

- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](../03_BSW/Communication/LinIf.md))
- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](../03_BSW/Communication/EthIf.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))
- [[Port|Port Driver (Port)]] ([Port Driver (Port)](../05_MCAL/Port.md))
- [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md))

## Boundary

- 上下层关系表示架构依赖，不表示每条运行路径都直接函数调用。
- 硬件资源的具体寄存器、IRQ 和 DMA 名称属于芯片/供应商实现。

## Source

- [AUTOSAR Classic Platform](https://www.autosar.org/standards/classic-platform/)
