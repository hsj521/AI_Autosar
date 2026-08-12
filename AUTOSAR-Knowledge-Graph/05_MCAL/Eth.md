---
id: "eth"
title: "Ethernet Driver (Eth)"
type: "module"
layer: "MCAL / Communication Drivers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Eth"
  - "Ethernet Driver"
  - "Ethernet MCAL"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf"
summary: "直接控制 Ethernet controller、DMA descriptor 和 frame buffer，为 EthIf 提供统一的控制器与帧收发 API。"
---

# Ethernet Driver (Eth)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

MCAL / Communication Drivers

## Purpose

直接控制 Ethernet controller、DMA descriptor 和 frame buffer，为 EthIf 提供统一的控制器与帧收发 API。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Ethernet Interface (EthIf)](../03_BSW/Communication/EthIf.md) | Ethernet frame / controller | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf) |
| outgoing -> | `DEPENDS_ON` | [Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md) | Ethernet controller access | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf) |
| outgoing -> | `CALLBACK_TO` | [Ethernet Interface (EthIf)](../03_BSW/Communication/EthIf.md) | Frame / mode indication | Ethernet callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf) |

## Upper Layer Dependency

- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](../03_BSW/Communication/EthIf.md))

## Lower Layer Dependency

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- EthConfigSet / EthCtrlConfig
- controller、buffer、descriptor 与 processing mode
- MAC address、VLAN/time stamping capability
- EthIf controller 到 Ethernet Driver controller 的映射

## Initialization Flow

1. Mcu/Port 共享资源准备后调用 Eth_Init()
2. EthIf_Init() 建立上层 controller 与 frame owner 映射
3. EthIf 请求 controller ACTIVE 后开放收发

## Runtime Flow

1. EthIf -> Eth_ProvideTxBuffer()/Eth_Transmit()
2. Eth_Receive()/Eth_MainFunction 推进接收轮询
3. 完成和状态变化通过 EthIf 回调上报

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Eth_Init` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_SetControllerMode` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_GetControllerMode` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_ProvideTxBuffer` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_Transmit` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_Receive` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_GetPhysAddr` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_MainFunction` | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](../03_BSW/Communication/EthIf.md))

## Callee

- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. Ethernet IRQ/poll -> Eth_Receive -> EthIf_RxIndication/EthIf_TxConfirmation

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    eth["Ethernet Driver (Eth)"]
    ethif["Ethernet Interface (EthIf)"] -->|"DEPENDS_ON · Ethernet frame / controller"| eth["Ethernet Driver (Eth)"]
    eth["Ethernet Driver (Eth)"] -->|"DEPENDS_ON · Ethernet controller access"| hardware["Microcontroller Hardware"]
    eth["Ethernet Driver (Eth)"] -.->|"CALLBACK_TO · Frame / mode indication"| ethif["Ethernet Interface (EthIf)"]
```

## Related Nodes

- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](../03_BSW/Communication/EthIf.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf)
