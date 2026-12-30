"""Build the AUTOSAR Classic Obsidian knowledge graph from structured data."""

from __future__ import annotations

import csv
import hashlib
import json
import os
import re
from pathlib import Path
from typing import Iterable

from knowledge_graph_model import CALL_CHAINS, CONCEPTS, MODULES, RELATIONSHIPS, SOURCES


WORKSPACE = Path(__file__).resolve().parent.parent
ROOT = WORKSPACE / "AUTOSAR-Knowledge-Graph"
REVIEW_DATE = "2026-08-11"
BASELINE = "AUTOSAR Classic Platform R22-11"

ENTITY_BY_ID = {entity["id"]: entity for entity in [*CONCEPTS, *MODULES]}
PATH_BY_ID = {entity["id"]: Path(entity["path"]) for entity in [*CONCEPTS, *MODULES]}


def quote(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def frontmatter(
    entityId: str,
    title: str,
    pageType: str,
    layer: str,
    aliases: Iterable[str],
    sources: Iterable[str],
    summary: str,
) -> str:
    aliasLines = "\n".join(f"  - {quote(alias)}" for alias in aliases)
    sourceLines = "\n".join(f"  - {quote(source)}" for source in sources)
    return f"""---
id: {quote(entityId)}
title: {quote(title)}
type: {quote(pageType)}
layer: {quote(layer)}
autosar_release: {quote("R22-11")}
comparison_release: {quote("R20-11")}
status: {quote("verified-against-r22-11")}
reviewed_on: {quote(REVIEW_DATE)}
aliases:
{aliasLines or "  - " + quote(title)}
tags:
  - {quote("autosar/classic")}
  - {quote("knowledge-graph/" + pageType)}
sources:
{sourceLines or "  - " + quote(SOURCES["classic"])}
summary: {quote(summary)}
---"""


def relativeLink(targetId: str, currentPath: Path) -> str:
    target = PATH_BY_ID[targetId]
    relative = os.path.relpath(target, currentPath.parent).replace("\\", "/")
    return relative


def dualLink(targetId: str, currentPath: Path) -> str:
    target = ENTITY_BY_ID[targetId]
    stem = PATH_BY_ID[targetId].stem
    return (
        f"[[{stem}|{target['title']}]] "
        f"([{target['title']}]({relativeLink(targetId, currentPath)}))"
    )


def writeFile(relativePath: str | Path, content: str) -> None:
    target = ROOT / relativePath
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content.rstrip() + "\n", encoding="utf-8")


def writeFileIfMissing(relativePath: str | Path, content: str) -> None:
    """Seed user-managed configuration without overwriting local preferences."""
    target = ROOT / relativePath
    if target.exists():
        return
    writeFile(relativePath, content)


def renderList(items: Iterable[str]) -> str:
    values = list(items)
    if not values:
        return "- 无统一标准项；见本节说明。"
    return "\n".join(f"- {item}" for item in values)


def renderSteps(items: Iterable[str]) -> str:
    return "\n".join(f"{index}. {item}" for index, item in enumerate(items, 1))


def renderDependencies(ids: list[str], currentPath: Path) -> str:
    if not ids:
        return "- 无。"
    return "\n".join(f"- {dualLink(entityId, currentPath)}" for entityId in ids)


def renderArchitectureRelationships(entityId: str, currentPath: Path) -> str:
    rows = [
        "| Direction | Type | Peer | Label | Profile | Evidence |",
        "|---|---|---|---|---|---|",
    ]
    for relation in RELATIONSHIPS:
        if relation["source"] == entityId:
            direction = "outgoing ->"
            peerId = relation["target"]
        elif relation["target"] == entityId:
            direction = "<- incoming"
            peerId = relation["source"]
        else:
            continue
        peer = ENTITY_BY_ID[peerId]
        peerLink = f'[{peer["title"]}]({relativeLink(peerId, currentPath)})'
        values = [
            direction,
            f'`{relation["type"]}`',
            peerLink,
            relation["label"],
            relation["profile"],
            f'[AUTOSAR official evidence]({relation["evidence"]})',
        ]
        rows.append("| " + " | ".join(value.replace("|", "\\|") for value in values) + " |")
    if len(rows) == 2:
        return "- 无显式运行关系；本节点仅用于架构说明。"
    return "\n".join(rows)


def mermaidId(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9_]", "_", value)


def renderModuleGraph(module: dict) -> str:
    lines = ["flowchart TD"]
    moduleNode = mermaidId(module["id"])
    lines.append(f'    {moduleNode}["{module["title"]}"]')
    for relation in RELATIONSHIPS:
        if module["id"] not in {relation["source"], relation["target"]}:
            continue
        source = ENTITY_BY_ID[relation["source"]]
        target = ENTITY_BY_ID[relation["target"]]
        sourceNode = mermaidId(relation["source"])
        targetNode = mermaidId(relation["target"])
        label = f'{relation["type"]} · {relation["label"]}'.replace('"', "'")
        edge = "-.->" if relation["type"] in {"CALLBACK_TO", "SPECIAL_ACCESS"} else "-->"
        lines.append(f'    {sourceNode}["{source["title"]}"] {edge}|"{label}"| {targetNode}["{target["title"]}"]')
    return "\n".join(lines)


def renderApiTable(module: dict) -> str:
    if not module["apis"]:
        return (
            "本节点没有统一固定的 AUTOSAR API。任何项目/供应商符号都必须标记为 "
            "`Vendor Specific API`，本库不虚构名称。"
        )
    rows = [
        "| API | Classification | Caller | Callee | Engineering note |",
        "|---|---|---|---|---|",
    ]
    for entry in module["apis"]:
        values = [
            f"`{entry['symbol']}`",
            entry["classification"],
            entry["caller"],
            entry["callee"],
            entry["note"],
        ]
        rows.append("| " + " | ".join(value.replace("|", "\\|") for value in values) + " |")
    return "\n".join(rows)


