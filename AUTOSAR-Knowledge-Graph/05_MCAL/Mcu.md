---
id: "mcu"
title: "MCU Driver (Mcu)"
type: "module"
layer: "MCAL / Microcontroller Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Mcu"
  - "MCU Driver"
  - "MCU MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MCUDriver.pdf"
summary: "管理 MCU 时钟、PLL、RAM section、复位原因、软件复位和低功耗 mode，是多数 MCAL 初始化的前置依赖。"
---

# MCU Driver (Mcu)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / Microcontroller Drivers

## Purpose

管理 MCU 时钟、PLL、RAM section、复位原因、软件复位和低功耗 mode，是多数 MCAL 初始化的前置依赖。

## Upper Layer Dependency

- [[Service_Layer|Service Layer]] ([Service Layer](../00_Architecture/Service_Layer.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- McuModuleConfiguration
- McuClockSettingConfig 与 clock reference points
- McuRamSectorSettingConf
- McuModeSettingConf 与 reset configuration

## Initialization Flow

1. 启动代码建立栈和最小寄存器环境
2. Mcu_Init() 装载静态配置
3. Mcu_InitRamSection()、Mcu_InitClock()、Mcu_DistributePllClock() 按集成顺序执行

## Runtime Flow

1. Mcu_GetResetReason()/GetResetRawValue() 提供启动诊断信息
2. Mcu_SetMode() 进入配置的 MCU power mode
3. Mcu_PerformReset() 触发软件复位；调用前需完成安全关机处理

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Mcu_Init` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_InitRamSection` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_InitClock` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_DistributePllClock` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetPllStatus` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetResetReason` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetResetRawValue` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_PerformReset` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_SetMode` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetRamState` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetVersionInfo` | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[Service_Layer|Service Layer]] ([Service Layer](../00_Architecture/Service_Layer.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. Reset -> startup code -> Mcu_Init/clock/RAM -> dependent MCAL
2. wake/reset source IRQ -> startup/mode management -> Mcu query API

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    mcu["MCU Driver (Mcu)"]
    service_layer["Service Layer"] --> mcu
    ecu_abstraction["ECU Abstraction Layer"] --> mcu
    mcu --> hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[Service_Layer|Service Layer]] ([Service Layer](../00_Architecture/Service_Layer.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MCUDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MCUDriver.pdf)
