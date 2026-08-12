---
id: "query-guide"
title: "Query Guide"
type: "query-guide"
layer: "Knowledge graph"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "QUERY"
  - "查询指南"
tags:
  - "autosar/classic"
  - "knowledge-graph/query-guide"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_RTE.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_COM.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PDURouter.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANTransportLayer.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_LINDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SocketAdaptor.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_TcpIp.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_EthernetDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticCommunicationManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DiagnosticEventManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_NVRAMManager.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MemoryAbstractionInterface.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashEEPROMEmulation.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_FlashDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_OS.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_CANDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_DIODriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PortDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_SPIHandlerDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_ADCDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_PWMDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_MCUDriver.pdf"
  - "https://www.autosar.org/fileadmin/standards/R22-11/CP/AUTOSAR_SWS_GPTDriver.pdf"
summary: "用索引、wikilink、API 表和 CSV 图数据回答 AUTOSAR 工程问题。"
---

# Query Guide

## Query Strategy

1. 模块关系：先查 [[INDEX|Global Index]] ([Global Index](INDEX.md))，再沿 `Upper/Lower Layer Dependency` 双链。
2. API 调用：查 [[API_TABLE|AUTOSAR API Table]] ([AUTOSAR API Table](07_API_REFERENCE/API_TABLE.md)) 和 `08_CALL_GRAPH/`。
3. 数据流/运行流：查 `09_RUNTIME_FLOW/` 与 `10_USE_CASE/`。
4. 影响分析：从 API 节点向 caller、callee、callback、configuration 和 hardware 五个方向扩展。
5. Neo4j：导入 `11_GRAPH_EXPORT/nodes.csv`、`edges.csv` 后按 `:TYPE` 或 `kind` 遍历。

## Supported Questions

### 一个 CAN 信号从总线到仪表显示经过哪些模块？

CAN Bus -> CAN Driver -> CanIf -> PduR -> Com -> RTE -> SWC -> display pipeline。详见 [[CAN_TO_CLUSTER|CAN Signal to Instrument Cluster Display]] ([用例](10_USE_CASE/CAN_TO_CLUSTER.md))。

### 修改 Can_Write 会影响哪些模块？

直接影响 CanIf 与 CAN Controller；向上传递到 PduR、Com、RTE 和发送 SWC，向回调路径影响 TxConfirmation、Bus-Off/Mode 和并发时序。详见 [[IMPACT_CAN_WRITE|Impact Analysis for Can_Write]] ([影响分析](10_USE_CASE/IMPACT_CAN_WRITE.md))。

### 一个 DTC 如何产生并保存？

Monitor -> Dem debounce/status -> event memory -> NvM -> MemIf -> Fee -> Fls -> Flash；tester 读取由 Dcm 查询 Dem。详见 [[DTC_LIFECYCLE|DTC Generation and Persistence]] ([DTC 生命周期](10_USE_CASE/DTC_LIFECYCLE.md))。

### 一个 SWC 如何调用底层 SPI？

推荐 SWC -> RTE Client-Server -> ECU Abstraction/IoHwAb -> Spi；普通 SWC 不直接依赖 MCAL。详见 [[SWC_TO_SPI|SWC Access to SPI]] ([SPI 访问](10_USE_CASE/SWC_TO_SPI.md))。

### 启动过程中 MCAL 如何初始化？

按依赖执行 Mcu/RAM/Clock -> Port -> dependent MCAL -> ECU Abstraction -> Services -> RTE/Application。实际调度由 ECU 集成配置确定。详见 [[MCAL_STARTUP|MCAL Initialization During ECU Startup]] ([MCAL 启动](10_USE_CASE/MCAL_STARTUP.md))。

## Example Cypher

```cypher
MATCH p=(source:Entity {id: "module:swc"})-[*1..8]->(target:Entity {id: "module:can"})
RETURN p
LIMIT 20;
```

```cypher
MATCH (api:Entity)-[r:RELATES_TO]->(next:Entity)
WHERE api.name = "Can_Write" OR next.name = "Can_Write"
RETURN api, r.kind, next;
```
