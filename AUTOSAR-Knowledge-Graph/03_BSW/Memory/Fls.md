---
id: "fls"
title: "Flash Driver (Fls)"
type: "module"
layer: "BSW / Memory Drivers (MCAL)"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Fls"
  - "Flash Driver"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf"
summary: "提供对片上或外部映射 Flash 的硬件相关擦除、写入、读取、比较和 blank check 服务。"
---

# Flash Driver (Fls)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Memory Drivers (MCAL)

## Purpose

提供对片上或外部映射 Flash 的硬件相关擦除、写入、读取、比较和 blank check 服务。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Flash EEPROM Emulation (Fee)](Fee.md) | Flash read / write / erase | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md) | Flash controller access | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf) |
| <- incoming | `SPECIAL_ACCESS` | [Complex Device Driver (CDD)](../../06_CDD/CDD.md) | CDD exceptional direct access | Project/Vendor specific | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `CALLBACK_TO` | [Flash EEPROM Emulation (Fee)](Fee.md) | Job completion notification | Storage callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf) |

## Upper Layer Dependency

- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](Fee.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- FlsGeneral：MainFunction period、timeout supervision、API switches
- FlsConfigSet / FlsSectorList
- sector start/end、page size、write/erase size
- normal/fast mode 的处理窗口与访问代码位置

## Initialization Flow

1. Mcu clock 与相关 Port/flash controller 准备完成
2. Fls_Init() 装载 sector 与访问代码配置
3. 随后 Fee_Init() 才可扫描逻辑块

## Runtime Flow

1. Fls_Write/Erase/Read 提交作业；返回值不代表作业已经完成
2. Fls_MainFunction() 或中断推进硬件作业
3. 完成后调用配置的 Fee job end/error notification

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Fls_Init` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Read` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Write` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Erase` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Compare` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_BlankCheck` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Cancel` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_SetMode` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_GetStatus` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_GetJobResult` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_MainFunction` | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](Fee.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. Fls_MainFunction or flash IRQ -> hardware status -> configured job callback
2. callback -> Fee state machine -> NvM

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    fls["Flash Driver (Fls)"]
    fee["Flash EEPROM Emulation (Fee)"] -->|"DEPENDS_ON · Flash read / write / erase"| fls["Flash Driver (Fls)"]
    fls["Flash Driver (Fls)"] -->|"DEPENDS_ON · Flash controller access"| hardware["Microcontroller Hardware"]
    cdd["Complex Device Driver (CDD)"] -.->|"SPECIAL_ACCESS · CDD exceptional direct access"| fls["Flash Driver (Fls)"]
    fls["Flash Driver (Fls)"] -.->|"CALLBACK_TO · Job completion notification"| fee["Flash EEPROM Emulation (Fee)"]
```

## Related Nodes

- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](Fee.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf)