def renderModule(module: dict) -> str:
    path = Path(module["path"])
    related = list(dict.fromkeys([*module["upper"], *module["lower"]]))
    sources = "\n".join(f"- [{source}]({source})" for source in module["sources"])
    return f"""{frontmatter(
        module["id"],
        module["title"],
        "module",
        module["layer"],
        module["aliases"],
        module["sources"],
        module["purpose"],
    )}

# {module["title"]}

> [!info] 版本基线
> 本页以 {BASELINE} 为事实基线。`comparison_release: R20-11` 表示允许做版本对比，未明确列出的内容不自动声明跨版本完全一致。

## AUTOSAR Layer

{module["layer"]}

## Purpose

{module["purpose"]}

## Architecture Relationships

{renderArchitectureRelationships(module["id"], path)}

## Upper Layer Dependency

{renderDependencies(module["upper"], path)}

## Lower Layer Dependency

{renderDependencies(module["lower"], path)}

## Configuration

{renderList(module["configuration"])}

## Initialization Flow

{renderSteps(module["initialization"])}

## Runtime Flow

{renderSteps(module["runtime"])}

## API Reference

{renderApiTable(module)}

API 分类规则见 [[API_CLASSIFICATION|API Classification]] ([API Classification]({os.path.relpath(Path("07_API_REFERENCE/API_CLASSIFICATION.md"), path.parent).replace(os.sep, "/")}))。

## Caller

{renderDependencies(module["upper"], path)}

## Callee

{renderDependencies(module["lower"], path)}

## Interrupt and Callback Flow

{renderSteps(module["callbackFlow"])}

> [!warning] Vendor boundary
> 本页不提供任何未在 AUTOSAR 规范中定义的固定 vendor/IRQ/register API 名。芯片 ISR、寄存器访问层和供应商扩展必须在项目节点中单独标为 `Vendor Specific API` 或 `MCAL Hardware Specific API`。

## Mermaid Graph

```mermaid
{renderModuleGraph(module)}
```

## Related Nodes

{renderDependencies(related, path)}

## Sources

{sources}
"""


def renderConcept(concept: dict) -> str:
    path = Path(concept["path"])
    relatedIds = [
        module["id"]
        for module in MODULES
        if concept["id"] in module["upper"] or concept["id"] in module["lower"]
    ]
    return f"""{frontmatter(
        concept["id"],
        concept["title"],
        "concept",
        concept["layer"],
        [concept["title"]],
        [SOURCES["classic"]],
        concept["summary"],
    )}

# {concept["title"]}

## Definition

{concept["summary"]}

## Connected Modules

{renderDependencies(relatedIds, path)}

## Boundary

- 上下层关系表示架构依赖，不表示每条运行路径都直接函数调用。
- 硬件资源的具体寄存器、IRQ 和 DMA 名称属于芯片/供应商实现。

## Source

- [AUTOSAR Classic Platform]({SOURCES["classic"]})
"""


def renderArchitecture() -> str:
    path = Path("00_Architecture/AUTOSAR_Classic_Architecture.md")
    return f"""{frontmatter(
        "architecture",
        "AUTOSAR Classic Architecture",
        "architecture",
        "All layers",
        ["AUTOSAR Architecture", "Classic Platform Architecture"],
        [SOURCES["classic"]],
        "AUTOSAR Classic 的 Application、RTE、BSW、CDD、MCAL 与 Hardware 分层关系。",
    )}

# AUTOSAR Classic Architecture

## Layer Model

AUTOSAR Classic 在最高层区分 {dualLink("application", path)}、{dualLink("rte", path)} 与 BSW。BSW 进一步由服务、ECU Abstraction 和 MCAL 构成；{dualLink("cdd", path)} 可跨越常规分层边界，但其资源所有权必须可审计。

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

- {dualLink("swc", path)}
- {dualLink("rte", path)}
- {dualLink("service-layer", path)}
- {dualLink("ecu-abstraction", path)}
- {dualLink("mcal-layer", path)}
- {dualLink("cdd", path)}
- {dualLink("hardware", path)}

## Source

- [AUTOSAR Classic Platform]({SOURCES["classic"]})
"""


def renderRelationshipTypes() -> str:
    return f"""{frontmatter(
        "relationship-types",
        "Relationship Types",
        "schema",
        "Knowledge graph",
        ["Graph Edge Types", "关系类型"],
        [SOURCES["classic"]],
        "本知识图谱使用的模块、API、数据流、初始化、回调和配置边类型。",
    )}

# Relationship Types

| Edge | Direction | Meaning | Example |
|---|---|---|---|
| `DEPENDS_ON` | upper -> lower | 静态模块依赖，必须指向具体模块或 Hardware | `Com -> PduR` |
| `SCHEDULES_OR_ACTIVATES` | scheduler -> runtime target | Task/Event 调度或激活 | `OS -> RTE` |
| `SPECIAL_ACCESS` | exceptional client -> driver/resource | 项目或厂商特定的例外访问 | `CDD -> Spi` |
| `EXPOSES` | module -> API | 模块定义或生成 API | `CanIf -> CanIf_Transmit` |
| `CALLS_OR_FLOWS_TO` | API/step -> API/step | 运行期调用或数据流 | `CanIf_Transmit -> Can_Write` |
| `INITIALIZES_BEFORE` | prerequisite -> dependent | 初始化先后约束 | `Fls -> Fee` |
| `CALLBACK_TO` | lower -> upper | 指示/确认/通知 | `Can -> CanIf` |
| `CONFIGURED_BY` | runtime node -> config | ECUC/ARXML 生成关系 | `RTE API -> port mapping` |

## Rules

- `DEPENDS_ON` 不等同于 C 函数直接调用。
- Application Software、Service Layer、ECU Abstraction Layer 和 Microcontroller Abstraction Layer 是架构分区，禁止作为普通 `DEPENDS_ON` 目标。
- `Hardware` 是物理资源终点，可以作为 MCAL Driver 和 CDD 例外访问的目标。
- CAN signal、CAN diagnostic、LIN、Ethernet 等并行链路必须使用 `profile` 与 `label` 区分。
- 接收路径必须使用下层到上层的 callback/indication 方向。
- Generated API pattern 必须保留占位符语义，不能冒充链接期固定函数。
- Vendor/MCAL hardware-specific 符号只有在项目证据存在时才能加入。
"""


