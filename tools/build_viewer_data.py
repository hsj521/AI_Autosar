"""Build browser-ready graph data for the interactive AUTOSAR viewer."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

from build_knowledge_graph import buildGraphRows
from knowledge_graph_model import CONCEPTS, MODULES


WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "viewer" / "data"


def edgeId(edge: dict[str, str]) -> str:
    identity = "|".join(
        [
            edge["source"],
            edge["target"],
            edge["type"],
            edge["label"],
            edge["profile"],
        ]
    )
    digest = hashlib.sha1(identity.encode("utf-8")).hexdigest()[:12]
    return f"edge:{digest}"


def buildPayload() -> dict:
    nodes, edges = buildGraphRows()
    documentById = {
        f"module:{item['id']}": item["path"]
        for item in MODULES
    }
    documentById.update(
        {
            f"concept:{item['id']}": item["path"]
            for item in CONCEPTS
        }
    )

    parentByApi: dict[str, str] = {}
    evidenceByNode: dict[str, str] = {}
    for edge in edges:
        if edge["type"] == "EXPOSES":
            parentByApi[edge["target"]] = edge["source"]
        evidenceByNode.setdefault(edge["source"], edge["evidence"])
        evidenceByNode.setdefault(edge["target"], edge["evidence"])

    viewerNodes = []
    for node in nodes:
        nodeId = node["id"]
        parentId = parentByApi.get(nodeId, "")
        document = documentById.get(nodeId, "")
        if not document and parentId:
            document = documentById.get(parentId, "")
        if not document:
            document = evidenceByNode.get(nodeId, "")
        viewerNodes.append(
            {
                **node,
                "document": document.replace("\\", "/"),
                "parentModule": parentId,
            }
        )

    viewerEdges = [
        {
            "id": edgeId(edge),
            **edge,
            "evidence": edge["evidence"].replace("\\", "/"),
        }
        for edge in edges
    ]

    viewerNodes.sort(key=lambda item: item["id"])
    viewerEdges.sort(key=lambda item: item["id"])
    return {
        "meta": {
            "title": "AUTOSAR Engineering Brain",
            "baseline": "AUTOSAR Classic Platform R22-11",
            "generatedOn": "2026-08-11",
            "nodeCount": len(viewerNodes),
            "edgeCount": len(viewerEdges),
            "moduleCount": sum(node["type"] == "module" for node in viewerNodes),
            "apiCount": sum(node["type"] == "api" for node in viewerNodes),
        },
        "nodes": viewerNodes,
        "edges": viewerEdges,
    }


def main() -> None:
    payload = buildPayload()
    serialized = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    pretty = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUTPUT_DIR / "graph-data.json").write_text(pretty, encoding="utf-8")
    (OUTPUT_DIR / "graph-data.js").write_text(
        f"window.AUTOSAR_GRAPH = {serialized};\n",
        encoding="utf-8",
    )
    print("PASS: AUTOSAR viewer data generated")
    print(f"- nodes: {payload['meta']['nodeCount']}")
    print(f"- edges: {payload['meta']['edgeCount']}")


if __name__ == "__main__":
    main()
