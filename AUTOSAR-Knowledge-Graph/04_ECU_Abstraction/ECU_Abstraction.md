---
id: "ecu-abstraction"
title: "ECU Abstraction Layer"
type: "module"
layer: "BSW / ECU Abstraction Layer"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "verified-against-r22-11"
reviewed_on: "2026-08-11"
aliases:
  - "ECU Abstraction"
  - "ECU Abstraction Layer"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "https://www.autosar.org/standards/classic-platform/"
summary: "统一板级外设、外部器件和通信/存储硬件差异，使上层服务不依赖 MCU 管脚、控制器实例或外部芯片。"
---

# ECU Abstraction Layer

> [!info] 版本基线
> 本页以 AUTOSAR Classic Platform R22-11 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

BSW / ECU Abstraction Layer

## Purpose

统一板级外设、外部器件和通信/存储硬件差异，使上层服务不依赖 MCU 管脚、控制器实例或外部芯片。

## Upper Layer Dependency

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Service_Layer|Service Layer]] ([Service Layer](../00_Architecture/Service_Layer.md))

## Lower Layer Dependency

- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../00_Architecture/MCAL_Layer.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Configuration

- IoHwAb/设备抽象的 channel-to-device 映射
- 通信硬件抽象的 controller/PDU 映射
- 内存硬件抽象的 logical block/device 映射
- 具体模块配置由相应 ECUC 规范定义，不存在单一 ECU Abstraction 配置对象

## Initialization Flow

1. 先完成 Mcu/Port 及依赖 MCAL 初始化
2. 再初始化板级设备抽象与通信/内存硬件抽象
3. 最后开放上层服务和 RTE 端口

## Runtime Flow

1. 上层请求映射为目标 MCAL channel/controller/device
2. 中断和完成通知由 MCAL 回调到相应抽象模块
3. 抽象层转换状态、错误和单位后返回上层

## API Reference

本节点没有统一固定的 AUTOSAR API。任何项目/供应商符号都必须标记为 `Vendor Specific API`，本库不虚构名称。

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification](../07_API_REFERENCE/API_CLASSIFICATION.md))。

## Caller

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Service_Layer|Service Layer]] ([Service Layer](../00_Architecture/Service_Layer.md))

## Callee

- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../00_Architecture/MCAL_Layer.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Interrupt and Callback Flow

1. Hardware IRQ -> MCAL -> ECU Abstraction callback -> service/RTE
2. IoHwAb/设备抽象可用 client-server 端口向 SWC 暴露服务

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
flowchart TD
    ecu_abstraction["ECU Abstraction Layer"]
    rte["Runtime Environment (RTE)"] --> ecu_abstraction
    service_layer["Service Layer"] --> ecu_abstraction
    ecu_abstraction --> mcal_layer["Microcontroller Abstraction Layer"]
    ecu_abstraction --> cdd["Complex Device Driver (CDD)"]
```

## Related Nodes

- [[RTE|Runtime Environment (RTE)]] ([Runtime Environment (RTE)](../02_RTE/RTE.md))
- [[Service_Layer|Service Layer]] ([Service Layer](../00_Architecture/Service_Layer.md))
- [[MCAL_Layer|Microcontroller Abstraction Layer]] ([Microcontroller Abstraction Layer](../00_Architecture/MCAL_Layer.md))
- [[CDD|Complex Device Driver (CDD)]] ([Complex Device Driver (CDD)](../06_CDD/CDD.md))

## Sources

- [https://www.autosar.org/standards/classic-platform/](https://www.autosar.org/standards/classic-platform/)