def renderSchema() -> str:
    return f"""{frontmatter(
        "schema",
        "Knowledge Graph Schema",
        "schema",
        "Knowledge graph",
        ["Schema", "知识图谱 Schema"],
        [SOURCES["classic"]],
        "Obsidian、AI 检索与 Neo4j 导出的统一 schema。",
    )}

# Knowledge Graph Schema

## Markdown Node Contract

每页 frontmatter 至少包含：`id`、`title`、`type`、`layer`、`autosar_release`、`status`、`reviewed_on`、`aliases`、`tags`、`sources`、`summary`。

模块页固定包含：`AUTOSAR Layer`、`Purpose`、`Upper Layer Dependency`、`Lower Layer Dependency`、`Configuration`、`Initialization Flow`、`Runtime Flow`、`API Reference`、`Caller`、`Callee`、`Mermaid Graph`。

## Link Contract

- Obsidian internal link（带 alias）供 Graph View 解析。
- 紧随其后的相对 Markdown link 供 GitHub、通用 Markdown 和 AI Agent 跟随。
- 文件名在 vault 内保持唯一，避免 Obsidian shortest-path 歧义。

## Machine Export

- `11_GRAPH_EXPORT/nodes.csv`：Neo4j `:ID`、name、type、layer、release、classification、source。
- `11_GRAPH_EXPORT/edges.csv`：`:START_ID`、`:END_ID`、`:TYPE`、label、profile、description、evidence、release。
- `11_GRAPH_EXPORT/import.cypher`：不依赖 APOC 的通用导入示例。

## Version Policy

事实基线是 `R22-11`。`R20-11` 仅作为对比 release 字段；没有显式差异证据时，不声明两个版本完全一致。
"""


def renderApiClassification() -> str:
    return f"""{frontmatter(
        "api-classification",
        "API Classification",
        "reference",
        "All layers",
        ["API 分类"],
        list(SOURCES.values()),
        "区分固定标准 API、AUTOSAR 生成 API、配置回调、Vendor API 与 MCAL hardware-specific API。",
    )}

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
"""


CALL_CHAIN_META = {
    "can_tx": {
        "title": "CAN Transmit Call Graph",
        "path": "08_CALL_GRAPH/CAN_TX.md",
        "summary": "从 SWC 写信号到 CAN Controller 发帧请求的标准调用方向。",
        "modules": ["swc", "rte", "com", "pdur", "canif", "can"],
    },
    "can_rx": {
        "title": "CAN Receive Call Graph",
        "path": "08_CALL_GRAPH/CAN_RX.md",
        "summary": "从 CAN 接收事件到 SWC Runnable 读取信号的 callback 与数据流。",
        "modules": ["can", "canif", "pdur", "com", "rte", "swc"],
    },
    "diagnostic_rx": {
        "title": "Diagnostic Request Call Graph",
        "path": "08_CALL_GRAPH/DIAGNOSTIC.md",
        "summary": "Tester 请求进入 Dcm 的接收和服务分发路径。",
        "modules": ["can", "canif", "cantp", "pdur", "dcm", "dem", "swc"],
    },
    "memory_write": {
        "title": "Memory Write Call Graph",
        "path": "08_CALL_GRAPH/MEMORY.md",
        "summary": "NvM block 写请求经 MemIf、Fee、Fls 到 Flash 的异步路径。",
        "modules": ["nvm", "memif", "fee", "fls"],
    },
    "spi_async": {
        "title": "SWC to SPI Call Graph",
        "path": "08_CALL_GRAPH/SPI_ACCESS.md",
        "summary": "SWC 经 RTE 和 ECU Abstraction 使用 SPI 异步序列的推荐路径。",
        "modules": ["swc", "rte", "ecu-abstraction", "spi"],
    },
}


def renderChainMermaid(steps: list[str]) -> str:
    lines = ["flowchart TD"]
    for index, step in enumerate(steps):
        lines.append(f'    N{index}["{step.replace(chr(34), chr(39))}"]')
        if index:
            lines.append(f"    N{index - 1} --> N{index}")
    return "\n".join(lines)


def renderCallChain(chainId: str) -> str:
    meta = CALL_CHAIN_META[chainId]
    path = Path(meta["path"])
    steps = CALL_CHAINS[chainId]
    chainSources = list(
        dict.fromkeys(
            source
            for moduleId in meta["modules"]
            for source in ENTITY_BY_ID[moduleId].get("sources", [SOURCES["classic"]])
        )
    )
    moduleLinks = "\n".join(f"- {dualLink(moduleId, path)}" for moduleId in meta["modules"])
    correction = ""
    if chainId == "can_rx":
        correction = """
## Normative Correction

- `CanIf_RxIndication()` 是 Can Driver 调用的标准 CanIf callback。
- PduR 的相邻模块入口按配置生成，CAN IF 路径使用 `PduR_CanIfRxIndication()`，不是泛化的 `PduR_RxIndication()`。
- `Com_RxIndication()` 更新 COM I-PDU/Signal 状态；RTE/OS 激活 Runnable 后，由 Runnable 调用 `Rte_Read_<port>_<data>()`。数据返回方向是 buffer -> SWC，函数 caller 方向是 SWC -> RTE；接收链不应画成固定的 `Com -> Rte_Write -> SWC`。
"""
    if chainId == "diagnostic_rx":
        correction = """
## Transport Boundary

`StartOfReception/CopyRxData/TpRxIndication` 属于 TP 接收契约。CanIf 先把 N-PDU 交给 CanTp，CanTp 再通过生成的 `PduR_CanTp*` buffer/callback 接口进入 Dcm；不能把 CanIf 直接画成 Dcm caller。`CanTp_MainFunction()` 并行维护协议计时与状态机，但不是每次 `RxIndication` 到 buffer callback 之间必经的固定同步调用。
"""
    if chainId == "spi_async":
        correction = """
## Layering Rule

普通 Application SWC 不应直接调用 MCAL `Spi_*`。推荐经 RTE Client-Server 端口调用 IoHwAb/ECU Abstraction 服务；只有明确设计并受控的 CDD 才可能跨层访问 Spi。
"""
    return f"""{frontmatter(
        f"call-graph-{chainId}",
        meta["title"],
        "call-graph",
        "Cross-layer",
        [meta["title"]],
        chainSources,
        meta["summary"],
    )}

# {meta["title"]}

## Ordered Chain

{renderSteps(steps)}

## Mermaid Graph

```mermaid
{renderChainMermaid(steps)}
```
{correction}
## Participating Modules

{moduleLinks}

## Interpretation

- `call`、`callback`、`data buffer` 和 `hardware event` 是不同边类型，详见 [[Relationship_Types|Relationship Types]] ([Relationship Types](../00_Architecture/Relationship_Types.md))。
- 生成 API 的最终符号必须从目标 ECU 的生成代码确认。
"""


