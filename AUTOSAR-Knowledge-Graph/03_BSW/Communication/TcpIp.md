---
id: "tcpip"
title: "TCP/IP Stack (TcpIp)"
type: "module"
layer: "BSW / Communication Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "TcpIp"
  - "TCP/IP Stack"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf"
summary: "向 SoAd 提供 TCP、UDP、IP 和地址管理服务，并通过 EthIf 发送和接收 Ethernet frame。"
---

# TCP/IP Stack (TcpIp)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Services

## Purpose

向 SoAd 提供 TCP、UDP、IP 和地址管理服务，并通过 EthIf 发送和接收 Ethernet frame。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Socket Adaptor (SoAd)](SoAd.md) | Socket connection / data | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf) |
| outgoing -> | `DEPENDS_ON` | [Ethernet Interface (EthIf)](EthIf.md) | IP packet / Ethernet frame | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf) |

## Upper Layer Dependency

- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](SoAd.md))

## Lower Layer Dependency

- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](EthIf.md))

## Configuration

- TcpIpCtrl / TcpIpLocalAddr / TcpIpStaticIpAddressConfig
- socket owner 与 upper-layer callback 映射
- IPv4/IPv6、TCP/UDP、ARP/NDP 与 DHCP 配置
- EthIf controller 到 TcpIp controller 的映射

## Initialization Flow

1. EthIf controller 与地址资源可用后调用 TcpIp_Init()
2. 由状态管理请求 ONLINE/OFFLINE/ONHOLD
3. 周期调度 TcpIp_MainFunction() 推进协议状态机

## Runtime Flow

1. SoAd 申请 socket、bind、connect 并提交 TCP/UDP 数据
2. TcpIp 将 IP packet 交给 EthIf 发送
3. EthIf 接收 frame 后回调 TcpIp，再通知对应 socket owner

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `TcpIp_Init` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_GetSocket` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_Bind` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_TcpConnect` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_TcpTransmit` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_UdpTransmit` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_MainFunction` | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](SoAd.md))

## Callee

- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](EthIf.md))

## Interrupt and Callback Flow

1. EthIf_RxIndication -> TcpIp frame processing -> SoAd_RxIndication
2. TCP ACK/socket event -> SoAd_TxConfirmation/SoAd_TcpIpEvent

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    tcpip["TCP/IP Stack (TcpIp)"]
    soad["Socket Adaptor (SoAd)"] -->|"DEPENDS_ON · Socket connection / data"| tcpip["TCP/IP Stack (TcpIp)"]
    tcpip["TCP/IP Stack (TcpIp)"] -->|"DEPENDS_ON · IP packet / Ethernet frame"| ethif["Ethernet Interface (EthIf)"]
```

## Related Nodes

- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](SoAd.md))
- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](EthIf.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf)
