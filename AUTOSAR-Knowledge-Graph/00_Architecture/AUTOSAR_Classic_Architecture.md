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

```mermaid
flowchart TD
    APP["Application Software"] --> SWC["Software Component"]
    SWC --> RTE["Runtime Environment"]
    RTE --> SVC["Service Layer"]
    SVC --> ECUAL["ECU Abstraction Layer"]
    ECUAL --> MCAL["Microcontroller Abstraction Layer"]
    MCAL --> HW["Microcontroller Hardware"]
    RTE -. "configured access" .-> CDD["Complex Device Driver"]
    CDD --> HW
```

## Dependency Directions

- 服务调用通常从上到下：SWC -> RTE -> BSW -> MCAL -> Hardware。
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