def renderApiTablePage() -> str:
    rows = [
        "| API | Module | Classification | Caller | Callee | Release | Note |",
        "|---|---|---|---|---|---|---|",
    ]
    for module in sorted(MODULES, key=lambda item: item["id"]):
        for entry in module["apis"]:
            values = [
                f"`{entry['symbol']}`",
                module["title"],
                entry["classification"],
                entry["caller"],
                entry["callee"],
                "R22-11",
                entry["note"],
            ]
            rows.append("| " + " | ".join(value.replace("|", "\\|") for value in values) + " |")
    return f"""{frontmatter(
        "api-table",
        "AUTOSAR API Table",
        "reference",
        "All layers",
        ["API_TABLE", "API Database"],
        list(SOURCES.values()),
        "知识库中已收录标准 API、生成 API pattern 和配置 callback 的调用数据库。",
    )}

# AUTOSAR API Table

> [!warning] Reading rule
> 带 `<...>` 的符号是生成/配置 pattern，不是可直接链接的固定函数名。所有固定标准符号已从 R22-11 官方 SWS 文本抽取结果中核对。

{chr(10).join(rows)}
"""


def renderSources() -> str:
    titleByKey = {
        "classic": "AUTOSAR Classic Platform",
        "rte": "Specification of RTE Software",
        "com": "Specification of Communication",
        "pdur": "Specification of PDU Router",
        "canif": "Specification of CAN Interface",
        "cantp": "Specification of CAN Transport Layer",
        "linif": "Specification of LIN Interface",
        "lin": "Specification of LIN Driver",
        "ethif": "Specification of Ethernet Interface",
        "soad": "Specification of Socket Adaptor",
        "tcpip": "Specification of TCP/IP Stack",
        "eth": "Specification of Ethernet Driver",
        "dcm": "Specification of Diagnostic Communication Manager",
        "dem": "Specification of Diagnostic Event Manager",
        "nvm": "Specification of NVRAM Manager",
        "memif": "Specification of Memory Abstraction Interface",
        "fee": "Specification of Flash EEPROM Emulation",
        "fls": "Specification of Flash Driver",
        "os": "Specification of Operating System",
        "can": "Specification of CAN Driver",
        "dio": "Specification of DIO Driver",
        "port": "Specification of Port Driver",
        "spi": "Specification of SPI Handler/Driver",
        "adc": "Specification of ADC Driver",
        "pwm": "Specification of PWM Driver",
        "mcu": "Specification of MCU Driver",
        "gpt": "Specification of GPT Driver",
    }
    officialRows = ["| Key | Official source | Baseline | Verification |", "|---|---|---|---|"]
    for key, source in SOURCES.items():
        officialRows.append(
            f"| `{key}` | [{titleByKey[key]}]({source}) | R22-11 | API symbols/dependencies reviewed {REVIEW_DATE} |"
        )
    return f"""{frontmatter(
        "sources",
        "Source Ledger",
        "source-ledger",
        "Knowledge graph",
        ["Sources", "来源台账"],
        list(SOURCES.values()),
        "AUTOSAR 官方规范与社区 vault 模板来源台账。",
    )}

# Source Ledger

## Official AUTOSAR Sources

{chr(10).join(officialRows)}

## Community Structure References

- [Ar9av/obsidian-wiki](https://github.com/Ar9av/obsidian-wiki)（MIT）：借鉴 required frontmatter、目录 index、manifest 与 wikilink 图连接思想。
- [nvk/llm-wiki](https://github.com/nvk/llm-wiki)（MIT）：借鉴 Obsidian wikilink + 标准相对 Markdown link 的 dual-link 可移植模式。

没有复制社区仓库的业务内容或代码；AUTOSAR 技术内容来自上表官方规范。本库是工程导航与关系摘要，不替代 AUTOSAR 规范，也不附带/再分发官方 PDF。

## Copyright Boundary

AUTOSAR 官方文件受其网站条款和文件内版权声明约束。本库只保存自编摘要、API 符号和来源 URL；商业使用须自行确认 AUTOSAR 许可要求。
"""


def standalonePage(
    pageId: str,
    title: str,
    pageType: str,
    layer: str,
    summary: str,
    body: str,
    sources: list[str] | None = None,
) -> str:
    sourceList = sources or [SOURCES["classic"]]
    return f"""{frontmatter(
        pageId,
        title,
        pageType,
        layer,
        [title],
        sourceList,
        summary,
    )}

# {title}

{body.strip()}
"""


