---
id: "adc"
title: "ADC Driver (Adc)"
type: "module"
layer: "MCAL / I/O Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Adc"
  - "ADC Driver"
  - "ADC MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_ADCDriver.pdf"
summary: "配置 ADC hardware unit、channel 和 group，执行软件/硬件触发转换，并将结果写入上层提供的缓冲区。"
---

# ADC Driver (Adc)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / I/O Drivers

## Purpose

配置 ADC hardware unit、channel 和 group，执行软件/硬件触发转换，并将结果写入上层提供的缓冲区。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | Analog input mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | ADC hardware access | I/O | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_ADCDriver.pdf) |

## Upper Layer Dependency

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- AdcConfigSet / AdcHwUnit / AdcGroup / AdcChannel
- conversion mode、trigger source、access mode、stream buffer mode
- resolution、sampling time、priority 与 group replacement
- group notification 与 result buffer

## Initialization Flow

1. Mcu clock 与 analog Port mode 完成
2. Adc_Init() 配置 HW unit 和 group
3. Adc_SetupResultBuffer() 必须在转换启动前绑定有效缓冲区

## Runtime Flow

1. 软件触发：Adc_StartGroupConversion() -> conversion -> result buffer
2. 硬件触发：Adc_EnableHardwareTrigger() 后由 timer/trigger source 启动
3. 完成通过轮询状态或 configured group notification 上报

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Adc_Init` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_DeInit` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_SetupResultBuffer` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_StartGroupConversion` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_StopGroupConversion` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_ReadGroup` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_EnableGroupNotification` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_DisableGroupNotification` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_GetGroupStatus` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_GetStreamLastPointer` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_EnableHardwareTrigger` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `Adc_DisableHardwareTrigger` | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | 结果缓冲区生命周期由上层保证。 |
| `<AdcGroupNotification>` | Configured callback/API | Adc Driver | Configured upper callback | 函数名由 AdcGroup 配置引用。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. ADC conversion complete IRQ/poll -> result buffer update
2. group complete -> configured AdcGroupNotification -> IoHwAb/CDD

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    adc["ADC Driver (Adc)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Analog input mapping"| adc["ADC Driver (Adc)"]
    adc["ADC Driver (Adc)"] -->|"DEPENDS_ON · ADC hardware access"| hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_ADCDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_ADCDriver.pdf)
