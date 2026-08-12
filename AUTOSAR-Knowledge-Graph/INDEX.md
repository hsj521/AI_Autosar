---
id: "global-index"
title: "Global Index"
type: "index"
layer: "Knowledge graph"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "INDEX"
  - "MOC"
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
summary: "按目录和层级组织的 AUTOSAR 知识图谱全局索引。"
---

# Global Index

- [[AUTOSAR_Classic_Architecture|AUTOSAR Classic Architecture]] ([Architecture](00_Architecture/AUTOSAR_Classic_Architecture.md))
- [[API_TABLE|AUTOSAR API Table]] ([API Table](07_API_REFERENCE/API_TABLE.md))
- [[QUERY|Query Guide]] ([Query Guide](QUERY.md))
- [[SOURCES|Source Ledger]] ([Sources](SOURCES.md))

## 01_SWC

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](01_SWC/SWC.md)) — 用原子软件组件封装应用行为；Runnable Entity 通过端口和 RTE 与其他组件或服务交互，不直接依赖具体 ECU 硬件。
## 02_RTE

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](02_RTE/RTE.md)) — 实现 VFB 到具体 ECU 的映射，为 SWC 提供位置透明的通信、模式、参数、IRV 和服务调用接口。
## 03_BSW\Communication

- [[CanIf|CAN Interface (CanIf)]] ([CAN Interface (CanIf)](03_BSW/Communication/CanIf.md)) — 抽象一个或多个 CAN Driver，为 PduR/CanTp 等上层提供统一 L-PDU 发送、接收、控制器和收发器状态接口。
- [[CanTp|CAN Transport Layer (CanTp)]] ([CAN Transport Layer (CanTp)](03_BSW/Communication/CanTp.md)) — 在 CAN/CAN FD N-PDU 上实现 ISO-TP 分段、流控、重组和 N_As/N_Bs/N_Cs 等超时，为 Dcm 等上层提供长报文传输。
- [[Com|Communication (Com)]] ([Communication (Com)](03_BSW/Communication/Com.md)) — 在信号与 I-PDU 之间打包、解包，并处理过滤、更新位、失效、超时监控和发送模式。
- [[EthIf|Ethernet Interface (EthIf)]] ([Ethernet Interface (EthIf)](03_BSW/Communication/EthIf.md)) — 统一抽象 Ethernet Controller、Transceiver 与 Switch，为 EthSM、TcpIp 和上层 PDU 用户提供帧收发与链路管理。
- [[LinIf|LIN Interface (LinIf)]] ([LIN Interface (LinIf)](03_BSW/Communication/LinIf.md)) — 向上提供 LIN 帧和调度表服务，向下协调 LIN Driver 与可选 LIN Transceiver Driver。
- [[PduR|PDU Router (PduR)]] ([PDU Router (PduR)](03_BSW/Communication/PduR.md)) — 按静态路由表在上层通信模块与通信接口/传输协议之间转发 I-PDU，不解释信号语义。
- [[SoAd|Socket Adaptor (SoAd)]] ([Socket Adaptor (SoAd)](03_BSW/Communication/SoAd.md)) — 把 PDU Router 等上层的 IF/TP PDU 映射到 TCP/UDP socket connection，并管理 socket connection 状态与 PDU header。
- [[TcpIp|TCP/IP Stack (TcpIp)]] ([TCP/IP Stack (TcpIp)](03_BSW/Communication/TcpIp.md)) — 向 SoAd 提供 TCP、UDP、IP 和地址管理服务，并通过 EthIf 发送和接收 Ethernet frame。
## 03_BSW\Diagnostic

- [[Dcm|Diagnostic Communication Manager (Dcm)]] ([Diagnostic Communication Manager (Dcm)](03_BSW/Diagnostic/Dcm.md)) — 终止诊断协议传输，解析 UDS/OBD 请求，管理会话、安全等级和服务分发，并通过应用回调或 Dem 执行服务。
- [[Dem|Diagnostic Event Manager (Dem)]] ([Diagnostic Event Manager (Dem)](03_BSW/Diagnostic/Dem.md)) — 接收监控器事件状态，执行 debounce、UDS 状态位和事件内存管理，为 Dcm 提供 DTC、快照及扩展数据查询。
## 03_BSW\Memory