RUNTIME_PAGES = {
    "09_RUNTIME_FLOW/ECU_STARTUP.md": standalonePage(
        "runtime-ecu-startup",
        "ECU Startup Flow",
        "runtime-flow",
        "Cross-layer",
        "从 Reset 到 RTE/SWC 可运行状态的依赖化启动流程。",
        f"""
## Canonical Phases

1. Reset vector 与 startup code 建立 core、stack、data/bss 和最小 safety 环境。
2. {dualLink("mcu", Path("09_RUNTIME_FLOW/ECU_STARTUP.md"))} 完成 RAM、clock 和 PLL。
3. {dualLink("port", Path("09_RUNTIME_FLOW/ECU_STARTUP.md"))} 完成 pin mux，随后初始化 Can/Spi/Adc/Pwm/Gpt/Fls 等依赖驱动。
4. 启动 {dualLink("os", Path("09_RUNTIME_FLOW/ECU_STARTUP.md"))}；StartupHook/EcuM 集成点执行后续 BSW 初始化。
5. 初始化 ECU Abstraction、Communication/Diagnostic/Memory Services。
6. NvM_ReadAll/Dem 恢复等异步启动作业达到项目定义的就绪条件。
7. {dualLink("rte", Path("09_RUNTIME_FLOW/ECU_STARTUP.md"))} 进入 started 状态并触发 InitEvent Runnable。

> [!warning] Integration-specific order
> AUTOSAR 不用一条对所有 ECU 都相同的 C 函数串规定完整启动顺序。`StartOS()`、EcuM startup phase、BswM action list 和 `Rte_Start()` 的具体相对位置必须以目标 ECU 配置与供应商集成手册为准。

## Mermaid Graph

```mermaid
flowchart TD
    RESET["Reset"] --> STARTUP["Startup code"]
    STARTUP --> MCU["Mcu Init / RAM / Clock / PLL"]
    MCU --> PORT["Port Init"]
    PORT --> MCAL["Dependent MCAL Init"]
    MCAL --> OS["StartOS / startup phase"]
    OS --> BSW["ECU Abstraction and BSW Services"]
    BSW --> READY["Async readiness conditions"]
    READY --> RTE["Rte_Start"]
    RTE --> SWC["InitEvent / Runnable"]
```
""",
        [SOURCES["classic"], SOURCES["mcu"], SOURCES["os"], SOURCES["rte"]],
    ),
    "09_RUNTIME_FLOW/OS_TASK_RUNTIME.md": standalonePage(
        "runtime-os-task",
        "OS Task and Runnable Runtime",
        "runtime-flow",
        "OS/RTE",
        "OS counter、alarm、event、task 与 Runnable 的运行期关系。",
        """
## Runtime Task

1. Hardware timer 或其他时间源推进 OS Counter。
2. Alarm/ScheduleTable 激活 Task 或设置 Event。
3. Task 进入生成的 RTE dispatcher。
4. RTE 根据 TimingEvent/DataReceivedEvent/OperationInvokedEvent 调用 Runnable。
5. Runnable 使用显式或隐式 RTE API 读写数据。
6. Runnable 返回；RTE/Task 完成资源和调度边界处理。

## Timing Dependencies

- Task period 不是 signal timeout；COM deadline monitoring、Runnable period 和 bus cycle 必须分别建模。
- ISR 到 Task 的跨上下文数据必须使用 RTE/OS/SchM 允许的同步机制。
- Runnable 最坏执行时间、Task priority 和 resource ceiling 共同决定 deadline。

```mermaid
sequenceDiagram
    participant Timer as HW Timer
    participant OS
    participant Task
    participant RTE
    participant SWC
    Timer->>OS: Counter tick / ISR
    OS->>Task: ActivateTask or SetEvent
    Task->>RTE: Generated dispatcher
    RTE->>SWC: Runnable()
    SWC->>RTE: Rte_Read/Rte_Write/Rte_Call
    SWC-->>RTE: return
    RTE-->>Task: return
```
""",
        [SOURCES["os"], SOURCES["rte"]],
    ),
    "09_RUNTIME_FLOW/INTERRUPT_CALLBACK.md": standalonePage(
        "runtime-interrupt-callback",
        "Interrupt and Callback Flow",
        "runtime-flow",
        "MCAL to Application",
        "区分硬件 ISR、MCAL 标准 callback、BSW indication 与 SWC Runnable。",
        """
## Boundary Rules

| Boundary | Standardized part | Hardware/vendor part |
|---|---|---|
| Hardware -> MCAL | 行为和上行通知契约 | vector、ISR 名称、register clear sequence |
| MCAL -> Interface | 如 `CanIf_RxIndication` | ISR 到 callback 的具体实现 |
| Interface -> Service | 如生成的 `PduR_CanIfRxIndication` | 零成本路由代码形态 |
| Service -> RTE/SWC | RTE event/data semantics | Task 映射和优化实现 |

## Safety Checks

- ISR 内只调用规范允许的 API，禁止未界定的阻塞调用。
- callback 必须明确执行上下文、重入性、数据生命周期和最大执行时间。
- polling 与 interrupt mode 只能按 ECUC 配置解释，不能仅从 API 名猜测。
- DMA completion 仍需通过受控 callback/event 路径交付上层。
""",
        [SOURCES["can"], SOURCES["spi"], SOURCES["rte"]],
    ),
}


USE_CASE_PAGES = {
    "10_USE_CASE/CAN_TO_CLUSTER.md": standalonePage(
        "use-case-can-to-cluster",
        "CAN Signal to Instrument Cluster Display",
        "use-case",
        "Cross-layer",
        "一个 CAN 信号从总线到仪表显示的工程链路。",
        """
## Answer

CAN Bus -> CAN Controller -> CAN Driver -> CanIf -> PduR -> Com -> RTE -> Cluster SWC Runnable -> display state/render pipeline。

## Detailed Flow

1. CAN Controller 收帧并产生 RX interrupt，或由 `Can_MainFunction_Read()` 轮询检出。
2. Can Driver 构造 `Can_HwType`/`PduInfoType` 并调用 `CanIf_RxIndication()`。
3. CanIf 完成 HRH、CAN ID 和 Rx L-PDU 匹配，调用生成的 `PduR_CanIfRxIndication()`。
4. PduR 按 route destination 调用 `Com_RxIndication()`。
5. Com 解包 signal、执行 update-bit/filter/invalid/timeout 处理并更新 signal buffer。
6. DataReceivedEvent 或周期 Task 激活 Cluster SWC Runnable。
7. Runnable 用 `Rte_Read_<port>_<data>()` 读取；RTE 映射到底层 `Com_ReceiveSignal()` 或优化缓冲区。
8. SWC 处理 validity、timeout、power mode、竞争规则后更新显示状态。

## Engineering Checks

- 同时审计总线 cycle、Com timeout、RTE event、Task period 和 display refresh period。
- timeout/invalid value 与“信号未更新”不是同一状态。
- 仪表显示还可能受 power mode、animation、telltale priority 和 diagnostic override 影响。
""",
        [SOURCES["can"], SOURCES["canif"], SOURCES["pdur"], SOURCES["com"], SOURCES["rte"]],
    ),
    "10_USE_CASE/IMPACT_CAN_WRITE.md": standalonePage(
        "use-case-impact-can-write",
        "Impact Analysis for Can_Write",
        "use-case",
        "Cross-layer",
        "修改 Can_Write 时需要审计的上游、下游、回调、配置和实时性影响。",
        """
## Direct Impact

- Caller：`CanIf_Transmit()`。
- Hardware：HTH/mailbox selection、CAN ID、DLC、data copy、controller state、busy handling。
- Return contract：`E_OK/E_NOT_OK` 与错误报告必须保持规范语义。
- Completion contract：成功接受不等于发送完成；完成由 `CanIf_TxConfirmation()` 路径上报。

## Transitive Impact

- 上游：PduR、Com、RTE、所有发送 SWC。
- 状态管理：controller mode、Bus-Off recovery、PDU mode。
- 配置：CanHardwareObject/HTH、controller、FD/XL payload、polling/interrupt mode。
- 并发：多 core、ISR/Task 竞争、interrupt disable nesting、mailbox ownership。
- 性能：critical section、copy length、queue/backpressure 和 bus load。

## Required Regression Evidence

1. 单元测试：参数、controller 状态、busy、非法 HTH/DLC、CAN FD 边界。
2. 集成测试：`CanIf_Transmit -> Can_Write -> CanIf_TxConfirmation`。
3. 总线抓包：CAN ID/DLC/data/周期和失败恢复。
4. Stress：高负载、Bus-Off、并发发送、mailbox exhaustion。
5. Timing：ISR latency、critical section 和 task jitter。
""",
        [SOURCES["can"], SOURCES["canif"], SOURCES["pdur"], SOURCES["com"]],
    ),
    "10_USE_CASE/DTC_LIFECYCLE.md": standalonePage(
        "use-case-dtc-lifecycle",
        "DTC Generation and Persistence",
        "use-case",
        "Diagnostic/Memory",
        "DTC 从 monitor 失败到事件内存持久化和 tester 查询的生命周期。",
        """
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
""",
        [SOURCES["dem"], SOURCES["dcm"], SOURCES["nvm"], SOURCES["memif"], SOURCES["fee"], SOURCES["fls"]],
    ),
    "10_USE_CASE/SWC_TO_SPI.md": standalonePage(
        "use-case-swc-to-spi",
        "SWC Access to SPI",
        "use-case",
        "Application to MCAL",
        "SWC 经受控抽象访问底层 SPI 的推荐架构。",
        """
## Recommended Path

SWC -> generated `Rte_Call_<port>_<operation>()` -> project/vendor IoHwAb service -> `Spi_SetupEB()`/`Spi_AsyncTransmit()` -> SPI hardware -> configured notification -> IoHwAb -> RTE/SWC。

## Why Not Direct

- Application SWC 的可移植性要求其不持有 MCAL channel/job/sequence ID。
- ECU Abstraction 负责 device ownership、chip-select、buffer lifetime、timeout 和 error translation。
- CDD 只有在特殊时序/硬件约束下才可跨层，并需记录资源所有权。

## Async Lifecycle

1. SWC 发起 client-server request。
2. Service 校验状态与 buffer，调用 `Spi_SetupEB()`。
3. `Spi_AsyncTransmit()` 启动 sequence。
4. IRQ 或 `Spi_MainFunction_Handling()` 推进 job。
5. configured sequence notification 更新 service 状态。
6. 通过 RTE result/event 将完成状态返回 SWC。
""",
        [SOURCES["rte"], SOURCES["spi"], SOURCES["classic"]],
    ),
    "10_USE_CASE/MCAL_STARTUP.md": standalonePage(
        "use-case-mcal-startup",
        "MCAL Initialization During ECU Startup",
        "use-case",
        "Startup/MCAL",
        "启动过程中 MCAL 初始化的依赖顺序和验证点。",
        """
## Dependency-oriented Sequence

1. Startup code 建立 MCU 最小运行环境。
2. `Mcu_Init()` -> `Mcu_InitRamSection()` -> `Mcu_InitClock()` -> `Mcu_DistributePllClock()`。
3. `Port_Init()` 配置 CAN/SPI/ADC/PWM/GPT 等引脚复用。
4. 初始化独立 MCAL：Can、Spi、Adc、Pwm、Gpt、Fls 等。
5. 初始化其上 ECU Abstraction：CanIf、Fee、IoHwAb/device abstraction。
6. 初始化 Services：PduR、Com、Dcm、Dem、NvM 等，顺序按依赖和供应商集成配置。
7. RTE/OS 调度进入应用可运行状态。

## Validation Points

- clock frequency 与 baud/timer 配置一致。
- pin mux 在 driver 启动前完成，且无 CDD/MCAL 资源冲突。
- controller mode 与 PDU mode 分阶段开放，避免过早收发。
- NvM/Dem 的异步恢复完成条件进入应用 readiness 设计。
- 真实顺序以 EcuM/BswM action list、生成代码和供应商 integration manual 为证据。
""",
        [SOURCES["mcu"], SOURCES["port"], SOURCES["classic"]],
    ),
}


