---
id: "nvm"
title: "NVRAM Manager (NvM)"
type: "module"
layer: "BSW / Memory Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "NvM"
  - "NVRAM Manager"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf"
summary: "以逻辑 Block 管理 RAM/NV/ROM 数据、冗余、CRC、默认值和异步作业，对应用及其他 BSW 隐藏底层存储设备。"
---

# NVRAM Manager (NvM)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Memory Services

## Purpose

以逻辑 Block 管理 RAM/NV/ROM 数据、冗余、CRC、默认值和异步作业，对应用及其他 BSW 隐藏底层存储设备。

## Upper Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](../Diagnostic/Dem.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md))

## Lower Layer Dependency

- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](MemIf.md))

## Configuration

- NvMBlockDescriptor：block type、length、management type
- RAM/ROM block address、CRC、write protection 与 write-once
- NvMCommon：queue、polling、multi-block callback
- Block ID 到 MemIf device/block number 的映射

## Initialization Flow

1. MemIf、Fee/Ea 和底层 driver 先初始化
2. NvM_Init() 初始化管理状态
3. NvM_ReadAll() 排队读取 configured startup blocks，MainFunction 异步推进

## Runtime Flow

1. NvM_ReadBlock()/NvM_WriteBlock() 只提交异步请求
2. NvM_MainFunction() 驱动队列、CRC、冗余和 MemIf 作业
3. 调用方用 NvM_GetErrorStatus() 或 configured callback 获取完成状态

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `NvM_Init` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_ReadBlock` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_WriteBlock` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_ReadAll` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_WriteAll` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_GetErrorStatus` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_SetRamBlockStatus` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_RestoreBlockDefaults` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_InvalidateNvBlock` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_EraseNvBlock` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_CancelJobs` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_MainFunction` | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | 除初始化和查询外，多数 block 操作是异步请求。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](../Diagnostic/Dem.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md))

## Callee

- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](MemIf.md))

## Interrupt and Callback Flow

1. caller -> NvM request -> queue -> NvM_MainFunction
2. MemIf/Fee completion -> NvM state machine -> configured single/multi-block callback

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    nvm["NVRAM Manager (NvM)"]
    rte["Runtime Environment (RTE)"] --> nvm
    dem["Diagnostic Event Manager (Dem)"] --> nvm
    dcm["Diagnostic Communication Manager (Dcm)"] --> nvm
    nvm --> memif["Memory Abstraction Interface (MemIf)"]
```

## Related Nodes

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](../Diagnostic/Dem.md))
- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](../Diagnostic/Dcm.md))
- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](MemIf.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf)
