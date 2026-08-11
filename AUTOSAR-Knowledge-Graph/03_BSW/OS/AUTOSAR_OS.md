---
id: "os"
title: "AUTOSAR Operating System (OS)"
type: "module"
layer: "BSW / System Services"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "AUTOSAR OS"
  - "OS"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf"
summary: "提供静态配置、优先级调度、任务、ISR、事件、资源、计数器、Alarm、ScheduleTable 及保护机制。"
---

# AUTOSAR Operating System (OS)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / System Services

## Purpose

提供静态配置、优先级调度、任务、ISR、事件、资源、计数器、Alarm、ScheduleTable 及保护机制。

## Upper Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))

## Lower Layer Dependency

- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../../00_Architecture/MCAL_Layer.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md))

## Configuration

- OsOS、OsApplication 与 core/partition
- OsTask、OsISR、OsResource
- OsCounter、OsAlarm、OsScheduleTable
- memory/timing protection、hooks 与 spinlock

## Initialization Flow

1. 启动代码完成最小硬件初始化并调用 StartOS(AppMode)
2. OS 执行 StartupHook 和配置的 autostart objects
3. AUTOSAR ECU 启动第二阶段与 RTE 启动顺序由集成方案定义

## Runtime Flow

1. counter tick 推进 Alarm/ScheduleTable 并激活 Task/设置 Event
2. Task 进入 RTE dispatcher，执行映射的 Runnable
3. Category 2 ISR 可调用受限 OS service 并触发回调/事件

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `StartOS` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `ShutdownOS` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `ActivateTask` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `TerminateTask` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `ChainTask` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `Schedule` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `SetEvent` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `ClearEvent` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `GetEvent` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `WaitEvent` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `GetResource` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `ReleaseResource` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `SetRelAlarm` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `SetAbsAlarm` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `CancelAlarm` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `IncrementCounter` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |
| `GetCounterValue` | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | OS service 的允许调用上下文受规范和配置约束。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))

## Callee

- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../../00_Architecture/MCAL_Layer.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md))

## Interrupt and Callback Flow

1. hardware timer ISR -> IncrementCounter -> Alarm/ScheduleTable
2. Alarm/Event -> Task -> RTE dispatcher -> Runnable
3. protection violation -> ProtectionHook -> configured reaction

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    os["AUTOSAR Operating System (OS)"]
    rte["Runtime Environment (RTE)"] --> os
    application["Application Software"] --> os
    os --> mcal_layer["Microcontroller Abstraction Layer"]
    os --> hardware["Microcontroller Hardware"]
```

## Related Nodes

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../../02_RTE/RTE.md))
- [[Application_Software|Application Software]] ([Application Software](../../00_Architecture/Application_Software.md))
- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../../00_Architecture/MCAL_Layer.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](../../00_Architecture/Microcontroller_Hardware.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf)