def renderQuery() -> str:
    return f"""{frontmatter(
        "query-guide",
        "Query Guide",
        "query-guide",
        "Knowledge graph",
        ["QUERY", "查询指南"],
        list(SOURCES.values()),
        "用索引、wikilink、API 表和 CSV 图数据回答 AUTOSAR 工程问题。",
    )}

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
MATCH p=(source:Entity {{id: "module:swc"}})-[*1..8]->(target:Entity {{id: "module:can"}})
RETURN p
LIMIT 20;
```

```cypher
MATCH (api:Entity)-[r:RELATES_TO]->(next:Entity)
WHERE api.name = "Can_Write" OR next.name = "Can_Write"
RETURN api, r.kind, next;
```
"""


def renderRootReadme() -> str:
    return f"""{frontmatter(
        "readme",
        "AUTOSAR Engineering Brain",
        "index",
        "Knowledge graph",
        ["AUTOSAR Knowledge Graph", "Engineering Brain"],
        list(SOURCES.values()),
        "AUTOSAR Classic R22-11 工程知识图谱的入口和使用说明。",
    )}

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
"""


def renderGlobalIndex() -> str:
    groups: dict[str, list[dict]] = {}
    for module in sorted(MODULES, key=lambda item: item["path"]):
        folder = str(Path(module["path"]).parent)
        groups.setdefault(folder, []).append(module)
    sections = []
    current = Path("INDEX.md")
    for folder, modules in groups.items():
        links = "\n".join(f"- {dualLink(module['id'], current)} — {module['purpose']}" for module in modules)
        sections.append(f"## {folder}\n\n{links}")
    return f"""{frontmatter(
        "global-index",
        "Global Index",
        "index",
        "Knowledge graph",
        ["INDEX", "MOC"],
        list(SOURCES.values()),
        "按目录和层级组织的 AUTOSAR 知识图谱全局索引。",
    )}

# Global Index

- [[AUTOSAR_Classic_Architecture|AUTOSAR Classic Architecture]] ([Architecture](00_Architecture/AUTOSAR_Classic_Architecture.md))
- [[API_TABLE|AUTOSAR API Table]] ([API Table](07_API_REFERENCE/API_TABLE.md))
- [[QUERY|Query Guide]] ([Query Guide](QUERY.md))
- [[SOURCES|Source Ledger]] ([Sources](SOURCES.md))

{chr(10).join(sections)}
"""


def renderModuleTemplate() -> str:
    return """---
id: "autosar.cp.r22-11.<module>"
title: "<Module Name>"
type: "module"
layer: "<AUTOSAR Layer>"
autosar_release: "R22-11"
comparison_release: "R20-11"
status: "draft"
reviewed_on: "YYYY-MM-DD"
aliases:
  - "<Short Name>"
tags:
  - "autosar/classic"
  - "knowledge-graph/module"
sources:
  - "<official AUTOSAR URL>"
summary: "<one-sentence engineering summary>"
---

# <Module Name>

## AUTOSAR Layer

## Purpose

## Upper Layer Dependency

## Lower Layer Dependency

## Configuration

## Initialization Flow

## Runtime Flow

## API Reference

| API | Classification | Caller | Callee | Engineering note |
|---|---|---|---|---|

## Caller

## Callee

## Interrupt and Callback Flow

## Mermaid Graph

```mermaid
flowchart TD
```

## Related Nodes

## Sources
"""


