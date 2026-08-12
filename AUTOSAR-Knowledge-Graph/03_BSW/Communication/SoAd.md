---
id: "soad"
title: "Socket Adaptor (SoAd)"
type: "module"
layer: "BSW / Communication Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "SoAd"
  - "Socket Adaptor"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf"
summary: "把 PDU Router 等上层的 IF/TP PDU 映射到 TCP/UDP socket connection，并管理 socket connection 状态与 PDU header。"
---

# Socket Adaptor (SoAd)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Services

## Purpose

把 PDU Router 等上层的 IF/TP PDU 映射到 TCP/UDP socket connection，并管理 socket connection 状态与 PDU header。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [PDU Router (PduR)](PduR.md) | IF/TP route / socket PDU | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf) |
| outgoing -> | `DEPENDS_ON` | [TCP/IP Stack (TcpIp)](TcpIp.md) | Socket connection / data | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf) |

## Upper Layer Dependency

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Lower Layer Dependency

- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](TcpIp.md))

## Configuration

- SoAdSocketConnectionGroup / SoAdSocketConnection
- SoAdPduRoute / SoAdSocketRoute
- TCP/UDP protocol、local/remote address 与 PDU header
- 上层 PDU 与 socket connection 的静态映射

## Initialization Flow

1. TcpIp 与网络地址配置可用后调用 SoAd_Init()
2. 按配置建立或等待 TCP/UDP socket connection
3. 周期调度 SoAd_MainFunction() 推进连接和超时状态

## Runtime Flow

1. 发送：PduR -> SoAd_IfTransmit()/SoAd_TpTransmit() -> TcpIp
2. 接收：TcpIp callback -> SoAd route -> PduR generated callback
3. 连接状态通过 SoAd_TcpIpEvent() 与模式通知传播

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `SoAd_Init` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_IfTransmit` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_TpTransmit` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_OpenSoCon` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_CloseSoCon` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_MainFunction` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_RxIndication` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_TxConfirmation` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_TcpIpEvent` | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))

## Callee

- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](TcpIp.md))

## Interrupt and Callback Flow

1. TcpIp receive/event callback -> SoAd route/state machine
2. SoAd -> generated PduR callback -> upper PDU user

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    soad["Socket Adaptor (SoAd)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · IF/TP route / socket PDU"| soad["Socket Adaptor (SoAd)"]
    soad["Socket Adaptor (SoAd)"] -->|"DEPENDS_ON · Socket connection / data"| tcpip["TCP/IP Stack (TcpIp)"]
```

## Related Nodes

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](PduR.md))
- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](TcpIp.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf)
