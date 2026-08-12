---
id: "architecture"
title: "AUTOSAR Classic Architecture"
type: "architecture"
layer: "All layers"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "AUTOSAR Architecture"
  - "Classic Platform Architecture"
tags:
  - "autosar/classic"
  - "knowledge-graph/architecture"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "AUTOSAR Classic 的 Application、RTE、BSW、CDD、MCAL 与 Hardware 分层关系。"
---

# AUTOSAR Classic Architecture

## Layer Model

AUTOSAR Classic 在最高层区分 [[Application_Software|Application Software]] ([Application Software](Application_Software.md))、[[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md)) 与 BSW。BSW 进一步由服务、ECU Abstraction 和 MCAL 构成；[[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md)) 可跨越常规分层边界，但其资源所有权必须可审计。

Application Software、Service Layer、ECU Abstraction Layer 与 Microcontroller Abstraction Layer 是架构分区，不是普通 `DEPENDS_ON` 的调用目标。运行关系必须落到具体模块；Hardware 可作为物理资源终点。

```mermaid
flowchart LR
    SWC["SWC"] --> RTE["RTE"]
    RTE --> COM["Com"]
    COM --> PDUR["PduR"]
    PDUR -->|"CAN signal"| CANIF["CanIf"]
    PDUR -->|"CAN diagnostic"| CANTP["CanTp"]
    CANTP --> CANIF
    CANIF --> CAN["CAN Driver"]
    PDUR --> LINIF["LinIf"] --> LIN["LIN Driver"]
    PDUR --> SOAD["SoAd"] --> TCPIP["TcpIp"] --> ETHIF["EthIf"] --> ETH["Ethernet Driver"]
    RTE --> IOHWAB["IoHwAb"] --> IO["Adc / Dio / Pwm / Gpt / Spi / Port"]
    RTE --> NVM["NvM"] --> MEMIF["MemIf"] --> FEE["Fee"] --> FLS["Fls"]
    DCM["Dcm"] --> PDUR
    DCM --> DEM["Dem"] --> NVM
    OS["OS"] ==>|"SCHEDULES_OR_ACTIVATES · Task / Event"| RTE
    CDD["CDD"] -. "SPECIAL_ACCESS" .-> SPI["Spi / Fls / Hardware"]
    CAN --> HW["Hardware"]
    LIN --> HW
    ETH --> HW
    IO --> HW
    FLS --> HW
```

## Dependency Directions

- 服务调用通常从上到下：SWC -> RTE -> BSW -> MCAL -> Hardware。
- CAN signal、CAN diagnostic、LIN 与 Ethernet 使用独立 `profile` 标签，不能从交叉线推断调用链。
- OS -> RTE 使用 `SCHEDULES_OR_ACTIVATES`，表示 Task/Event 调度，不是业务数据依赖。
- CDD -> driver/Hardware 使用 `SPECIAL_ACCESS`，必须记录寄存器、中断、资源所有权和 OS/SchM 并发保护。
- 指示、确认和中断通常从下到上：Hardware -> MCAL callback -> abstraction/service -> RTE/SWC。
- 初始化是有向无环依赖，不能从目录顺序推断真实 ECU 初始化顺序。
- 配置关系由 ARXML/ECUC 引用建立；运行时函数调用只是图的一种边。

## Graph Entry Points

- [[SWC|Software Component (SWC)]] ([Software Component (SWC)](../01_SWC/SWC.md))
- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Service_Layer|Service Layer]] ([Service Layer](Service_Layer.md))
- [[ECU_Abstraction|ECU Abstraction Layer]] ([ECU Abstraction Layer](../04_ECU_Abstraction/ECU_Abstraction.md))
- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](MCAL_Layer.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))
- [[Microcontroller_Hardware|Microcontroller Hardware]] ([Microcontroller Hardware](Microcontroller_Hardware.md))

## Source

- [AUTOSAR Classic Platform](https://www.autosar.org/standards/classic-platform/)
