---
id: "iohwab"
title: "I/O Hardware Abstraction (IoHwAb)"
type: "module"
layer: "BSW / I/O Hardware Abstraction"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "IoHwAb"
  - "I/O Hardware Abstraction"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "项目或厂商集成层：把 RTE 端口服务映射为具体 Adc/Dio/Pwm/Gpt/Spi/Port channel，统一物理量、诊断和完成通知。"
---

# I/O Hardware Abstraction (IoHwAb)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / I/O Hardware Abstraction

## Purpose

项目或厂商集成层：把 RTE 端口服务映射为具体 Adc/Dio/Pwm/Gpt/Spi/Port channel，统一物理量、诊断和完成通知。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Runtime Environment (RTE)](../02_RTE/RTE.md) | Project I/O service mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [ADC Driver (Adc)](../05_MCAL/Adc.md) | Analog input mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [DIO Driver (Dio)](../05_MCAL/Dio.md) | Digital I/O mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [PWM Driver (Pwm)](../05_MCAL/Pwm.md) | PWM output mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [GPT Driver (Gpt)](../05_MCAL/Gpt.md) | Timer service mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [SPI Handler/Driver (Spi)](../05_MCAL/Spi.md) | External device transfer | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Port Driver (Port)](../05_MCAL/Port.md) | Pin mode integration | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |

## Upper Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))

## Lower Layer Dependency

- [[Adc|ADC Driver (Adc)]] ([ADC Driver (Adc)](../05_MCAL/Adc.md))
- [[Dio|DIO Driver (Dio)]] ([DIO Driver (Dio)](../05_MCAL/Dio.md))
- [[Pwm|PWM Driver (Pwm)]] ([PWM Driver (Pwm)](../05_MCAL/Pwm.md))
- [[Gpt|GPT Driver (Gpt)]] ([GPT Driver (Gpt)](../05_MCAL/Gpt.md))
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Port|Port Driver (Port)]] ([Port Driver (Port)](../05_MCAL/Port.md))

## Configuration

- RTE port/service 到 IoHwAb operation 的项目级映射
- 逻辑 signal/device 到 MCAL channel/group/sequence 的映射
- 缩放、单位、合理性检查与诊断策略
- 资源、通知和并发所有权必须由项目集成文档定义

## Initialization Flow

1. 依赖的 Mcu/Port 与目标 MCAL driver 初始化完成
2. 项目初始化逻辑建立 channel 和设备状态
3. RTE 端口在 IoHwAb 可用后开放

## Runtime Flow

1. SWC -> RTE Client-Server/Sender-Receiver -> IoHwAb project API
2. IoHwAb -> 具体 MCAL API -> hardware
3. MCAL configured callback -> IoHwAb -> RTE/SWC completion

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `IoHwAb_Read_<signal>` | Project/Vendor-specific generated API | RTE/SWC | Project/Vendor IoHwAb | 示例仅表达生成式项目接口形态，不是 AUTOSAR 固定标准符号。 |
| `IoHwAb_Write_<signal>` | Project/Vendor-specific generated API | RTE/SWC | Project/Vendor IoHwAb | 示例仅表达生成式项目接口形态，不是 AUTOSAR 固定标准符号。 |
| `IoHwAb_Call_<operation>` | Project/Vendor-specific generated API | RTE/SWC | Project/Vendor IoHwAb | 示例仅表达生成式项目接口形态，不是 AUTOSAR 固定标准符号。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))

## Callee

- [[Adc|ADC Driver (Adc)]] ([ADC Driver (Adc)](../05_MCAL/Adc.md))
- [[Dio|DIO Driver (Dio)]] ([DIO Driver (Dio)](../05_MCAL/Dio.md))
- [[Pwm|PWM Driver (Pwm)]] ([PWM Driver (Pwm)](../05_MCAL/Pwm.md))
- [[Gpt|GPT Driver (Gpt)]] ([GPT Driver (Gpt)](../05_MCAL/Gpt.md))
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Port|Port Driver (Port)]] ([Port Driver (Port)](../05_MCAL/Port.md))

## Interrupt and Callback Flow

1. MCAL configured notification -> IoHwAb project callback -> RTE event

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    iohwab["I/O Hardware Abstraction (IoHwAb)"]
    rte["Runtime Environment (RTE)"] -->|"DEPENDS_ON · Project I/O service mapping"| iohwab["I/O Hardware Abstraction (IoHwAb)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Analog input mapping"| adc["ADC Driver (Adc)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Digital I/O mapping"| dio["DIO Driver (Dio)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · PWM output mapping"| pwm["PWM Driver (Pwm)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Timer service mapping"| gpt["GPT Driver (Gpt)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · External device transfer"| spi["SPI Handler/Driver (Spi)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Pin mode integration"| port["Port Driver (Port)"]
```

## Related Nodes

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Adc|ADC Driver (Adc)]] ([ADC Driver (Adc)](../05_MCAL/Adc.md))
- [[Dio|DIO Driver (Dio)]] ([DIO Driver (Dio)](../05_MCAL/Dio.md))
- [[Pwm|PWM Driver (Pwm)]] ([PWM Driver (Pwm)](../05_MCAL/Pwm.md))
- [[Gpt|GPT Driver (Gpt)]] ([GPT Driver (Gpt)](../05_MCAL/Gpt.md))
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Port|Port Driver (Port)]] ([Port Driver (Port)](../05_MCAL/Port.md))

## Sources

- [https://www.autosar.org/standards/classic-platform/](https://www.autosar.org/standards/classic-platform/)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf)
