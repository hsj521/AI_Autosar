"""Validate the generated AUTOSAR knowledge graph without third-party packages."""

from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
from pathlib import Path

from knowledge_graph_model import CONCEPTS, MODULES


WORKSPACE = Path(__file__).resolve().parent.parent
ROOT = WORKSPACE / "AUTOSAR-Knowledge-Graph"
REQUIRED_FRONTMATTER = {
    "id",
    "title",
    "type",
    "layer",
    "autosar_release",
    "comparison_release",
    "status",
    "reviewed_on",
    "aliases",
    "tags",
    "sources",
    "summary",
}
REQUIRED_MODULE_HEADINGS = {
    "AUTOSAR Layer",
    "Purpose",
    "Upper Layer Dependency",
    "Lower Layer Dependency",
    "Configuration",
    "Initialization Flow",
    "Runtime Flow",
    "API Reference",
    "Caller",
    "Callee",
    "Mermaid Graph",
}


def parseFrontmatter(text: str) -> tuple[set[str], str]:
    if not text.startswith("---\n"):
        return set(), ""
    end = text.find("\n---\n", 4)
    if end < 0:
        return set(), ""
    block = text[4:end]
    keys = {
        match.group(1)
        for match in re.finditer(r"^([A-Za-z_][A-Za-z0-9_-]*):", block, re.MULTILINE)
    }
    typeMatch = re.search(r'^type:\s*["\']?([^"\'\n]+)', block, re.MULTILINE)
    return keys, typeMatch.group(1).strip() if typeMatch else ""


def validateMarkdown(errors: list[str]) -> tuple[int, int]:
    markdownFiles = sorted(ROOT.rglob("*.md"))
    stems: dict[str, list[Path]] = {}
    for path in markdownFiles:
        stems.setdefault(path.stem, []).append(path)
    duplicateStems = {stem: paths for stem, paths in stems.items() if len(paths) > 1 and stem != "README"}
    for stem, paths in duplicateStems.items():
        errors.append(f"duplicate Obsidian stem {stem}: {', '.join(str(path) for path in paths)}")

    wikiLinks = 0
    markdownLinks = 0
    for path in markdownFiles:
        relative = path.relative_to(ROOT)
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError as error:
            errors.append(f"UTF-8 decode failed: {relative}: {error}")
            continue
        if "�" in text or "浣犳槸" in text:
            errors.append(f"mojibake marker found: {relative}")
        if relative.parts[0] != "_templates":
            keys, pageType = parseFrontmatter(text)
            missing = REQUIRED_FRONTMATTER - keys
            if missing:
                errors.append(f"frontmatter keys missing in {relative}: {sorted(missing)}")
            if pageType == "module":
                headings = set(re.findall(r"^##\s+(.+?)\s*$", text, re.MULTILINE))
                missingHeadings = REQUIRED_MODULE_HEADINGS - headings
                if missingHeadings:
                    errors.append(f"module headings missing in {relative}: {sorted(missingHeadings)}")
        if text.count("```mermaid") > text.count("```"):
            errors.append(f"unclosed Mermaid fence: {relative}")

        for match in re.finditer(r"\[\[([^\]|#]+)", text):
            wikiLinks += 1
            target = match.group(1).strip()
            if target not in stems:
                errors.append(f"unresolved wikilink in {relative}: [[{target}]]")
        for match in re.finditer(r"\]\(([^)]+\.md)(?:#[^)]+)?\)", text):
            markdownLinks += 1
            targetText = match.group(1)
            if "://" in targetText:
                continue
            target = (path.parent / targetText).resolve()
            if not target.exists():
                errors.append(f"broken Markdown link in {relative}: {targetText}")
    return wikiLinks, markdownLinks


def validateModules(errors: list[str]) -> None:
    ids = [module["id"] for module in MODULES]
    if len(ids) != len(set(ids)):
        errors.append("duplicate module id in source model")
    knownIds = {entity["id"] for entity in [*MODULES, *CONCEPTS]}
    for module in MODULES:
        path = ROOT / module["path"]
        if not path.exists():
            errors.append(f"module page missing: {module['path']}")
        for dependency in [*module["upper"], *module["lower"]]:
            if dependency not in knownIds:
                errors.append(f"unknown dependency {dependency} in {module['id']}")


