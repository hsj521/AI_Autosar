---
id: "pdur"
title: "PDU Router (PduR)"
type: "module"
layer: "BSW / Communication Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "PduR"
  - "PDU Router"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
summary: "按静态路由表在上层通信模块与通信接口/传输协议之间转发 I-PDU，不解释信号语义。"
---

# PDU Router (PduR)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Communication Services

## Purpose

按静态路由表在上层通信模块与通信接口/传输协议之间转发 I-PDU，不解释信号语义。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Communication (Com)](Com.md) | I-PDU signal routing | Signal I-PDU | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf) |
| <- incoming | `DEPENDS_ON` | [Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md) | Diagnostic request / response | Diagnostic TP | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf) |
| outgoing -> | `DEPENDS_ON` | [CAN Interface (CanIf)](CanIf.md) | IF route / signal I-PDU | CAN signal | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf) |
| outgoing -> | `DEPENDS_ON` | [CAN Transport Layer (CanTp)](CanTp.md) | TP route / diagnostic N-SDU | CAN diagnostic | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf) |
| outgoing -> | `DEPENDS_ON` | [LIN Interface (LinIf)](LinIf.md) | IF route / LIN I-PDU | LIN signal | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf) |
| outgoing -> | `DEPENDS_ON` | [Socket Adaptor (SoAd)](SoAd.md) | IF/TP route / socket PDU | Ethernet | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf) |

## Upper Layer Dependency

- [[Com|Communication (Com)]] ([Communication (Com)](Com.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md))

## Lower Layer Dependency

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](CanIf.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](CanTp.md))
- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](LinIf.md))
- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](SoAd.md))

## Configuration

- PduRRoutingTable 与 PduRRoutingPath
- PduRRoutingPathGroup
- PduRBswModules 与源/目标 PDU 引用
- 零成本路由与缓冲策略

## Initialization Flow

1. PduR_Init() 装载 Post-Build 路由配置
2. 可选 PduR_EnableRouting() 开启路由组
3. PduR 本身通常没有周期 MainFunction

## Runtime Flow

1. IF 路由：Transmit 直接调用下层接口并转发 RxIndication/TxConfirmation
2. TP 路由：StartOfReception/CopyRxData/TpRxIndication 与 CopyTxData/TpTxConfirmation
3. 多播、网关和缓冲行为由路由路径配置决定

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `PduR_Init` | Standard AUTOSAR API | 启动/模式管理 | PduR | 固定 PduR 服务。 |
| `PduR_GetConfigurationId` | Standard AUTOSAR API | 启动/模式管理 | PduR | 固定 PduR 服务。 |
| `PduR_EnableRouting` | Standard AUTOSAR API | 启动/模式管理 | PduR | 固定 PduR 服务。 |
| `PduR_DisableRouting` | Standard AUTOSAR API | 启动/模式管理 | PduR | 固定 PduR 服务。 |
| `PduR_ComTransmit` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_DcmTransmit` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanIfRxIndication` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanIfTxConfirmation` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpStartOfReception` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpCopyRxData` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpRxIndication` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpCopyTxData` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpTxConfirmation` | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[Com|Communication (Com)]] ([Communication (Com)](Com.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md))

## Callee

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](CanIf.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](CanTp.md))
- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](LinIf.md))
- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](SoAd.md))

## Interrupt and Callback Flow

1. CanIf callback -> generated PduR_CanIf* entry -> upper callback
2. TP buffer callback 在 Dcm 与下层 CanTp/其他 TP 模块之间转发

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    pdur["PDU Router (PduR)"]
    com["Communication (Com)"] -->|"DEPENDS_ON · I-PDU signal routing"| pdur["PDU Router (PduR)"]
    dcm["Diagnostic Communication Manager (Dcm)"] -->|"DEPENDS_ON · Diagnostic request / response"| pdur["PDU Router (PduR)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · IF route / signal I-PDU"| canif["CAN Interface (CanIf)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · TP route / diagnostic N-SDU"| cantp["CAN Transport Layer (CanTp)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · IF route / LIN I-PDU"| linif["LIN Interface (LinIf)"]
    pdur["PDU Router (PduR)"] -->|"DEPENDS_ON · IF/TP route / socket PDU"| soad["Socket Adaptor (SoAd)"]
```

## Related Nodes

- [[Com|Communication (Com)]] ([Communication (Com)](Com.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md))
- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](CanIf.md))
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](CanTp.md))
- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](LinIf.md))
- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](SoAd.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf)
