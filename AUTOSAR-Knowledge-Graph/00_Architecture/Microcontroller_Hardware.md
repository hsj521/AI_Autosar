---
id: "hardware"
title: "Microcontroller Hardware"
type: "concept"
layer: "Hardware"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Microcontroller Hardware"
tags:
  - "autosar/classic"
  - "knowledge-graph/concept"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "MCU core、controller、memory、timer、GPIO 和物理总线。"
---

# Microcontroller Hardware

## Definition

MCU core、controller、memory、timer、GPIO 和物理总线。

## Connected Modules

- [[Adc|ADC Driver (Adc)]] ([ADC Driver (Adc)](../05_MCAL/Adc.md))
- [[Pwm|PWM Driver (Pwm)]] ([PWM Driver (Pwm)](../05_MCAL/Pwm.md))
- [[Mcu|MCU Driver (Mcu)]] ([MCU Driver (Mcu)](../05_MCAL/Mcu.md))
- [[Gpt|GPT Driver (Gpt)]] ([GPT Driver (Gpt)](../05_MCAL/Gpt.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](../05_MCAL/Can.md))
- [[Dio|DIO Driver (Dio)]] ([DIO Driver (Dio)](../05_MCAL/Dio.md))
- [[Port|Port Driver (Port)]] ([Port Driver (Port)](../05_MCAL/Port.md))
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](../03_BSW/Memory/Fls.md))
- [[Lin|LIN Driver (Lin)]] ([LIN Driver (Lin)](../05_MCAL/Lin.md))
- [[Eth|Ethernet Driver (Eth)]] ([Ethernet Driver (Eth)](../05_MCAL/Eth.md))

## Boundary

- 上下层关系表示架构依赖，不表示每条运行路径都直接函数调用。
- 硬件资源的具体寄存器、IRQ 和 DMA 名称属于芯片/供应商实现。

## Source

- [AUTOSAR Classic Platform](https://www.autosar.org/standards/classic-platform/)