def apiNodeId(moduleId: str, symbol: str) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "-", symbol.lower()).strip("-")
    digest = hashlib.sha1(f"{moduleId}:{symbol}".encode("utf-8")).hexdigest()[:8]
    return f"api:{moduleId}:{normalized}:{digest}"


def buildGraphRows() -> tuple[list[dict[str, str]], list[dict[str, str]]]:
    nodes: list[dict[str, str]] = []
    edges: list[dict[str, str]] = []
    apiBySymbol: dict[str, str] = {}

    for concept in CONCEPTS:
        nodes.append(
            {
                "id": f"concept:{concept['id']}",
                "name": concept["title"],
                "labels": "Entity;Concept",
                "type": "concept",
                "layer": concept["layer"],
                "release": "R22-11",
                "classification": "",
                "source": SOURCES["classic"],
            }
        )

    for module in MODULES:
        moduleNode = f"module:{module['id']}"
        nodes.append(
            {
                "id": moduleNode,
                "name": module["title"],
                "labels": "Entity;Module",
                "type": "module",
                "layer": module["layer"],
                "release": "R22-11",
                "classification": "",
                "source": module["sources"][0],
            }
        )
        for entry in module["apis"]:
            nodeId = apiNodeId(module["id"], entry["symbol"])
            apiBySymbol.setdefault(entry["symbol"], nodeId)
            nodes.append(
                {
                    "id": nodeId,
                    "name": entry["symbol"],
                    "labels": "Entity;API",
                    "type": "api",
                    "layer": module["layer"],
                    "release": "R22-11",
                    "classification": entry["classification"],
                    "source": module["sources"][0],
                }
            )
            edges.append(
                {
                    "source": moduleNode,
                    "target": nodeId,
                    "type": "EXPOSES",
                    "evidence": module["path"],
                    "release": "R22-11",
                    "label": "Module API",
                    "profile": "API ownership",
                    "description": "模块定义、配置生成或项目集成的 API。",
                }
            )

    moduleIds = {item["id"] for item in MODULES}
    conceptIds = {item["id"] for item in CONCEPTS}
    for relation in RELATIONSHIPS:
        sourcePrefix = "module" if relation["source"] in moduleIds else "concept"
        targetPrefix = "module" if relation["target"] in moduleIds else "concept"
        if relation["source"] not in moduleIds | conceptIds:
            raise ValueError(f"unknown relationship source: {relation['source']}")
        if relation["target"] not in moduleIds | conceptIds:
            raise ValueError(f"unknown relationship target: {relation['target']}")
        edges.append(
            {
                "source": f"{sourcePrefix}:{relation['source']}",
                "target": f"{targetPrefix}:{relation['target']}",
                "type": relation["type"],
                "evidence": relation["evidence"],
                "release": "R22-11",
                "label": relation["label"],
                "profile": relation["profile"],
                "description": relation["description"],
            }
        )

    flowNodeIds: dict[str, str] = {}
    for chainId, steps in CALL_CHAINS.items():
        previous: str | None = None
        for index, step in enumerate(steps):
            current = apiBySymbol.get(step)
            if current is None:
                current = flowNodeIds.get(step)
            if current is None:
                normalized = re.sub(r"[^a-z0-9]+", "-", step.lower()).strip("-")
                current = f"flow:{normalized}:{hashlib.sha1(step.encode('utf-8')).hexdigest()[:8]}"
                flowNodeIds[step] = current
                nodes.append(
                    {
                        "id": current,
                        "name": step,
                        "labels": "Entity;FlowStep",
                        "type": "flow-step",
                        "layer": "Cross-layer",
                        "release": "R22-11",
                        "classification": "",
                        "source": SOURCES["classic"],
                    }
                )
            if previous is not None:
                edges.append(
                    {
                        "source": previous,
                        "target": current,
                        "type": "CALLS_OR_FLOWS_TO",
                        "evidence": CALL_CHAIN_META[chainId]["path"],
                        "release": "R22-11",
                        "label": "Runtime call / data flow",
                        "profile": chainId,
                        "description": CALL_CHAIN_META[chainId]["summary"],
                    }
                )
            previous = current

    uniqueNodes = {node["id"]: node for node in nodes}
    uniqueEdges = {
        (
            edge["source"],
            edge["target"],
            edge["type"],
            edge["label"],
            edge["profile"],
        ): edge
        for edge in edges
    }
    return list(uniqueNodes.values()), list(uniqueEdges.values())


def writeGraphExport() -> None:
    nodes, edges = buildGraphRows()
    exportDir = ROOT / "11_GRAPH_EXPORT"
    exportDir.mkdir(parents=True, exist_ok=True)
    with (exportDir / "nodes.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(
            stream,
            lineterminator="\n",
            fieldnames=[
                "id:ID(Entity)",
                "name",
                ":LABEL",
                "type",
                "layer",
                "release",
                "classification",
                "source",
            ],
        )
        writer.writeheader()
        for node in sorted(nodes, key=lambda item: item["id"]):
            writer.writerow(
                {
                    "id:ID(Entity)": node["id"],
                    "name": node["name"],
                    ":LABEL": node["labels"],
                    "type": node["type"],
                    "layer": node["layer"],
                    "release": node["release"],
                    "classification": node["classification"],
                    "source": node["source"],
                }
            )
    with (exportDir / "edges.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(
            stream,
            lineterminator="\n",
            fieldnames=[
                ":START_ID(Entity)",
                ":END_ID(Entity)",
                ":TYPE",
                "label",
                "profile",
                "description",
                "evidence",
                "release",
            ],
        )
        writer.writeheader()
        for edge in sorted(edges, key=lambda item: (item["source"], item["target"], item["type"])):
            writer.writerow(
                {
                    ":START_ID(Entity)": edge["source"],
                    ":END_ID(Entity)": edge["target"],
                    ":TYPE": edge["type"],
                    "label": edge["label"],
                    "profile": edge["profile"],
                    "description": edge["description"],
                    "evidence": edge["evidence"],
                    "release": edge["release"],
                }
            )


