---
id: "dcm"
title: "Diagnostic Communication Manager (Dcm)"
type: "module"
layer: "BSW / Diagnostic Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Dcm"
  - "Diagnostic Communication Manager"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf"
summary: "终止诊断协议传输，解析 UDS/OBD 请求，管理会话、安全等级和服务分发，并通过应用回调或 Dem 执行服务。"
---

# Diagnostic Communication Manager (Dcm)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Diagnostic Services

## Purpose

终止诊断协议传输，解析 UDS/OBD 请求，管理会话、安全等级和服务分发，并通过应用回调或 Dem 执行服务。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| outgoing -> | `DEPENDS_ON` | [PDU Router (PduR)](../Communication/PduR.md) | Diagnostic request / response | Diagnostic TP | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf) |
| outgoing -> | `DEPENDS_ON` | [Diagnostic Event Manager (Dem)](Dem.md) | DTC query / clear | Diagnostics | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf) |

## Upper Layer Dependency

- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))

## Lower Layer Dependency

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](../Communication/PduR.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](Dem.md))

## Configuration

- DcmConfigSet / DcmGeneral
- DcmDsl：协议、连接和 Rx/Tx PDU
- DcmDsd：服务表与 sub-function
- DcmDsp：DID、Routine、Memory、Security、Session

## Initialization Flow

1. PduR 与诊断传输路径已初始化
2. Dcm_Init() 建立默认会话和协议状态
3. 周期调度 Dcm_MainFunction()

## Runtime Flow

1. PduR 通过 StartOfReception/CopyRxData/TpRxIndication 提交完整请求
2. Dcm_MainFunction() 完成协议时序、服务分发和异步结果轮询
3. 响应经 PduR_DcmTransmit 与 CopyTxData/TpTxConfirmation 返回 tester

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Dcm_Init` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_MainFunction` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_StartOfReception` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_CopyRxData` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_TpRxIndication` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_CopyTxData` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_TpTxConfirmation` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_GetSecurityLevel` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_GetSesCtrlType` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_ResetToDefaultSession` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_SetActiveDiagnostic` | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | 传输回调、生命周期及诊断状态接口。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))

## Callee

- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](../Communication/PduR.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](Dem.md))

## Interrupt and Callback Flow

1. CAN/其他总线 -> TP -> PduR -> Dcm_StartOfReception/CopyRxData/TpRxIndication
2. Dcm -> Dem_Dcm* query / application callback -> PduR_DcmTransmit

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    dcm["Diagnostic Communication Manager (Dcm)"]
    dcm["Diagnostic Communication Manager (Dcm)"] -->|"DEPENDS_ON · Diagnostic request / response"| pdur["PDU Router (PduR)"]
    dcm["Diagnostic Communication Manager (Dcm)"] -->|"DEPENDS_ON · DTC query / clear"| dem["Diagnostic Event Manager (Dem)"]
```

## Related Nodes

- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))
- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](../Communication/PduR.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](Dem.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf)
