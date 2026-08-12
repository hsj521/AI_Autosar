---
id: "can"
title: "CAN Driver (Can)"
type: "module"
layer: "MCAL / Communication Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Can"
  - "CAN Driver"
  - "CAN MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
summary: "直接控制 CAN Controller、mailbox/HOH、中断与波特率，为 CanIf 提供硬件无关发送和 controller 控制 API。"
---

# CAN Driver (Can)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / Communication Drivers

## Purpose

直接控制 CAN Controller、mailbox/HOH、中断与波特率，为 CanIf 提供硬件无关发送和 controller 控制 API。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md) | CAN L-PDU / controller | CAN | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | CAN controller access | CAN | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf) |
| outgoing -> | `CALLBACK_TO` | [CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md) | Rx / Tx / Bus-Off indication | CAN callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf) |

## Upper Layer Dependency

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- CanGeneral / CanConfigSet
- CanController：时钟、波特率、FD/XL 能力与 processing mode
- CanHardwareObject：HRH/HTH、object type、handle type、CAN ID type
- MainFunction read/write/bus-off/mode/wakeup periods

## Initialization Flow

1. Mcu_InitClock()/Mcu_DistributePllClock() 与 Port_Init() 完成
2. Can_Init() 初始化 driver 与 controller 静态资源
3. CanIf_SetControllerMode() 间接调用 Can_SetControllerMode() 进入 STARTED

## Runtime Flow

1. Can_Write() 选择 HTH/mailbox 并请求发送
2. TX complete 通过中断或 Can_MainFunction_Write() 检出
3. RX、Bus-Off、Mode、Wakeup 分别由中断或对应 MainFunction 处理

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Can_Init` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_SetControllerMode` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_Write` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_GetControllerMode` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_SetBaudrate` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_CheckWakeup` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_DisableControllerInterrupts` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_EnableControllerInterrupts` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Read` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Write` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_BusOff` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Mode` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Wakeup` | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. CAN RX IRQ/poll -> CanIf_RxIndication
2. CAN TX IRQ/poll -> CanIf_TxConfirmation
3. Bus-Off -> CanIf_ControllerBusOff
4. mode complete -> CanIf_ControllerModeIndication

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    can["CAN Driver (Can)"]
    canif["CAN Interface (CanIf)"] -->|"DEPENDS_ON · CAN L-PDU / controller"| can["CAN Driver (Can)"]
    can["CAN Driver (Can)"] -->|"DEPENDS_ON · CAN controller access"| hardware["Microcontroller Hardware"]
    can["CAN Driver (Can)"] -.->|"CALLBACK_TO · Rx / Tx / Bus-Off indication"| canif["CAN Interface (CanIf)"]
```

## Related Nodes

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](../03_BSW/Communication/CanIf.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf)
