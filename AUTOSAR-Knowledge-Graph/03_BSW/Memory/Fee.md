---
id: "fee"
title: "Flash EEPROM Emulation (Fee)"
type: "module"
layer: "BSW / Memory Hardware Abstraction"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Fee"
  - "Flash EEPROM Emulation"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf"
summary: "在擦除粒度较大的 Flash 上实现逻辑 EEPROM block、磨损均衡和掉电一致性，并向 MemIf 暴露 block API。"
---

# Flash EEPROM Emulation (Fee)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Memory Hardware Abstraction

## Purpose

在擦除粒度较大的 Flash 上实现逻辑 EEPROM block、磨损均衡和掉电一致性，并向 MemIf 暴露 block API。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [Memory Abstraction Interface (MemIf)](MemIf.md) | Flash EEPROM device | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf) |
| outgoing -> | `DEPENDS_ON` | [Flash Driver (Fls)](Fls.md) | Flash read / write / erase | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf) |
| <- incoming | `CALLBACK_TO` | [Flash Driver (Fls)](Fls.md) | Job completion notification | Storage callback | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf) |

## Upper Layer Dependency

- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](MemIf.md))

## Lower Layer Dependency

- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](Fls.md))

## Configuration

- FeeGeneral：polling mode、callbacks、virtual page size
- FeeBlockConfiguration：block number、size、immediate data
- Flash sector/cluster 与 logical block 映射
- 垃圾回收与管理数据布局由实现和配置共同决定

## Initialization Flow

1. Fls_Init() 先完成 flash driver 初始化
2. Fee_Init() 扫描管理页并恢复逻辑 block 状态
3. Fee_MainFunction() 异步推进初始化扫描和后续作业

## Runtime Flow

1. MemIf -> Fee_Read/Write 提交逻辑 block 作业
2. Fee_MainFunction() 调用 Fls_Read/Write/Erase 并等待完成
3. Fls 完成后触发 Fee_JobEndNotification/Fee_JobErrorNotification 路径

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `Fee_Init` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_Read` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_Write` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_Cancel` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_GetStatus` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_GetJobResult` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_InvalidateBlock` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_EraseImmediateBlock` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_MainFunction` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_JobEndNotification` | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](MemIf.md))

## Callee

- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](Fls.md))

## Interrupt and Callback Flow

1. Fls interrupt/poll -> Fls job completion -> Fee_JobEndNotification
2. Fee state machine -> NvM job notification -> upper client

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    fee["Flash EEPROM Emulation (Fee)"]
    memif["Memory Abstraction Interface (MemIf)"] -->|"DEPENDS_ON · Flash EEPROM device"| fee["Flash EEPROM Emulation (Fee)"]
    fee["Flash EEPROM Emulation (Fee)"] -->|"DEPENDS_ON · Flash read / write / erase"| fls["Flash Driver (Fls)"]
    fls["Flash Driver (Fls)"] -.->|"CALLBACK_TO · Job completion notification"| fee["Flash EEPROM Emulation (Fee)"]
```

## Related Nodes

- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](MemIf.md))
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](Fls.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf)
