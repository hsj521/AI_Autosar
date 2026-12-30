"""Validate the interactive AUTOSAR graph viewer and its generated data."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


WORKSPACE = Path(__file__).resolve().parent.parent
VIEWER = WORKSPACE / "viewer"
DATA_FILE = VIEWER / "data" / "graph-data.json"
JS_DATA_FILE = VIEWER / "data" / "graph-data.js"
REQUIRED_FILES = [
    VIEWER / "index.html",
    VIEWER / "styles.css",
    VIEWER / "app.js",
    VIEWER / "atlas.js",
    VIEWER / "atlas.css",
    VIEWER / "README.md",
    VIEWER / "THIRD_PARTY_NOTICES.md",
    DATA_FILE,
    JS_DATA_FILE,
    VIEWER / "vendor" / "cytoscape.min.js",
    VIEWER / "vendor" / "LICENSE-cytoscape.txt",
]
REQUIRED_CONTROLS = [
    'id="atlas"',
    'id="openAtlas"',
    'id="inspector"',
    'id="stack"',
    'src="atlas.js"',
    'href="atlas.css"',
    'id="graph"',
    'id="orbitBackdrop"',
    'id="orbitSystem"',
    'id="searchInput"',
    'id="sourceInput"',
    'id="targetInput"',
    'id="detailsPanel"',
    'id="layoutSelect"',
    'id="findPathButton"',
    'id="clearPathButton"',
    'id="filterModules"',
    'id="filterApis"',
    'id="filterConcepts"',
    'id="filterFlows"',
    'id="filterDepends"',
    'id="filterSchedules"',
    'id="filterSpecial"',
    'id="filterCallbacks"',
    'id="filterExposes"',
    'id="filterFlowsTo"',
    'id="fitButton"',
    'id="fitSelectionButton"',
    'id="zoomValue"',
    'id="focusBar"',
    'id="exitFocusButton"',
    'id="apiDetailSelect"',
    'id="miniMap"',
    'id="tracePanel"',
    'id="tracePreviousButton"',
    'id="traceNextButton"',
    'id="hoverPreview"',
    'id="exportButton"',
    'id="fullscreenButton"',
]

EXPECTED_TYPES = {"module", "api", "concept", "flow-step"}
EXPECTED_EDGE_TYPES = {
    "DEPENDS_ON",
    "SCHEDULES_OR_ACTIVATES",
    "SPECIAL_ACCESS",
    "CALLBACK_TO",
    "EXPOSES",
    "CALLS_OR_FLOWS_TO",
}


def checkVendorFiles(errors: list[str]) -> None:
    """Verify Cytoscape.js vendor files are present and valid."""
    jsPath = VIEWER / "vendor" / "cytoscape.min.js"
    licPath = VIEWER / "vendor" / "LICENSE-cytoscape.txt"

    if not jsPath.is_file():
        errors.append("vendor/cytoscape.min.js missing")
        return
    size = jsPath.stat().st_size
    if size == 0:
        errors.append("vendor/cytoscape.min.js is empty")
    elif size < 100000:
        errors.append(f"vendor/cytoscape.min.js too small ({size} bytes), expected ~425 KB")
    content = jsPath.read_text(encoding="utf-8")
    if "Cytoscape" not in content and "cytoscape" not in content:
        errors.append("vendor/cytoscape.min.js does not contain Cytoscape.js content")

    if not licPath.is_file():
        errors.append("vendor/LICENSE-cytoscape.txt missing")
        return
    licSize = licPath.stat().st_size
    if licSize < 100:
        errors.append("vendor/LICENSE-cytoscape.txt too small to be a real license")
    licText = licPath.read_text(encoding="utf-8")
    if "MIT" not in licText and "Permission" not in licText:
        errors.append("vendor/LICENSE-cytoscape.txt may not be a valid license")


def checkDataFiles(errors: list[str]) -> tuple[int, int, int, int]:
    """Validate graph-data.json and graph-data.js content."""
    payload = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    nodes = payload.get("nodes", [])
    edges = payload.get("edges", [])
    meta = payload.get("meta", {})

    nodeIds = [node.get("id") for node in nodes]
    edgeIds = [edge.get("id") for edge in edges]
    dupNodes = len(nodeIds) - len(set(nodeIds))
    dupEdges = len(edgeIds) - len(set(edgeIds))
    if dupNodes:
        errors.append(f"{dupNodes} duplicate node IDs")
    if dupEdges:
        errors.append(f"{dupEdges} duplicate edge IDs")

    nodeIdSet = set(nodeIds)
    brokenRefs = []
    for edge in edges:
        if edge.get("source") not in nodeIdSet:
            brokenRefs.append(f"source {edge.get('id')}: {edge.get('source')}")
        if edge.get("target") not in nodeIdSet:
            brokenRefs.append(f"target {edge.get('id')}: {edge.get('target')}")
        for field in ("label", "profile", "description", "evidence"):
            if not str(edge.get(field, "")).strip():
                errors.append(f"edge {edge.get('id')}: missing {field}")
    if brokenRefs:
        errors.append(f"{len(brokenRefs)} broken edge reference(s): {brokenRefs[:5]}")

    actualTypes = {node.get("type") for node in nodes}
    missingTypes = EXPECTED_TYPES - actualTypes
    if missingTypes:
        errors.append(f"missing node types: {sorted(missingTypes)}")

    actualEdgeTypes = {edge.get("type") for edge in edges}
    missingEdgeTypes = EXPECTED_EDGE_TYPES - actualEdgeTypes
    if missingEdgeTypes:
        errors.append(f"missing edge types: {sorted(missingEdgeTypes)}")

    relationKeys = {
        (edge.get("source"), edge.get("target"), edge.get("type"))
        for edge in edges
    }
    architecturePartitions = {
        "concept:application",
        "concept:service-layer",
        "concept:ecu-abstraction",
        "concept:mcal-layer",
    }
    invalidLayerTargets = {
        (edge.get("source"), edge.get("target"), edge.get("type"))
        for edge in edges
        if edge.get("type") == "DEPENDS_ON"
        and edge.get("target") in architecturePartitions
    }
    if invalidLayerTargets:
        errors.append(
            f"viewer DEPENDS_ON targets architecture partition: "
            f"{sorted(invalidLayerTargets)}"
        )

    forbidden = {
        ("module:com", "module:cantp", "DEPENDS_ON"),
        ("module:nvm", "module:pdur", "DEPENDS_ON"),
        ("module:memif", "module:linif", "DEPENDS_ON"),
        ("module:fee", "module:memif", "DEPENDS_ON"),
        ("module:dcm", "module:nvm", "DEPENDS_ON"),
        ("module:rte", "module:os", "DEPENDS_ON"),
    }
    presentForbidden = forbidden & relationKeys
    if presentForbidden:
        errors.append(f"forbidden viewer relationships: {sorted(presentForbidden)}")

    required = {
        ("module:swc", "module:rte", "DEPENDS_ON"),
        ("module:rte", "module:com", "DEPENDS_ON"),
        ("module:rte", "module:nvm", "DEPENDS_ON"),
        ("module:com", "module:pdur", "DEPENDS_ON"),
        ("module:dcm", "module:pdur", "DEPENDS_ON"),
        ("module:pdur", "module:canif", "DEPENDS_ON"),
        ("module:pdur", "module:cantp", "DEPENDS_ON"),
        ("module:cantp", "module:canif", "DEPENDS_ON"),
        ("module:canif", "module:can", "DEPENDS_ON"),
        ("module:can", "concept:hardware", "DEPENDS_ON"),
        ("module:pdur", "module:soad", "DEPENDS_ON"),
        ("module:soad", "module:tcpip", "DEPENDS_ON"),
        ("module:tcpip", "module:ethif", "DEPENDS_ON"),
        ("module:ethif", "module:eth", "DEPENDS_ON"),
        ("module:eth", "concept:hardware", "DEPENDS_ON"),
        ("module:pdur", "module:linif", "DEPENDS_ON"),
        ("module:linif", "module:lin", "DEPENDS_ON"),
        ("module:lin", "concept:hardware", "DEPENDS_ON"),
        ("module:rte", "module:iohwab", "DEPENDS_ON"),
        ("module:iohwab", "module:adc", "DEPENDS_ON"),
        ("module:iohwab", "module:dio", "DEPENDS_ON"),
        ("module:iohwab", "module:pwm", "DEPENDS_ON"),
        ("module:iohwab", "module:gpt", "DEPENDS_ON"),
        ("module:iohwab", "module:spi", "DEPENDS_ON"),
        ("module:iohwab", "module:port", "DEPENDS_ON"),
        ("module:adc", "concept:hardware", "DEPENDS_ON"),
        ("module:dio", "concept:hardware", "DEPENDS_ON"),
        ("module:pwm", "concept:hardware", "DEPENDS_ON"),
        ("module:gpt", "concept:hardware", "DEPENDS_ON"),
        ("module:spi", "concept:hardware", "DEPENDS_ON"),
        ("module:port", "concept:hardware", "DEPENDS_ON"),
        ("module:mcu", "concept:hardware", "DEPENDS_ON"),
        ("module:nvm", "module:memif", "DEPENDS_ON"),
        ("module:memif", "module:fee", "DEPENDS_ON"),
        ("module:fee", "module:fls", "DEPENDS_ON"),
        ("module:fls", "concept:hardware", "DEPENDS_ON"),
        ("module:dcm", "module:dem", "DEPENDS_ON"),
        ("module:dem", "module:nvm", "DEPENDS_ON"),
        ("module:os", "module:rte", "SCHEDULES_OR_ACTIVATES"),
        ("module:cdd", "module:spi", "SPECIAL_ACCESS"),
        ("module:cdd", "module:fls", "SPECIAL_ACCESS"),
        ("module:cdd", "concept:hardware", "SPECIAL_ACCESS"),
        ("module:can", "module:canif", "CALLBACK_TO"),
        ("module:lin", "module:linif", "CALLBACK_TO"),
        ("module:eth", "module:ethif", "CALLBACK_TO"),
        ("module:fls", "module:fee", "CALLBACK_TO"),
    }
    missingRequired = required - relationKeys
    if missingRequired:
        errors.append(f"required viewer relationships missing: {sorted(missingRequired)}")

    expectedMetadata = {
        ("module:pdur", "module:canif", "DEPENDS_ON"): ("IF route / signal I-PDU", "CAN signal"),
        ("module:pdur", "module:cantp", "DEPENDS_ON"): ("TP route / diagnostic N-SDU", "CAN diagnostic"),
        ("module:os", "module:rte", "SCHEDULES_OR_ACTIVATES"): ("Task / Event scheduling", "Runtime scheduling"),
        ("module:cdd", "module:spi", "SPECIAL_ACCESS"): ("CDD exceptional direct access", "Project/Vendor specific"),
        ("module:cdd", "module:fls", "SPECIAL_ACCESS"): ("CDD exceptional direct access", "Project/Vendor specific"),
        ("module:cdd", "concept:hardware", "SPECIAL_ACCESS"): ("CDD exceptional direct access", "Project/Vendor specific"),
    }
    edgeByKey = {
        (edge.get("source"), edge.get("target"), edge.get("type")): edge
        for edge in edges
    }
    for key, (label, profile) in expectedMetadata.items():
        edge = edgeByKey.get(key)
        if edge and (edge.get("label"), edge.get("profile")) != (label, profile):
            errors.append(
                f"viewer relationship metadata mismatch for {key}: "
                f"{edge.get('label')!r}, {edge.get('profile')!r}"
            )

    # metadata consistency
    if meta.get("nodeCount") != len(nodes):
        errors.append("meta.nodeCount mismatch")
    if meta.get("edgeCount") != len(edges):
        errors.append("meta.edgeCount mismatch")
    actualApiCount = sum(node.get("type") == "api" for node in nodes)
    if meta.get("apiCount") != actualApiCount:
        errors.append("meta.apiCount mismatch")

    # check document paths
    for node in nodes:
        doc = node.get("document", "")
        if doc and doc.startswith(".."):
            errors.append(f"node {node.get('id')}: document path may escape viewer/: {doc}")
        if doc:
            # check the referenced file exists
            fullPath = WORKSPACE / "AUTOSAR-Knowledge-Graph" / doc
            if not fullPath.is_file():
                errors.append(f"node {node.get('id')}: document file not found: {doc}")

    # verify graph-data.js
    jsContent = JS_DATA_FILE.read_text(encoding="utf-8")
    if "window.AUTOSAR_GRAPH" not in jsContent:
        errors.append("graph-data.js missing window.AUTOSAR_GRAPH")

    return (
        meta.get("nodeCount", 0),
        meta.get("edgeCount", 0),
        meta.get("moduleCount", 0),
        meta.get("apiCount", 0),
    )


def checkHtml(errors: list[str]) -> None:
    """Validate index.html for controls, external dependencies, etc."""
    html = (VIEWER / "index.html").read_text(encoding="utf-8")
    for control in REQUIRED_CONTROLS:
        if control not in html:
            errors.append(f"HTML control missing: {control}")

    # no external CDN references
    cdnPatterns = [
        r'https?://cdn\.',
        r'https?://unpkg\.com',
        r'https?://cdnjs\.',
        r'https?://js\.delivr\.net',
    ]
    for pattern in cdnPatterns:
        matches = re.findall(pattern, html)
        if matches:
            errors.append(f"HTML references external CDN: {matches}")

    # check script references
    if 'src="vendor/cytoscape.min.js"' not in html:
        errors.append("HTML missing local cytoscape.min.js script tag")
    if 'src="data/graph-data.js"' not in html:
        errors.append("HTML missing graph-data.js script tag")
    if 'src="app.js"' not in html:
        errors.append("HTML missing app.js script tag")
    if '<option value="circuit" selected>' not in html:
        errors.append("HTML missing default circuit layout option")
    for label in ("架构泳道", "关系星云", "调用瀑布", "影响波纹"):
        if label not in html:
            errors.append(f"HTML missing redesigned layout label: {label}")
    if '<meta name="theme-color" content="#090d14">' not in html:
        errors.append("HTML theme color must match the dark site background")

    # check no fetch() in app.js
    jsContent = (VIEWER / "app.js").read_text(encoding="utf-8")
    if re.search(r'\bfetch\s*\(', jsContent):
        errors.append("app.js may contain fetch() — breaks file:// mode")


def checkAppJs(errors: list[str]) -> None:
    """Validate app.js structure."""
    jsContent = (VIEWER / "app.js").read_text(encoding="utf-8")
    requiredFunctions = [
        "initializeGraph",
        "buildStyles",
        "calculateOrbitPositions",
        "calculateSemanticPositions",
        "getImpactLevel",
        "calculateImpactPositions",
        "getLayoutZoomFloor",
        "keepCanvasZoomGesture",
        "getAutomaticLayoutElements",
        "positionLayoutAnchors",
        "placeApiSatellites",
        "pointOnOrbit",
        "setLayoutPresentation",
        "updateForceLayoutLabels",
        "syncOrbitBackdrop",
        "runLayout",
        "setupEvents",
        "applyVisibility",
        "updateStats",
        "focusNode",
        "fitAll",
        "fitSelection",
        "fitElements",
        "restoreCamera",
        "getLOD",
        "applyLOD",
        "getLocalGraph",
        "enterFocusMode",
        "exitFocusMode",
        "drawMiniMap",
        "startTrace",
        "showTraceStep",
        "showHoverPreview",
        "expandModule",
        "collapseModule",
        "isPathEdgeEnabled",
        "getPathRoutePreference",
        "getPathEdgeCost",
        "findPathBFS",
        "findPath",
        "clearPath",
        "getEdgeCanvasLabel",
        "getEdgeLabelAnchor",
        "renderNodeDetails",
        "renderEdgeDetails",
        "buildSearchIndex",
        "exportPng",
        "toggleFullscreen",
        "escapeHtml",
    ]
    for func in requiredFunctions:
        if f"function {func}" not in jsContent:
            errors.append(f"app.js may lack function: {func}()")

    # ensure no hardcoded node/edge data
    if re.search(r'\b(nodes|edges)\s*[:=]\s*\[', jsContent):
        # OK if it's from the data loading, check for hardcoded counts
        if re.search(r'"[0-9]{3}\s+(nodes|edges)"', jsContent):
            pass
    # don't embed large arrays of nodes directly
    largeArrays = re.findall(r'\[[^\]]{500,}\]', jsContent)
    if largeArrays:
        errors.append("app.js may contain large embedded arrays — data should come from graph-data.js")
    if "'text-rotation': 'autorotate'" in jsContent:
        errors.append("architecture edge labels must remain horizontal for readability")
    if re.search(r"'shadow-(?:blur|color|opacity|offset-[xy])'", jsContent):
        errors.append("app.js uses unsupported Cytoscape shadow properties; use underlay instead")
    if re.search(r"\[type=[^\]]+\]:visible", jsContent):
        errors.append("app.js uses a Cytoscape type/:visible selector that emits runtime warnings")
    browserZoomBlock = re.search(
        r"function keepCanvasZoomGesture\(container\) \{(?P<body>.*?)"
        r"\n    \}\n\n    function getAutomaticLayoutElements",
        jsContent,
        re.DOTALL,
    )
    if not browserZoomBlock:
        errors.append("app.js browser zoom gesture handler could not be inspected")
    else:
        browserZoomBody = browserZoomBlock.group("body")
        ctrlCanvasPattern = re.compile(
            r"addEventListener\(\s*['\"]wheel['\"].*?"
            r"if\s*\(\s*evt\.ctrlKey\s*\)\s*\{\s*"
            r".*?evt\.preventDefault\(\)",
            re.DOTALL,
        )
        if not ctrlCanvasPattern.search(browserZoomBody):
            errors.append("Ctrl+wheel must prevent browser page zoom inside the graph canvas")
        if "capture: true" not in browserZoomBody or "passive: false" not in browserZoomBody:
            errors.append("Ctrl+wheel handler must run in non-passive capture phase")
        if "stopImmediatePropagation()" in browserZoomBody or "stopPropagation()" in browserZoomBody:
            errors.append("Ctrl+wheel handler must keep Cytoscape graph zoom handling intact")
    breadthfirstBlock = re.search(
        r"case 'breadthfirst':(?P<body>.*?)case 'concentric':",
        jsContent,
        re.DOTALL,
    )
    if not breadthfirstBlock or "animate: false" not in breadthfirstBlock.group("body"):
        errors.append("breadthfirst layout must avoid animated endpoint crossings")
    elif "fit: false" not in breadthfirstBlock.group("body"):
        errors.append("breadthfirst layout must defer viewport fitting to the layout-stop finalizer")
    if not re.search(
        r"layoutRun\.one\('layoutstop', function \(\) \{.*?"
        r"finalizeLayoutPresentation\(\);.*?\}\);\s*layoutRun\.run\(\);",
        jsContent,
        re.DOTALL,
    ):
        errors.append("layouts must finalize exactly once on layoutstop without a delayed second fit")
    if "setTimeout(finalizeLayoutPresentation" in jsContent or "settleDelay" in jsContent:
        errors.append("layouts must not schedule a delayed second viewport fit")
    for token in (
        "data(canvasLabel)",
        "edge.edge-label-focus",
        "source-text-offset",
        "node.orbit-planet",
        "node.orbit-core",
        "edge.orbit-edge",
        "node.atlas-planet",
        "edge.atlas-edge",
        "edge.semantic-edge",
        "edge.force-edge",
        "FORCE_LAYOUT_LABEL_LIMIT",
        "preferredProfiles",
        "edge.hierarchy-edge",
        "edge.impact-edge",
        "node-hover",
        "runLayout('circuit')",
        "calculateCircuitPositions",
        "edge.circuit-edge",
        "node.circuit-chip",
        "ZOOM_LOD",
        "ZOOM_LIMITS",
        "MOTION",
        "requestAnimationFrame",
        "getCameraObstructions",
        "getLayoutZoomFloor(layoutName)",
        "underlay-opacity",
        "edge.profile === 'I/O'",
        "nodeRepulsion: function () { return 360000; }",
        "edgeElasticity: function () { return 128; }",
        "forceNodeCount > 120 ? 48 : 560",
        "cy.stop()",
        "pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5)",
        "textureOnViewport: true",
        "spacingFactor: 1.35",
        "ringSizes",
        "ringCapacity = 8 + ringIndex * 4",
        "radius = 175 + ringIndex * 140",
        "#DCE5FF #7C9CFF #304A9A",
        "focusCallTree",
        "applyCallHierarchyStyles",
        "getCallTreeRoots",
        "ZOOM_LOD_BREADTHFIRST",
        "call-root",
        "call-depth-1",
        "call-primary-edge",
    ):
        if token not in jsContent:
            errors.append(f"app.js missing required presentation behavior: {token}")


def checkCss(errors: list[str]) -> None:
    """Validate styles.css presence and content."""
    cssFile = VIEWER / "styles.css"
    if not cssFile.is_file():
        errors.append("styles.css missing")
        return
    css = cssFile.read_text(encoding="utf-8")
    requiredVars = [
        "--bg-page: #070b12",
        "--bg-panel: rgba(18, 27, 44, .72)",
        "--text-primary: #f2f6ff",
        "--color-module: #6ea4ff",
        "--color-api: #4cd9c4",
    ]
    for var in requiredVars:
        if var not in css:
            errors.append(f"styles.css missing CSS variable: {var}")

    # responsive checks
    if "@media" not in css:
        errors.append("styles.css has no @media queries for responsive layout")
    if "prefers-reduced-motion" not in css:
        errors.append("styles.css missing prefers-reduced-motion support")
    if ".path-relation" not in css:
        errors.append("styles.css missing path relationship metadata styling")
    for selector in (
        ".orbit-backdrop",
        ".orbit-system",
        ".orbit-ring",
        ".graph-stage.orbit-mode",
        ".graph-stage.semantic-mode",
        ".graph-stage.cose-mode",
        ".graph-stage.breadthfirst-mode",
        ".graph-stage.concentric-mode",
    ):
        if selector not in css:
            errors.append(f"styles.css missing planetary layout styling: {selector}")
    for token in ("@keyframes orbit-breathe", "@keyframes orbit-core-pulse"):
        if token not in css:
            errors.append(f"styles.css missing restrained orbital motion: {token}")
    for token in (".camera-dock", ".mini-map-shell", ".focus-bar", ".trace-panel", ".hover-preview", "radial-gradient(ellipse 80% 54%"):
        if token not in css:
            errors.append(f"styles.css missing dark-site visual treatment: {token}")
    if "background-size: 24px 24px" in css:
        errors.append("styles.css must not restore the rejected graph-paper grid")


def main() -> int:
    errors: list[str] = []

    # file existence
    for path in REQUIRED_FILES:
        if not path.is_file():
            errors.append(f"missing viewer file: {path.relative_to(WORKSPACE)}")

    if errors:
        for error in errors:
            print(f"- {error}")
        return 1

    # vendor checks
    checkVendorFiles(errors)

    # data checks
    nodeCount, edgeCount, moduleCount, apiCount = checkDataFiles(errors)

    # HTML checks
    checkHtml(errors)

    # app.js checks
    checkAppJs(errors)

    # CSS checks
    checkCss(errors)

    if errors:
        print(f"FAILED: {len(errors)} viewer validation error(s)")
        for error in errors:
            print(f"- {error}")
        return 1

    print("PASS: AUTOSAR interactive viewer validation")
    print(f"- nodes: {nodeCount} (modules: {moduleCount}, APIs: {apiCount})")
    print(f"- edges: {edgeCount}")
    print(f"- vendor: Cytoscape.js verified")
    print(f"- HTML: all controls present, no external CDN")
    print(f"- app.js: all required functions present")
    print(f"- styles.css: responsive + accessible")
    return 0


if __name__ == "__main__":
    sys.exit(main())
