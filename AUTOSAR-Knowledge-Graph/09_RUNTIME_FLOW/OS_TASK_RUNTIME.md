---
id: "runtime-os-task"
title: "OS Task and Runnable Runtime"
type: "runtime-flow"
layer: "OS/RTE"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "OS Task and Runnable Runtime"
tags:
  - "autosar/classic"
  - "knowledge-graph/runtime-flow"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
summary: "OS counter、alarm、event、task 与 Runnable 的运行期关系。"
---

# OS Task and Runnable Runtime

## Runtime Task

1. Hardware timer 或其他时间源推进 OS Counter。
2. Alarm/ScheduleTable 激活 Task 或设置 Event。
3. Task 进入生成的 RTE dispatcher。
4. RTE 根据 TimingEvent/DataReceivedEvent/OperationInvokedEvent 调用 Runnable。
5. Runnable 使用显式或隐式 RTE API 读写数据。
6. Runnable 返回；RTE/Task 完成资源和调度边界处理。

## Timing Dependencies

- Task period 不是 signal timeout；COM deadline monitoring、Runnable period 和 bus cycle 必须分别建模。
- ISR 到 Task 的跨上下文数据必须使用 RTE/OS/SchM 允许的同步机制。
- Runnable 最坏执行时间、Task priority 和 resource ceiling 共同决定 deadline。

```mermaid
sequenceDiagram
    participant Timer as HW Timer
    participant OS
    participant Task
    participant RTE
    participant SWC
    Timer->>OS: Counter tick / ISR
    OS->>Task: ActivateTask or SetEvent
    Task->>RTE: Generated dispatcher
    RTE->>SWC: Runnable()
    SWC->>RTE: Rte_Read/Rte_Write/Rte_Call
    SWC-->>RTE: return
    RTE-->>Task: return
```
