---
id: "use-case-mcal-startup"
title: "MCAL Initialization During ECU Startup"
type: "use-case"
layer: "Startup/MCAL"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "MCAL Initialization During ECU Startup"
tags:
  - "autosar/classic"
  - "knowledge-graph/use-case"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MCUDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PortDriver.pdf"
  - "https://www.autosar.org/standards/classic-platform/"
summary: "启动过程中 MCAL 初始化的依赖顺序和验证点。"
---

# MCAL Initialization During ECU Startup

## Dependency-oriented Sequence

1. Startup code 建立 MCU 最小运行环境。
2. `Mcu_Init()` -> `Mcu_InitRamSection()` -> `Mcu_InitClock()` -> `Mcu_DistributePllClock()`。
3. `Port_Init()` 配置 CAN/SPI/ADC/PWM/GPT 等引脚复用。
4. 初始化独立 MCAL：Can、Spi、Adc、Pwm、Gpt、Fls 等。
5. 初始化其上 ECU Abstraction：CanIf、Fee、IoHwAb/device abstraction。
6. 初始化 Services：PduR、Com、Dcm、Dem、NvM 等，顺序按依赖和供应商集成配置。
7. RTE/OS 调度进入应用可运行状态。

## Validation Points

- clock frequency 与 baud/timer 配置一致。
- pin mux 在 driver 启动前完成，且无 CDD/MCAL 资源冲突。
- controller mode 与 PDU mode 分阶段开放，避免过早收发。
- NvM/Dem 的异步恢复完成条件进入应用 readiness 设计。
- 真实顺序以 EcuM/BswM action list、生成代码和供应商 integration manual 为证据。
