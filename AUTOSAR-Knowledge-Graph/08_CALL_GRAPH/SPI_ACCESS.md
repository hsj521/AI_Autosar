---
id: "call-graph-spi_async"
title: "SWC to SPI Call Graph"
type: "call-graph"
layer: "Cross-layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "SWC to SPI Call Graph"
tags:
  - "autosar/classic"
  - "knowledge-graph/call-graph"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf"
summary: "SWC 经 RTE 和 ECU Abstraction 使用 SPI 异步序列的推荐路径。"
---

# SWC to SPI Call Graph

## Ordered Chain

1. Rte_Call_<port>_<operation>
2. ECU Abstraction service
3. Spi_SetupEB
4. Spi_AsyncTransmit
5. SPI interrupt/poll
6. <SpiSeqEndNotification>
7. RTE/SWC completion

## Mermaid Graph

```mermaid
flowchart TD
    N0["Rte_Call_<port>_<operation>"]
    N1["ECU Abstraction service"]
    N0 --> N1
    N2["Spi_SetupEB"]
    N1 --> N2
    N3["Spi_AsyncTransmit"]
    N2 --> N3
    N4["SPI interrupt/poll"]
    N3 --> N4
    N5["<SpiSeqEndNotification>"]
    N4 --> N5
    N6["RTE/SWC completion"]
    N5 --> N6
```

## Layering Rule

普通 Application SWC 不应直接调用 MCAL `Spi_*`。推荐经 RTE Client-Server 端口调用 IoHwAb/ECU Abstraction 服务；只有明确设计并受控的 CDD 才可能跨层访问 Spi。

## Participating Modules

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))
- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](../05_MCAL/Spi.md))

## Interpretation

- `call`、`callback`、`data buffer` 和 `hardware event` 是不同边类型，详见 [[Relationship_Types|Relationship Types]] ([Relationship Types](../00_Architecture/Relationship_Types.md))。
- 生成 API 的最终符号必须从目标 ECU 的生成代码确认。
