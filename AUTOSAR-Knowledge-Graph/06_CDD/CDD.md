---
id: "cdd"
title: "Complex Device Driver (CDD)"
type: "module"
layer: "Complex Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "CDD"
  - "Complex Device Driver"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "承载无法由标准 BSW/MCAL 表达的高时序、特殊硬件或迁移驱动逻辑；可跨层访问，但必须显式管理安全、并发和可移植性边界。"
---

# Complex Device Driver (CDD)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

Complex Drivers

## Purpose

承载无法由标准 BSW/MCAL 表达的高时序、特殊硬件或迁移驱动逻辑；可跨层访问，但必须显式管理安全、并发和可移植性边界。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| outgoing -> | `SPECIAL_ACCESS` | [SPI Handler/Driver (Spi)](../05_MCAL/Spi.md) | CDD exceptional direct access | Project/Vendor specific | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `SPECIAL_ACCESS` | [Flash Driver (Fls)](../03_BSW/Memory/Fls.md) | CDD exceptional direct access | Project/Vendor specific | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `SPECIAL_ACCESS` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | CDD exceptional direct access | Project/Vendor specific | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |

## Upper Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Application_Software|Application Software]] ([Application Software](../00_Architecture/Application_Software.md))

## Lower Layer Dependency

- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](../03_BSW/Memory/Fls.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- CDD 没有统一 AUTOSAR ECUC schema；使用 vendor/project module definition
- 必须记录寄存器/中断所有权、内存段、task/ISR 映射和 RTE port contract
- 与标准 MCAL 共用硬件资源时必须定义排他与生命周期
- 所有扩展 API 都标记 Vendor Specific，不冒充 AUTOSAR standard API

## Initialization Flow

1. Mcu/Port 与必要硬件资源准备完成
2. 由 startup integration 在依赖满足后初始化 CDD
3. RTE 端口在 CDD 可用后开放给 SWC

## Runtime Flow

1. SWC 可经 RTE Client-Server/Sender-Receiver 与 CDD 交互
2. CDD 可直接处理中断、DMA 和寄存器，也可调用允许共享的 MCAL API
3. 故障必须转换为可诊断状态并避免绕过 OS/SchM 并发保护

## API Reference

本节点没有统一固定的 AUTOSAR API。任何项目/供应商符号都必须标记为 `Vendor Specific API`，本库不虚构名称。

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Application_Software|Application Software]] ([Application Software](../00_Architecture/Application_Software.md))

## Callee

- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](../03_BSW/Memory/Fls.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. Hardware IRQ/DMA -> vendor CDD ISR -> RTE/upper callback
2. CDD API/ISR 名称完全由 vendor/project 定义，本库不虚构固定符号

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    cdd["Complex Device Driver (CDD)"]
    cdd["Complex Device Driver (CDD)"] -.->|"SPECIAL_ACCESS · CDD exceptional direct access"| spi["SPI Handler/Driver (Spi)"]
    cdd["Complex Device Driver (CDD)"] -.->|"SPECIAL_ACCESS · CDD exceptional direct access"| fls["Flash Driver (Fls)"]
    cdd["Complex Device Driver (CDD)"] -.->|"SPECIAL_ACCESS · CDD exceptional direct access"| hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Application_Software|Application Software]] ([Application Software](../00_Architecture/Application_Software.md))
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](../03_BSW/Memory/Fls.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/standards/classic-platform/](https://www.autosar.org/standards/classic-platform/)
