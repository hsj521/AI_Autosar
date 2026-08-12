---
id: "gpt"
title: "GPT Driver (Gpt)"
type: "module"
layer: "MCAL / I/O Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Gpt"
  - "GPT Driver"
  - "GPT MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_GPTDriver.pdf"
summary: "提供一次性/连续通用定时器、elapsed/remaining time、notification 和 wakeup 服务。"
---

# GPT Driver (Gpt)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / I/O Drivers

## Purpose

提供一次性/连续通用定时器、elapsed/remaining time、notification 和 wakeup 服务。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | Timer service mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | Timer hardware access | I/O | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_GPTDriver.pdf) |

## Upper Layer Dependency

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- GptChannelConfigSet / GptChannelConfiguration
- channel mode、tick frequency、notification
- wakeup capability 与 wakeup source reference
- predefined timer 支持

## Initialization Flow

1. Mcu clock 与相关 Port 配置完成
2. Gpt_Init() 配置 timer channels
3. 需要通知时调用 Gpt_EnableNotification()

## Runtime Flow

1. Gpt_StartTimer() 装载 target ticks 并启动 channel
2. expiry 由中断或 polling 检出并调用 configured notification
3. sleep/wakeup 场景通过 Gpt_SetMode()/EnableWakeup()/CheckWakeup() 协调

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Gpt_Init` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_DeInit` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_StartTimer` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_StopTimer` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_GetTimeElapsed` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_GetTimeRemaining` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_EnableNotification` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_DisableNotification` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_SetMode` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_EnableWakeup` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_DisableWakeup` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_CheckWakeup` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_GetPredefTimerValue` | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `<GptNotification>` | Configured callback/API | Gpt Driver | Configured upper callback | 实际函数名来自 GptChannelConfiguration。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. timer expiry IRQ -> configured GptNotification -> upper user
2. wakeup timer -> Gpt_CheckWakeup -> mode management

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    gpt["GPT Driver (Gpt)"]
    iohwab["I/O Hardware Abstraction (IoHwAb)"] -->|"DEPENDS_ON · Timer service mapping"| gpt["GPT Driver (Gpt)"]
    gpt["GPT Driver (Gpt)"] -->|"DEPENDS_ON · Timer hardware access"| hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))
- [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_GPTDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_GPTDriver.pdf)
