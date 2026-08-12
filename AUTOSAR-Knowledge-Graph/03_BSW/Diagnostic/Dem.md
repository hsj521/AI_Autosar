---
id: "dem"
title: "Diagnostic Event Manager (Dem)"
type: "module"
layer: "BSW / Diagnostic Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Dem"
  - "Diagnostic Event Manager"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf"
summary: "接收监控器事件状态，执行 debounce、UDS 状态位和事件内存管理，为 Dcm 提供 DTC、快照及扩展数据查询。"
---

# Diagnostic Event Manager (Dem)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Diagnostic Services

## Purpose

接收监控器事件状态，执行 debounce、UDS 状态位和事件内存管理，为 Dcm 提供 DTC、快照及扩展数据查询。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Diagnostic Communication Manager (Dcm)](Dcm.md) | DTC query / clear | Diagnostics | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf) |
| outgoing -> | `DEPENDS_ON` | [NVRAM Manager (NvM)](../Memory/NvM.md) | Event memory persistence | Diagnostics storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf) |

## Upper Layer Dependency

- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](Dcm.md))

## Lower Layer Dependency

- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../Memory/NvM.md))

## Configuration

- DemConfigSet / DemGeneral
- DemEventParameter、DemDTCClass 与 event-to-DTC 映射
- DemDebounceCounterBased/TimeBased
- DemPrimaryMemory、FreezeFrame、ExtendedData 与 operation cycle

## Initialization Flow

1. 早期启动调用 Dem_PreInit() 接收启动阶段事件
2. NvM 数据可用后调用 Dem_Init() 恢复事件内存状态
3. 周期调度 Dem_MainFunction()；关机前 Dem_Shutdown()

## Runtime Flow

1. Monitor -> Dem_SetEventStatus(PREFAILED/FAILED/PREPASSED/PASSED)
2. Dem 更新 debounce 与 UDS status byte，满足条件后捕获记录并请求持久化
3. Dcm 使用 Dem_Dcm* / 过滤 API 读取或清除 DTC

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Dem_PreInit` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_Init` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_Shutdown` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_MainFunction` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_SetEventStatus` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_ResetEventStatus` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_GetEventUdsStatus` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_SetDTCFilter` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_GetNumberOfFilteredDTC` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_GetNextFilteredDTC` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |
| `Dem_ClearDTC` | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | 事件上报与 DTC 查询接口。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](Dcm.md))

## Callee

- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../Memory/NvM.md))

## Interrupt and Callback Flow

1. Monitor result -> Dem_SetEventStatus -> debounce -> UDS status transition
2. event memory change -> NvM job -> flash stack
3. tester request -> Dcm -> Dem query/filter API

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    dem["Diagnostic Event Manager (Dem)"]
    dcm["Diagnostic Communication Manager (Dcm)"] -->|"DEPENDS_ON · DTC query / clear"| dem["Diagnostic Event Manager (Dem)"]
    dem["Diagnostic Event Manager (Dem)"] -->|"DEPENDS_ON · Event memory persistence"| nvm["NVRAM Manager (NvM)"]
```

## Related Nodes

- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](Dcm.md))
- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../Memory/NvM.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf)
