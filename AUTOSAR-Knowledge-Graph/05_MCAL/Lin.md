---
id: "lin"
title: "LIN Driver (Lin)"
type: "module"
layer: "MCAL / Communication Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Lin"
  - "LIN Driver"
  - "LIN MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf"
summary: "直接控制 LIN hardware channel，为 LinIf 提供帧发送、睡眠、唤醒和状态查询服务。"
---

# LIN Driver (Lin)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / Communication Drivers

## Purpose

直接控制 LIN hardware channel，为 LinIf 提供帧发送、睡眠、唤醒和状态查询服务。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [LIN Interface (LinIf)](../03_BSW/Communication/LinIf.md) | LIN frame / channel | LIN | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | LIN controller access | LIN | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINDriver.pdf) |
| outgoing -> | `CALLBACK_TO` | [LIN Interface (LinIf)](../03_BSW/Communication/LinIf.md) | Frame indication / confirmation | LIN callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINDriver.pdf) |

## Upper Layer Dependency

- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](../03_BSW/Communication/LinIf.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- LinGlobalConfig / LinChannel
- baudrate、clock source、channel hardware unit
- interrupt/polling 与 wakeup 配置
- LinIf channel 到 LIN Driver channel 的映射

## Initialization Flow

1. Mcu clock 与 Port pin mux 完成后调用 Lin_Init()
2. LinIf_InitChannel() 随后开放 LIN 调度路径

## Runtime Flow

1. LinIf -> Lin_SendFrame() 启动 header/response 传输
2. Lin_GetStatus() 返回 frame 完成状态和接收数据
3. 睡眠与唤醒操作直接控制 LIN hardware channel

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Lin_Init` | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_SendFrame` | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_GetStatus` | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_GoToSleep` | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_Wakeup` | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_CheckWakeup` | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](../03_BSW/Communication/LinIf.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. LIN interrupt/poll -> Lin_GetStatus -> LinIf_HeaderIndication/RxIndication/TxConfirmation

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    lin["LIN Driver (Lin)"]
    linif["LIN Interface (LinIf)"] -->|"DEPENDS_ON · LIN frame / channel"| lin["LIN Driver (Lin)"]
    lin["LIN Driver (Lin)"] -->|"DEPENDS_ON · LIN controller access"| hardware["Microcontroller Hardware"]
    lin["LIN Driver (Lin)"] -.->|"CALLBACK_TO · Frame indication / confirmation"| linif["LIN Interface (LinIf)"]
```

## Related Nodes

- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](../03_BSW/Communication/LinIf.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINDriver.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf)
