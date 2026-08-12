---
id: "rte"
title: "Runtime Environment (RTE)"
type: "module"
layer: "Runtime Environment"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "RTE"
  - "Runtime Environment"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
  - "https://www.autosar.org/standards/classic-platform/"
summary: "实现 VFB 到具体 ECU 的映射，为 SWC 提供位置透明的通信、模式、参数、IRV 和服务调用接口。"
---

# Runtime Environment (RTE)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

Runtime Environment

## Purpose

实现 VFB 到具体 ECU 的映射，为 SWC 提供位置透明的通信、模式、参数、IRV 和服务调用接口。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Software Component (SWC)](../01_SWC/SWC.md) | VFB / port contract | Application | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf) |
| outgoing -> | `DEPENDS_ON` | [Communication (Com)](../03_BSW/Communication/Com.md) | Signal / I-PDU mapping | Communication signal | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf) |
| outgoing -> | `DEPENDS_ON` | [NVRAM Manager (NvM)](../03_BSW/Memory/NvM.md) | NvData service access | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf) |
| outgoing -> | `DEPENDS_ON` | [I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md) | Project I/O service mapping | I/O | [AUTOSAR official evidence](https://www.autosar.org/standards/classic-platform/) |
| <- incoming | `SCHEDULES_OR_ACTIVATES` | [AUTOSAR Operating System (OS)](../03_BSW/OS/AUTOSAR_OS.md) | Task / Event scheduling | Runtime scheduling | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf) |

## Upper Layer Dependency

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))

## Lower Layer Dependency

- [[Com|Communication (Com)]] ([Communication (Com)](../03_BSW/Communication/Com.md))
- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../03_BSW/Memory/NvM.md))
- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))

## Configuration

- System/ECU Extract 与 System Mapping
- SwcInternalBehavior、Runnable Event 与 Data Mapping
- Runnable-to-Task Mapping 与 Exclusive Area 映射
- Contract Phase 和 Generation Phase 产物

## Initialization Flow

1. 生成 Rte_CData/Rte_DataHandleType 与组件契约头文件
2. BSW 初始化到可运行状态后调用 Rte_Start()
3. RTE 激活 InitEvent Runnable 并开放端口通信

## Runtime Flow

1. OS 任务入口调用生成的 RTE 调度代码
2. Rte_Read/Rte_Write 访问 RTE 缓冲区或映射到 Com_ReceiveSignal/Com_SendSignal
3. Rte_Call 将 Client-Server 调用路由到本地 server runnable 或 BSW service

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Rte_Start` | Standard AUTOSAR API | 启动/关机协调逻辑 | RTE | RTE 生命周期接口；实际集成入口由 ECU 配置决定。 |
| `Rte_Stop` | Standard AUTOSAR API | 启动/关机协调逻辑 | RTE | RTE 生命周期接口；实际集成入口由 ECU 配置决定。 |
| `Rte_Read_<port>_<data>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_Write_<port>_<data>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_Call_<port>_<operation>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IRead_<runnable>_<port>_<data>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IWrite_<runnable>_<port>_<data>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IrvRead_<runnable>_<irv>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IrvWrite_<runnable>_<irv>` | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | 标准化生成规则，不应把占位符当作链接期固定符号。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))

## Callee

- [[Com|Communication (Com)]] ([Communication (Com)](../03_BSW/Communication/Com.md))
- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../03_BSW/Memory/NvM.md))
- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))

## Interrupt and Callback Flow

1. OS Event/Alarm -> Task -> RTE dispatcher -> Runnable
2. COM notification -> RTE activation -> Runnable

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    rte["Runtime Environment (RTE)"]
    swc["Software Component (SWC)"] -->|"DEPENDS_ON · VFB / port contract"| rte["Runtime Environment (RTE)"]
    rte["Runtime Environment (RTE)"] -->|"DEPENDS_ON · Signal / I-PDU mapping"| com["Communication (Com)"]
    rte["Runtime Environment (RTE)"] -->|"DEPENDS_ON · NvData service access"| nvm["NVRAM Manager (NvM)"]
    rte["Runtime Environment (RTE)"] -->|"DEPENDS_ON · Project I/O service mapping"| iohwab["I/O Hardware Abstraction (IoHwAb)"]
    os["AUTOSAR Operating System (OS)"] -->|"SCHEDULES_OR_ACTIVATES · Task / Event scheduling"| rte["Runtime Environment (RTE)"]
```

## Related Nodes

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))
- [[Com|Communication (Com)]] ([Communication (Com)](../03_BSW/Communication/Com.md))
- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../03_BSW/Memory/NvM.md))
- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](../04_ECU_Abstraction/IoHwAb.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf)
- [https://www.autosar.org/standards/classic-platform/](https://www.autosar.org/standards/classic-platform/)