def renderGraphExportReadme() -> str:
    return f"""{frontmatter(
        "graph-export",
        "Neo4j Graph Export",
        "export-guide",
        "Knowledge graph",
        ["Graph Export", "Neo4j Export"],
        [SOURCES["classic"]],
        "nodes.csv 和 edges.csv 的 Neo4j 导入说明。",
    )}

# Neo4j Graph Export

## Files

- `nodes.csv` 使用 `id:ID(Entity)` 和 `:LABEL`，包含 Module、API、Concept、FlowStep。
- `edges.csv` 使用 `:START_ID(Entity)`、`:END_ID(Entity)`、`:TYPE`，并保留 `label`、`profile`、`description` 与 evidence。
- CSV 编码为 UTF-8 with BOM，兼容 Excel；Neo4j 可直接识别 UTF-8。

## Full Import

```powershell
neo4j-admin database import full autosar `
    --nodes=nodes.csv `
    --relationships=edges.csv `
    --overwrite-destination=true
```

完整导入适合新数据库。生产数据库请先备份，并按 Neo4j 版本确认命令参数。

## Online Import

将 CSV 放入 Neo4j `import` 目录，然后执行 `import.cypher`。在线导入统一使用 `:Entity` 和 `:RELATES_TO`，原始关系类型保存在 `r.kind`；full import 会保留 CSV 的动态 relationship type。
"""


IMPORT_CYPHER = """// Import nodes first. Place CSV files in Neo4j's configured import directory.
LOAD CSV WITH HEADERS FROM 'file:///nodes.csv' AS row
MERGE (node:Entity {id: row.`id:ID(Entity)`})
SET node.name = row.name,
    node.type = row.type,
    node.layer = row.layer,
    node.release = row.release,
    node.classification = row.classification,
    node.source = row.source;

CREATE INDEX entity_id IF NOT EXISTS FOR (node:Entity) ON (node.id);

LOAD CSV WITH HEADERS FROM 'file:///edges.csv' AS row
MATCH (source:Entity {id: row.`:START_ID(Entity)`})
MATCH (target:Entity {id: row.`:END_ID(Entity)`})
MERGE (source)-[relation:RELATES_TO {kind: row.`:TYPE`, label: row.label, profile: row.profile}]->(target)
SET relation.description = row.description,
    relation.evidence = row.evidence,
    relation.release = row.release;
"""


def folderTitle(folder: Path) -> str:
    return folder.name.replace("_", " ") or "Vault"


def writeFolderIndexes() -> None:
    folders = sorted(
        path.relative_to(ROOT)
        for path in ROOT.rglob("*")
        if path.is_dir() and not any(part.startswith(".") for part in path.relative_to(ROOT).parts)
    )
    for folder in folders:
        if folder == Path("11_GRAPH_EXPORT"):
            continue
        pages = sorted(
            path
            for path in ROOT.joinpath(folder).glob("*.md")
            if path.name != "README.md"
        )
        relativeIndex = folder / "README.md"
        items = []
        for page in pages:
            relative = page.relative_to(ROOT)
            stem = relative.stem
            items.append(f"- [[{stem}|{stem.replace('_', ' ')}]] ([文件]({page.name}))")
        for child in sorted(path for path in ROOT.joinpath(folder).iterdir() if path.is_dir()):
            if child.name.startswith("."):
                continue
            items.append(f"- [{child.name}]({child.name}/README.md)")
        writeFile(
            relativeIndex,
            standalonePage(
                f"index-{str(folder).replace(os.sep, '-').lower()}",
                f"{folderTitle(folder)} Index",
                "index",
                "Knowledge graph",
                f"{folder} 目录索引。",
                "## Pages\n\n" + ("\n".join(items) if items else "- 暂无页面。"),
            ),
        )


def writeManifest() -> None:
    entries = []
    for path in sorted(ROOT.rglob("*")):
        if path.is_file() and path.name != ".manifest.json":
            content = path.read_bytes()
            entries.append(
                {
                    "path": str(path.relative_to(ROOT)).replace("\\", "/"),
                    "sha256": hashlib.sha256(content).hexdigest(),
                    "bytes": len(content),
                }
            )
    manifest = {
        "schema_version": "1.0.0",
        "autosar_baseline": "R22-11",
        "comparison_release": "R20-11",
        "generated_on": REVIEW_DATE,
        "files": entries,
    }
    (ROOT / ".manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    for module in MODULES:
        writeFile(module["path"], renderModule(module))
    for concept in CONCEPTS:
        writeFile(concept["path"], renderConcept(concept))

    writeFile("README.md", renderRootReadme())
    writeFile("INDEX.md", renderGlobalIndex())
    writeFile("QUERY.md", renderQuery())
    writeFile("SCHEMA.md", renderSchema())
    writeFile("SOURCES.md", renderSources())
    writeFile("00_Architecture/AUTOSAR_Classic_Architecture.md", renderArchitecture())
    writeFile("00_Architecture/Relationship_Types.md", renderRelationshipTypes())
    writeFile("07_API_REFERENCE/API_CLASSIFICATION.md", renderApiClassification())
    writeFile("07_API_REFERENCE/API_TABLE.md", renderApiTablePage())
    writeFile("_templates/Module.md", renderModuleTemplate())

    for chainId, meta in CALL_CHAIN_META.items():
        writeFile(meta["path"], renderCallChain(chainId))
    for path, content in RUNTIME_PAGES.items():
        writeFile(path, content)
    for path, content in USE_CASE_PAGES.items():
        writeFile(path, content)

    writeGraphExport()
    writeFile("11_GRAPH_EXPORT/README.md", renderGraphExportReadme())
    writeFile("11_GRAPH_EXPORT/import.cypher", IMPORT_CYPHER)
    writeFileIfMissing(
        ".obsidian/app.json",
        json.dumps({"alwaysUpdateLinks": True, "newLinkFormat": "shortest"}, indent=2),
    )
    writeFile(
        ".obsidian/graph.json",
        json.dumps(
            {
                "collapse-filter": False,
                "showTags": True,
                "showAttachments": False,
                "hideUnresolved": True,
                "showOrphans": False,
                "colorGroups": [
                    {"query": "path:01_SWC OR path:02_RTE", "color": {"a": 1, "rgb": 16753920}},
                    {"query": "path:03_BSW", "color": {"a": 1, "rgb": 3394815}},
                    {"query": "path:05_MCAL", "color": {"a": 1, "rgb": 16724787}},
                    {"query": "path:08_CALL_GRAPH OR path:09_RUNTIME_FLOW", "color": {"a": 1, "rgb": 65280}},
                ],
            },
            ensure_ascii=False,
            indent=2,
        ),
    )
    writeFolderIndexes()
    writeManifest()


if __name__ == "__main__":
    main()
