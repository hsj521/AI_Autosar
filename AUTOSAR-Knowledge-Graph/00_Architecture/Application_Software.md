---
id: "application"
title: "Application Software"
type: "concept"
layer: "Application Layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Application Software"
tags:
  - "autosar/classic"
  - "knowledge-graph/concept"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "由一个或多个硬件无关 SWC 组成的应用功能层。"
---

# Application Software

## Definition

由一个或多个硬件无关 SWC 组成的应用功能层。

## Connected Modules

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../03_BSW/Diagnostic/Dcm.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](../03_BSW/Diagnostic/Dem.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md))

## Boundary

- 上下层关系表示架构依赖，不表示每条运行路径都直接函数调用。
- 硬件资源的具体寄存器、IRQ 和 DMA 名称属于芯片/供应商实现。

## Source

- [AUTOSAR Classic Platform](https://www.autosar.org/standards/classic-platform/)
