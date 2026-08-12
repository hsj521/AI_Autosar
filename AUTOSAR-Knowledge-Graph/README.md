---
id: "readme"
title: "AUTOSAR Engineering Brain"
type: "index"
layer: "Knowledge graph"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "AUTOSAR Knowledge Graph"
  - "Engineering Brain"
tags:
  - "autosar/classic"
  - "knowledge-graph/index"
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
summary: "AUTOSAR Classic R22-11 工程知识图谱的入口和使用说明。"
---

# AUTOSAR Engineering Brain

这是一套面向工程检索的 AUTOSAR Classic Platform R22-11 Markdown 知识图谱，可直接把本目录作为 Obsidian vault 打开，也可由 AI Agent 读取或导入 Neo4j。

## Quick Start

1. 在 Obsidian 中选择“Open folder as vault”，打开 `AUTOSAR-Knowledge-Graph/`。
2. 从 [[INDEX|Global Index]] ([Global Index](INDEX.md)) 或 [[QUERY|Query Guide]] ([Query Guide](QUERY.md)) 开始。
3. 使用 Graph View 查看内部链接关系；`.obsidian/graph.json` 已按目录分组着色。
4. AI 查询优先读 frontmatter 的 `summary/tags/layer`，再按相对 Markdown links 精读正文。
5. Neo4j 导入见 [Graph Export](11_GRAPH_EXPORT/README.md)。

## Scope

- Application/SWC/RTE/BSW/ECU Abstraction/MCAL/CDD/Hardware 分层。
- Communication、Diagnostic、Memory、OS 与八个 MCAL 模块。
- CAN TX/RX、诊断、NvM 写入、SWC-to-SPI 调用链。
- ECU startup、OS Task、interrupt/callback 运行流。
- API 分类、来源台账、Graph CSV 和自动验证。

## Accuracy Boundary

- 固定 API 以官方 R22-11 SWS 为准；生成 API 保留 pattern 身份。
- R20-11 仅作为比较目标，不在无差异证据时声明兼容。
- Vendor/IRQ/register API 不预置，不会以自定义符号冒充标准 API。
- 本库不替代官方规范和目标供应商 integration manual。

## Maintenance

- 模块模板：[_templates/Module.md](_templates/Module.md)
- Schema：[SCHEMA.md](SCHEMA.md)
- 来源：[SOURCES.md](SOURCES.md)
- 验证：在仓库根执行 `python tools/validate_knowledge_graph.py`
