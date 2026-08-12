---
id: "memif"
title: "Memory Abstraction Interface (MemIf)"
type: "module"
layer: "BSW / Memory Hardware Abstraction"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "MemIf"
  - "Memory Abstraction Interface"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf"
summary: "以 device index 将 NvM 请求分派给 Fee 或 Ea，为上层提供统一异步 block 存储接口。"
---

# Memory Abstraction Interface (MemIf)

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / Memory Hardware Abstraction

## Purpose

以 device index 将 NvM 请求分派给 Fee 或 Ea，为上层提供统一异步 block 存储接口。

## Architecture Relationships

| Direction | Type | Peer | Label | Profile | Evidence |
|---|---|---|---|---|---|
| <- incoming | `DEPENDS_ON` | [NVRAM Manager (NvM)](NvM.md) | Logical block dispatch | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf) |
| outgoing -> | `DEPENDS_ON` | [Flash EEPROM Emulation (Fee)](Fee.md) | Flash EEPROM device | Storage | [AUTOSAR official evidence](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf) |

## Upper Layer Dependency

- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](NvM.md))

## Lower Layer Dependency

- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](Fee.md))

## Configuration

- Device index 到 Fee/Ea API dispatch table 的映射
- 具体 ECUC 容器以发布版 ECUC_MemIf 定义为准
- MemIf 通常是轻量生成包装层，不维护独立作业队列

## Initialization Flow

1. Fee/Ea 完成初始化后 MemIf 分派表即可使用
2. MemIf 无强制独立 Init API
3. NvM_Init() 之后通过 MemIf 访问已配置 device

## Runtime Flow

1. NvM -> MemIf_Read/Write(deviceIndex, blockNumber, ...) -> Fee/Ea
2. GetStatus/GetJobResult 直接查询目标 device
3. 作业完成回调沿 Fee/Ea -> NvM 返回，而不是由 MemIf 主动调度

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|
| `MemIf_Read` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_Write` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_Cancel` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_GetStatus` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_GetJobResult` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_InvalidateBlock` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_EraseImmediateBlock` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_GetVersionInfo` | Standard AUTOSAR API | NvM | Fee/Ea | 按 DeviceIndex 分派到目标 memory abstraction module。 |

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](NvM.md))

## Callee

- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](Fee.md))

## Interrupt and Callback Flow

1. NvM_MainFunction -> MemIf dispatch -> Fee/Ea state machine
2. Fee/Ea callback -> NvM notification

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    memif["Memory Abstraction Interface (MemIf)"]
    nvm["NVRAM Manager (NvM)"] -->|"DEPENDS_ON · Logical block dispatch"| memif["Memory Abstraction Interface (MemIf)"]
    memif["Memory Abstraction Interface (MemIf)"] -->|"DEPENDS_ON · Flash EEPROM device"| fee["Flash EEPROM Emulation (Fee)"]
```

## Related Nodes

- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](NvM.md))
- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](Fee.md))

## Sources

- [https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf](https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf)