- [[Fee|Flash EEPROM Emulation (Fee)]] ([Flash EEPROM Emulation (Fee)](03_BSW/Memory/Fee.md)) — 在擦除粒度较大的 Flash 上实现逻辑 EEPROM block、磨损均衡和掉电一致性，并向 MemIf 暴露 block API。
- [[Fls|Flash Driver (Fls)]] ([Flash Driver (Fls)](03_BSW/Memory/Fls.md)) — 提供对片上或外部映射 Flash 的硬件相关擦除、写入、读取、比较和 blank check 服务。
- [[MemIf|Memory Abstraction Interface (MemIf)]] ([Memory Abstraction Interface (MemIf)](03_BSW/Memory/MemIf.md)) — 以 device index 将 NvM 请求分派给 Fee 或 Ea，为上层提供统一异步 block 存储接口。
- [[NvM|NVRAM Manager (NvM)]] ([NVRAM Manager (NvM)](03_BSW/Memory/NvM.md)) — 以逻辑 Block 管理 RAM/NV/ROM 数据、冗余、CRC、默认值和异步作业，对应用及其他 BSW 隐藏底层存储设备。
## 03_BSW\OS

- [[AUTOSAR_OS|AUTOSAR Operating System (OS)]] ([AUTOSAR Operating System (OS)](03_BSW/OS/AUTOSAR_OS.md)) — 提供静态配置、优先级调度、任务、ISR、事件、资源、计数器、Alarm、ScheduleTable 及保护机制。
## 04_ECU_Abstraction

- [[IoHwAb|I/O Hardware Abstraction (IoHwAb)]] ([I/O Hardware Abstraction (IoHwAb)](04_ECU_Abstraction/IoHwAb.md)) — 项目或厂商集成层：把 RTE 端口服务映射为具体 Adc/Dio/Pwm/Gpt/Spi/Port channel，统一物理量、诊断和完成通知。
## 05_MCAL

- [[Adc|ADC Driver (Adc)]] ([ADC Driver (Adc)](05_MCAL/Adc.md)) — 配置 ADC hardware unit、channel 和 group，执行软件/硬件触发转换，并将结果写入上层提供的缓冲区。
- [[Can|CAN Driver (Can)]] ([CAN Driver (Can)](05_MCAL/Can.md)) — 直接控制 CAN Controller、mailbox/HOH、中断与波特率，为 CanIf 提供硬件无关发送和 controller 控制 API。
- [[Dio|DIO Driver (Dio)]] ([DIO Driver (Dio)](05_MCAL/Dio.md)) — 以 channel、port 和 channel group 访问数字输入输出电平；配置通常是静态映射，Dio 没有标准 Init API。
- [[Eth|Ethernet Driver (Eth)]] ([Ethernet Driver (Eth)](05_MCAL/Eth.md)) — 直接控制 Ethernet controller、DMA descriptor 和 frame buffer，为 EthIf 提供统一的控制器与帧收发 API。
- [[Gpt|GPT Driver (Gpt)]] ([GPT Driver (Gpt)](05_MCAL/Gpt.md)) — 提供一次性/连续通用定时器、elapsed/remaining time、notification 和 wakeup 服务。
- [[Lin|LIN Driver (Lin)]] ([LIN Driver (Lin)](05_MCAL/Lin.md)) — 直接控制 LIN hardware channel，为 LinIf 提供帧发送、睡眠、唤醒和状态查询服务。
- [[Mcu|MCU Driver (Mcu)]] ([MCU Driver (Mcu)](05_MCAL/Mcu.md)) — 管理 MCU 时钟、PLL、RAM section、复位原因、软件复位和低功耗 mode，是多数 MCAL 初始化的前置依赖。
- [[Port|Port Driver (Port)]] ([Port Driver (Port)](05_MCAL/Port.md)) — 初始化和受控修改 MCU pin 的方向、复用模式及电气属性，为其他 MCAL 和板级外设建立正确管脚路由。
- [[Pwm|PWM Driver (Pwm)]] ([PWM Driver (Pwm)](05_MCAL/Pwm.md)) — 配置 PWM channel 的周期、占空比、极性和 idle state，并可在边沿事件上通知上层。
- [[Spi|SPI Handler/Driver (Spi)]] ([SPI Handler/Driver (Spi)](05_MCAL/Spi.md)) — 将 channel、job 和 sequence 映射到 SPI hardware unit 与 external device，支持同步/异步传输和 IB/EB 缓冲。
## 06_CDD

- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](06_CDD/CDD.md)) — 承载无法由标准 BSW/MCAL 表达的高时序、特殊硬件或迁移驱动逻辑；可跨层访问，但必须显式管理安全、并发和可移植性边界。