def readCsv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def validateGraphExport(errors: list[str]) -> tuple[int, int]:
    nodePath = ROOT / "11_GRAPH_EXPORT/nodes.csv"
    edgePath = ROOT / "11_GRAPH_EXPORT/edges.csv"
    if not nodePath.exists() or not edgePath.exists():
        errors.append("graph CSV export missing")
        return 0, 0
    nodes = readCsv(nodePath)
    edges = readCsv(edgePath)
    nodeIds = {row["id:ID(Entity)"] for row in nodes}
    if len(nodeIds) != len(nodes):
        errors.append("duplicate node id in nodes.csv")
    for row in edges:
        if row[":START_ID(Entity)"] not in nodeIds:
            errors.append(f"edge source missing: {row[':START_ID(Entity)']}")
        if row[":END_ID(Entity)"] not in nodeIds:
            errors.append(f"edge target missing: {row[':END_ID(Entity)']}")
        if not row[":TYPE"]:
            errors.append("empty relationship type in edges.csv")
    expectedModuleNodes = {f"module:{module['id']}" for module in MODULES}
    missingModules = expectedModuleNodes - nodeIds
    if missingModules:
        errors.append(f"module graph nodes missing: {sorted(missingModules)}")
    return len(nodes), len(edges)


def validateApiTable(errors: list[str]) -> int:
    text = (ROOT / "07_API_REFERENCE/API_TABLE.md").read_text(encoding="utf-8")
    expected = sum(len(module["apis"]) for module in MODULES)
    actual = len(re.findall(r"^\| `[^`]+` \|", text, re.MULTILINE))
    if actual != expected:
        errors.append(f"API table row count mismatch: expected {expected}, got {actual}")
    requiredSymbols = {
        "Com_SendSignal",
        "PduR_ComTransmit",
        "CanIf_Transmit",
        "Can_Write",
        "Dcm_StartOfReception",
        "Dem_SetEventStatus",
        "NvM_WriteBlock",
        "MemIf_Write",
        "Fee_Write",
        "Fls_Write",
    }
    for symbol in requiredSymbols:
        if f"`{symbol}`" not in text:
            errors.append(f"required API missing from API_TABLE.md: {symbol}")
    return actual


def validateQueries(errors: list[str]) -> None:
    text = (ROOT / "QUERY.md").read_text(encoding="utf-8")
    questions = [
        "一个 CAN 信号从总线到仪表显示经过哪些模块？",
        "修改 Can_Write 会影响哪些模块？",
        "一个 DTC 如何产生并保存？",
        "一个 SWC 如何调用底层 SPI？",
        "启动过程中 MCAL 如何初始化？",
    ]
    for question in questions:
        if question not in text:
            errors.append(f"required query missing: {question}")


def validateManifest(errors: list[str]) -> int:
    path = ROOT / ".manifest.json"
    if not path.exists():
        errors.append("manifest missing")
        return 0
    manifest = json.loads(path.read_text(encoding="utf-8"))
    for entry in manifest.get("files", []):
        target = ROOT / entry["path"]
        if not target.exists():
            errors.append(f"manifest target missing: {entry['path']}")
            continue
        digest = hashlib.sha256(target.read_bytes()).hexdigest()
        if digest != entry["sha256"]:
            errors.append(f"manifest hash mismatch: {entry['path']}")
    return len(manifest.get("files", []))


def main() -> int:
    if not ROOT.is_dir():
        print(f"ERROR: knowledge graph root not found: {ROOT}")
        return 1
    errors: list[str] = []
    validateModules(errors)
    wikiLinks, markdownLinks = validateMarkdown(errors)
    nodeCount, edgeCount = validateGraphExport(errors)
    apiCount = validateApiTable(errors)
    validateQueries(errors)
    manifestCount = validateManifest(errors)

    if errors:
        print(f"FAILED: {len(errors)} validation error(s)")
        for error in errors:
            print(f"- {error}")
        return 1
    print("PASS: AUTOSAR knowledge graph validation")
    print(f"- modules: {len(MODULES)}")
    print(f"- API rows: {apiCount}")
    print(f"- wikilinks: {wikiLinks}")
    print(f"- Markdown links: {markdownLinks}")
    print(f"- graph nodes: {nodeCount}")
    print(f"- graph edges: {edgeCount}")
    print(f"- manifest files: {manifestCount}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
