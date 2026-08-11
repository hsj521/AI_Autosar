---
id: "call-graph-memory_write"
title: "Memory Write Call Graph"
type: "call-graph"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "Memory Write Call Graph"
tags:
  - "autosar/classic"
  - "knowledge-graph/call-graph"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf"
summary: "NvM block 写请求经 MemIf、Fee、Fls 到 Flash 的异步路径。"
---

# Memory Write Call Graph

## Ordered Chain

1. NvM_WriteBlock
2. NvM_MainFunction
3. MemIf_Write
4. Fee_Write
5. Fee_MainFunction
6. Fls_Write
7. Fls_MainFunction
8. Flash hardware

## Mermaid Graph

```mermaid
flowchart TD
    N0["NvM_WriteBlock"]
    N1["NvM_MainFunction"]
    N0 --> N1
    N2["MemIf_Write"]
    N1 --> N2
    N3["Fee_Write"]
    N2 --> N3
    N4["Fee_MainFunction"]
    N3 --> N4
    N5["Fls_Write"]
    N4 --> N5
    N6["Fls_MainFunction"]
    N5 --> N6
    N7["Flash hardware"]
    N6 --> N7
```

## Participating Modules

- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](../03_BSW/Memory/NvM.md))
- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](../03_BSW/Memory/MemIf.md))
- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](../03_BSW/Memory/Fee.md))
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](../03_BSW/Memory/Fls.md))

## Interpretation

- `call`、`callback`、`data buffer` 和 `hardware event` 是不同边类型，详见 [[Relationship_Types|Relationship Types]] ([Relationship Types](../00_Architecture/Relationship_Types.md))。
- 生成 API 的最终符号必须从目标 ECU 的生成代码确认。
