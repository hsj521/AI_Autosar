---
id: "api-classification"
title: "API Classification"
type: "reference"
layer: "All layers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "API 分类"
tags:
  - "autosar/classic"
  - "knowledge-graph/reference"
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
summary: "区分固定标准 API、AUTOSAR 生成 API、配置回调、Vendor API 与 MCAL hardware-specific API。"
---

# API Classification

| Classification | Can appear as fixed symbol? | Evidence requirement | Example |
|---|---:|---|---|
| `Standard AUTOSAR API` | 是 | R22-11 SWS 的 API specification | `CanIf_Transmit` |
| `AUTOSAR-generated API pattern` | 否，需生成后才固定 | RTE/PduR 生成规则 + 项目 ARXML | `Rte_Write_<port>_<data>` |
| `Configured callback/API` | 否，函数引用来自 ECUC | SWS callback contract + ECUC 配置 | `<SpiSeqEndNotification>` |
| `Vendor Specific API` | 仅项目内 | vendor manual/header/source | 本库不预置符号 |
| `MCAL Hardware Specific API` | 仅项目内 | MCU reference manual + MCAL source | IRQ/register helper，本库不预置符号 |

## Anti-hallucination Rules

- 不使用 `PduR_RxIndication()` 作为 CAN 路径固定 API；使用配置生成的 `PduR_CanIfRxIndication()`。
- CAN 接收后 SWC 一般通过 `Rte_Read_<port>_<data>()` 读取，不把 `Rte_Write()` 画成 COM 到 SWC 的固定上行调用。
- `Can_RxInterrupt`、`Spi_IrqHandler` 等名字没有跨供应商标准化，只有存在项目证据时才可加入。
- Dio 没有标准 `Dio_Init()`。
