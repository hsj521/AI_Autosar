---
id: "use-case-dtc-lifecycle"
title: "DTC Generation and Persistence"
type: "use-case"
layer: "Diagnostic/Memory"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "DTC Generation and Persistence"
tags:
  - "autosar/classic"
  - "knowledge-graph/use-case"
sources:
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf"
summary: "DTC 从 monitor 失败到事件内存持久化和 tester 查询的生命周期。"
---

# DTC Generation and Persistence

## Generation

1. Monitor 计算故障条件并调用 `Dem_SetEventStatus()`。
2. Dem 执行 counter/time-based debounce。
3. 达到阈值后更新 UDS status byte；按配置捕获 freeze frame/extended data。
4. 事件/DTC 进入 configured event memory。

## Persistence

1. Dem 的 NvM 集成标记相关 RAM block changed 或提交 NvM 请求。
2. NvM 异步经 MemIf -> Fee -> Fls 写入 Flash。
3. completion 沿 Fls -> Fee -> NvM 返回；掉电一致性由各层 block/cluster 策略共同保证。

## Tester Readout

Tester -> transport/PduR -> Dcm -> Dem filter/query API -> Dcm response -> Tester。

## Important Distinctions

- Event、DTC、event memory entry 和 NvM block 不是同一实体。
- `FAILED` 不一定立即 confirmed；取决于 debounce、operation cycle 和 confirmation threshold。
- Dem-NvM 持久化是可配置集成，不能假设每次 SetEventStatus 都同步写 Flash。
