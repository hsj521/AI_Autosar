---
id: "api-table"
title: "AUTOSAR API Table"
type: "reference"
layer: "All layers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "API_TABLE"
  - "API Database"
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
summary: "知识库中已收录标准 API、生成 API pattern 和配置 callback 的调用数据库。"
---

# AUTOSAR API Table

> [!warning] Reading rule
> 带 `<...>` 的符号是生成/配置 pattern，不是可直接链接的固定函数名。所有固定标准符号已从 R22-11 官方 SWS 文本抽取结果中核对。

| API | Module | Classification | Caller | Callee | Release | Note |
|---|---|---|---|---|---|---|
| `Adc_Init` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_DeInit` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_SetupResultBuffer` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_StartGroupConversion` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_StopGroupConversion` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_ReadGroup` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_EnableGroupNotification` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_DisableGroupNotification` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_GetGroupStatus` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_GetStreamLastPointer` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_EnableHardwareTrigger` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `Adc_DisableHardwareTrigger` | ADC Driver (Adc) | Standard AUTOSAR API | IoHwAb/CDD | Adc/ADC hardware | R22-11 | 结果缓冲区生命周期由上层保证。 |
| `<AdcGroupNotification>` | ADC Driver (Adc) | Configured callback/API | Adc Driver | Configured upper callback | R22-11 | 函数名由 AdcGroup 配置引用。 |
| `Can_Init` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_SetControllerMode` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_Write` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_GetControllerMode` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_SetBaudrate` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_CheckWakeup` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_DisableControllerInterrupts` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_EnableControllerInterrupts` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Read` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Write` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_BusOff` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Mode` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `Can_MainFunction_Wakeup` | CAN Driver (Can) | Standard AUTOSAR API | CanIf/BSW Scheduler | Can Driver/CAN Controller | R22-11 | 寄存器访问与 ISR 符号是 MCAL hardware-specific，不在标准中命名。 |
| `CanIf_Init` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_DeInit` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_Transmit` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_SetControllerMode` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_GetControllerMode` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_SetPduMode` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_GetPduMode` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_SetDynamicTxId` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_ReadRxPduData` | CAN Interface (CanIf) | Standard AUTOSAR API | PduR/状态管理 | CanIf | R22-11 | CanIf 对上服务接口。 |
| `CanIf_RxIndication` | CAN Interface (CanIf) | Standard AUTOSAR API | Can Driver | CanIf | R22-11 | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanIf_TxConfirmation` | CAN Interface (CanIf) | Standard AUTOSAR API | Can Driver | CanIf | R22-11 | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanIf_ControllerBusOff` | CAN Interface (CanIf) | Standard AUTOSAR API | Can Driver | CanIf | R22-11 | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanIf_ControllerModeIndication` | CAN Interface (CanIf) | Standard AUTOSAR API | Can Driver | CanIf | R22-11 | MCAL CAN Driver 对 CanIf 的回调。 |
| `CanTp_Init` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_Shutdown` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_Transmit` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_CancelTransmit` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_CancelReceive` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_ChangeParameter` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_ReadParameter` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_MainFunction` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | PduR/BSW Scheduler | CanTp | R22-11 | TP service 与 protocol state machine API。 |
| `CanTp_RxIndication` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | CanIf | CanTp | R22-11 | CanIf 向 CanTp 交付 N-PDU 和发送确认。 |
| `CanTp_TxConfirmation` | CAN Transport Layer (CanTp) | Standard AUTOSAR API | CanIf | CanTp | R22-11 | CanIf 向 CanTp 交付 N-PDU 和发送确认。 |
| `Com_Init` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_DeInit` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_SendSignal` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_ReceiveSignal` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_SendSignalGroup` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_ReceiveSignalGroup` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_IpduGroupStart` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_IpduGroupStop` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_TriggerIPDUSend` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_MainFunctionRx` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_MainFunctionTx` | Communication (Com) | Standard AUTOSAR API | RTE/BSW Scheduler | Com | R22-11 | COM 对上服务与周期处理 API。 |
| `Com_RxIndication` | Communication (Com) | Standard AUTOSAR API | PduR | Com | R22-11 | PduR 对 COM 的上行指示/确认接口。 |
| `Com_TxConfirmation` | Communication (Com) | Standard AUTOSAR API | PduR | Com | R22-11 | PduR 对 COM 的上行指示/确认接口。 |
| `Com_TriggerTransmit` | Communication (Com) | Standard AUTOSAR API | PduR | Com | R22-11 | PduR 对 COM 的上行指示/确认接口。 |
| `Dcm_Init` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_MainFunction` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_StartOfReception` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_CopyRxData` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_TpRxIndication` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_CopyTxData` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_TpTxConfirmation` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_GetSecurityLevel` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_GetSesCtrlType` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_ResetToDefaultSession` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dcm_SetActiveDiagnostic` | Diagnostic Communication Manager (Dcm) | Standard AUTOSAR API | PduR/应用/BSW Scheduler | Dcm | R22-11 | 传输回调、生命周期及诊断状态接口。 |
| `Dem_PreInit` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_Init` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_Shutdown` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_MainFunction` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_SetEventStatus` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_ResetEventStatus` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_GetEventUdsStatus` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_SetDTCFilter` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_GetNumberOfFilteredDTC` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_GetNextFilteredDTC` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dem_ClearDTC` | Diagnostic Event Manager (Dem) | Standard AUTOSAR API | Monitor/Dcm/BSW Scheduler | Dem | R22-11 | 事件上报与 DTC 查询接口。 |
| `Dio_ReadChannel` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_WriteChannel` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_ReadPort` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_WritePort` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_ReadChannelGroup` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_WriteChannelGroup` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_FlipChannel` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_MaskedWritePort` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Dio_GetVersionInfo` | DIO Driver (Dio) | Standard AUTOSAR API | IoHwAb/CDD | Dio/GPIO hardware | R22-11 | 不存在标准 Dio_Init；不得虚构。 |
| `Eth_Init` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_SetControllerMode` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_GetControllerMode` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_ProvideTxBuffer` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_Transmit` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_Receive` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_GetPhysAddr` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `Eth_MainFunction` | Ethernet Driver (Eth) | Standard AUTOSAR API | EthIf/BSW Scheduler | Eth Driver/Ethernet controller | R22-11 | Ethernet Driver 固定服务；DMA、ISR 和寄存器符号属于 hardware-specific 实现。 |
| `EthIf_Init` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_SetControllerMode` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_GetControllerMode` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_GetPhysAddr` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_SetPhysAddr` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_ProvideTxBuffer` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_Transmit` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_MainFunctionRx` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_MainFunctionTx` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_MainFunctionState` | Ethernet Interface (EthIf) | Standard AUTOSAR API | TcpIp/EthSM/PDU user/BSW Scheduler | EthIf | R22-11 | Ethernet Interface 对上服务。 |
| `EthIf_RxIndication` | Ethernet Interface (EthIf) | Standard AUTOSAR API | Ethernet Driver | EthIf | R22-11 | 下层驱动回调。 |
| `EthIf_TxConfirmation` | Ethernet Interface (EthIf) | Standard AUTOSAR API | Ethernet Driver | EthIf | R22-11 | 下层驱动回调。 |
| `EthIf_CtrlModeIndication` | Ethernet Interface (EthIf) | Standard AUTOSAR API | Ethernet Driver | EthIf | R22-11 | 下层驱动回调。 |
| `Fee_Init` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_Read` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_Write` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_Cancel` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_GetStatus` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_GetJobResult` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_InvalidateBlock` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_EraseImmediateBlock` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_MainFunction` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fee_JobEndNotification` | Flash EEPROM Emulation (Fee) | Standard AUTOSAR API | MemIf/BSW Scheduler/Fls | Fee | R22-11 | JobEndNotification 是下层 Fls 完成后进入 Fee 的回调。 |
| `Fls_Init` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Read` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Write` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Erase` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Compare` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_BlankCheck` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_Cancel` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_SetMode` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_GetStatus` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_GetJobResult` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Fls_MainFunction` | Flash Driver (Fls) | Standard AUTOSAR API | Fee/BSW Scheduler | Fls/Flash controller | R22-11 | 硬件访问细节和 IRQ handler 名称由芯片/供应商实现。 |
| `Gpt_Init` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_DeInit` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_StartTimer` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_StopTimer` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_GetTimeElapsed` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_GetTimeRemaining` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_EnableNotification` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_DisableNotification` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_SetMode` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_EnableWakeup` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_DisableWakeup` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_CheckWakeup` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `Gpt_GetPredefTimerValue` | GPT Driver (Gpt) | Standard AUTOSAR API | OS/IoHwAb/CDD | Gpt/timer hardware | R22-11 | OS counter 通常使用专用 system timer；是否复用 GPT 由集成决定。 |
| `<GptNotification>` | GPT Driver (Gpt) | Configured callback/API | Gpt Driver | Configured upper callback | R22-11 | 实际函数名来自 GptChannelConfiguration。 |
| `IoHwAb_Read_<signal>` | I/O Hardware Abstraction (IoHwAb) | Project/Vendor-specific generated API | RTE/SWC | Project/Vendor IoHwAb | R22-11 | 示例仅表达生成式项目接口形态，不是 AUTOSAR 固定标准符号。 |
| `IoHwAb_Write_<signal>` | I/O Hardware Abstraction (IoHwAb) | Project/Vendor-specific generated API | RTE/SWC | Project/Vendor IoHwAb | R22-11 | 示例仅表达生成式项目接口形态，不是 AUTOSAR 固定标准符号。 |
| `IoHwAb_Call_<operation>` | I/O Hardware Abstraction (IoHwAb) | Project/Vendor-specific generated API | RTE/SWC | Project/Vendor IoHwAb | R22-11 | 示例仅表达生成式项目接口形态，不是 AUTOSAR 固定标准符号。 |
| `Lin_Init` | LIN Driver (Lin) | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | R22-11 | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_SendFrame` | LIN Driver (Lin) | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | R22-11 | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_GetStatus` | LIN Driver (Lin) | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | R22-11 | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_GoToSleep` | LIN Driver (Lin) | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | R22-11 | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_Wakeup` | LIN Driver (Lin) | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | R22-11 | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `Lin_CheckWakeup` | LIN Driver (Lin) | Standard AUTOSAR API | LinIf | Lin Driver/LIN hardware | R22-11 | LIN Driver 是 MCAL 模块，唯一标准上层是 LinIf。 |
| `LinIf_Init` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_InitChannel` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_DeInitChannel` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_Transmit` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_ScheduleRequest` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_GotoSleep` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_Wakeup` | LIN Interface (LinIf) | Standard AUTOSAR API | PduR/状态管理/BSW Scheduler | LinIf | R22-11 | LinIf 固定标准服务。 |
| `LinIf_MainFunction_<channel>` | LIN Interface (LinIf) | AUTOSAR-generated API pattern | BSW Scheduler | LinIf | R22-11 | 通道相关 MainFunction 名称由配置生成。 |
| `LinIf_HeaderIndication` | LIN Interface (LinIf) | Standard AUTOSAR API | LIN Driver | LinIf | R22-11 | LIN Driver 对 LinIf 的指示和确认。 |
| `LinIf_RxIndication` | LIN Interface (LinIf) | Standard AUTOSAR API | LIN Driver | LinIf | R22-11 | LIN Driver 对 LinIf 的指示和确认。 |
| `LinIf_TxConfirmation` | LIN Interface (LinIf) | Standard AUTOSAR API | LIN Driver | LinIf | R22-11 | LIN Driver 对 LinIf 的指示和确认。 |
| `Mcu_Init` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_InitRamSection` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_InitClock` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_DistributePllClock` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetPllStatus` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetResetReason` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetResetRawValue` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_PerformReset` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_SetMode` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetRamState` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `Mcu_GetVersionInfo` | MCU Driver (Mcu) | Standard AUTOSAR API | startup/mode management | Mcu/clock-reset-power hardware | R22-11 | 具体 clock tree 和 mode 参数由 MCU vendor 配置扩展描述。 |
| `MemIf_Read` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_Write` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_Cancel` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_GetStatus` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_GetJobResult` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_InvalidateBlock` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_EraseImmediateBlock` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `MemIf_GetVersionInfo` | Memory Abstraction Interface (MemIf) | Standard AUTOSAR API | NvM | Fee/Ea | R22-11 | 按 DeviceIndex 分派到目标 memory abstraction module。 |
| `NvM_Init` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_ReadBlock` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_WriteBlock` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_ReadAll` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_WriteAll` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_GetErrorStatus` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_SetRamBlockStatus` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_RestoreBlockDefaults` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_InvalidateNvBlock` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_EraseNvBlock` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_CancelJobs` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `NvM_MainFunction` | NVRAM Manager (NvM) | Standard AUTOSAR API | RTE/BSW/application/BSW Scheduler | NvM | R22-11 | 除初始化和查询外，多数 block 操作是异步请求。 |
| `StartOS` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `ShutdownOS` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `ActivateTask` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `TerminateTask` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `ChainTask` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `Schedule` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `SetEvent` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `ClearEvent` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `GetEvent` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `WaitEvent` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `GetResource` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `ReleaseResource` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `SetRelAlarm` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `SetAbsAlarm` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `CancelAlarm` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `IncrementCounter` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `GetCounterValue` | AUTOSAR Operating System (OS) | Standard AUTOSAR API | 启动代码/Task/ISR/RTE | OS | R22-11 | OS service 的允许调用上下文受规范和配置约束。 |
| `PduR_Init` | PDU Router (PduR) | Standard AUTOSAR API | 启动/模式管理 | PduR | R22-11 | 固定 PduR 服务。 |
| `PduR_GetConfigurationId` | PDU Router (PduR) | Standard AUTOSAR API | 启动/模式管理 | PduR | R22-11 | 固定 PduR 服务。 |
| `PduR_EnableRouting` | PDU Router (PduR) | Standard AUTOSAR API | 启动/模式管理 | PduR | R22-11 | 固定 PduR 服务。 |
| `PduR_DisableRouting` | PDU Router (PduR) | Standard AUTOSAR API | 启动/模式管理 | PduR | R22-11 | 固定 PduR 服务。 |
| `PduR_ComTransmit` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_DcmTransmit` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanIfRxIndication` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanIfTxConfirmation` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpStartOfReception` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpCopyRxData` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpRxIndication` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpCopyTxData` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `PduR_CanTpTxConfirmation` | PDU Router (PduR) | AUTOSAR-generated API pattern | 相邻通信模块 | PduR 生成路由入口 | R22-11 | 按配置生成；PduR_RxIndication 不是 CAN IF 路径的固定标准符号。 |
| `Port_Init` | Port Driver (Port) | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | R22-11 | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_SetPinDirection` | Port Driver (Port) | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | R22-11 | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_RefreshPortDirection` | Port Driver (Port) | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | R22-11 | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_SetPinMode` | Port Driver (Port) | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | R22-11 | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Port_GetVersionInfo` | Port Driver (Port) | Standard AUTOSAR API | 启动协调器/IoHwAb | Port/pin mux hardware | R22-11 | 芯片特定 pad 属性 API 必须标记为 vendor extension。 |
| `Pwm_Init` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_DeInit` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_SetDutyCycle` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_SetPeriodAndDuty` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_SetOutputToIdle` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_GetOutputState` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_EnableNotification` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `Pwm_DisableNotification` | PWM Driver (Pwm) | Standard AUTOSAR API | IoHwAb/CDD | Pwm/timer hardware | R22-11 | 部分 API 的可用性由配置开关和 channel class 决定。 |
| `<PwmNotification>` | PWM Driver (Pwm) | Configured callback/API | Pwm Driver | Configured upper callback | R22-11 | 实际通知函数名来自 PwmChannel 配置。 |
| `Rte_Start` | Runtime Environment (RTE) | Standard AUTOSAR API | 启动/关机协调逻辑 | RTE | R22-11 | RTE 生命周期接口；实际集成入口由 ECU 配置决定。 |
| `Rte_Stop` | Runtime Environment (RTE) | Standard AUTOSAR API | 启动/关机协调逻辑 | RTE | R22-11 | RTE 生命周期接口；实际集成入口由 ECU 配置决定。 |
| `Rte_Read_<port>_<data>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_Write_<port>_<data>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_Call_<port>_<operation>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IRead_<runnable>_<port>_<data>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IWrite_<runnable>_<port>_<data>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IrvRead_<runnable>_<irv>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `Rte_IrvWrite_<runnable>_<irv>` | Runtime Environment (RTE) | AUTOSAR-generated API pattern | SWC Runnable | RTE/映射目标 | R22-11 | 标准化生成规则，不应把占位符当作链接期固定符号。 |
| `SoAd_Init` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_IfTransmit` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_TpTransmit` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_OpenSoCon` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_CloseSoCon` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_MainFunction` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_RxIndication` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_TxConfirmation` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `SoAd_TcpIpEvent` | Socket Adaptor (SoAd) | Standard AUTOSAR API | PduR/TcpIp/BSW Scheduler | SoAd | R22-11 | 固定 SoAd 服务与 TcpIp 回调入口；具体上层通知名称仍由配置生成。 |
| `Spi_Init` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_DeInit` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_SetupEB` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_WriteIB` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_ReadIB` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_AsyncTransmit` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_SyncTransmit` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_GetStatus` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_GetJobResult` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_GetSequenceResult` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_Cancel` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_SetAsyncMode` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `Spi_MainFunction_Handling` | SPI Handler/Driver (Spi) | Standard AUTOSAR API | IoHwAb/CDD/BSW Scheduler | Spi/SPI hardware | R22-11 | 可用 API 受配置的 SPI level 与 buffer mode 约束。 |
| `<SpiJobEndNotification>` | SPI Handler/Driver (Spi) | Configured callback/API | Spi Driver | Configured upper callback | R22-11 | 实际函数名来自配置，不得把示例通知名当成固定标准 API。 |
| `<SpiSeqEndNotification>` | SPI Handler/Driver (Spi) | Configured callback/API | Spi Driver | Configured upper callback | R22-11 | 实际函数名来自配置，不得把示例通知名当成固定标准 API。 |
| `Rte_Read_<port>_<data>` | Software Component (SWC) | AUTOSAR-generated API pattern | SWC Runnable | RTE | R22-11 | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_Write_<port>_<data>` | Software Component (SWC) | AUTOSAR-generated API pattern | SWC Runnable | RTE | R22-11 | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_Call_<port>_<operation>` | Software Component (SWC) | AUTOSAR-generated API pattern | SWC Runnable | RTE | R22-11 | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_IrvRead_<runnable>_<irv>` | Software Component (SWC) | AUTOSAR-generated API pattern | SWC Runnable | RTE | R22-11 | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `Rte_IrvWrite_<runnable>_<irv>` | Software Component (SWC) | AUTOSAR-generated API pattern | SWC Runnable | RTE | R22-11 | 由 RTE Generator 根据 ARXML 生成；尖括号部分不是固定函数名。 |
| `TcpIp_Init` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_GetSocket` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_Bind` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_TcpConnect` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_TcpTransmit` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_UdpTransmit` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
| `TcpIp_MainFunction` | TCP/IP Stack (TcpIp) | Standard AUTOSAR API | SoAd/状态管理/BSW Scheduler | TcpIp | R22-11 | TCP/IP socket 与周期处理接口；可用协议能力由配置决定。 |
