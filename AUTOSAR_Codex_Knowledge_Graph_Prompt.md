# Codex Task: Build AUTOSAR Classic Platform Engineering Knowledge Graph

## Role

你是一名资深 AUTOSAR Classic Platform 架构专家、嵌入式汽车软件架构师。

你的任务不是生成教程，而是构建一个工程级 AUTOSAR 知识图谱数据库。

目标：

建立从 Application Layer → SWC → RTE → BSW → ECU Abstraction → MCAL →
Complex Device Driver → Hardware 的完整知识网络。

输出必须适合： - Obsidian Graph View - Markdown 知识库 - AI Agent 检索 -
后续 Neo4j/Graph Database 导入

------------------------------------------------------------------------

# 1. 总体架构知识图谱

必须覆盖：

    Application Software
            |
            v
    Software Component (SWC)
            |
            v
    RTE
            |
            v
    Basic Software (BSW)

    BSW:
        Service Layer
            |
        ECU Abstraction Layer
            |
        MCAL
            |
        Microcontroller Hardware


    同时包含：

    Complex Device Driver (CDD)

建立： - 模块依赖关系 - 数据流关系 - API调用关系 - 初始化关系 -
Runtime执行关系 - 中断关系 - 配置关系

------------------------------------------------------------------------

# 2. 知识库目录

生成：

    AUTOSAR-Knowledge-Graph/

    00_Architecture/

    01_SWC/

    02_RTE/

    03_BSW/

        Communication/
            Com
            PduR
            CanIf
            LinIf
            EthIf

        Diagnostic/
            Dcm
            Dem

        Memory/
            NvM
            MemIf
            Fee
            Fls

        OS/
            AUTOSAR OS


    04_ECU_Abstraction/


    05_MCAL/

        Can
        Dio
        Port
        Spi
        Adc
        Pwm
        Mcu
        Gpt


    06_CDD/


    07_API_REFERENCE/


    08_CALL_GRAPH/


    09_RUNTIME_FLOW/


    10_USE_CASE/

------------------------------------------------------------------------

# 3. 每个模块Markdown格式

每个模块必须生成：

``` markdown

# Module Name


## AUTOSAR Layer

所属层


## Purpose

模块作用


## Upper Layer Dependency

依赖哪些模块


## Lower Layer Dependency

调用哪些模块


## Configuration

主要配置结构


## Initialization Flow

初始化调用链


## Runtime Flow

运行流程


## API Reference

列出标准AUTOSAR API


## Caller

谁调用它


## Callee

它调用谁


## Mermaid Graph

生成关系图
```

------------------------------------------------------------------------

# 4. API要求

必须引用真实 AUTOSAR API。

分类：

    [Standard AUTOSAR API]

    [Vendor Specific API]

    [MCAL Hardware Specific API]

禁止：

-   虚构API
-   自定义API冒充标准API

------------------------------------------------------------------------

# 5. SWC知识图谱

重点：

建立：

    SWC

    |
    Runnable Entity

    |
    Port Interface

    |
    Sender Receiver Interface

    |
    Client Server Interface

    |
    RTE API

关注：

API:

    Rte_Read_xxx()

    Rte_Write_xxx()

    Rte_Call_xxx()

    Rte_IrvRead()

    Rte_IrvWrite()

描述：

-   Runnable触发方式
-   Event关系
-   Data流

------------------------------------------------------------------------

# 6. CAN通信完整链路

重点建立：

    SWC

    ↓

    RTE

    ↓

    COM

    ↓

    PduR

    ↓

    CanIf

    ↓

    Can Driver(MCAL)

    ↓

    CAN Controller

    ↓

    CAN Bus

必须整理：

## API Call Chain

例如：

    Com_SendSignal()

    ↓

    PduR_ComTransmit()

    ↓

    CanIf_Transmit()

    ↓

    Can_Write()

    ↓

    Hardware Register

接收方向：

    CAN Interrupt

    ↓

    Can_RxInterrupt

    ↓

    CanIf_RxIndication()

    ↓

    PduR_RxIndication()

    ↓

    Com_RxIndication()

    ↓

    Rte_Write()

    ↓

    SWC

------------------------------------------------------------------------

# 7. Diagnostic知识图谱

建立：

    Tester

    ↓

    CAN

    ↓

    CanIf

    ↓

    PduR

    ↓

    Dcm

    ↓

    Dem

    ↓

    SWC

重点API：

    Dcm_Init()

    Dcm_MainFunction()

    Dcm_StartOfReception()

    Dcm_CopyRxData()

    Dcm_TpRxIndication()

    Dcm_CopyTxData()

    Dcm_TpTxConfirmation()


    Dem_SetEventStatus()

    Dem_GetEventStatus()

------------------------------------------------------------------------

# 8. Memory Stack

建立：

    Application

    ↓

    NvM

    ↓

    MemIf

    ↓

    Fee

    ↓

    Fls

    ↓

    Flash Hardware

API:

    NvM_Init()

    NvM_ReadBlock()

    NvM_WriteBlock()

    MemIf_Read()

    MemIf_Write()

    Fls_Read()

    Fls_Write()

------------------------------------------------------------------------

# 9. MCAL深度分析

每个MCAL模块必须包含：

    Hardware Resource

    ↓

    MCAL Driver

    ↓

    API

    ↓

    Interrupt

    ↓

    Callback

    ↓

    Upper Layer

例如：

CAN:

    CAN Controller

    ↓

    Can_Init()

    ↓

    Can_SetControllerMode()

    ↓

    Can_Write()

    ↓

    TX Interrupt

    ↓

    CanIf_TxConfirmation()

------------------------------------------------------------------------

# 10. API调用数据库

生成：

API_TABLE.md

格式：

  API              Module   Caller   Callee
  ---------------- -------- -------- -----------
  Rte_Write        RTE      SWC      COM
  Com_SendSignal   COM      RTE      PduR
  CanIf_Transmit   CanIf    PduR     Can_Write
  Can_Write        MCAL     CanIf    Hardware

------------------------------------------------------------------------

# 11. Mermaid关系图

每个模块必须生成：

``` mermaid
graph TD

SWC
-->RTE

RTE
-->COM

COM
-->PduR

PduR
-->CanIf

CanIf
-->CAN_MCAl
```

------------------------------------------------------------------------

# 12. Runtime Flow

建立：

## ECU Startup

    Reset

    ↓

    Startup Code

    ↓

    MCU Init

    ↓

    MCAL Init

    ↓

    BSW Init

    ↓

    RTE Start

    ↓

    SWC Runnable

## Runtime Task

包含：

-   OS Task
-   Runnable Trigger
-   Interrupt
-   Callback

------------------------------------------------------------------------

# 13. 查询能力

创建 QUERY.md

支持问题：

    一个CAN信号从总线到仪表显示经过哪些模块？

    修改Can_Write会影响哪些模块？

    一个DTC如何产生并保存？

    一个SWC如何调用底层SPI？

    启动过程中MCAL如何初始化？

------------------------------------------------------------------------

# 14. 最终质量要求

必须：

1.  使用AUTOSAR官方模块名称
2.  使用真实API名称
3.  标注AUTOSAR版本(R20-11/R22-11)
4.  标记Vendor扩展
5.  使用Markdown Link建立知识关联
6.  每个节点可被Graph View连接

最终输出目标：

构建一个：

AUTOSAR Engineering Brain

能够回答：

-   模块关系
-   API调用路径
-   数据流
-   影响分析
-   软件架构问题
