---
id: "spi"
title: "SPI Handler/Driver (Spi)"
type: "module"
layer: "MCAL / I/O Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Spi"
  - "SPI Handler/Driver"
  - "SPI MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf"
summary: "将 channel、job 和 sequence 映射到 SPI hardware unit 与 external device，支持同步/异步传输和 IB/EB 缓冲。"
---

# SPI Handler/Driver (Spi)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / I/O Drivers

## Purpose

将 channel、job 和 sequence 映射到 SPI hardware unit 与 external device，支持同步/异步传输和 IB/EB 缓冲。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | External device transfer | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | SPI hardware access | I/O | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf) |
| <- incoming | `SPECIAL_ACCESS` | [Complex Device Driver (CDD)](../06_CDD/CDD.md) | CDD exceptional direct access | Project/Vendor specific | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |

## Upper Layer Dependency

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- SpiDriver / SpiChannel / SpiJob / SpiSequence
- SpiExternalDevice：baudrate、clock polarity/phase、chip select
- IB/EB buffer mode 与 sequence interruptibility
- LEVEL 0/1/2 能力和 async mode

## Initialization Flow

1. Mcu clock 和 Port pin mux 完成
2. Spi_Init() 配置 HW unit、channel/job/sequence
3. 上层设备抽象随后建立逻辑 device 服务

## Runtime Flow

1. Spi_SetupEB()/Spi_WriteIB() 准备数据
2. Spi_SyncTransmit() 阻塞执行，Spi_AsyncTransmit() 异步启动 sequence
3. IRQ 或 Spi_MainFunction_Handling() 推进 job，并调用配置的 job/sequence notification

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Spi_Init` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_DeInit` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_SetupEB` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_WriteIB` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_ReadIB` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_AsyncTransmit` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_SyncTransmit` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_GetStatus` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_GetJobResult` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_GetSequenceResult` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_Cancel` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_SetAsyncMode` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_MainFunction_Handling` | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `<SpiJobEndNotification>` | Configured callback/API | Spi Driver | Configured upper callback | 实际函数名来自配置，不得把示例通知名当成固定标准 API。 |
| `<SpiSeqEndNotification>` | Configured callback/API | Spi Driver | Configured upper callback | 实际函数名来自配置，不得把示例通知名当成固定标准 API。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. SPI IRQ/poll -> next channel/job -> configured JobEndNotification
2. sequence complete -> configured SeqEndNotification -> ECU Abstraction/CDD

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    spi["SPI Handler/Driver (Spi)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · External device transfer"| spi["SPI Handler/Driver (Spi)"]
    spi["SPI Handler/Driver (Spi)"] -->|"DEPENDS_ON · SPI hardware access"| hardware["Microcontroller Hardware"]
    cdd["Complex Device Driver (CDD)"] -.->|"SPECIAL_ACCESS · CDD exceptional direct access"| spi["SPI Handler/Driver (Spi)"]
```

## Related Nodes

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf)
