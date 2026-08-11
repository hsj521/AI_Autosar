---
id: "runtime-ecu-startup"
title: "ECU Startup Flow"
type: "runtime-flow"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "ECU Startup Flow"
tags:
  - "autosar/classic"
  - "knowledge-graph/runtime-flow"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MCUDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "从 Reset 到 RTE/SWC 可运行状态的依赖化启动流程。"
---

# ECU Startup Flow

## Canonical Phases

1. Reset vector 与 startup code 建立 core、stack、data/bss 和最小 safety 环境。
2. [[Mcu|MCU Driver (Mcu)]] ([MCU Driver (Mcu)](../05_MCAL/Mcu.md)) 完成 RAM、clock 和 PLL。
3. [[Port|Port Driver (Port)]] ([Port Driver (Port)](../05_MCAL/Port.md)) 完成 pin mux，随后初始化 Can/Spi/Adc/Pwm/Gpt/Fls 等依赖驱动。
4. 启动 [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md))；StartupHook/EcuM 集成点执行后续 BSW 初始化。
5. 初始化 ECU Abstraction、Communication/Diagnostic/Memory Services。
6. NvM_ReadAll/Dem 恢复等异步启动作业达到项目定义的就绪条件。
7. [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md)) 进入 started 状态并触发 InitEvent Runnable。

> [!warning] Integration-specific order
> AUTOSAR 不用一条对所有 ECU 都相同的 C 函数串规定完整启动顺序。`StartOS()`、EcuM startup phase、BswM action list 和 `Rte_Start()` 的具体相对位置必须以目标 ECU 配置与供应商集成手册为准。

## Mermaid Graph

```mermaid
flowchart TD
    RESET["Reset"] --> STARTUP["Startup code"]
    STARTUP --> MCU["Mcu Init / RAM / Clock / PLL"]
    MCU --> PORT["Port Init"]
    PORT --> MCAL["Dependent MCAL Init"]
    MCAL --> OS["StartOS / startup phase"]
    OS --> BSW["ECU Abstraction and BSW Services"]
    BSW --> READY["Async readiness conditions"]
    READY --> RTE["Rte_Start"]
    RTE --> SWC["InitEvent / Runnable"]
```
