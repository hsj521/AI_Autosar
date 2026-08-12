---
id: "port"
title: "Port Driver (Port)"
type: "module"
layer: "MCAL / I/O Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Port"
  - "Port Driver"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PortDriver.pdf"
summary: "初始化和受控修改 MCU pin 的方向、复用模式及电气属性，为其他 MCAL 和板级外设建立正确管脚路由。"
---

# Port Driver (Port)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / I/O Drivers

## Purpose

初始化和受控修改 MCU pin 的方向、复用模式及电气属性，为其他 MCAL 和板级外设建立正确管脚路由。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | Pin mode integration | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | Pin mux / pad access | I/O | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PortDriver.pdf) |

## Upper Layer Dependency

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- PortConfigSet / PortContainer / PortPin
- PortPinDirection、PortPinMode、initial level
- direction/mode changeable 开关
- pull、drive strength 等芯片能力通常是 vendor extension

## Initialization Flow

1. Mcu clock/基本寄存器访问可用后调用 Port_Init()
2. 完成 CAN/SPI/ADC/PWM/GPT 等外设 pin mux
3. 再初始化依赖这些引脚的 MCAL driver

## Runtime Flow

1. 大多数 pin 配置在启动后保持静态
2. 允许动态修改时使用 Port_SetPinDirection()/Port_SetPinMode()
3. Port_RefreshPortDirection() 恢复不可变 pin 的配置方向

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Port_Init` | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_SetPinDirection` | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_RefreshPortDirection` | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_SetPinMode` | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_GetVersionInfo` | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. startup -> Port_Init -> pin mux/electrical registers
2. Port Driver 通常不定义运行期中断或 callback

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    port["Port Driver (Port)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Pin mode integration"| port["Port Driver (Port)"]
    port["Port Driver (Port)"] -->|"DEPENDS_ON · Pin mux / pad access"| hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PortDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PortDriver.pdf)
