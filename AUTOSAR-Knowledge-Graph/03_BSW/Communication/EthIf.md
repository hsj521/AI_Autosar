---
id: "ethif"
title: "Ethernet Interface (EthIf)"
type: "module"
layer: "BSW / Communication Hardware Abstraction"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "EthIf"
  - "Ethernet Interface"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf"
summary: "统一抽象 Ethernet Controller、Transceiver 与 Switch，为 EthSM、TcpIp 和上层 PDU 用户提供帧收发与链路管理。"
---

# Ethernet Interface (EthIf)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Hardware Abstraction

## Purpose

统一抽象 Ethernet Controller、Transceiver 与 Switch，为 EthSM、TcpIp 和上层 PDU 用户提供帧收发与链路管理。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [TCP/IP Stack (TcpIp)](TcpIp.md) | IP packet / Ethernet frame | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf) |
| outgoing -> | `DEPENDS_ON` | [Ethernet Driver (Eth)](../../05_MCAL/Eth.md) | Ethernet frame / controller | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf) |
| <- incoming | `CALLBACK_TO` | [Ethernet Driver (Eth)](../../05_MCAL/Eth.md) | Frame / mode indication | Ethernet callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf) |

## Upper Layer Dependency

- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](TcpIp.md))

## Lower Layer Dependency

- [[Eth|Ethernet Driver (Eth)]] ([Ethernet Driver (Eth)](../../05_MCAL/Eth.md))

## Configuration

- EthIfConfig / EthIfController
- EthIfFrameOwnerConfig 与 EtherType owner 映射
- EthIfTrcv、EthIfSwitch、VLAN 与物理地址配置
- Rx/Tx/State MainFunction 周期

## Initialization Flow

1. Ethernet Driver/Transceiver/Switch 初始化
2. EthIf_Init() 建立 controller 与 frame owner 映射
3. EthIf_SetControllerMode() 切换 ACTIVE/DOWN

## Runtime Flow

1. 发送：upper owner -> EthIf_ProvideTxBuffer() -> EthIf_Transmit()
2. 接收：Ethernet Driver -> EthIf_RxIndication() -> frame owner
3. EthIf_MainFunctionRx/Tx/State 处理轮询、确认和链路状态

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `EthIf_Init` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_SetControllerMode` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_GetControllerMode` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_GetPhysAddr` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_SetPhysAddr` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_ProvideTxBuffer` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_Transmit` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_MainFunctionRx` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_MainFunctionTx` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_MainFunctionState` | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | Ethernet Interface 对上服务。 |
| `EthIf_RxIndication` | Standard AUTOSAR API | Ethernet Driver | EthIf | 下层驱动回调。 |
| `EthIf_TxConfirmation` | Standard AUTOSAR API | Ethernet Driver | EthIf | 下层驱动回调。 |
| `EthIf_CtrlModeIndication` | Standard AUTOSAR API | Ethernet Driver | EthIf | 下层驱动回调。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](TcpIp.md))

## Callee

- [[Eth|Ethernet Driver (Eth)]] ([Ethernet Driver (Eth)](../../05_MCAL/Eth.md))

## Interrupt and Callback Flow

1. Ethernet RX interrupt/poll -> EthIf_RxIndication -> frame owner
2. Ethernet TX complete -> EthIf_TxConfirmation -> upper owner

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    ethif["Ethernet Interface (EthIf)"]
    tcpip["TCP/IP Stack (TcpIp)"] -->|"DEPENDS_ON · IP packet / Ethernet frame"| ethif["Ethernet Interface (EthIf)"]
    ethif["Ethernet Interface (EthIf)"] -->|"DEPENDS_ON · Ethernet frame / controller"| eth["Ethernet Driver (Eth)"]
    eth["Ethernet Driver (Eth)"] -.->|"CALLBACK_TO · Frame / mode indication"| ethif["Ethernet Interface (EthIf)"]
```

## Related Nodes

- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](TcpIp.md))
- [[Eth|Ethernet Driver (Eth)]] ([Ethernet Driver (Eth)](../../05_MCAL/Eth.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf)
