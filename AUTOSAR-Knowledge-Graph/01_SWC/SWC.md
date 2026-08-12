---
id: "swc"
title: "Software Component (SWC)"
type: "module"
layer: "Application Layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "SWC"
  - "Application Software Component"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "用原子软件组件封装应用行为；Runnable Entity 通过端口和 RTE 与其他组件或服务交互，不直接依赖具体 ECU 硬件。"
---

# Software Component (SWC)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

Application Layer

## Purpose

用原子软件组件封装应用行为；Runnable Entity 通过端口和 RTE 与其他组件或服务交互，不直接依赖具体 ECU 硬件。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| outgoing -> | `DEPENDS_ON` | [Runtime Environment (RTE)](../02_RTE/RTE.md) | VFB / port contract | Application | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf) |

## Upper Layer Dependency

- [[Application_Software|Application Software]] ([Application Software](../00_Architecture/Application_Software.md))

## Lower Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))

## Configuration

- SwComponentType：组件类型与端口原型
- SwcInternalBehavior：Runnable、事件、独占区和内部变量
- RPortPrototype / PPortPrototype：Required / Provided 端口
- SenderReceiverInterface / ClientServerInterface：通信语义

## Initialization Flow

1. RTE 生成阶段绑定组件实例、端口连接和事件映射
2. Rte_Start() 完成 RTE 启动后触发 InitEvent 对应的 Runnable
3. 组件自身只初始化 PIM/算法状态，不初始化 BSW 驱动

## Runtime Flow

1. TimingEvent 或 DataReceivedEvent 激活 Runnable
2. OS Task 调度 Runnable；显式读取使用 Rte_Read，隐式读取使用 Rte_IRead
3. 输出经 Rte_Write/Rte_IWrite 写入 RTE，跨 ECU 信号再映射到 COM

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Rte_Read_<port>_<data>` | AUTOSAR-generated API pattern | SWC Runnable | RTE | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_Write_<port>_<data>` | AUTOSAR-generated API pattern | SWC Runnable | RTE | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_Call_<port>_<operation>` | AUTOSAR-generated API pattern | SWC Runnable | RTE | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_IrvRead_<runnable>_<irv>` | AUTOSAR-generated API pattern | SWC Runnable | RTE | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_IrvWrite_<runnable>_<irv>` | AUTOSAR-generated API pattern | SWC Runnable | RTE | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[Application_Software|Application Software]] ([Application Software](../00_Architecture/Application_Software.md))

## Callee

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))

## Interrupt and Callback Flow

1. Event -> OS Task -> Runnable Entity
2. Runnable -> RTE API -> 本地组件或 BSW/COM 映射

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    swc["Software Component (SWC)"]
    swc["Software Component (SWC)"] -->|"DEPENDS_ON · VFB / port contract"| rte["Runtime Environment (RTE)"]
```

## Related Nodes

- [[Application_Software|Application Software]] ([Application Software](../00_Architecture/Application_Software.md))
- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))

## Sources

- [https://www.autosar.org/standards/classic-platform/](https://www.autosar.org/standards/classic-platform/)
- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf)
