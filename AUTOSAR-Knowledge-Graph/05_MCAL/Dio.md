---
id: "dio"
title: "DIO Driver (Dio)"
type: "module"
layer: "MCAL / I/O Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Dio"
  - "DIO Driver"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DIODriver.pdf"
summary: "以 channel、port 和 channel group 访问数字输入输出电平；配置通常是静态映射，Dio 没有标准 Init API。"
---

# DIO Driver (Dio)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / I/O Drivers

## Purpose

以 channel、port 和 channel group 访问数字输入输出电平；配置通常是静态映射，Dio 没有标准 Init API。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | Digital I/O mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | GPIO hardware access | I/O | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DIODriver.pdf) |

## Upper Layer Dependency

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- DioConfig / DioPort / DioChannel
- DioChannelGroup：port、mask、offset
- channel/port ID 到 MCU GPIO 寄存器的静态映射
- Pin 方向和 mode 由 Port Driver 配置

## Initialization Flow

1. Port_Init() 先配置 pin direction/mode
2. Dio 无标准 Dio_Init()；首次 API 调用即可按静态配置访问
3. 应用通过 IoHwAb/ECU Abstraction 使用 Dio，避免硬编码 channel ID

## Runtime Flow

1. 读 API 采样 GPIO input register
2. 写 API 更新 output register；原子性取决于 MCU 能力与实现
3. Dio 自身不定义中断；边沿中断通常由 ICU Driver 负责

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Dio_ReadChannel` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_WriteChannel` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_ReadPort` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_WritePort` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_ReadChannelGroup` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_WriteChannelGroup` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_FlipChannel` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_MaskedWritePort` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_GetVersionInfo` | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | 不存在标准 Dio_Init；不得虚构。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. Dio API -> GPIO register -> physical pin
2. 需要边沿通知时使用 ICU/外部中断路径，而非 Dio callback

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    dio["DIO Driver (Dio)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Digital I/O mapping"| dio["DIO Driver (Dio)"]
    dio["DIO Driver (Dio)"] -->|"DEPENDS_ON · GPIO hardware access"| hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DIODriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DIODriver.pdf)
