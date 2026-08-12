---
id: "pwm"
title: "PWM Driver (Pwm)"
type: "module"
layer: "MCAL / I/O Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Pwm"
  - "PWM Driver"
  - "PWM MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PWMDriver.pdf"
summary: "配置 PWM channel 的周期、占空比、极性和 idle state，并可在边沿事件上通知上层。"
---

# PWM Driver (Pwm)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / I/O Drivers

## Purpose

配置 PWM channel 的周期、占空比、极性和 idle state，并可在边沿事件上通知上层。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | PWM output mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | PWM hardware access | I/O | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PWMDriver.pdf) |

## Upper Layer Dependency

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- PwmChannelConfigSet / PwmChannel
- channel class、default period/duty、polarity、idle state
- notification edge 与 changeable period
- timer hardware/channel 映射

## Initialization Flow

1. Mcu clock 与 Port output mode 完成
2. Pwm_Init() 配置 timer/PWM channels
3. 默认输出状态按配置生效

## Runtime Flow

1. Pwm_SetDutyCycle() 更新占空比
2. 可变周期 channel 使用 Pwm_SetPeriodAndDuty()
3. 配置边沿通知时由 PWM IRQ 调用 notification

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Pwm_Init` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_DeInit` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_SetDutyCycle` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_SetPeriodAndDuty` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_SetOutputToIdle` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_GetOutputState` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_EnableNotification` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_DisableNotification` | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `<PwmNotification>` | Configured callback/API | Pwm Driver | Configured upper callback | 实际通知函数名来自 PwmChannel 配置。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. PWM edge IRQ -> configured PwmNotification -> IoHwAb/CDD
2. duty/period update -> timer compare registers -> output pin

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    pwm["PWM Driver (Pwm)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · PWM output mapping"| pwm["PWM Driver (Pwm)"]
    pwm["PWM Driver (Pwm)"] -->|"DEPENDS_ON · PWM hardware access"| hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PWMDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PWMDriver.pdf)
