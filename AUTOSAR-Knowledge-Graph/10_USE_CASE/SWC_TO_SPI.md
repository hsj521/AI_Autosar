---
id: "use-case-swc-to-spi"
title: "SWC Access to SPI"
type: "use-case"
layer: "Application to MCAL"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "SWC Access to SPI"
tags:
  - "autosar/classic"
  - "knowledge-graph/use-case"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf"
  - "https://www.autosar.org/standards/classic-platform/"
summary: "SWC 经受控抽象访问底层 SPI 的推荐架构。"
---

# SWC Access to SPI

## Recommended Path

SWC -> generated `Rte_Call_<port>_<operation>()` -> IoHwAb/ECU Abstraction service -> `Spi_SetupEB()`/`Spi_AsyncTransmit()` -> SPI hardware -> configured notification -> service -> RTE/SWC。

## Why Not Direct

- Application SWC 的可移植性要求其不持有 MCAL channel/job/sequence ID。
- ECU Abstraction 负责 device ownership、chip-select、buffer lifetime、timeout 和 error translation。
- CDD 只有在特殊时序/硬件约束下才可跨层，并需记录资源所有权。

## Async Lifecycle

1. SWC 发起 client-server request。
2. Service 校验状态与 buffer，调用 `Spi_SetupEB()`。
3. `Spi_AsyncTransmit()` 启动 sequence。
4. IRQ 或 `Spi_MainFunction_Handling()` 推进 job。
5. configured sequence notification 更新 service 状态。
6. 通过 RTE result/event 将完成状态返回 SWC。
