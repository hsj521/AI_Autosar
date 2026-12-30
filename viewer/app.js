/* ============================================================
   AUTOSAR Architecture Atlas — Interactive Knowledge Graph
   Cytoscape.js 3.34.0 驱动  |  data: window.AUTOSAR_GRAPH
   ============================================================ */

(function () {
    'use strict';

    /* ==========================================================
       Escape HTML (XSS 防护)
       ========================================================== */
    function escapeHtml(text) {
        if (!text) { return ''; }
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    /* ==========================================================
       Toast notification
       ========================================================== */
    var toastTimer = null;
    function showToast(msg, isError) {
        var el = document.getElementById('toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'toast';
            el.className = 'toast';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.className = 'toast visible' + (isError ? ' error' : '');
        if (toastTimer) { clearTimeout(toastTimer); }
        toastTimer = setTimeout(function () { el.classList.remove('visible'); }, 2200);
    }

    function setPanelOpen(panelId, shouldOpen) {
        var panel = document.getElementById(panelId);
        if (!panel) { return; }
        panel.classList.toggle('is-open', shouldOpen);
        panel.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
        if (shouldOpen) {
            panel.removeAttribute('inert');
        } else {
            panel.setAttribute('inert', '');
        }

        if (panelId === 'controlPanel') {
            var railButton = document.querySelector('[data-open-panel="controlPanel"]');
            if (railButton) { railButton.classList.toggle('is-active', shouldOpen); }
        }
        var stage = document.getElementById('graphStage');
        if (stage) {
            stage.classList.toggle(panelId === 'detailsPanel' ? 'details-open' : 'control-open', shouldOpen);
        }
        scheduleMiniMap();
    }

    function openDetailsPanel() {
        setPanelOpen('controlPanel', false);
        setPanelOpen('detailsPanel', true);
    }

    function closeDetailsPanel() {
        setPanelOpen('detailsPanel', false);
        if (cy) { cy.$(':selected').unselect(); }
        viewState.selectedNodeId = null;
        updateContextActions();
    }

    function bindDetailsClose() {
        var button = document.querySelector('#detailsPanel [data-close-details]');
        if (button) { button.addEventListener('click', closeDetailsPanel); }
    }

    /* ==========================================================
       Data access
       ========================================================== */
    var GRAPH_DATA = window.AUTOSAR_GRAPH;
    var allNodes = [];
    var allEdges = [];
    var nodeById = {};
    var apiByParent = {};       // parent module ID -> [api node ids]
    var expandedModules = {};   // moduleId -> bool
    var cy = null;
    var searchIndex = [];
    var selectedSearchIdx = -1;
    var FORCE_LAYOUT_LABEL_LIMIT = 5;
    var activeLayoutRun = null;
    var orbitBackdropFrame = null;
    var miniMapFrame = null;
    var viewportFrame = null;
    var resizeFrame = null;
    var cameraAnimation = null;
    var hoverTimer = null;
    var hintTimer = null;
    var traceTimers = [];

    var ZOOM_LOD = {
        overview: 0.45,
        architecture: 0.85,
        engineering: 1.5
    };
    /* 调用瀑布专用放宽阈值：全图缩放下仍保留调用细节 */
    var ZOOM_LOD_BREADTHFIRST = {
        overview: 0.30,
        architecture: 0.55,
        engineering: 1.0
    };
    var ZOOM_LIMITS = {
        min: 0.2,
        max: 2.5,
        step: 1.2
    };
    var MOTION = {
        instant: 80,
        fast: 150,
        normal: 250,
        camera: 320,
        slow: 450
    };
    var REDUCED_MOTION = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var viewState = {
        lod: null,
        selectedNodeId: null,
        focus: null,
        focusHistory: [],
        trace: null,
        apiDetail: 'hidden',
        cameraSnapshot: null
    };

    /* ==========================================================
       Initialize graph data from window.AUTOSAR_GRAPH
       ========================================================== */
    function loadData() {
        if (!GRAPH_DATA || !GRAPH_DATA.nodes || !GRAPH_DATA.edges) {
            throw new Error('window.AUTOSAR_GRAPH 未找到或数据格式不正确');
        }
        allNodes = GRAPH_DATA.nodes;
        allEdges = GRAPH_DATA.edges;

        nodeById = {};
        allNodes.forEach(function (n) { nodeById[n.id] = n; });

        var typeCount = { module: 0, api: 0, concept: 0, 'flow-step': 0 };
        allNodes.forEach(function (node) {
            typeCount[node.type] = (typeCount[node.type] || 0) + 1;
        });
        document.getElementById('moduleTypeCount').textContent = typeCount.module;
        document.getElementById('apiTypeCount').textContent = typeCount.api;
        document.getElementById('conceptTypeCount').textContent = typeCount.concept;
        document.getElementById('flowTypeCount').textContent = typeCount['flow-step'];
        document.getElementById('datasetSummary').textContent =
            GRAPH_DATA.meta.nodeCount + ' nodes · ' + GRAPH_DATA.meta.edgeCount + ' edges';

        // build parent->api index
        apiByParent = {};
        allEdges.forEach(function (e) {
            if (e.type === 'EXPOSES') {
                if (!apiByParent[e.source]) { apiByParent[e.source] = []; }
                apiByParent[e.source].push(e.target);
            }
        });

        // 初始显示模块与四个架构锚点，构成完整的静态架构骨架。
        allNodes.forEach(function (n) {
            if (n.type === 'module' || n.type === 'concept') {
                n._visible = true;
            } else {
                n._visible = false;
            }
        });
        expandedModules = {};
    }

    /* ==========================================================
       Build Cytoscape.js stylesheet
       ========================================================== */
    function buildStyles() {
        return [
            /* ---- module nodes ---- */
            {
                selector: 'node[type="module"]',
                style: {
                    'background-color': '#7C9CFF',
                    'label': 'data(name)',
                    'color': '#E8ECF4',
                    'font-size': '17px',
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'font-weight': 'bold',
                    'text-valign': 'bottom',
                    'text-halign': 'center',
                    'text-margin-y': 8,
                    'text-wrap': 'wrap',
                    'text-max-width': '150px',
                    'text-background-color': '#0A0E17',
                    'text-background-opacity': 0.96,
                    'text-background-padding': 5,
                    'text-border-color': '#263653',
                    'text-border-width': 1,
                    'text-border-opacity': 0.9,
                    'shape': 'ellipse',
                    'width': 52,
                    'height': 52,
                    'border-width': 5,
                    'border-color': '#0A0E17'
                }
            },
            /* ---- concept nodes ---- */
            {
                selector: 'node[type="concept"]',
                style: {
                    'background-color': '#FF9B7A',
                    'label': 'data(name)',
                    'color': '#E8ECF4',
                    'font-size': '14px',
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'font-weight': '600',
                    'text-valign': 'bottom',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-margin-y': 7,
                    'text-max-width': '145px',
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.94,
                    'text-background-padding': 4,
                    'shape': 'diamond',
                    'width': 38,
                    'height': 38,
                    'border-width': 4,
                    'border-color': '#0A0E17'
                }
            },
            /* ---- api nodes ---- */
            {
                selector: 'node[type="api"]',
                style: {
                    'background-color': '#70D6A3',
                    'label': 'data(name)',
                    'color': '#E8ECF4',
                    'font-size': '15px',
                    'font-family': '"JetBrains Mono","Cascadia Mono","Consolas",monospace',
                    'text-valign': 'bottom',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-margin-y': 5,
                    'text-max-width': '120px',
                    'text-background-color': '#0A0E17',
                    'text-background-opacity': 0.95,
                    'text-background-padding': 4,
                    'shape': 'ellipse',
                    'width': 18,
                    'height': 18,
                    'border-width': 3,
                    'border-color': '#0A0E17'
                }
            },
            /* ---- flow-step nodes ---- */
            {
                selector: 'node[type="flow-step"]',
                style: {
                    'background-color': '#FF9B7A',
                    'label': 'data(name)',
                    'color': '#E8ECF4',
                    'font-size': '12px',
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'text-valign': 'bottom',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-margin-y': 6,
                    'text-max-width': '95px',
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.94,
                    'shape': 'diamond',
                    'width': 24,
                    'height': 24,
                    'border-width': 3,
                    'border-color': '#0A0E17'
                }
            },
            /* ---- 五种布局共享的深空节点材质 ---- */
            {
                selector: 'node.atlas-planet[type="module"]',
                style: {
                    'background-fill': 'radial-gradient',
                    'background-gradient-stop-colors': '#DCE5FF #7C9CFF #304A9A',
                    'background-gradient-stop-positions': '0% 58% 100%',
                    'border-width': 4,
                    'border-color': '#DCE5FF',
                    'width': 70,
                    'height': 70,
                    'font-size': '20px',
                    'font-weight': 700,
                    'text-max-width': '210px',
                    'text-background-opacity': 0.98,
                    'text-background-padding': 5,
                    'text-border-color': '#26334A',
                    'text-border-width': 1,
                    'text-border-opacity': 1,
                    'underlay-color': '#7C9CFF',
                    'underlay-opacity': 0.18,
                    'underlay-padding': 10,
                    'underlay-shape': 'ellipse',
                    'transition-property': 'width height border-color underlay-opacity underlay-padding',
                    'transition-duration': '180ms'
                }
            },
            {
                selector: 'node.atlas-core',
                style: {
                    'background-fill': 'radial-gradient',
                    'background-gradient-stop-colors': '#FFE0D5 #FF9B7A #943D35',
                    'background-gradient-stop-positions': '0% 56% 100%',
                    'shape': 'ellipse',
                    'width': 88,
                    'height': 88,
                    'border-width': 6,
                    'border-color': '#FFE0D5',
                    'font-size': '16px',
                    'font-weight': 700,
                    'text-margin-y': 12,
                    'underlay-color': '#FF9B7A',
                    'underlay-opacity': 0.28,
                    'underlay-padding': 18,
                    'underlay-shape': 'ellipse'
                }
            },
            {
                selector: 'node.atlas-anchor',
                style: {
                    'background-opacity': 0.04,
                    'background-color': '#7C9CFF',
                    'shape': 'roundrectangle',
                    'width': 126,
                    'height': 30,
                    'border-width': 1,
                    'border-style': 'dashed',
                    'border-color': '#7C9CFF',
                    'text-valign': 'center',
                    'text-margin-y': 0,
                    'font-size': '15px',
                    'font-weight': 700,
                    'text-background-opacity': 0
                }
            },
            /* ---- 行星轨道专属强调 ---- */
            {
                selector: 'node.orbit-planet[type="module"]',
                style: {
                    'background-fill': 'radial-gradient',
                    'background-gradient-stop-colors': '#DCE5FF #7C9CFF #304A9A',
                    'background-gradient-stop-positions': '0% 58% 100%',
                    'border-width': 4,
                    'border-color': '#DCE5FF',
                    'width': 78,
                    'height': 78,
                    'font-size': '21px',
                    'text-max-width': '215px',
                    'underlay-color': '#7C9CFF',
                    'underlay-opacity': 0.22,
                    'underlay-padding': 12,
                    'underlay-shape': 'ellipse'
                }
            },
            {
                selector: 'node.orbit-core',
                style: {
                    'background-fill': 'radial-gradient',
                    'background-gradient-stop-colors': '#FFE0D5 #FF9B7A #943D35',
                    'background-gradient-stop-positions': '0% 56% 100%',
                    'shape': 'ellipse',
                    'width': 100,
                    'height': 100,
                    'border-width': 6,
                    'border-color': '#FFE0D5',
                    'font-size': '17px',
                    'font-weight': 700,
                    'text-margin-y': 12,
                    'underlay-color': '#FF9B7A',
                    'underlay-opacity': 0.32,
                    'underlay-padding': 22,
                    'underlay-shape': 'ellipse'
                }
            },
            {
                selector: 'node.orbit-anchor',
                style: {
                    'background-opacity': 0.04,
                    'background-color': '#7C9CFF',
                    'shape': 'roundrectangle',
                    'width': 116,
                    'height': 26,
                    'border-width': 1,
                    'border-style': 'dashed',
                    'border-color': '#7C9CFF',
                    'text-valign': 'center',
                    'text-margin-y': 0,
                    'font-size': '13px',
                    'text-background-opacity': 0
                }
            },
            /* ---- edges ---- */
            {
                selector: 'edge[type="DEPENDS_ON"]',
                style: {
                    'width': 2.5,
                    'line-color': '#7C9CFF',
                    'target-arrow-color': '#7C9CFF',
                    'target-arrow-shape': 'triangle',
                    'arrow-scale': 1.2,
                    'line-style': 'solid',
                    'curve-style': 'taxi',
                    'taxi-direction': 'rightward',
                    'taxi-turn': 26,
                    'taxi-turn-min-distance': 12,
                    'label': 'data(canvasLabel)',
                    'font-size': '16px',
                    'font-weight': 700,
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'color': '#E8ECF4',
                    'text-rotation': 'none',
                    'text-margin-y': -10,
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.96,
                    'text-background-shape': 'roundrectangle',
                    'text-background-padding': 4,
                    'text-border-color': '#425DAB',
                    'text-border-width': 1,
                    'text-border-opacity': 0.9,
                    'text-wrap': 'none',
                    'text-events': 'yes',
                    'opacity': 0.86
                }
            },
            {
                selector: 'edge[type="SCHEDULES_OR_ACTIVATES"]',
                style: {
                    'width': 3,
                    'line-color': '#B69CFF',
                    'target-arrow-color': '#B69CFF',
                    'target-arrow-shape': 'triangle',
                    'arrow-scale': 1.2,
                    'line-style': 'solid',
                    'curve-style': 'taxi',
                    'taxi-direction': 'downward',
                    'label': 'data(canvasLabel)',
                    'font-size': '16px',
                    'font-weight': 700,
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'color': '#E8ECF4',
                    'text-rotation': 'none',
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.96,
                    'text-background-shape': 'roundrectangle',
                    'text-background-padding': 4,
                    'text-border-color': '#6D56B5',
                    'text-border-width': 1,
                    'text-border-opacity': 0.9,
                    'text-events': 'yes',
                    'opacity': 0.88
                }
            },
            {
                selector: 'edge[type="SPECIAL_ACCESS"]',
                style: {
                    'width': 2.5,
                    'line-color': '#FF9B7A',
                    'target-arrow-color': '#FF9B7A',
                    'target-arrow-shape': 'vee',
                    'arrow-scale': 1.25,
                    'line-style': 'dashed',
                    'line-dash-pattern': [8, 5],
                    'curve-style': 'unbundled-bezier',
                    'control-point-distances': 52,
                    'label': 'data(canvasLabel)',
                    'font-size': '15px',
                    'font-weight': 700,
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'color': '#FFD4C6',
                    'text-rotation': 'none',
                    'text-background-color': '#17151D',
                    'text-background-opacity': 0.96,
                    'text-background-shape': 'roundrectangle',
                    'text-background-padding': 4,
                    'text-border-color': '#9D5A4E',
                    'text-border-width': 1,
                    'text-border-opacity': 0.9,
                    'text-wrap': 'none',
                    'text-events': 'yes',
                    'opacity': 0.85
                }
            },
            {
                selector: 'edge[type="CALLBACK_TO"]',
                style: {
                    'width': 1.8,
                    'line-color': '#8B95A8',
                    'target-arrow-color': '#8B95A8',
                    'target-arrow-shape': 'vee',
                    'arrow-scale': 1,
                    'line-style': 'dotted',
                    'curve-style': 'unbundled-bezier',
                    'control-point-distances': -42,
                    'label': 'data(canvasLabel)',
                    'font-size': '15px',
                    'font-weight': 700,
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'color': '#D4DAE5',
                    'text-rotation': 'none',
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.96,
                    'text-background-shape': 'roundrectangle',
                    'text-background-padding': 4,
                    'text-border-color': '#485267',
                    'text-border-width': 1,
                    'text-border-opacity': 0.9,
                    'text-events': 'yes',
                    'opacity': 0.82
                }
            },
            {
                selector: 'edge[labelAnchor="source"]',
                style: {
                    'label': '',
                    'source-label': 'data(canvasLabel)',
                    'source-text-offset': 72,
                    'source-text-rotation': 'none'
                }
            },
            {
                selector: 'edge[type="EXPOSES"]',
                style: {
                    'width': 1.5,
                    'line-color': '#70D6A3',
                    'target-arrow-color': '#70D6A3',
                    'target-arrow-shape': 'triangle',
                    'arrow-scale': 0.9,
                    'line-style': 'dashed',
                    'curve-style': 'bezier',
                    'opacity': 0.45
                }
            },
            {
                selector: 'edge[type="CALLS_OR_FLOWS_TO"]',
                style: {
                    'width': 2,
                    'line-color': '#FF9B7A',
                    'target-arrow-color': '#FF9B7A',
                    'target-arrow-shape': 'triangle',
                    'arrow-scale': 1.1,
                    'line-style': 'solid',
                    'curve-style': 'bezier',
                    'opacity': 0.6
                }
            },
            {
                selector: 'edge.atlas-edge',
                style: {
                    'font-size': '19px',
                    'text-background-padding': 7,
                    'line-opacity': 0.82,
                    'transition-property': 'width line-opacity',
                    'transition-duration': '180ms'
                }
            },
            {
                selector: 'edge.orbit-edge',
                style: {
                    'curve-style': 'unbundled-bezier',
                    'control-point-distances': 34,
                    'control-point-weights': 0.5,
                    'font-size': '18px',
                    'text-background-padding': 6,
                    'line-opacity': 0.82
                }
            },
            {
                selector: 'edge.semantic-edge',
                style: {
                    'curve-style': 'taxi',
                    'taxi-direction': 'rightward',
                    'taxi-turn': 44,
                    'taxi-turn-min-distance': 22
                }
            },
            {
                selector: 'edge.force-edge',
                style: {
                    'curve-style': 'bezier',
                    'line-opacity': 0.58,
                    'label': '',
                    'source-label': ''
                }
            },
            {
                selector: 'edge.force-edge.force-label-primary',
                style: {
                    'label': 'data(canvasLabel)',
                    'source-label': '',
                    'text-background-opacity': 0.98
                }
            },
            {
                selector: 'edge.hierarchy-edge',
                style: {
                    'curve-style': 'taxi',
                    'taxi-direction': 'downward',
                    'taxi-turn': 48,
                    'taxi-turn-min-distance': 24,
                    'width': 3.2,
                    'line-opacity': 0.85,
                    'opacity': 0.92,
                    'line-color': '#8FAEFF',
                    'target-arrow-color': '#8FAEFF'
                }
            },
            {
                selector: 'edge.impact-edge',
                style: {
                    'curve-style': 'unbundled-bezier',
                    'control-point-distances': 56,
                    'control-point-weights': 0.5,
                    'line-opacity': 0.72
                }
            },
            /* ---- interaction states ---- */
            {
                selector: 'node.atlas-planet.node-hover',
                style: {
                    'width': 84,
                    'height': 84,
                    'border-color': '#FFFFFF',
                    'underlay-opacity': 0.34,
                    'underlay-padding': 16,
                    'z-index': 800
                }
            },
            {
                selector: 'node:selected',
                style: {
                    'border-width': 3,
                    'border-color': '#FF9B7A',
                    'overlay-opacity': 0.15,
                    'overlay-color': '#FF9B7A',
                    'overlay-padding': 6
                }
            },
            {
                selector: 'edge:selected',
                style: {
                    'width': 4,
                    'line-color': '#FF9B7A',
                    'target-arrow-color': '#FF9B7A',
                    'label': 'data(label)',
                    'source-label': '',
                    'font-size': '18px',
                    'font-weight': 700,
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'color': '#E8ECF4',
                    'text-rotation': 'none',
                    'text-wrap': 'wrap',
                    'text-max-width': '190px',
                    'text-background-color': '#0A0E17',
                    'text-background-opacity': 1,
                    'text-background-padding': 5,
                    'opacity': 1,
                    'z-index': 999
                }
            },
            {
                selector: 'edge.edge-label-focus',
                style: {
                    'width': 4,
                    'label': 'data(label)',
                    'source-label': '',
                    'font-size': '18px',
                    'font-weight': 700,
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'color': '#E8ECF4',
                    'text-rotation': 'none',
                    'text-wrap': 'wrap',
                    'text-max-width': '190px',
                    'text-background-color': '#0A0E17',
                    'text-background-opacity': 1,
                    'text-background-padding': 5,
                    'opacity': 1,
                    'z-index': 999
                }
            },
            {
                selector: 'node.highlighted',
                style: {
                    'border-width': 3,
                    'border-color': '#FF9B7A'
                }
            },
            {
                selector: 'node.path-node',
                style: {
                    'border-width': 3,
                    'border-color': '#FF9B7A',
                    'background-blacken': -0.15
                }
            },
            {
                selector: 'edge.path-edge',
                style: {
                    'width': 4,
                    'line-color': '#FF9B7A',
                    'target-arrow-color': '#FF9B7A',
                    'label': 'data(label)',
                    'source-label': '',
                    'font-size': '17px',
                    'font-weight': 700,
                    'text-rotation': 'none',
                    'text-wrap': 'wrap',
                    'text-max-width': '180px',
                    'text-background-opacity': 1,
                    'opacity': 1
                }
            },
            {
                selector: 'edge.atlas-edge.edge-label-focus, edge.atlas-edge:selected, edge.atlas-edge.path-edge',
                style: {
                    'font-size': '20px',
                    'text-max-width': '260px',
                    'text-background-padding': 7
                }
            },
            {
                selector: '.dimmed',
                style: {
                    'opacity': 0.15
                }
            },
            {
                selector: 'node.dimmed',
                style: {
                    'opacity': 0.2
                }
            },
            {
                selector: '.lod-hidden',
                style: {
                    'display': 'none'
                }
            },
            {
                selector: 'edge.lod-no-label',
                style: {
                    'label': '',
                    'source-label': ''
                }
            },
            {
                selector: 'edge.lod-muted',
                style: {
                    'opacity': 0.12
                }
            },
            {
                selector: '.focus-dimmed',
                style: {
                    'opacity': 0.035, 'events': 'no'
                }
            },
            {
                selector: 'node.focus-member',
                style: {
                    'z-index': 700
                }
            },
            {
                selector: 'edge.focus-member',
                style: {
                    'opacity': 0.92,
                    'z-index': 650
                }
            },
            {
                selector: 'node.trace-current',
                style: {
                    'border-width': 5,
                    'border-color': '#F5B85C',
                    'underlay-color': '#F5B85C',
                    'underlay-opacity': 0.22,
                    'underlay-padding': 10,
                    'z-index': 900
                }
            },
            {
                selector: 'edge.trace-current',
                style: {
                    'width': 5,
                    'line-color': '#F5B85C',
                    'target-arrow-color': '#F5B85C',
                    'opacity': 1,
                    'z-index': 850
                }
            },
            {
                selector: '.trace-past',
                style: {
                    'opacity': 0.38
                }
            },
            {
                selector: '.trace-future',
                style: {
                    'opacity': 0.12
                }
            },
            /* ---- 调用瀑布：调用起点（SWC/DCM/OS）高亮 ---- */
            {
                selector: 'node.call-root',
                style: {
                    'background-fill': 'radial-gradient',
                    'background-gradient-stop-colors': '#FFFFFF #8FAEFF #3D5FB8',
                    'background-gradient-stop-positions': '0% 55% 100%',
                    'border-width': 6,
                    'border-color': '#FFFFFF',
                    'underlay-color': '#6EA4FF',
                    'underlay-opacity': 0.38,
                    'underlay-padding': 12,
                    'underlay-shape': 'ellipse',
                    'z-index': 720,
                    'transition-property': 'underlay-opacity underlay-padding',
                    'transition-duration': '180ms'
                }
            },
            {
                selector: 'node.call-root.node-hover',
                style: {
                    'underlay-opacity': 0.55,
                    'underlay-padding': 18
                }
            },
            /* ---- 调用瀑布：层级渐暗（深色加深，层次可辨） ---- */
            {
                selector: 'node.call-depth-1',
                style: {
                    'opacity': 0.92
                }
            },
            {
                selector: 'node.call-depth-2',
                style: {
                    'opacity': 0.78
                }
            },
            {
                selector: 'node.call-depth-3',
                style: {
                    'opacity': 0.62
                }
            },
            /* ---- 调用瀑布：roots 直接向下调用边强高亮 ---- */
            {
                selector: 'edge.call-primary-edge',
                style: {
                    'width': 4,
                    'line-opacity': 1,
                    'opacity': 1,
                    'line-color': '#FFB35C',
                    'target-arrow-color': '#FFB35C',
                    'z-index': 640
                }
            },
            {
                selector: 'node.circuit-chip',
                style: {
                    'shape': 'round-rectangle', 'width': 112, 'height': 48,
                    'background-fill': 'solid', 'background-color': '#142334',
                    'background-opacity': 1, 'border-width': 2, 'border-style': 'solid',
                    'border-color': 'data(tint)', 'border-opacity': 0.8,
                    'label': 'data(shortName)', 'color': 'data(tint)',
                    'text-valign': 'center', 'text-halign': 'center', 'text-margin-y': 0,
                    'text-background-opacity': 0, 'text-border-width': 0, 'text-wrap': 'none',
                    'font-family': 'Consolas, monospace', 'font-weight': 700, 'font-size': 24,
                    'underlay-opacity': 0, 'transition-duration': 0
                }
            },
            {
                selector: 'node.circuit-chip.atlas-anchor',
                style: {
                    'border-width': 0, 'background-opacity': 0, 'font-size': 17,
                    'font-weight': 500, 'width': 144
                }
            },
            {
                selector: 'node.circuit-chip.atlas-core',
                style: { 'width': 138, 'height': 74, 'background-color': '#392c24' }
            },
            {
                selector: 'edge.circuit-edge',
                style: {
                    'curve-style': 'round-taxi', 'taxi-direction': 'horizontal',
                    'taxi-turn': '50%', 'taxi-turn-min-distance': 10, 'taxi-radius': 16,
                    'target-arrow-shape': 'triangle', 'arrow-scale': 1.18,
                    'width': 2.8, 'label': '', 'source-label': ''
                }
            },
            {
                selector: 'edge.circuit-edge[type="DEPENDS_ON"]',
                style: { 'line-color': '#7996bd', 'target-arrow-color': '#a2bfde' }
            },
            {
                selector: 'edge.circuit-edge[target="concept:hardware"]',
                style: {
                    'taxi-turn': '41%', 'line-color': '#bf9268', 'target-arrow-color': '#ffd299'
                }
            },
            {
                selector: 'edge.circuit-edge[source="module:cdd"][target="concept:hardware"]',
                style: { 'taxi-direction': 'vertical', 'taxi-turn': '17%', 'line-color': '#efa37e' }
            },
            {
                selector: 'edge.circuit-edge[source="module:rte"][target="module:nvm"]',
                style: { 'taxi-turn': '23%' }
            },
            {
                selector: 'edge.circuit-edge[source="module:iohwab"][target="module:spi"], edge.circuit-edge[source="module:iohwab"][target="module:port"]',
                style: { 'taxi-turn': '66%' }
            },
            {
                selector: 'edge.circuit-edge[source="module:cdd"][target="module:fls"]',
                style: { 'taxi-turn': '74%' }
            },
            {
                selector: 'edge.circuit-edge[source="module:cantp"]',
                style: { 'taxi-turn': '72%' }
            },
            {
                selector: 'edge.focus-member[type="EXPOSES"]',
                style: { 'curve-style': 'round-taxi', 'taxi-direction': 'horizontal', 'taxi-turn': '53%' }
            },
            {
                selector: 'node.focus-member[type="api"]',
                style: {
                    'shape': 'round-rectangle', 'width': 322, 'height': 54,
                    'background-color': '#173533', 'border-color': '#5bb7a1',
                    'border-width': 1.5, 'text-valign': 'center', 'text-margin-y': 0,
                    'font-size': 16, 'text-max-width': 305, 'text-overflow-wrap': 'anywhere',
                    'text-background-opacity': 0
                }
            },
            {
                selector: 'edge.circuit-edge.edge-label-focus, edge.circuit-edge:selected',
                style: { 'label': 'data(label)', 'width': 4, 'z-index': 990 }
            },
            {
                selector: '.wire-faded',
                style: { 'opacity': 0.18 }
            },
            {
                selector: 'edge.wire-in, edge.wire-out',
                style: {
                    'width': 4, 'line-color': '#62e9ce', 'target-arrow-color': '#62e9ce',
                    'line-opacity': 1, 'opacity': 1, 'z-index': 680
                }
            },
            {
                selector: 'edge.circuit-edge.trace-current',
                style: { 'line-color': '#ffc476', 'target-arrow-color': '#ffc476', 'width': 5 }
            },
            {
                selector: 'edge.wire-in',
                style: { 'line-color': '#c5a0ff', 'target-arrow-color': '#c5a0ff' }
            },
            {
                selector: 'node.circuit-chip:selected, node.circuit-chip.node-hover, node.circuit-chip.trace-current',
                style: {
                    'background-color': 'data(tint)', 'color': '#0b1420',
                    'border-color': '#ffffff', 'border-width': 3, 'z-index': 999
                }
            }
        ];
    }

    function placeApiSatellites(positions, baseRadius, ringStep, ringSize) {
        Object.keys(apiByParent).forEach(function (moduleId) {
            var parentPosition = positions[moduleId];
            if (!parentPosition) { return; }
            var apiIds = apiByParent[moduleId];
            apiIds.forEach(function (apiId, index) {
                var ring = Math.floor(index / ringSize);
                var slot = index % ringSize;
                var slotsInRing = Math.min(ringSize, apiIds.length - ring * ringSize);
                var angle = (slot / Math.max(slotsInRing, 1)) * Math.PI * 2 - Math.PI / 2;
                var radius = baseRadius + ring * ringStep;
                positions[apiId] = {
                    x: parentPosition.x + Math.cos(angle) * radius,
                    y: parentPosition.y + Math.sin(angle) * radius
                };
            });
        });
    }

    function circuitLabel(node) {
        if (node.type === 'module') return node.name.match(/\(([^)]+)\)$/)?.[1] || node.name;
        return {
            'concept:hardware': 'Hardware', 'concept:mcal-layer': 'MCAL',
            'concept:application': 'Application', 'concept:service-layer': 'Services',
            'concept:ecu-abstraction': 'ECU Abstraction'
        }[node.id] || node.name;
    }

    function circuitTint(node) {
        if (node.id === 'concept:hardware') return '#ffd6a1';
        if (node.type === 'concept') return '#94a9c3';
        if (node.layer?.includes('MCAL')) return '#ffc480';
        if (node.layer?.includes('Abstraction')) return '#94b9ff';
        if (node.id === 'module:swc') return '#c6adff';
        if (node.id === 'module:rte') return '#72d7ff';
        if (node.id === 'module:cdd') return '#ffa3c4';
        return '#6ce1c7';
    }

    function calculateCircuitPositions() {
        // 同一通道共用纵坐标，预留分支走线和接口展开空间。
        const grid = {
            swc: [0, 4], rte: [1, 4], com: [2, 4], pdur: [3, 4],
            os: [1, 2], dcm: [3, 2], dem: [4, 2], nvm: [5, 1],
            memif: [6, 1], fee: [7, 1], cantp: [5, 3],
            canif: [7, 4], linif: [7, 5], ethif: [7, 6],
            soad: [5, 6], tcpip: [6, 6], iohwab: [4, 8], cdd: [6, 2]
        };
        ['mcu', 'fls', 'spi', 'port', 'can', 'lin', 'eth', 'adc', 'dio', 'pwm', 'gpt']
            .forEach((name, index) => { grid[name] = [8, index]; });
        const positions = {};
        const put = (id, x, y) => { positions[id] = { x: x * 175, y: y * 86 }; };
        Object.entries(grid).forEach(([name, coords]) => put('module:' + name, ...coords));
        put('concept:hardware', 9.45, 5);
        put('concept:application', 0, 0);
        put('concept:service-layer', 3, 0);
        put('concept:ecu-abstraction', 6.7, 0);
        put('concept:mcal-layer', 9.45, 0);
        allNodes.filter(n => n.type === 'flow-step').forEach((node, index) =>
            put(node.id, index % 8 * 1.35, 12 + Math.floor(index / 8) * 2));
        placeApiSatellites(positions, 150, 110, 8);
        return positions;
    }

    function pointOnOrbit(center, radiusX, radiusY, angleDegrees) {
        var angle = angleDegrees * Math.PI / 180;
        return {
            x: center.x + Math.cos(angle) * radiusX,
            y: center.y + Math.sin(angle) * radiusY
        };
    }

    /* ==========================================================
       以 Hardware 为核心计算行星轨道坐标
       ========================================================== */
    function calculateOrbitPositions() {
        var positions = {};
        var center = { x: 1200, y: 820 };
        var orbitMap = {
            // MCAL 与驱动最接近物理资源核心。
            'module:can': [380, 280, 145],
            'module:lin': [380, 280, 105],
            'module:eth': [380, 280, 65],
            'module:adc': [470, 345, 170],
            'module:dio': [360, 265, 195],
            'module:pwm': [480, 350, 218],
            'module:gpt': [360, 265, 242],
            'module:spi': [490, 360, 264],
            'module:fls': [360, 265, 288],
            'module:port': [490, 360, 316],
            'module:mcu': [390, 290, 344],

            // ECU 抽象与集成模块位于第二层轨道。
            'module:canif': [650, 450, 145],
            'module:linif': [650, 450, 105],
            'module:ethif': [650, 450, 65],
            'module:memif': [650, 450, 258],
            'module:fee': [650, 450, 285],
            'module:iohwab': [650, 450, 205],

            // 服务模块构成主要的信息处理轨道。
            'module:com': [920, 620, 180],
            'module:pdur': [920, 620, 155],
            'module:cantp': [920, 620, 130],
            'module:soad': [920, 620, 105],
            'module:tcpip': [920, 620, 80],
            'module:os': [920, 620, 210],
            'module:dcm': [920, 620, 230],
            'module:dem': [920, 620, 250],
            'module:nvm': [920, 620, 270],
            'module:cdd': [920, 620, 320],

            // RTE 与应用位于 BSW 外圈，依赖方向指向核心。
            'module:rte': [1240, 800, 180],
            'module:swc': [1530, 960, 180]
        };

        positions['concept:hardware'] = center;
        Object.keys(orbitMap).forEach(function (nodeId) {
            var definition = orbitMap[nodeId];
            positions[nodeId] = pointOnOrbit(center, definition[0], definition[1], definition[2]);
        });

        positions['concept:mcal-layer'] = pointOnOrbit(center, 380, 280, 18);
        positions['concept:ecu-abstraction'] = pointOnOrbit(center, 650, 450, 20);
        positions['concept:service-layer'] = pointOnOrbit(center, 920, 620, 24);
        positions['concept:application'] = pointOnOrbit(center, 1530, 960, 205);

        var fallbackIndex = 0;
        allNodes.forEach(function (node) {
            if ((node.type === 'module' || node.type === 'concept') && !positions[node.id]) {
                positions[node.id] = pointOnOrbit(
                    center,
                    1160,
                    760,
                    -50 + fallbackIndex * 18
                );
                fallbackIndex += 1;
            }
        });

        placeApiSatellites(positions, 92, 52, 9);

        var flowNodes = allNodes.filter(function (node) { return node.type === 'flow-step'; });
        flowNodes.forEach(function (node, index) {
            positions[node.id] = pointOnOrbit(
                center,
                1480,
                980,
                12 + index * (156 / Math.max(flowNodes.length - 1, 1))
            );
        });

        return positions;
    }

    function getImpactLevel(node) {
        var nodeId = typeof node.id === 'function' ? node.id() : node.id;
        var nodeType = typeof node.data === 'function' ? node.data('type') : node.type;
        if (nodeId === 'concept:hardware') { return 7; }
        if (nodeType === 'api') { return 6; }
        if (nodeType === 'flow-step') { return 5; }
        if (['module:can', 'module:lin', 'module:eth', 'module:fls', 'module:adc',
            'module:dio', 'module:pwm', 'module:gpt', 'module:spi', 'module:port',
            'module:mcu'].indexOf(nodeId) >= 0) { return 6; }
        if (['module:canif', 'module:linif', 'module:ethif', 'module:memif',
            'module:fee', 'module:iohwab'].indexOf(nodeId) >= 0) { return 5; }
        if (nodeId === 'module:rte') { return 2; }
        if (nodeId === 'module:swc') { return 1; }
        if (nodeType === 'concept') { return 0; }
        return 4;
    }

    function calculateImpactPositions() {
        var positions = {};
        var center = { x: 1200, y: 820 };
        var ringSizes = {
            6: [470, 330],
            5: [730, 500],
            4: [1010, 690],
            3: [1190, 810],
            2: [1320, 900],
            1: [1500, 1010]
        };
        var groupedNodes = {};

        positions['concept:hardware'] = center;
        allNodes.forEach(function (node) {
            if (node.type !== 'module') { return; }
            var level = getImpactLevel(node);
            if (!groupedNodes[level]) { groupedNodes[level] = []; }
            groupedNodes[level].push(node);
        });

        Object.keys(groupedNodes).forEach(function (levelKey) {
            var level = Number(levelKey);
            var ring = ringSizes[level] || ringSizes[4];
            var nodes = groupedNodes[level];
            var angleOffset = -90 + (level % 2 === 0 ? 10 : -8);
            nodes.forEach(function (node, index) {
                var angle = angleOffset + index * (360 / Math.max(nodes.length, 1));
                positions[node.id] = pointOnOrbit(center, ring[0], ring[1], angle);
            });
        });

        placeApiSatellites(positions, 108, 62, 10);
        var flowNodes = allNodes.filter(function (node) { return node.type === 'flow-step'; });
        flowNodes.forEach(function (node, index) {
            positions[node.id] = pointOnOrbit(
                center,
                1660,
                1120,
                -72 + index * (144 / Math.max(flowNodes.length - 1, 1))
            );
        });
        return positions;
    }

    function getMotionDuration(token) {
        return REDUCED_MOTION ? 0 : MOTION[token];
    }

    function getCameraObstructions() {
        var isMobile = window.innerWidth <= 720;
        var controlPanel = document.getElementById('controlPanel');
        var detailsPanel = document.getElementById('detailsPanel');
        var tracePanel = document.getElementById('tracePanel');
        var focusBar = document.getElementById('focusBar');
        var legend = document.querySelector('.graph-legend');
        var result = {
            top: focusBar && !focusBar.hidden ? 108 : 54,
            right: 222,
            bottom: tracePanel && !tracePanel.hidden ? 82 : 34,
            left: 84
        };

        if (tracePanel && !tracePanel.hidden) result.top = 78;
        if (isMobile) {
            result.left = 12;
            result.right = 12;
        }
        if (controlPanel && controlPanel.classList.contains('is-open')) {
            result.left = isMobile ? Math.min(window.innerWidth - 28, 402) : 424;
        }
        if (detailsPanel && detailsPanel.classList.contains('is-open')) {
            if (isMobile) {
                result.bottom = Math.max(result.bottom, Math.round(window.innerHeight * 0.58));
            } else {
                result.right = 370;
                if (viewState.focus) result.bottom = 96;
            }
        }
        if (legend && legend.open && legend.offsetParent && cy) {
            var legendRect = legend.getBoundingClientRect();
            var graphRect = cy.container().getBoundingClientRect();
            result.bottom = Math.max(result.bottom, graphRect.bottom - legendRect.top + 10);
        }
        return result;
    }

    function getFitViewport(elements, padding, maxZoom) {
        if (!cy || !elements || elements.empty()) { return null; }
        var nodes = elements.nodes();
        if (nodes.empty() && elements.isNode && elements.isNode()) {
            nodes = elements;
        }
        if (nodes.empty()) { return null; }

        var box = nodes.boundingBox({ includeLabels: true, includeOverlays: false });
        var container = cy.container();
        var obstruction = getCameraObstructions();
        var safePadding = typeof padding === 'number' ? padding : 30;
        var availableWidth = Math.max(160,
            container.clientWidth - obstruction.left - obstruction.right - safePadding * 2);
        var availableHeight = Math.max(140,
            container.clientHeight - obstruction.top - obstruction.bottom - safePadding * 2);
        var boxWidth = Math.max(box.w, 88);
        var boxHeight = Math.max(box.h, 88);
        var cameraMaxZoom = typeof maxZoom === 'number' ? maxZoom : 2.1;
        var zoom = Math.min(
            availableWidth / boxWidth,
            availableHeight / boxHeight,
            cameraMaxZoom,
            ZOOM_LIMITS.max
        );
        zoom = Math.max(ZOOM_LIMITS.min, zoom);

        var viewportCenter = {
            x: obstruction.left + safePadding + availableWidth / 2,
            y: obstruction.top + safePadding + availableHeight / 2
        };
        var modelCenter = {
            x: box.x1 + box.w / 2,
            y: box.y1 + box.h / 2
        };
        return {
            zoom: zoom,
            pan: {
                x: viewportCenter.x - modelCenter.x * zoom,
                y: viewportCenter.y - modelCenter.y * zoom
            }
        };
    }

    function applyCameraViewport(viewport, animate) {
        if (!cy || !viewport) { return; }
        if (cameraAnimation) {
            cameraAnimation.stop();
            cameraAnimation = null;
        }
        var duration = animate === false ? 0 : getMotionDuration('camera');
        if (duration === 0) {
            cy.viewport(viewport);
        } else {
            cameraAnimation = cy.animation({ zoom: viewport.zoom, pan: viewport.pan }, {
                duration: duration,
                easing: 'ease-out-cubic'
            });
            cameraAnimation.play();
        }
    }

    function fitElements(elements, options) {
        var settings = options || {};
        var viewport = getFitViewport(elements, settings.padding, settings.maxZoom);
        applyCameraViewport(viewport, settings.animate);
    }

    function getVisibleElements() {
        if (!cy) { return null; }
        return cy.elements().filter(function (element) {
            return element.data('_visible') && !element.hasClass('lod-hidden');
        });
    }

    function fitAll(animate) {
        var elements = viewState.focus ? viewState.focus.elements : getVisibleElements();
        if (!elements || elements.empty()) { return; }
        fitElements(elements, { padding: 28, animate: animate });
    }

    /* ==========================================================
       调用瀑布（breadthfirst）：默认聚焦调用主干
       roots（SWC/DCM/OS）+ 2 层调用子图 + 直接 API
       ========================================================== */
    function getCallTreeRoots() {
        if (!cy) { return cy ? cy.collection() : null; }
        return cy.getElementById('module:swc')
            .union(cy.getElementById('module:dcm'))
            .union(cy.getElementById('module:os'))
            .intersection(getVisibleElements());
    }

    function focusCallTree() {
        if (!cy) { fitAll(false); return; }
        var roots = getCallTreeRoots();
        if (!roots || roots.empty()) { fitAll(false); return; }

        var focus = roots;
        var frontier = roots;
        var visited = {};
        roots.forEach(function (node) { visited[node.id()] = true; });

        /* BFS 收集 2 层调用子图（DEPENDS_ON / CALLS / SCHEDULES 有向下游） */
        for (var depth = 0; depth < 1; depth++) {
            var next = cy.collection();
            frontier.forEach(function (node) {
                node.outgoers('edge').forEach(function (edge) {
                    var target = edge.target();
                    if (!visited[target.id()] && target.data('_visible') &&
                        ['DEPENDS_ON', 'CALLS_OR_FLOWS_TO', 'SCHEDULES_OR_ACTIVATES'].indexOf(edge.data('type')) >= 0) {
                        visited[target.id()] = true;
                        next = next.union(target);
                    }
                });
            });
            if (next.empty()) { break; }
            focus = focus.union(next);
            frontier = next;
        }

        /* 加入 roots 直接 EXPOSES 的 API（调用细节入口） */
        var directApis = cy.collection();
        roots.nodes().forEach(function (module) {
            module.outgoers('edge[type="EXPOSES"]').forEach(function (edge) {
                var api = edge.target();
                if (api.isNode() && api.data('_visible') && !visited[api.id()]) {
                    visited[api.id()] = true;
                    directApis = directApis.union(api);
                }
            });
        });
        focus = focus.union(directApis);

        /* 聚焦主干前先恢复元素显示，避免 LOD 隐藏影响 fit 范围 */
        cy.batch(function () {
            focus.forEach(function (el) {
                el.removeClass('lod-hidden');
                el.style('display', 'element');
            });
        });
         fitElements(focus, { padding: 56, animate: false, maxZoom: 1.25 });
    }

    /* ==========================================================
       调用瀑布层次样式：roots 高亮 + 按深度渐暗
       ========================================================== */
    function applyCallHierarchyStyles() {
        if (!cy) { return; }
        var layoutName = document.getElementById('layoutSelect') ?
            document.getElementById('layoutSelect').value : '';
        cy.nodes().removeClass('call-root call-depth-1 call-depth-2 call-depth-3');
        cy.edges().removeClass('call-primary-edge');
        if (layoutName !== 'breadthfirst') { return; }

        var roots = getCallTreeRoots();
        if (!roots || roots.empty()) { return; }
        roots.addClass('call-root');

        var frontier = roots;
        var visited = {};
        roots.forEach(function (node) { visited[node.id()] = 0; });
        for (var depth = 1; depth <= 3; depth++) {
            var next = cy.collection();
            frontier.forEach(function (node) {
                node.outgoers('edge[type="DEPENDS_ON"], edge[type="CALLS_OR_FLOWS_TO"], edge[type="SCHEDULES_OR_ACTIVATES"]')
                    .forEach(function (edge) {
                        var target = edge.target();
                        if (target.isNode() && target.data('type') === 'module' &&
                            visited[target.id()] === undefined && target.data('_visible')) {
                            visited[target.id()] = depth;
                            next = next.union(target);
                        }
                    });
            });
            if (next.empty()) { break; }
            next.addClass('call-depth-' + depth);
            frontier = next;
        }

        /* roots 直接向下的调用边为强高亮 */
        var primaryEdges = cy.collection();
        roots.nodes().forEach(function (module) {
            module.outgoers('edge[type="CALLS_OR_FLOWS_TO"], edge[type="SCHEDULES_OR_ACTIVATES"]')
                .forEach(function (edge) { primaryEdges = primaryEdges.union(edge); });
        });
        primaryEdges.addClass('call-primary-edge');
    }

    function getTraceElements() {
        if (!cy || !viewState.trace) { return cy ? cy.collection() : null; }
        var elements = cy.collection();
        viewState.trace.nodeIds.forEach(function (nodeId) {
            elements = elements.union(cy.getElementById(nodeId));
        });
        viewState.trace.edgeIds.forEach(function (edgeId) {
            elements = elements.union(cy.getElementById(edgeId));
        });
        return elements;
    }

    function getSelectionElements() {
        if (!cy) { return null; }
        if (viewState.trace) { return getTraceElements(); }
        if (viewState.focus && viewState.focus.elements) { return viewState.focus.elements; }
        var selected = cy.$(':selected');
        if (!selected.empty()) {
            return selected.union(selected.connectedEdges().filter(function (edge) {
                return edge.data('_visible');
            }));
        }
        return cy.collection();
    }

    function fitSelection() {
        var elements = getSelectionElements();
        if (!elements || elements.empty()) {
            showToast('请先选择节点、进入 Focus 或创建 Trace', true);
            return;
        }
        fitElements(elements, { padding: 36 });
    }

    function saveCamera() {
        if (!cy) { return null; }
        return { zoom: cy.zoom(), pan: { ...cy.pan() } };
    }

    function restoreCamera(snapshot) {
        if (!snapshot) { return; }
        applyCameraViewport(snapshot, true);
    }

    function setZoom(nextZoom) {
        if (!cy) { return; }
        var targetZoom = Math.max(ZOOM_LIMITS.min, Math.min(ZOOM_LIMITS.max, nextZoom));
        if (Math.abs(targetZoom - cy.zoom()) < 0.001) {
            showToast(targetZoom <= ZOOM_LIMITS.min ? 'MIN 20%' : 'MAX 250%');
            return;
        }
        var container = cy.container();
        var oldZoom = cy.zoom();
        var oldPan = cy.pan();
        var center = { x: container.clientWidth / 2, y: container.clientHeight / 2 };
        var modelCenter = {
            x: (center.x - oldPan.x) / oldZoom,
            y: (center.y - oldPan.y) / oldZoom
        };
        var viewport = {
            zoom: targetZoom,
            pan: {
                x: center.x - modelCenter.x * targetZoom,
                y: center.y - modelCenter.y * targetZoom
            }
        };
        applyCameraViewport(viewport, true);
    }

    function getActiveLodThresholds() {
        var layoutSelect = document.getElementById('layoutSelect');
        var layoutName = layoutSelect ? layoutSelect.value : 'orbit';
        if (layoutName === 'breadthfirst') { return ZOOM_LOD_BREADTHFIRST; }
        return ZOOM_LOD;
    }

    function getLOD(zoom) {
        var t = getActiveLodThresholds();
        if (zoom < t.overview) { return 'overview'; }
        if (zoom < t.architecture) { return 'architecture'; }
        if (zoom < t.engineering) { return 'engineering'; }
        return 'detail';
    }

    function isProtectedByContext(element) {
        return element.selected() || element.hasClass('focus-member') ||
            element.hasClass('path-node') || element.hasClass('path-edge') ||
            element.hasClass('trace-current') || element.hasClass('trace-future') || element.hasClass('trace-past');
    }

    function applyLOD(nextLOD, force) {
        if (!cy || (!force && nextLOD === viewState.lod)) { return; }
        viewState.lod = nextLOD;
        var stage = document.getElementById('graphStage');
        if (stage) { stage.setAttribute('data-lod', nextLOD); }

        cy.batch(function () {
            cy.elements().removeClass('lod-hidden lod-no-label lod-muted').forEach(function (element) {
                element.style('display', element.data('_visible') ? 'element' : 'none');
            });
            if (nextLOD === 'overview') {
                cy.nodes('[type="api"], [type="flow-step"]').forEach(function (node) {
                    if (!isProtectedByContext(node)) {
                        node.addClass('lod-hidden');
                        node.style('display', 'none');
                    }
                });
                cy.edges().forEach(function (edge) {
                    edge.addClass('lod-no-label');
                    if (edge.data('type') !== 'DEPENDS_ON' && !isProtectedByContext(edge)) {
                        edge.addClass('lod-hidden');
                        edge.style('display', 'none');
                    }
                });
            } else if (nextLOD === 'architecture') {
                cy.nodes('[type="api"]').forEach(function (node) {
                    var parentModule = node.data('parentModule');
                    var isContextApi = parentModule && expandedModules[parentModule] &&
                        viewState.apiDetail !== 'hidden';
                    var isPathApi = node.hasClass('path-node') || node.hasClass('trace-current') ||
                        node.hasClass('trace-past') || node.hasClass('trace-future');
                    if (!isProtectedByContext(node) && !isPathApi && !isContextApi) {
                        node.addClass('lod-hidden');
                        node.style('display', 'none');
                    }
                });
                cy.edges().forEach(function (edge) {
                    if (!isProtectedByContext(edge)) { edge.addClass('lod-no-label'); }
                    if (viewState.selectedNodeId &&
                        edge.data('source') !== viewState.selectedNodeId &&
                        edge.data('target') !== viewState.selectedNodeId &&
                        !isProtectedByContext(edge)) {
                        edge.addClass('lod-muted');
                    }
                });
            } else if (nextLOD === 'engineering') {
                cy.edges().forEach(function (edge) {
                    if (!isProtectedByContext(edge) && edge.data('type') === 'EXPOSES') {
                        edge.addClass('lod-no-label');
                    }
                });
            }
        });
        updateStats();
        scheduleMiniMap();
    }

    function updateZoomUi() {
        if (!cy) { return; }
        var zoom = cy.zoom();
        var percent = Math.round(zoom * 100);
        var output = document.getElementById('zoomValue');
        var zoomInButton = document.getElementById('zoomInButton');
        var zoomOutButton = document.getElementById('zoomOutButton');
        var atMin = zoom <= ZOOM_LIMITS.min + 0.002;
        var atMax = zoom >= ZOOM_LIMITS.max - 0.002;
        if (output) {
            output.value = percent + '%';
            output.textContent = (atMin ? 'MIN ' : atMax ? 'MAX ' : '') + percent + '%';
            output.title = 'LOD · ' + getLOD(zoom);
        }
        if (zoomInButton) { zoomInButton.disabled = atMax; }
        if (zoomOutButton) { zoomOutButton.disabled = atMin; }
    }

    function handleViewportChange() {
        if (viewportFrame) { return; }
        viewportFrame = window.requestAnimationFrame(function () {
            viewportFrame = null;
            if (!cy) { return; }
            updateZoomUi();
            applyLOD(getLOD(cy.zoom()), false);
            scheduleMiniMap();
        });
    }

    function getLocalGraph(nodeOrId, depth, direction) {
        if (!cy) { return null; }
        var centerNode = typeof nodeOrId === 'string' ? cy.getElementById(nodeOrId) : nodeOrId;
        if (!centerNode || centerNode.empty()) { return cy.collection(); }
        var mode = direction || 'both';
        var maxDepth = Math.max(1, Math.min(2, depth || 1));
        var result = centerNode;
        var frontier = centerNode;
        var visited = {};
        visited[centerNode.id()] = true;

        for (var level = 0; level < maxDepth; level += 1) {
            var nextFrontier = cy.collection();
            frontier.forEach(function (node) {
                node.connectedEdges().forEach(function (edge) {
                    if (mode === 'apis' && edge.data('type') !== 'EXPOSES') return;
                    if (mode !== 'apis' && edge.data('type') === 'EXPOSES' && viewState.apiDetail === 'hidden' &&
                        centerNode.data('type') !== 'api') return;
                    var canFollow = mode === 'apis' || mode === 'both' ||
                        (mode === 'in' && edge.data('target') === node.id()) ||
                        (mode === 'out' && edge.data('source') === node.id());
                    if (!canFollow) { return; }
                    var otherNode = edge.data('source') === node.id() ? edge.target() : edge.source();
                    var canAddNode = visited[otherNode.id()] || Object.keys(visited).length < 80;
                    if (!canAddNode) { return; }
                    result = result.union(edge).union(otherNode);
                    if (!visited[otherNode.id()]) {
                        visited[otherNode.id()] = true;
                        nextFrontier = nextFrontier.union(otherNode);
                    }
                });
            });
            frontier = nextFrontier;
            if (frontier.empty()) { break; }
        }
        return result;
    }

    function updateFocusUi() {
        var focusBar = document.getElementById('focusBar');
        var breadcrumb = document.getElementById('focusBreadcrumb');
        if (!focusBar || !breadcrumb) { return; }
        if (!viewState.focus) {
            focusBar.hidden = true;
            breadcrumb.textContent = '';
            return;
        }

        var node = nodeById[viewState.focus.nodeId];
        var parts = ['AUTOSAR'];
        if (node && node.layer) {
            node.layer.split('/').forEach(function (part) {
                if (part.trim()) { parts.push(part.trim()); }
            });
        }
        if (node) { parts.push(node.name); }
        breadcrumb.textContent = '';
        parts.forEach(function (part, index) {
            var span = document.createElement('span');
            span.textContent = part;
            breadcrumb.appendChild(span);
            if (index < parts.length - 1) {
                var separator = document.createElement('i');
                separator.textContent = '›';
                breadcrumb.appendChild(separator);
            }
        });
        focusBar.hidden = false;
    }

    // 局部视图独立排版，退出时恢复手工拖动过的位置。
    let overviewPositions;
    function arrangeNeighborhood(center, elements, direction) {
        const origin = { ...overviewPositions.get(center.id()) };
        const left = [];
        const right = [];
        elements.nodes().forEach(item => {
            if (item.id() === center.id()) return;
            const incoming = direction === 'apis' ? left.length <= right.length : item.edgesTo(center).length > 0;
            (incoming ? left : right).push(item);
        });
        center.position(origin);
        [left, right].forEach((items, side) => {
            const wide = items.some(item => item.data('type') === 'api') || center.data('type') === 'api';
            items.sort((a, b) => a.data('name').localeCompare(b.data('name'), 'en'));
            items.forEach((item, index) => {
                item.position({
                    x: origin.x + (side ? 1 : -1) * (wide ? 440 : 305),
                    y: origin.y + (index - (items.length - 1) / 2) * (wide ? 76 : 98)
                });
            });
        });
    }

    function enterFocusMode(nodeId, direction, depth, skipHistory) {
        if (!cy) { return; }
        if (viewState.trace) { clearPath(); }
        var node = cy.getElementById(nodeId);
        if (!node || node.empty()) { return; }
        if (!viewState.focus) {
            viewState.cameraSnapshot = saveCamera();
            overviewPositions = new Map();
            cy.nodes().forEach(item => overviewPositions.set(item.id(), { ...item.position() }));
        } else if (!skipHistory) {
            viewState.focusHistory.push({
                nodeId: viewState.focus.nodeId,
                direction: viewState.focus.direction,
                depth: viewState.focus.depth
            });
        }

        cy.batch(function () {
            cy.elements().removeClass('focus-member focus-dimmed wire-in wire-out node-hover');
        });
        viewState.focus = null;
        applyVisibility();
        viewState.selectedNodeId = nodeId;
        syncApiDetailMode(nodeId);

        lightWires();
        var localElements = getLocalGraph(node, depth || 1, direction || 'both');
        cy.batch(function () {
            cy.$(':selected').unselect();
            arrangeNeighborhood(node, localElements, direction);
            localElements.edges().forEach(edge => {
                if (edge.target().id() === nodeId) edge.addClass('wire-in');
                if (edge.source().id() === nodeId) edge.addClass('wire-out');
            });
            cy.elements().addClass('focus-dimmed');
            localElements.removeClass('focus-dimmed').addClass('focus-member');
            localElements.forEach(function (element) {
                if (!element.data('_visible')) {
                    element.data('_visible', true);
                    element.style('display', 'element');
                }
            });
        });
        viewState.focus = {
            nodeId: nodeId,
            direction: direction || 'both',
            depth: depth || 1,
            elements: localElements
        };
        updateFocusUi();
        updateContextActions();
        applyLOD(getLOD(cy.zoom()), true);
        node.select();
        renderNodeDetails(node);
        fitElements(localElements, { padding: 42 });
    }

    function exitFocusMode(shouldRestoreCamera) {
        if (!cy || !viewState.focus) { return; }
        cy.elements().removeClass('focus-member focus-dimmed wire-in wire-out node-hover');
        viewState.focus = null;
        viewState.focusHistory = [];
        closeDetailsPanel();
        cy.nodes().positions(item => overviewPositions.get(item.id()));
        overviewPositions = null;
        if (viewState.apiDetail !== 'all') expandedModules = {};
        applyVisibility();
        updateFocusUi();
        updateContextActions();
        if (shouldRestoreCamera !== false) {
            restoreCamera(viewState.cameraSnapshot);
        }
        viewState.cameraSnapshot = null;
    }

    function focusBack() {
        if (!viewState.focus) { return; }
        var previous = viewState.focusHistory.pop();
        if (!previous) {
            exitFocusMode(true);
            return;
        }
        enterFocusMode(previous.nodeId, previous.direction, previous.depth, true);
    }

    function updateContextActions() {
        var actions = document.getElementById('contextActions');
        if (!actions) { return; }
        actions.hidden = !viewState.selectedNodeId || Boolean(viewState.trace);
    }

    function getModuleIdForNode(nodeId) {
        var node = nodeById[nodeId];
        if (!node) { return null; }
        if (node.type === 'module') { return node.id; }
        if (node.type === 'api') { return node.parentModule || null; }
        return null;
    }

    function syncApiDetailMode(nodeId) {
        if (!cy) { return; }
        var mode = viewState.apiDetail;
        var selectedModuleId = getModuleIdForNode(nodeId || viewState.selectedNodeId);
        expandedModules = {};
        document.getElementById('filterApis').checked = mode === 'all';

        if (mode === 'selected' && selectedModuleId) {
            expandedModules[selectedModuleId] = true;
        } else if (mode === 'related' && selectedModuleId) {
            expandedModules[selectedModuleId] = true;
            var moduleNode = cy.getElementById(selectedModuleId);
            moduleNode.connectedEdges().forEach(function (edge) {
                var otherNode = edge.source().id() === selectedModuleId ? edge.target() : edge.source();
                if (otherNode.data('type') === 'module') {
                    expandedModules[otherNode.id()] = true;
                }
            });
        }

        applyVisibility();
        Object.keys(expandedModules).forEach(function (moduleId) {
            var moduleNode = cy.getElementById(moduleId);
            if (!moduleNode.empty()) {
                placeExpandedApisAroundModule(moduleNode, apiByParent[moduleId] || []);
            }
        });
        applyLOD(getLOD(cy.zoom()), true);
    }

    function scheduleMiniMap() {
        if (miniMapFrame) { return; }
        miniMapFrame = window.requestAnimationFrame(function () {
            miniMapFrame = null;
            drawMiniMap();
        });
    }

    function drawMiniMap() {
        var canvas = document.getElementById('miniMap');
        if (!cy || !canvas || !canvas.offsetParent) { return; }
        var context = canvas.getContext('2d');
        var rect = canvas.getBoundingClientRect();
        var pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        var width = Math.max(1, Math.round(rect.width * pixelRatio));
        var height = Math.max(1, Math.round(rect.height * pixelRatio));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        context.clearRect(0, 0, width, height);
        context.fillStyle = '#09111C';
        context.fillRect(0, 0, width, height);

        // Radar 以全图为稳定底图，当前可见性仅改变亮度，避免 Focus/LOD 改写空间参照。
        var nodes = cy.nodes();
        if (nodes.empty()) {
            viewState.miniMapTransform = null;
            return;
        }
        var box = nodes.boundingBox({ includeLabels: false });
        var margin = 9 * pixelRatio;
        var scale = Math.min(
            (width - margin * 2) / Math.max(box.w, 1),
            (height - margin * 2) / Math.max(box.h, 1)
        );
        var offsetX = (width - box.w * scale) / 2 - box.x1 * scale;
        var offsetY = (height - box.h * scale) / 2 - box.y1 * scale;
        viewState.miniMapTransform = {
            scale: scale,
            offsetX: offsetX,
            offsetY: offsetY,
            pixelRatio: pixelRatio
        };

        nodes.forEach(function (node) {
            var position = node.position();
            var color = node.data('type') === 'api' ? '#61D7C4' :
                node.data('type') === 'concept' ? '#F5B85C' : '#78A7FF';
            var radius = node.data('type') === 'module' ? 2.4 : 1.3;
            if (node.selected()) { color = '#FFFFFF'; radius = 3.2; }
            if (node.hasClass('path-node')) { color = '#F5B85C'; radius = 3; }
            context.beginPath();
            context.arc(
                position.x * scale + offsetX,
                position.y * scale + offsetY,
                radius * pixelRatio,
                0,
                Math.PI * 2
            );
            context.fillStyle = color;
            var isVisible = node.data('_visible') && !node.hasClass('lod-hidden');
            context.globalAlpha = isVisible ? (node.hasClass('focus-dimmed') ? 0.18 : 0.82) : 0.10;
            context.fill();
        });
        context.globalAlpha = 1;

        var extent = cy.extent();
        context.strokeStyle = '#F5B85C';
        context.lineWidth = Math.max(1, pixelRatio);
        context.strokeRect(
            extent.x1 * scale + offsetX,
            extent.y1 * scale + offsetY,
            Math.max(4, extent.w * scale),
            Math.max(4, extent.h * scale)
        );
    }

    function centerFromMiniMap(event) {
        var canvas = document.getElementById('miniMap');
        var transform = viewState.miniMapTransform;
        if (!cy || !canvas || !transform) { return; }
        var rect = canvas.getBoundingClientRect();
        var x = (event.clientX - rect.left) * transform.pixelRatio;
        var y = (event.clientY - rect.top) * transform.pixelRatio;
        var modelPosition = {
            x: (x - transform.offsetX) / transform.scale,
            y: (y - transform.offsetY) / transform.scale
        };
        var container = cy.container();
        applyCameraViewport({
            zoom: cy.zoom(),
            pan: {
                x: container.clientWidth / 2 - modelPosition.x * cy.zoom(),
                y: container.clientHeight / 2 - modelPosition.y * cy.zoom()
            }
        }, true);
    }

    function getLayoutZoomFloor(layoutName) {
        return ZOOM_LIMITS.min;
    }

    function getEffectiveLayoutZoomFloor(layoutName) {
        return getLayoutZoomFloor(layoutName);
    }

    function applyReadableZoomConstraint(layoutName) {
        if (!cy) { return getLayoutZoomFloor(layoutName); }
        var floor = getEffectiveLayoutZoomFloor(layoutName);
        cy.minZoom(floor);
        cy.maxZoom(ZOOM_LIMITS.max);
        return floor;
    }

    function keepCanvasZoomGesture(container) {
        if (!container) { return; }
        container.addEventListener('wheel', function (evt) {
            if (evt.ctrlKey) {
                // 只禁止画布内的页面缩放，事件继续交给 Cytoscape 处理图谱缩放。
                evt.preventDefault();
            }
        }, { capture: true, passive: false });
    }

    function getAutomaticLayoutElements(visibleElements) {
        return visibleElements.filter(function (element) {
            if (element.isNode()) {
                return element.data('type') !== 'concept' || element.id() === 'concept:hardware';
            }
            var source = element.source();
            var target = element.target();
            var sourceIsAnchor = source.data('type') === 'concept' && source.id() !== 'concept:hardware';
            var targetIsAnchor = target.data('type') === 'concept' && target.id() !== 'concept:hardware';
            return !sourceIsAnchor && !targetIsAnchor;
        });
    }

    function positionLayoutAnchors(layoutName) {
        if (!cy || layoutName === 'circuit' || layoutName === 'orbit' || layoutName === 'semantic') { return; }
        var moduleNodes = cy.nodes('[type="module"]').filter(function (node) {
            return node.visible();
        });
        if (moduleNodes.empty()) { return; }

        var bounds = moduleNodes.boundingBox({ includeLabels: true });
        var anchorIds = [
            'concept:application',
            'concept:service-layer',
            'concept:ecu-abstraction',
            'concept:mcal-layer'
        ];
        var horizontalStep = Math.max(260, bounds.w / Math.max(anchorIds.length - 1, 1));
        var anchorY = bounds.y1 - (layoutName === 'breadthfirst' ? 250 : 190);
        anchorIds.forEach(function (nodeId, index) {
            var anchor = cy.getElementById(nodeId);
            if (!anchor.empty() && anchor.visible()) {
                anchor.position({ x: bounds.x1 + index * horizontalStep, y: anchorY });
            }
        });
    }

    function placeExpandedApisAroundModule(moduleNode, apiIds) {
        var basePos = moduleNode.position();
        var apiNodes = cy.collection();
        var placedCount = 0;
        var ringIndex = 0;

        while (placedCount < apiIds.length) {
            var ringCapacity = 8 + ringIndex * 4;
            var ringCount = Math.min(ringCapacity, apiIds.length - placedCount);
            var radius = 175 + ringIndex * 140;
            for (var ringOffset = 0; ringOffset < ringCount; ringOffset += 1) {
                var apiId = apiIds[placedCount + ringOffset];
                var apiNode = cy.getElementById(apiId);
                if (apiNode.empty()) { continue; }
                var angle = -Math.PI / 2 + ringOffset * (2 * Math.PI / ringCount);
                apiNode.position({
                    x: basePos.x + Math.cos(angle) * radius,
                    y: basePos.y + Math.sin(angle) * radius
                });
                apiNodes = apiNodes.union(apiNode);
            }
            placedCount += ringCount;
            ringIndex += 1;
        }
        return apiNodes;
    }

    /* ==========================================================
       计算 AUTOSAR 架构泳道坐标
       ========================================================== */
    function calculateSemanticPositions() {
        var positions = {};
        var semanticScale = 1.55;
        var modulePositions = {
            'module:swc': [150, 340],
            'module:rte': [360, 340],
            'module:os': [360, 125],
            'module:com': [570, 235],
            'module:pdur': [770, 235],
            'module:canif': [1120, 155],
            'module:can': [1400, 155],
            'module:dcm': [570, 430],
            'module:cantp': [900, 430],
            'module:dem': [770, 590],
            'module:soad': [900, 315],
            'module:tcpip': [1080, 315],
            'module:ethif': [1240, 315],
            'module:eth': [1400, 315],
            'module:linif': [1120, 535],
            'module:lin': [1400, 535],
            'module:nvm': [770, 735],
            'module:memif': [980, 735],
            'module:fee': [1190, 735],
            'module:fls': [1400, 735],
            'module:iohwab': [770, 955],
            'module:adc': [1110, 865],
            'module:dio': [1280, 865],
            'module:pwm': [1450, 865],
            'module:gpt': [1110, 1035],
            'module:spi': [1280, 1035],
            'module:port': [1450, 1035],
            'module:mcu': [1450, 1190],
            'module:cdd': [900, 1190],
            'concept:application': [150, 35],
            'concept:service-layer': [570, 35],
            'concept:ecu-abstraction': [980, 35],
            'concept:mcal-layer': [1400, 35],
            'concept:hardware': [1740, 700]
        };

        Object.keys(modulePositions).forEach(function (nodeId) {
            positions[nodeId] = {
                x: modulePositions[nodeId][0] * semanticScale,
                y: modulePositions[nodeId][1] * semanticScale
            };
        });

        var fallbackIndex = 0;
        allNodes.forEach(function (node) {
            if ((node.type === 'module' || node.type === 'concept') && !positions[node.id]) {
                positions[node.id] = {
                    x: (180 + (fallbackIndex % 8) * 240) * semanticScale,
                    y: (1320 + Math.floor(fallbackIndex / 8) * 140) * semanticScale
                };
                fallbackIndex += 1;
            }
        });

        // API 以所属模块为中心形成卫星环，展开时仍能保持模块语义。
        placeApiSatellites(positions, 112, 62, 10);

        var flowNodes = allNodes.filter(function (node) { return node.type === 'flow-step'; });
        flowNodes.forEach(function (node, index) {
            positions[node.id] = {
                x: (120 + (index % 8) * 260) * semanticScale,
                y: (1420 + Math.floor(index / 8) * 150) * semanticScale
            };
        });

        return positions;
    }

    function syncOrbitBackdrop() {
        var orbitSystem = document.getElementById('orbitSystem');
        var stage = document.getElementById('graphStage');
        if (!cy || !orbitSystem || !stage || !stage.classList.contains('orbit-mode')) { return; }
        if (orbitBackdropFrame) { return; }
        orbitBackdropFrame = window.requestAnimationFrame(function () {
            orbitBackdropFrame = null;
            if (!cy || !stage.classList.contains('orbit-mode')) { return; }
            var pan = cy.pan();
            var zoom = cy.zoom();
            orbitSystem.style.transform =
                'translate(' + pan.x + 'px,' + pan.y + 'px) scale(' + zoom + ')';
        });
    }

    function updateForceLayoutLabels() {
        if (!cy) { return; }

        cy.edges().removeClass('force-label-primary');
        var candidates = cy.edges('.force-edge').filter(function (edge) {
            return edge.data('_visible') && edge.data('canvasLabel');
        });
        var preferredProfiles = [
            'Application',
            'Communication signal',
            'CAN signal',
            'Runtime scheduling',
            'Project/Vendor specific'
        ];
        var selectedIds = {};
        var selectedTypes = {};
        var labelCount = 0;

        function markFirst(predicate) {
            if (labelCount >= FORCE_LAYOUT_LABEL_LIMIT) { return; }
            var edge = candidates.filter(function (candidate) {
                return !selectedIds[candidate.id()] && predicate(candidate);
            }).first();
            if (!edge.length) { return; }
            edge.addClass('force-label-primary');
            selectedIds[edge.id()] = true;
            selectedTypes[edge.data('type')] = true;
            labelCount += 1;
        }

        preferredProfiles.forEach(function (profile) {
            markFirst(function (edge) { return edge.data('profile') === profile; });
        });

        ['SCHEDULES_OR_ACTIVATES', 'SPECIAL_ACCESS', 'DEPENDS_ON', 'CALLBACK_TO']
            .forEach(function (edgeType) {
                if (selectedTypes[edgeType]) { return; }
                markFirst(function (edge) { return edge.data('type') === edgeType; });
            });

        candidates.forEach(function (edge) {
            markFirst(function (candidate) { return candidate.id() === edge.id(); });
        });
    }

    function setLayoutPresentation(layoutName) {
        var isOrbit = layoutName === 'orbit';
        var stage = document.getElementById('graphStage');
        var stageModes = ['circuit-mode', 'orbit-mode', 'semantic-mode', 'cose-mode', 'breadthfirst-mode', 'concentric-mode'];
        if (stage) {
            stage.classList.remove.apply(stage.classList, stageModes);
            stage.classList.add(layoutName + '-mode');
        }
        if (!cy) { return; }

        cy.nodes().removeClass('circuit-chip atlas-planet atlas-core atlas-anchor orbit-planet orbit-core orbit-anchor node-hover');
        cy.edges().removeClass('circuit-edge atlas-edge orbit-edge semantic-edge force-edge force-label-primary hierarchy-edge impact-edge');
        cy.nodes('[type="module"]').addClass('atlas-planet');
        cy.getElementById('concept:hardware').addClass('atlas-core');
        cy.nodes('[type="concept"]').forEach(function (node) {
            if (node.id() !== 'concept:hardware') { node.addClass('atlas-anchor'); }
        });

        var layoutEdgeClass = {
            circuit: 'circuit-edge',
            orbit: 'orbit-edge',
            semantic: 'semantic-edge',
            cose: 'force-edge',
            breadthfirst: 'hierarchy-edge',
            concentric: 'impact-edge'
        }[layoutName];
        cy.edges().forEach(function (edge) {
            if (['DEPENDS_ON', 'SCHEDULES_OR_ACTIVATES', 'SPECIAL_ACCESS', 'CALLBACK_TO']
                .indexOf(edge.data('type')) >= 0) {
                edge.addClass('atlas-edge');
                if (layoutEdgeClass) { edge.addClass(layoutEdgeClass); }
            }
        });
        if (layoutName === 'cose') {
            updateForceLayoutLabels();
        }
        if (layoutName === 'circuit') {
            cy.nodes('.atlas-planet, .atlas-core, .atlas-anchor').addClass('circuit-chip');
        }
        if (isOrbit) {
            cy.nodes('[type="module"]').addClass('orbit-planet');
            cy.getElementById('concept:hardware').addClass('orbit-core');
            cy.nodes('[type="concept"]').forEach(function (node) {
                if (node.id() !== 'concept:hardware') { node.addClass('orbit-anchor'); }
            });
            syncOrbitBackdrop();
        }
    }

    /* ==========================================================
       Run a named layout
       ========================================================== */
    function runLayout(layoutName) {
        if (!cy) { return; }

        lightWires();
        var previousLayoutRun = activeLayoutRun;
        activeLayoutRun = null;
        if (previousLayoutRun && typeof previousLayoutRun.stop === 'function') {
            previousLayoutRun.stop();
        }
        cy.stop();

        var layoutRun;
        setLayoutPresentation(layoutName);
        var visibleElements = cy.elements().filter(function (element) {
            return element.data('_visible');
        });
        applyReadableZoomConstraint(layoutName);
        var automaticElements = getAutomaticLayoutElements(visibleElements);

        switch (layoutName) {
            case 'circuit':
                // 隐藏接口和流程也需要坐标，供后续搜索与回放使用。
                layoutRun = cy.elements().layout({
                    name: 'preset', positions: calculateCircuitPositions(), fit: false, animate: false
                });
                break;
            case 'orbit':
                var orbitPositions = calculateOrbitPositions();
                layoutRun = visibleElements.layout({
                    name: 'preset',
                    positions: function (node) {
                        return orbitPositions[node.id()] || { x: 1200, y: 820 };
                    },
                    animate: false,
                    fit: false,
                    padding: 90
                });
                break;

            case 'semantic':
                var positions = calculateSemanticPositions();
                layoutRun = visibleElements.layout({
                    name: 'preset',
                    positions: function (node) {
                        var pos = positions[node.id()];
                        if (pos) { return pos; }
                        // fallback: place unknown nodes near center
                        return { x: 700 + Math.random() * 200, y: 500 + Math.random() * 200 };
                    },
                    animate: false,
                    fit: false,
                    padding: 105
                });
                break;

            case 'cose':
                var forceNodeCount = automaticElements.nodes().length;
                layoutRun = automaticElements.layout({
                    name: 'cose',
                    animate: false,
                    fit: false,
                    padding: 110,
                    nodeRepulsion: function () { return 360000; },
                    idealEdgeLength: function () { return 560; },
                    edgeElasticity: function () { return 128; },
                    nodeOverlap: 180,
                    componentSpacing: 260,
                    gravity: 0.025,
                    numIter: forceNodeCount > 120 ? 48 : 560,
                    initialTemp: 420,
                    coolingFactor: 0.96
                });
                break;

            case 'breadthfirst':
                var hierarchyRoots = cy.getElementById('module:swc')
                    .union(cy.getElementById('module:dcm'))
                    .union(cy.getElementById('module:os'))
                    .intersection(visibleElements);
                layoutRun = automaticElements.layout({
                    name: 'breadthfirst',
                    animate: false,
                    fit: false,
                    padding: 110,
                    directed: true,
                    spacingFactor: 1.35,
                    nodeDimensionsIncludeLabels: true,
                    roots: hierarchyRoots
                });
                break;

            case 'concentric':
                var impactPositions = calculateImpactPositions();
                layoutRun = automaticElements.layout({
                    name: 'preset',
                    positions: function (node) {
                        return impactPositions[node.id()] || { x: 1200, y: 820 };
                    },
                    animate: false,
                    fit: false,
                    padding: 110
                });
                break;

            default:
                layoutRun = visibleElements.layout({
                    name: 'cose',
                    animate: false,
                    fit: false,
                    padding: 40
                });
        }

        function finalizeLayoutPresentation() {
            if (!cy || document.getElementById('layoutSelect').value !== layoutName) { return; }
            positionLayoutAnchors(layoutName);
            applyReadableZoomConstraint(layoutName);
            applyLOD(getLOD(cy.zoom()), true);
            if (layoutName === 'breadthfirst') {
                focusCallTree();               // 调用瀑布：默认聚焦调用主干
            } else {
                fitAll(false);
            }
            applyLOD(getLOD(cy.zoom()), true);
            applyCallHierarchyStyles();
            syncOrbitBackdrop();
            scheduleMiniMap();
        }

        activeLayoutRun = layoutRun;
        layoutRun.one('layoutstop', function () {
            if (activeLayoutRun !== layoutRun) { return; }
            activeLayoutRun = null;
            finalizeLayoutPresentation();
        });
        layoutRun.run();
    }

    /* ==========================================================
       Apply visibility filters
       ========================================================== */
    function applyVisibility() {
        if (!cy) { return; }

        var showModules = document.getElementById('filterModules').checked;
        var showApis = document.getElementById('filterApis').checked;
        var showConcepts = document.getElementById('filterConcepts').checked;
        var showFlows = document.getElementById('filterFlows').checked;

        var showDepends = document.getElementById('filterDepends').checked;
        var showSchedules = document.getElementById('filterSchedules').checked;
        var showSpecial = document.getElementById('filterSpecial').checked;
        var showCallbacks = document.getElementById('filterCallbacks').checked;
        var showExposes = document.getElementById('filterExposes').checked;
        var showCalls = document.getElementById('filterFlowsTo').checked;

        var typeVisible = {};
        typeVisible['module'] = showModules;
        typeVisible['api'] = showApis;
        typeVisible['concept'] = showConcepts;
        typeVisible['flow-step'] = showFlows;

        cy.batch(function () {
            cy.nodes().forEach(function (node) {
                var ntype = node.data('type');
                var expandedParent = false;
                if (ntype === 'api') {
                    var parent = node.data('parentModule');
                    if (parent && expandedModules[parent]) {
                        expandedParent = true;
                    }
                }
                var visible = typeVisible[ntype] || expandedParent;
                node.data('_visible', visible);
            });

            cy.edges().forEach(function (edge) {
                var etype = edge.data('type');
                var showEdgeType = false;
                if (etype === 'DEPENDS_ON') { showEdgeType = showDepends; }
                else if (etype === 'SCHEDULES_OR_ACTIVATES') { showEdgeType = showSchedules; }
                else if (etype === 'SPECIAL_ACCESS') { showEdgeType = showSpecial; }
                else if (etype === 'CALLBACK_TO') { showEdgeType = showCallbacks; }
                else if (etype === 'EXPOSES') { showEdgeType = showExposes; }
                else if (etype === 'CALLS_OR_FLOWS_TO') { showEdgeType = showCalls; }

                var src = edge.source();
                var tgt = edge.target();
                var srcVisible = src.data('_visible');
                var tgtVisible = tgt.data('_visible');
                var visible = showEdgeType && srcVisible && tgtVisible;
                edge.data('_visible', visible);
            });

            // show/hide in cytoscape
            cy.nodes().forEach(function (n) {
                if (n.data('_visible')) { n.style('display', 'element'); }
                else { n.style('display', 'none'); }
            });
            cy.edges().forEach(function (e) {
                if (e.data('_visible')) { e.style('display', 'element'); }
                else { e.style('display', 'none'); }
            });
        });

        var layoutSelect = document.getElementById('layoutSelect');
        if (layoutSelect && layoutSelect.value === 'cose') {
            updateForceLayoutLabels();
        }

        if (viewState.trace) getTraceElements().data('_visible', true);
        if (viewState.focus && viewState.focus.elements) {
            viewState.focus.elements.forEach(function (element) {
                element.data('_visible', true);
                element.style('display', 'element');
            });
        }

        applyLOD(getLOD(cy.zoom()), true);
        updateStats();
        scheduleMiniMap();
    }

    /* ==========================================================
       Update visible node/edge stats
       ========================================================== */
    function updateStats() {
        if (!cy) { return; }
        var visibleNodes = cy.nodes().filter(function (node) {
            return node.data('_visible') && !node.hasClass('lod-hidden');
        });
        var visibleEdges = cy.edges().filter(function (edge) {
            return edge.data('_visible') && !edge.hasClass('lod-hidden');
        });
        document.getElementById('visibleNodeCount').textContent = visibleNodes.length;
        document.getElementById('visibleEdgeCount').textContent = visibleEdges.length;
    }

    /* ==========================================================
       Focus / center on a node
       ========================================================== */
    function focusNode(nodeId, enterFocus) {
        if (!cy) { return; }
        var node = cy.getElementById(nodeId);
        if (!node || node.length === 0) { return; }

        // ensure visible
        if (!node.data('_visible')) {
            node.data('_visible', true);
            node.style('display', 'element');
            // also show connected edges that would be visible by type
            node.connectedEdges().forEach(function (e) {
                var srcVisible = e.source().data('_visible');
                var tgtVisible = e.target().data('_visible');
                if (srcVisible && tgtVisible) {
                    e.data('_visible', true);
                    e.style('display', 'element');
                }
            });
        }

        node.addClass('highlighted');
        setTimeout(function () { node.removeClass('highlighted'); }, 1200);
        node.select();
        viewState.selectedNodeId = nodeId;
        syncApiDetailMode(nodeId);
        renderNodeDetails(node);
        updateContextActions();
        if (enterFocus) {
            enterFocusMode(nodeId, 'both', 1);
        } else {
            fitElements(node, { padding: 70, maxZoom: 1.65 });
        }
        updateStats();
    }

    /* ==========================================================
       Module expand / collapse
       ========================================================== */
    function expandModule(moduleId) {
        if (!cy) { return; }
        expandedModules[moduleId] = true;

        // get module node position for placing nearby APIs
        var moduleNode = cy.getElementById(moduleId);
        var apiIds = apiByParent[moduleId] || [];

        apiIds.forEach(function (apiId) {
            var apiNode = cy.getElementById(apiId);
            if (!apiNode || apiNode.length === 0) { return; }
            apiNode.data('_visible', true);
            apiNode.style('display', 'element');
        });
        var apiNodes = placeExpandedApisAroundModule(moduleNode, apiIds);

        // show EXPOSES edges for these APIs
        cy.edges('[type="EXPOSES"]').forEach(function (e) {
            if (e.data('source') === moduleId && apiIds.indexOf(e.data('target')) >= 0) {
                var srcVisible = e.source().data('_visible');
                var tgtVisible = e.target().data('_visible');
                if (srcVisible && tgtVisible) {
                    e.data('_visible', true);
                    e.style('display', 'element');
                }
            }
        });

        applyReadableZoomConstraint(document.getElementById('layoutSelect').value);
        applyLOD(getLOD(cy.zoom()), true);
        fitElements(cy.getElementById(moduleId).union(apiNodes), { padding: 42 });

        updateStats();
    }

    function collapseModule(moduleId) {
        if (!cy) { return; }
        expandedModules[moduleId] = false;

        var showApisFilter = document.getElementById('filterApis').checked;
        var apiIds = apiByParent[moduleId] || [];

        cy.batch(function () {
            apiIds.forEach(function (apiId) {
                var apiNode = cy.getElementById(apiId);
                if (!apiNode || apiNode.length === 0) { return; }
                if (!showApisFilter) {
                    apiNode.data('_visible', false);
                    apiNode.style('display', 'none');
                }
            });

            // hide connected EXPOSES edges unless filter says show all
            cy.edges('[type="EXPOSES"]').forEach(function (e) {
                if (e.data('source') === moduleId && apiIds.indexOf(e.data('target')) >= 0) {
                    if (!showApisFilter) {
                        e.data('_visible', false);
                        e.style('display', 'none');
                    }
                }
            });
        });

        fitAll(true);
        updateStats();
    }

    /* ==========================================================
       Path finding — deterministic, profile-aware shortest path
       ========================================================== */
    function isPathEdgeEnabled(edge) {
        var filterByType = {
            'DEPENDS_ON': 'filterDepends',
            'SCHEDULES_OR_ACTIVATES': 'filterSchedules',
            'SPECIAL_ACCESS': 'filterSpecial',
            'CALLBACK_TO': 'filterCallbacks',
            'EXPOSES': 'filterExposes',
            'CALLS_OR_FLOWS_TO': 'filterFlowsTo'
        };
        var filterId = filterByType[edge.data('type')];
        var control = filterId ? document.getElementById(filterId) : null;
        return !control || control.checked;
    }

    function routeFamilyForNode(nodeId, diagnosticSource) {
        if (['module:soad', 'module:tcpip', 'module:ethif', 'module:eth'].indexOf(nodeId) >= 0) {
            return 'ethernet';
        }
        if (['module:linif', 'module:lin'].indexOf(nodeId) >= 0) {
            return 'lin';
        }
        if (['module:cantp'].indexOf(nodeId) >= 0) {
            return 'can-diagnostic';
        }
        if (['module:canif', 'module:can'].indexOf(nodeId) >= 0) {
            return diagnosticSource ? 'can-diagnostic' : 'can-signal';
        }
        return '';
    }

    function getPathRoutePreference(sourceId, targetId) {
        var diagnosticSource = sourceId === 'module:dcm' || sourceId === 'module:cantp';
        var targetFamily = routeFamilyForNode(targetId, diagnosticSource);
        if (targetFamily) { return targetFamily; }
        var sourceFamily = routeFamilyForNode(sourceId, diagnosticSource);
        if (sourceFamily) { return sourceFamily; }
        if (targetId === 'concept:hardware') {
            if (sourceId === 'module:dcm') { return 'can-diagnostic'; }
            if (sourceId === 'module:com') { return 'can-signal'; }
        }
        return '';
    }

    function getProfileFamily(profile) {
        var value = (profile || '').toLowerCase();
        if (value.indexOf('ethernet') >= 0) { return 'ethernet'; }
        if (value.indexOf('lin') >= 0) { return 'lin'; }
        if (value.indexOf('can diagnostic') >= 0 || value.indexOf('diagnostic tp') >= 0) {
            return 'can-diagnostic';
        }
        if (value.indexOf('can signal') >= 0) { return 'can-signal'; }
        if (value === 'can' || value.indexOf('can callback') >= 0) { return 'can-common'; }
        return '';
    }

    function getPathEdgeCost(edge, routePreference) {
        var cost = 1;
        var edgeType = edge.data('type');
        if (edgeType === 'SPECIAL_ACCESS') { cost += 1; }
        if (edgeType === 'CALLBACK_TO') { cost += 3; }

        var profileFamily = getProfileFamily(edge.data('profile'));
        var compatibleCan = profileFamily === 'can-common' && routePreference.indexOf('can-') === 0;
        if (routePreference && profileFamily && profileFamily !== routePreference && !compatibleCan) {
            cost += 20;
        }
        return cost;
    }

    function findPathBFS(sourceId, targetId, directed, routePreference) {
        var bestCost = {};
        var queue = [{ id: sourceId, path: [sourceId], cost: 0 }];
        bestCost[sourceId] = 0;

        while (queue.length > 0) {
            queue.sort(function (a, b) {
                if (a.cost !== b.cost) { return a.cost - b.cost; }
                return a.path.join('>').localeCompare(b.path.join('>'));
            });
            var state = queue.shift();
            var current = state.id;
            if (state.cost > bestCost[current]) { continue; }
            if (current === targetId) { return state.path; }

            var neighbors = [];
            cy.getElementById(current).connectedEdges().forEach(function (edge) {
                if (!isPathEdgeEnabled(edge)) { return; }
                var source = edge.data('source');
                var target = edge.data('target');
                if (directed && source !== current) { return; }
                var neighbor = source === current ? target : source;
                neighbors.push({
                    id: neighbor,
                    edge: edge,
                    cost: getPathEdgeCost(edge, routePreference)
                });
            });
            neighbors.sort(function (a, b) {
                return (a.id + a.edge.id()).localeCompare(b.id + b.edge.id());
            });

            neighbors.forEach(function (neighbor) {
                var nextCost = state.cost + neighbor.cost;
                if (bestCost[neighbor.id] === undefined || nextCost < bestCost[neighbor.id]) {
                    bestCost[neighbor.id] = nextCost;
                    queue.push({
                        id: neighbor.id,
                        path: state.path.concat([neighbor.id]),
                        cost: nextCost
                    });
                }
            });
        }

        return null;
    }

    function clearTraceTimers() {
        traceTimers.forEach(function (timerId) { clearTimeout(timerId); });
        traceTimers = [];
    }

    function getPathEdgeIds(path, isDirected, routePreference) {
        var edgeIds = [];
        for (var index = 0; index < path.length - 1; index += 1) {
            var sourceNode = cy.getElementById(path[index]);
            var targetNode = cy.getElementById(path[index + 1]);
            var candidates = sourceNode.edgesTo(targetNode);
            if (candidates.empty() && !isDirected) {
                candidates = sourceNode.edgesWith(targetNode);
            }
            var relation = candidates.filter(function (edge) {
                return isPathEdgeEnabled(edge);
            }).sort(function (left, right) {
                return getPathEdgeCost(left, routePreference) -
                    getPathEdgeCost(right, routePreference);
            }).first();
            if (!relation.empty()) { edgeIds.push(relation.id()); }
        }
        return edgeIds;
    }

    function updateTraceControls() {
        var panel = document.getElementById('tracePanel');
        const routeBar = document.getElementById('traceRoute');
        routeBar.hidden = !viewState.trace;
        if (!viewState.trace) routeBar.replaceChildren();
        var previousButton = document.getElementById('tracePreviousButton');
        var nextButton = document.getElementById('traceNextButton');
        var output = document.getElementById('traceStepValue');
        if (!panel || !previousButton || !nextButton || !output) { return; }
        if (!viewState.trace) {
            panel.hidden = true;
            output.value = '0 / 0';
            output.textContent = '0 / 0';
            return;
        }
        var step = viewState.trace.index + 1;
        var total = viewState.trace.nodeIds.length;
        panel.hidden = false;
        output.value = step + ' / ' + total;
        output.textContent = step + ' / ' + total;
        previousButton.disabled = step <= 1;
        nextButton.disabled = step >= total;
        if (!routeBar.childElementCount) {
            viewState.trace.nodeIds.forEach((id, index) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.textContent = circuitLabel(nodeById[id]);
                item.title = nodeById[id].name;
                item.onclick = () => showTraceStep(index, true);
                routeBar.append(item);
            });
        }
        Array.from(routeBar.children).forEach((item, index) => {
            item.setAttribute('aria-current', index === step - 1 ? 'step' : 'false');
        });
        const active = routeBar.children[step - 1];
        routeBar.scrollLeft = active.offsetLeft - (routeBar.clientWidth - active.offsetWidth) / 2;
    }

    function showTraceStep(index, moveCamera) {
        if (!cy || !viewState.trace) { return; }
        var trace = viewState.trace;
        trace.index = Math.max(0, Math.min(trace.nodeIds.length - 1, index));
        cy.batch(function () {
            getTraceElements().removeClass('trace-current trace-past trace-future');
            trace.nodeIds.forEach(function (nodeId, nodeIndex) {
                var node = cy.getElementById(nodeId);
                node.addClass(nodeIndex < trace.index ? 'trace-past' :
                    nodeIndex > trace.index ? 'trace-future' : 'trace-current');
            });
            trace.edgeIds.forEach(function (edgeId, edgeIndex) {
                var edge = cy.getElementById(edgeId);
                edge.addClass(edgeIndex < trace.index ? 'trace-past' :
                    edgeIndex > trace.index ? 'trace-future' : 'trace-current');
            });
        });
        updateTraceControls();

        var currentNode = cy.getElementById(trace.nodeIds[trace.index]);
        if (moveCamera !== false) {
            var cameraElements = currentNode;
            [trace.index - 1, trace.index + 1].forEach(function (nodeIndex) {
                if (trace.nodeIds[nodeIndex]) {
                    cameraElements = cameraElements.union(cy.getElementById(trace.nodeIds[nodeIndex]));
                }
            });
            [trace.index - 1, trace.index].forEach(function (edgeIndex) {
                if (trace.edgeIds[edgeIndex]) {
                    cameraElements = cameraElements.union(cy.getElementById(trace.edgeIds[edgeIndex]));
                }
            });
            fitElements(cameraElements, { padding: 74, maxZoom: 1.35 });
        }
        renderNodeDetails(currentNode);
        applyLOD(getLOD(cy.zoom()), true);
    }

    function startTrace(path, edgeIds) {
        const previousCamera = viewState.focus ? viewState.cameraSnapshot : saveCamera();
        if (viewState.focus) { exitFocusMode(false); }
        lightWires();
        document.getElementById('traceRoute').replaceChildren();
        clearTraceTimers();
        viewState.trace = {
            camera: previousCamera,
            nodeIds: path.slice(),
            edgeIds: edgeIds.slice(),
            index: 0
        };
        cy.batch(function () {
            cy.nodes().addClass('dimmed');
            cy.edges().addClass('dimmed');
            getTraceElements().removeClass('dimmed').addClass('trace-future')
                .data('_visible', true);
        });

        var revealItems = [];
        path.forEach(function (nodeId, index) {
            revealItems.push(cy.getElementById(nodeId));
            if (edgeIds[index]) { revealItems.push(cy.getElementById(edgeIds[index])); }
        });
        var interval = REDUCED_MOTION ? 0 : Math.max(55, Math.min(115, 900 / revealItems.length));
        revealItems.forEach(function (element, index) {
            var reveal = function () {
                element.style('display', 'element');
                element.addClass(element.isNode() ? 'path-node' : 'path-edge');
            };
            if (interval === 0) {
                reveal();
            } else {
                traceTimers.push(setTimeout(reveal, Math.round(index * interval)));
            }
        });
        showTraceStep(0, false);
        fitElements(getTraceElements(), { padding: 44 });
    }

    function findPath(sourceId, targetId) {
        if (!cy) { return; }

        clearPath();

        var sourceNode = cy.getElementById(sourceId);
        var targetNode = cy.getElementById(targetId);

        if (!sourceNode || sourceNode.length === 0) {
            document.getElementById('pathStatus').textContent = '错误：起点节点未找到';
            document.getElementById('pathStatus').className = 'path-status error';
            return;
        }
        if (!targetNode || targetNode.length === 0) {
            document.getElementById('pathStatus').textContent = '错误：终点节点未找到';
            document.getElementById('pathStatus').className = 'path-status error';
            return;
        }

        var routePreference = getPathRoutePreference(sourceId, targetId);

        // try directed first
        var path = findPathBFS(sourceId, targetId, true, routePreference);
        var isDirected = true;

        if (!path) {
            // fallback: undirected
            path = findPathBFS(sourceId, targetId, false, routePreference);
            isDirected = false;
        }

        if (!path || path.length < 2) {
            document.getElementById('pathStatus').textContent = '未找到从 ' + sourceNode.data('name') + ' 到 ' + targetNode.data('name') + ' 的路径。';
            document.getElementById('pathStatus').className = 'path-status error';
            return;
        }

        var pathEdgeIds = getPathEdgeIds(path, isDirected, routePreference);
        cy.batch(function () {
            path.forEach(function (nid) {
                var n = cy.getElementById(nid);
                if (!n.data('_visible')) {
                    n.data('_visible', true);
                    n.style('display', 'element');
                }
            });
            pathEdgeIds.forEach(function (edgeId) {
                var edge = cy.getElementById(edgeId);
                if (!edge.data('_visible')) {
                    edge.data('_visible', true);
                    edge.style('display', 'element');
                }
            });
        });

        var statusText = (isDirected ? '有向' : '无向（回退）') + '最短路径，' + path.length + ' 步';
        if (routePreference) {
            statusText += ' · route: ' + routePreference;
        }
        document.getElementById('pathStatus').textContent = statusText;
        document.getElementById('pathStatus').className = 'path-status success';

        startTrace(path, pathEdgeIds);

        updateStats();
    }

    function clearPath() {
        if (!cy) { return; }
        clearTraceTimers();
        cy.batch(function () {
            cy.nodes('.path-node').removeClass('path-node');
            cy.edges('.path-edge').removeClass('path-edge');
            cy.nodes('.dimmed').removeClass('dimmed');
            cy.edges('.dimmed').removeClass('dimmed');
            cy.elements().removeClass('trace-current trace-past trace-future');
        });
        if (viewState.trace) {
            closeDetailsPanel();
            restoreCamera(viewState.trace.camera);
        }
        viewState.trace = null;
        updateTraceControls();
        updateContextActions();
        applyVisibility();
        document.getElementById('pathStatus').textContent = '输入两个节点，追踪依赖或调用链。';
        document.getElementById('pathStatus').className = 'path-status';
        updateStats();
    }

    /* ==========================================================
       Render node details in right panel
       ========================================================== */
    function renderNodeDetails(node) {
        var data = node.data();
        var panel = document.getElementById('detailsPanel');
        viewState.selectedNodeId = data.id;
        updateContextActions();
        var connectedEdges = node.connectedEdges();
        var inEdges = connectedEdges.filter(function (e) { return e.data('target') === data.id; });
        var outEdges = connectedEdges.filter(function (e) { return e.data('source') === data.id; });

        var edgeTypeCount = {};
        connectedEdges.forEach(function (e) {
            var t = e.data('type');
            edgeTypeCount[t] = (edgeTypeCount[t] || 0) + 1;
        });
        var edgeTypeStr = Object.keys(edgeTypeCount).map(function (k) {
            return k + ': ' + edgeTypeCount[k];
        }).join(', ');

        var isModule = data.type === 'module';
        var moduleId = data.id;
        var isExpanded = viewState.focus?.direction === 'apis' || expandedModules[moduleId];
        var hasApis = apiByParent[moduleId] && apiByParent[moduleId].length > 0;
        var apiCount = hasApis ? apiByParent[moduleId].length : 0;

        var expandLabel = isExpanded ? '收起 API' : '展开 API (' + (apiByParent[moduleId] ? apiByParent[moduleId].length : 0) + ' 个)';

        var typeLabel = {
            'module': 'Module',
            'api': 'API',
            'concept': 'Concept / Architecture',
            'flow-step': 'Flow Step'
        }[data.type] || data.type;

        var docLink = '';
        if (data.document) {
            var docPath = '../AUTOSAR-Knowledge-Graph/' + data.document;
            docLink = '<a href="' + escapeHtml(docPath) + '" target="_blank" rel="noopener">' + escapeHtml(data.document) + '</a>';
        }

        var html = '<div class="detail-block">';
        html += '<div class="detail-header"><h2>' + escapeHtml(data.name) + '</h2><button class="drawer-close" type="button" data-close-details aria-label="关闭详情">×</button></div>';
        html += '<div class="detail-field"><span class="field-label">类型</span><span class="field-value">' + escapeHtml(typeLabel) + '</span></div>';
        html += '<div class="detail-field"><span class="field-label">ID</span><span class="field-value"><code>' + escapeHtml(data.id) + '</code></span></div>';
        if (data.layer) {
            html += '<div class="detail-field"><span class="field-label">分层</span><span class="field-value">' + escapeHtml(data.layer) + '</span></div>';
        }
        if (data.classification) {
            html += '<div class="detail-field"><span class="field-label">分类</span><span class="field-value">' + escapeHtml(data.classification) + '</span></div>';
        }
        if (data.source) {
            html += '<div class="detail-field"><span class="field-label">来源</span><span class="field-value"><a href="' + escapeHtml(data.source) + '" target="_blank" rel="noopener">' + escapeHtml(data.source) + '</a></span></div>';
        }
        if (docLink) {
            html += '<div class="detail-field"><span class="field-label">文档</span><span class="field-value">' + docLink + '</span></div>';
        }
        if (data.parentModule) {
            var parentName = '';
            var parentNode = nodeById[data.parentModule];
            if (parentNode) { parentName = parentNode.name; }
            html += '<div class="detail-field"><span class="field-label">所属模块</span><span class="field-value">' + escapeHtml(parentName || data.parentModule) + '</span></div>';
        }
        html += '<div class="detail-field"><span class="field-label">全部入边</span><span class="field-value">' + inEdges.length + '</span></div>';
        html += '<div class="detail-field"><span class="field-label">全部出边</span><span class="field-value">' + outEdges.length + '</span></div>';
        if (edgeTypeStr) {
            html += '<div class="detail-field"><span class="field-label">关系</span><span class="field-value">' + escapeHtml(edgeTypeStr) + '</span></div>';
        }
        if (isModule) {
            html += '<div class="detail-metrics">';
            html += '<div><strong>' + apiCount + '</strong><span>APIs</span></div>';
            html += '<div><strong>' + inEdges.filter(e => e.source().data('type') === 'module').length + '</strong><span>上游模块</span></div>';
            html += '<div><strong>' + outEdges.filter(e => e.target().data('type') === 'module').length + '</strong><span>下游模块</span></div>';
            html += '</div>';
        }
        html += '</div>';

        html += '<div class="detail-block">';
        html += '<h3>Graph Actions</h3>';
        html += '<div class="detail-actions detail-action-grid">';
        html += '<button type="button" data-detail-action="focus">Focus</button>';
        html += '<button type="button" data-detail-action="upstream">↑ Upstream</button>';
        html += '<button type="button" data-detail-action="downstream">↓ Downstream</button>';
        html += '<button type="button" data-detail-action="related">Related</button>';
        html += '<button type="button" data-detail-action="trace-from">Trace From</button>';
        html += '<button type="button" data-detail-action="trace-to">Trace To</button>';
        if (isModule && hasApis) {
            html += '<button id="detailExpandBtn" type="button">' + escapeHtml(expandLabel) + '</button>';
        }
        html += '</div></div>';

        // Adjacent nodes
        html += '<div class="detail-block"><h3>相邻节点 (' + connectedEdges.length + ')</h3>';
        if (connectedEdges.length === 0) {
            html += '<p class="detail-empty">无相邻节点</p>';
        } else {
            html += '<ul class="adjacent-list">';
            connectedEdges.forEach(function (e) {
                var isSource = (e.data('source') === data.id);
                var otherId = isSource ? e.data('target') : e.data('source');
                var otherNode = nodeById[otherId];
                var otherName = otherNode ? otherNode.name : otherId;
                var dirIcon = isSource ? '→' : '←';
                var etype = e.data('type');
                html += '<li><button type="button" data-node-id="' + escapeHtml(otherId) + '" title="' + escapeHtml(etype) + '">';
                html += '<span class="adj-dir">' + dirIcon + '</span>';
                html += '<span class="adj-name">' + escapeHtml(otherName) + '</span>';
                html += '<span class="adj-type">' + escapeHtml(etype) + '</span>';
                html += '</button></li>';
            });
            html += '</ul>';
        }
        html += '</div>';

        panel.innerHTML = html;
        panel.scrollTop = 0;
        openDetailsPanel();
        bindDetailsClose();

        // bind expand/collapse button
        var expandBtn = document.getElementById('detailExpandBtn');
        if (expandBtn) {
            expandBtn.addEventListener('click', function () {
                if (viewState.focus?.direction === 'apis') {
                    focusBack();
                    return;
                }
                if (viewState.focus || (document.getElementById('layoutSelect').value === 'circuit' && !expandedModules[moduleId])) {
                    enterFocusMode(moduleId, 'apis', 1);
                    return;
                }
                if (expandedModules[moduleId]) {
                    collapseModule(moduleId);
                } else {
                    expandModule(moduleId);
                }
                renderNodeDetails(node);
                updateStats();
            });
        }

        panel.querySelectorAll('[data-detail-action]').forEach(function (button) {
            button.addEventListener('click', function () {
                var action = button.getAttribute('data-detail-action');
                if (action === 'focus') { enterFocusMode(data.id, 'both', 1); }
                else if (action === 'upstream') { enterFocusMode(data.id, 'in', 1); }
                else if (action === 'downstream') { enterFocusMode(data.id, 'out', 1); }
                else if (action === 'related') { enterFocusMode(data.id, 'both', 1); }
                else if (action === 'trace-from' || action === 'trace-to') {
                    var inputId = action === 'trace-from' ? 'sourceInput' : 'targetInput';
                    document.getElementById(inputId).value = data.name;
                    setPanelOpen('controlPanel', true);
                    showToast(action === 'trace-from' ? '已设置 Trace 起点' : '已设置 Trace 终点');
                }
            });
        });

        // bind adjacent node clicks
        panel.querySelectorAll('.adjacent-list button[data-node-id]').forEach(function (button) {
            button.addEventListener('click', function () {
                var nid = button.getAttribute('data-node-id');
                focusNode(nid, true);
            });
        });
    }

    /* ==========================================================
       Render edge details in right panel
       ========================================================== */
    function renderEdgeDetails(edge) {
        var data = edge.data();
        var panel = document.getElementById('detailsPanel');

        var srcNode = nodeById[data.source];
        var tgtNode = nodeById[data.target];
        var srcName = srcNode ? srcNode.name : data.source;
        var tgtName = tgtNode ? tgtNode.name : data.target;

        var semanticDesc = {
            'DEPENDS_ON': '具体模块间的静态架构依赖。架构分区节点不会作为这种关系的目标。',
            'SCHEDULES_OR_ACTIVATES': 'OS Task/Event 对 RTE dispatcher 或 Runnable 的调度与激活语义。',
            'SPECIAL_ACCESS': 'CDD 的项目或厂商特定例外访问；需要记录资源所有权并遵循 OS/SchM 并发约束。',
            'CALLBACK_TO': '下层模块向上层返回指示、确认或完成通知；不等同于反向依赖。',
            'EXPOSES': '模块暴露或拥有的 API。通过模块的 API Reference 定义。',
            'CALLS_OR_FLOWS_TO': '运行期调用链或数据流向。表示执行顺序或信号传递方向。'
        }[data.type] || '知识图谱中的关系边。';
        if (data.description) { semanticDesc = data.description; }

        var evidenceLink = '';
        if (data.evidence) {
            var isExternal = /^https?:\/\//i.test(data.evidence);
            var evPath = isExternal ? data.evidence : '../AUTOSAR-Knowledge-Graph/' + data.evidence;
            var evLabel = isExternal ? 'AUTOSAR official evidence ↗' : data.evidence;
            evidenceLink = '<a href="' + escapeHtml(evPath) + '" target="_blank" rel="noopener">' + escapeHtml(evLabel) + '</a>';
        }

        var html = '<div class="detail-block">';
        html += '<div class="detail-header"><h2>' + escapeHtml(data.type) + '</h2><button class="drawer-close" type="button" data-close-details aria-label="关闭详情">×</button></div>';
        html += '<div class="detail-field"><span class="field-label">关系类型</span><span class="field-value">' + escapeHtml(data.type) + '</span></div>';
        html += '<div class="detail-field"><span class="field-label">起点</span><span class="field-value">' + escapeHtml(srcName) + ' <code>(' + escapeHtml(data.source) + ')</code></span></div>';
        html += '<div class="detail-field"><span class="field-label">终点</span><span class="field-value">' + escapeHtml(tgtName) + ' <code>(' + escapeHtml(data.target) + ')</code></span></div>';
        if (data.label) {
            html += '<div class="detail-field"><span class="field-label">显示标签</span><span class="field-value">' + escapeHtml(data.label) + '</span></div>';
        }
        if (data.profile) {
            html += '<div class="detail-field"><span class="field-label">Channel / Profile</span><span class="field-value">' + escapeHtml(data.profile) + '</span></div>';
        }
        if (evidenceLink) {
            html += '<div class="detail-field"><span class="field-label">证据</span><span class="field-value">' + evidenceLink + '</span></div>';
        }
        html += '<div class="detail-field"><span class="field-label">语义</span><span class="field-value detail-semantic">' + escapeHtml(semanticDesc) + '</span></div>';
        html += '</div>';

        panel.innerHTML = html;
        panel.scrollTop = 0;
        openDetailsPanel();
        bindDetailsClose();
    }

    /* ==========================================================
       Search index and results
       ========================================================== */
    function buildSearchIndex() {
        searchIndex = allNodes.map(function (n) {
            return {
                id: n.id,
                name: n.name,
                type: n.type,
                layer: n.layer || '',
                classification: n.classification || '',
                source: n.source || '',
                document: n.document || '',
                searchText: (n.name + ' ' + n.id + ' ' + n.type + ' ' + (n.layer || '') + ' ' + (n.classification || '') + ' ' + (n.source || '') + ' ' + (n.document || '')).toLowerCase()
            };
        });
    }

    function searchNodes(query) {
        if (!query || query.trim().length === 0) { return []; }
        var q = query.toLowerCase().trim();
        var results = [];
        var exactMatch = null;

        // prioritize exact name match
        for (var i = 0; i < searchIndex.length; i++) {
            if (searchIndex[i].name.toLowerCase() === q) {
                exactMatch = searchIndex[i];
                break;
            }
        }

        // then partial matches
        for (var i = 0; i < searchIndex.length; i++) {
            if (searchIndex[i].searchText.indexOf(q) >= 0) {
                results.push(searchIndex[i]);
            }
            if (results.length >= 50) { break; }
        }

        // put exact match first
        if (exactMatch) {
            results = [exactMatch].concat(results.filter(function (r) { return r.id !== exactMatch.id; }));
        }

        return results.slice(0, 20);
    }

    function showSearchResults(results) {
        var searchInput = document.getElementById('searchInput');
        var container = document.getElementById('searchResults');
        if (!container) {
            container = document.createElement('div');
            container.id = 'searchResults';
            container.className = 'search-results';
            container.setAttribute('role', 'listbox');
            var searchField = document.querySelector('.search-field');
            if (searchField) { searchField.appendChild(container); }
        }

        if (results.length === 0) {
            container.classList.remove('active');
            searchInput.setAttribute('aria-expanded', 'false');
            searchInput.removeAttribute('aria-activedescendant');
            return;
        }

        selectedSearchIdx = -1;
        var html = '';
        var groups = {
            module: { label: 'MODULES', items: [] },
            api: { label: 'APIs', items: [] },
            'flow-step': { label: 'FLOWS', items: [] },
            concept: { label: 'ARCHITECTURE', items: [] }
        };
        results.forEach(function (result) {
            if (groups[result.type]) { groups[result.type].items.push(result); }
        });
        var itemIndex = 0;
        ['module', 'api', 'flow-step', 'concept'].forEach(function (type) {
            var group = groups[type];
            if (group.items.length === 0) { return; }
            html += '<p class="search-result-group">' + group.label + '</p>';
            group.items.forEach(function (result) {
                html += '<div id="search-result-option-' + itemIndex + '" class="search-result-item" role="option" aria-selected="false" data-idx="' + itemIndex + '" data-node-id="' + escapeHtml(result.id) + '">';
                html += '<span class="type-badge ' + escapeHtml(result.type) + '">' + escapeHtml(result.type) + '</span>';
                html += '<span class="result-copy"><b class="result-name">' + escapeHtml(result.name) + '</b>';
                if (result.layer) {
                    html += '<small class="result-layer">' + escapeHtml(result.layer) + '</small>';
                }
                html += '</span></div>';
                itemIndex += 1;
            });
        });
        container.innerHTML = html;
        container.classList.add('active');
        searchInput.setAttribute('aria-expanded', 'true');

        // bind clicks
        container.querySelectorAll('.search-result-item').forEach(function (item) {
            item.addEventListener('click', function () {
                var nid = item.getAttribute('data-node-id');
                container.classList.remove('active');
                searchInput.value = '';
                searchInput.setAttribute('aria-expanded', 'false');
                searchInput.removeAttribute('aria-activedescendant');
                focusNode(nid, true);
            });
        });
    }

    function selectSearchResult(delta) {
        var container = document.getElementById('searchResults');
        if (!container || !container.classList.contains('active')) { return; }
        var items = container.querySelectorAll('.search-result-item');
        if (items.length === 0) { return; }

        items.forEach(function (item) {
            item.classList.remove('active');
            item.setAttribute('aria-selected', 'false');
        });

        selectedSearchIdx += delta;
        if (selectedSearchIdx < 0) { selectedSearchIdx = items.length - 1; }
        if (selectedSearchIdx >= items.length) { selectedSearchIdx = 0; }

        items[selectedSearchIdx].classList.add('active');
        items[selectedSearchIdx].setAttribute('aria-selected', 'true');
        document.getElementById('searchInput').setAttribute('aria-activedescendant', items[selectedSearchIdx].id);
        items[selectedSearchIdx].scrollIntoView({ block: 'nearest' });
    }

    function confirmSearchSelection() {
        var container = document.getElementById('searchResults');
        if (!container) { return; }
        var activeItem = container.querySelector('.search-result-item.active') ||
            container.querySelector('.search-result-item');
        if (activeItem) {
            var nid = activeItem.getAttribute('data-node-id');
            container.classList.remove('active');
            var searchInput = document.getElementById('searchInput');
            searchInput.value = '';
            searchInput.setAttribute('aria-expanded', 'false');
            searchInput.removeAttribute('aria-activedescendant');
            focusNode(nid, true);
        }
    }

    function hideHoverPreview() {
        if (hoverTimer) {
            clearTimeout(hoverTimer);
            hoverTimer = null;
        }
        var preview = document.getElementById('hoverPreview');
        if (preview) { preview.hidden = true; }
    }

    function showHoverPreview(node, originalEvent) {
        hideHoverPreview();
        var preview = document.getElementById('hoverPreview');
        if (!preview || !node || node.empty()) { return; }
        var clientX = originalEvent && originalEvent.clientX ? originalEvent.clientX : window.innerWidth / 2;
        var clientY = originalEvent && originalEvent.clientY ? originalEvent.clientY : window.innerHeight / 2;
        hoverTimer = setTimeout(function () {
            hoverTimer = null;
            var data = node.data();
            var incoming = node.incomers('edge:visible').length;
            var outgoing = node.outgoers('edge:visible').length;
            var apiCount = apiByParent[data.id] ? apiByParent[data.id].length : 0;
            var html = '<strong>' + escapeHtml(data.name) + '</strong>';
            if (data.layer) { html += '<span>' + escapeHtml(data.layer) + '</span>'; }
            html += '<small>';
            if (data.type === 'module') { html += apiCount + ' APIs · '; }
            html += incoming + ' 入边 · ' + outgoing + ' 出边</small>';
            html += '<em>双击进入 Focus</em>';
            preview.innerHTML = html;
            preview.style.left = Math.max(8, Math.min(clientX + 16, window.innerWidth - 286)) + 'px';
            preview.style.top = Math.min(clientY + 14, window.innerHeight - 154) + 'px';
            preview.hidden = false;
        }, 180);
    }

    function showGraphHint() {
        var hint = document.getElementById('graphHint');
        if (!hint) { return; }
        hint.classList.remove('is-hidden');
        if (hintTimer) { clearTimeout(hintTimer); }
        hintTimer = setTimeout(function () {
            hint.classList.add('is-hidden');
        }, 5000);
    }

    function isEditableTarget(target) {
        if (!target) { return false; }
        return ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(target.tagName) >= 0 || target.isContentEditable;
    }

    /* ==========================================================
       Export PNG
       ========================================================== */
    function exportPng() {
        if (!cy) { return; }
        try {
            var pngData = cy.png({
                output: 'blob',
                bg: '#0A0E17',
                full: true
            });
            var url = URL.createObjectURL(pngData);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'autosar-knowledge-graph.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('PNG 已导出');
        } catch (err) {
            showToast('PNG 导出失败: ' + err.message, true);
        }
    }

    /* ==========================================================
       Toggle fullscreen
       ========================================================== */
    function toggleFullscreen() {
        var stage = document.querySelector('.app-shell');
        if (!document.fullscreenElement) {
            if (stage.requestFullscreen) {
                stage.requestFullscreen().catch(function () {
                    showToast('全屏模式不可用', true);
                });
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }

    /* ==========================================================
       Set up all event handlers
       ========================================================== */
    let litElements;
    function lightWires(node) {
        cy.batch(() => {
            if (litElements) litElements.removeClass('wire-faded wire-in wire-out');
            litElements = null;
            if (!node || viewState.trace || viewState.focus) return;
            litElements = getVisibleElements();
            litElements.difference(node.closedNeighborhood()).addClass('wire-faded');
            node.incomers('edge').intersection(litElements).addClass('wire-in');
            node.outgoers('edge').intersection(litElements).addClass('wire-out');
        });
    }

    function setupEvents() {
        /* --- Node click --- */
        cy.on('tap', 'node', function (evt) {
            var node = evt.target;
            hideHoverPreview();
            if (viewState.focus && !node.hasClass('focus-member')) return;
            if (viewState.focus && viewState.focus.nodeId !== node.id()) {
                enterFocusMode(node.id(), 'both', 1);
                return;
            }
            viewState.selectedNodeId = node.id();
            if (!viewState.focus) syncApiDetailMode(node.id());
            updateContextActions();
            renderNodeDetails(node);
            scheduleMiniMap();
        });

        /* --- Edge click --- */
        cy.on('tap', 'edge', function (evt) {
            var edge = evt.target;
            viewState.selectedNodeId = null;
            cy.nodes(':selected').unselect();
            updateContextActions();
            applyLOD(getLOD(cy.zoom()), true);
            renderEdgeDetails(edge);
        });

        /* --- Edge label focus: compact by default, full text on hover --- */
        cy.on('mouseover', 'edge', function (evt) {
            evt.target.removeClass('lod-no-label');
            evt.target.addClass('edge-label-focus');
        });

        cy.on('mouseout', 'edge', function (evt) {
            evt.target.removeClass('edge-label-focus');
            if (viewState.lod === 'overview' || viewState.lod === 'architecture' ||
                (viewState.lod === 'engineering' && evt.target.data('type') === 'EXPOSES')) {
                evt.target.addClass('lod-no-label');
            }
        });

        /* --- 延迟预览避免密集节点上的 tooltip 闪烁。 --- */
        cy.on('mouseover', 'node', function (evt) {
            lightWires(evt.target);
            evt.target.addClass('node-hover');
            showHoverPreview(evt.target, evt.originalEvent);
        });

        cy.on('mouseout', 'node', function (evt) {
            lightWires();
            evt.target.removeClass('node-hover');
            hideHoverPreview();
        });

        /* --- 让轨道装饰与 Cytoscape 使用同一模型坐标系。 --- */
        cy.on('pan zoom resize', function () {
            syncOrbitBackdrop();
            handleViewportChange();
            hideHoverPreview();
        });

        /* --- Background click: deselect --- */
        cy.on('tap', function (evt) {
            if (evt.target === cy) {
                closeDetailsPanel();
                viewState.selectedNodeId = null;
                updateContextActions();
                scheduleMiniMap();
            }
        });

        /* --- Unselect edge when node selected --- */
        cy.on('select', 'node', function () {
            cy.edges().unselect();
        });

        /* --- 双击进入局部图，API 展开由详情面板显式控制。 --- */
        cy.on('dbltap', 'node', function (evt) {
            hideHoverPreview();
            if (!viewState.focus) enterFocusMode(evt.target.id(), 'both', 1);
        });

        /* --- Search input --- */
        var searchInput = document.getElementById('searchInput');
        var searchTimeout = null;
        searchInput.addEventListener('input', function () {
            if (searchTimeout) { clearTimeout(searchTimeout); }
            var q = searchInput.value;
            searchTimeout = setTimeout(function () {
                var results = searchNodes(q);
                showSearchResults(results);
            }, 150);
        });

        searchInput.addEventListener('keydown', function (evt) {
            if (evt.key === 'ArrowDown') {
                evt.preventDefault();
                selectSearchResult(1);
            } else if (evt.key === 'ArrowUp') {
                evt.preventDefault();
                selectSearchResult(-1);
            } else if (evt.key === 'Enter') {
                evt.preventDefault();
                var container = document.getElementById('searchResults');
                if (container && container.classList.contains('active')) {
                    confirmSearchSelection();
                } else {
                    // direct search: find first match
                    var q = searchInput.value.trim();
                    if (q) {
                        var results = searchNodes(q);
                        if (results.length > 0) {
                            focusNode(results[0].id, true);
                        }
                    }
                }
            } else if (evt.key === 'Escape') {
                var container2 = document.getElementById('searchResults');
                if (container2) { container2.classList.remove('active'); }
                searchInput.value = '';
                searchInput.setAttribute('aria-expanded', 'false');
                searchInput.removeAttribute('aria-activedescendant');
                searchInput.blur();
            }
        });

        searchInput.addEventListener('blur', function () {
            setTimeout(function () {
                var container = document.getElementById('searchResults');
                if (container) { container.classList.remove('active'); }
                searchInput.setAttribute('aria-expanded', 'false');
                searchInput.removeAttribute('aria-activedescendant');
            }, 200);
        });

        /* --- Global keyboard shortcuts --- */
        document.addEventListener('keydown', function (evt) {
            if (document.getElementById('atlas').open) { return; }
            var editable = isEditableTarget(evt.target);
            var commandSearch = (evt.ctrlKey || evt.metaKey) && evt.key.toLowerCase() === 'k';
            if ((evt.key === '/' && !editable) || commandSearch) {
                evt.preventDefault();
                searchInput.focus();
                searchInput.select();
            }
            if (editable && evt.key !== 'Escape') { return; }
            if (evt.key.toLowerCase() === 'f' && !evt.ctrlKey && !evt.metaKey) {
                evt.preventDefault();
                if (evt.shiftKey) { fitSelection(); }
                else { fitAll(true); }
            }
            if (evt.target.tagName === 'SELECT') return;
            if (viewState.trace && ['ArrowLeft', 'ArrowRight'].includes(evt.key)) {
                evt.preventDefault();
                showTraceStep(viewState.trace.index + (evt.key === 'ArrowRight' ? 1 : -1), true);
            }
            if (evt.key === 'Escape' && viewState.trace) {
                evt.preventDefault();
                clearPath();
            } else if (evt.key === 'Escape' && viewState.focus) {
                evt.preventDefault();
                exitFocusMode(true);
            } else if (evt.key === 'Escape') {
                closeDetailsPanel();
                setPanelOpen('controlPanel', false);
            }
        });

        document.addEventListener('fullscreenchange', function () {
            setTimeout(function () {
                if (!cy) { return; }
                cy.resize();
                var elements = getSelectionElements();
                if (elements && !elements.empty()) { fitElements(elements, { padding: 36 }); }
                else { fitAll(false); }
            }, getMotionDuration('fast'));
        });

        window.addEventListener('resize', function () {
            if (!cy) { return; }
            if (resizeFrame) { return; }
            resizeFrame = window.requestAnimationFrame(function () {
                resizeFrame = null;
                cy.resize();
                handleViewportChange();
            });
        });
    }

    /* ==========================================================
       Set up UI control bindings
       ========================================================== */
    function setupControls() {
        document.querySelectorAll('[data-open-panel]').forEach(function (button) {
            button.addEventListener('click', function () {
                var panelId = button.getAttribute('data-open-panel');
                var panel = document.getElementById(panelId);
                setPanelOpen(panelId, !panel.classList.contains('is-open'));
            });
        });
        document.querySelectorAll('[data-close-panel]').forEach(function (button) {
            button.addEventListener('click', function () {
                setPanelOpen(button.getAttribute('data-close-panel'), false);
            });
        });

        document.querySelectorAll('[data-context-action]').forEach(function (button) {
            button.addEventListener('click', function () {
                if (!viewState.selectedNodeId) { return; }
                var action = button.getAttribute('data-context-action');
                if (action === 'focus' || action === 'related') {
                    enterFocusMode(viewState.selectedNodeId, 'both', 1);
                } else if (action === 'upstream') {
                    enterFocusMode(viewState.selectedNodeId, 'in', 1);
                } else if (action === 'downstream') {
                    enterFocusMode(viewState.selectedNodeId, 'out', 1);
                }
            });
        });

        /* --- Filters --- */
        var filterIds = [
            'filterModules', 'filterApis', 'filterConcepts', 'filterFlows',
            'filterDepends', 'filterSchedules', 'filterSpecial', 'filterCallbacks',
            'filterExposes', 'filterFlowsTo'
        ];
        filterIds.forEach(function (id) {
            var el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', function () {
                    if (id === 'filterApis') {
                        viewState.apiDetail = el.checked ? 'all' : 'hidden';
                        document.getElementById('apiDetailSelect').value = viewState.apiDetail;
                        expandedModules = {};
                    }
                    applyVisibility();
                    // update expanded state if API filter toggled
                    if (id === 'filterApis' && !el.checked) {
                        // hide all APIs that aren't expanded
                        cy.nodes('[type="api"]').forEach(function (n) {
                            var parent = n.data('parentModule');
                            if (!parent || !expandedModules[parent]) {
                                n.data('_visible', false);
                                n.style('display', 'none');
                            }
                        });
                        updateStats();
                    }
                    if (['filterModules', 'filterApis', 'filterConcepts', 'filterFlows'].indexOf(id) >= 0) {
                        runLayout(document.getElementById('layoutSelect').value);
                    }
                });
            }
        });

        /* --- Layout selector --- */
        document.getElementById('layoutSelect').addEventListener('change', function () {
            if (viewState.focus) { exitFocusMode(false); }
            if (viewState.trace) { clearPath(); }
            runLayout(this.value);
        });

        /* --- Toolbar buttons --- */
        document.getElementById('fitButton').addEventListener('click', function () {
            fitAll(true);
        });
        document.getElementById('fitSelectionButton').addEventListener('click', fitSelection);
        document.getElementById('zoomInButton').addEventListener('click', function () {
            if (cy) { setZoom(cy.zoom() * ZOOM_LIMITS.step); }
        });
        document.getElementById('zoomOutButton').addEventListener('click', function () {
            if (cy) { setZoom(cy.zoom() / ZOOM_LIMITS.step); }
        });
        document.getElementById('exportButton').addEventListener('click', exportPng);
        document.getElementById('fullscreenButton').addEventListener('click', toggleFullscreen);

        /* --- Reset view --- */
        document.getElementById('resetViewButton').addEventListener('click', function () {
            // reset filters to default
            document.getElementById('filterModules').checked = true;
            document.getElementById('filterApis').checked = false;
            document.getElementById('filterConcepts').checked = true;
            document.getElementById('filterFlows').checked = false;
            document.getElementById('filterDepends').checked = true;
            document.getElementById('filterSchedules').checked = true;
            document.getElementById('filterSpecial').checked = true;
            document.getElementById('filterCallbacks').checked = false;
            document.getElementById('filterExposes').checked = true;
            document.getElementById('filterFlowsTo').checked = true;
            expandedModules = {};
            viewState.apiDetail = 'hidden';
            document.getElementById('apiDetailSelect').value = 'hidden';
            if (viewState.focus) { exitFocusMode(false); }
            applyVisibility();
            clearPath();
            document.getElementById('layoutSelect').value = 'circuit';
            runLayout('circuit');
        });

        /* --- Show all APIs --- */
        document.getElementById('showAllApisButton').addEventListener('click', function () {
            viewState.apiDetail = 'all';
            document.getElementById('apiDetailSelect').value = 'all';
            syncApiDetailMode();
            document.getElementById('layoutSelect').value = 'semantic';
            runLayout('semantic');
            showToast('已显示全部 ' + (GRAPH_DATA.meta.apiCount || 0) + ' 个 API；已启用 LOD 降载');
        });

        document.getElementById('apiDetailSelect').addEventListener('change', function () {
            viewState.apiDetail = this.value;
            syncApiDetailMode();
            if (this.value === 'all') {
                showToast('显示全部 API 可能降低图谱性能；LOD 将自动控制信息密度');
            }
        });

        /* --- Path finding --- */
        document.getElementById('findPathButton').addEventListener('click', function () {
            var srcVal = document.getElementById('sourceInput').value.trim();
            var tgtVal = document.getElementById('targetInput').value.trim();

            if (!srcVal || !tgtVal) {
                document.getElementById('pathStatus').textContent = '请输入起点和终点名称或 ID。';
                document.getElementById('pathStatus').className = 'path-status error';
                return;
            }

            // resolve by name or ID
            function resolveId(input) {
                // try direct ID match
                if (nodeById[input]) { return input; }
                // try name match (case-insensitive)
                var lower = input.toLowerCase();
                for (var key in nodeById) {
                    if (nodeById[key].name.toLowerCase() === lower) {
                        return key;
                    }
                }
                // try partial name match
                for (var key2 in nodeById) {
                    if (nodeById[key2].name.toLowerCase().indexOf(lower) >= 0) {
                        return key2;
                    }
                }
                return null;
            }

            var srcId = resolveId(srcVal);
            var tgtId = resolveId(tgtVal);

            if (!srcId) {
                document.getElementById('pathStatus').textContent = '未找到起点: ' + srcVal;
                document.getElementById('pathStatus').className = 'path-status error';
                return;
            }
            if (!tgtId) {
                document.getElementById('pathStatus').textContent = '未找到终点: ' + tgtVal;
                document.getElementById('pathStatus').className = 'path-status error';
                return;
            }

            findPath(srcId, tgtId);
        });

        document.getElementById('clearPathButton').addEventListener('click', clearPath);

        document.getElementById('focusBackButton').addEventListener('click', focusBack);
        document.getElementById('exitFocusButton').addEventListener('click', function () {
            exitFocusMode(true);
        });
        document.getElementById('tracePreviousButton').addEventListener('click', function () {
            if (viewState.trace) { showTraceStep(viewState.trace.index - 1, true); }
        });
        document.getElementById('traceNextButton').addEventListener('click', function () {
            if (viewState.trace) { showTraceStep(viewState.trace.index + 1, true); }
        });
        document.getElementById('traceCloseButton').addEventListener('click', clearPath);
        document.getElementById('helpButton').addEventListener('click', showGraphHint);
        document.getElementById('miniMap').addEventListener('click', centerFromMiniMap);

        document.querySelector('.mini-map-shell').addEventListener('toggle', scheduleMiniMap);
    }

    /* ==========================================================
       Initialize graph
       ========================================================== */
    function getEdgeCanvasLabel(edge) {
        if (edge.type === 'SCHEDULES_OR_ACTIVATES') { return 'Task / Event'; }
        if (edge.type === 'SPECIAL_ACCESS') { return 'CDD direct access'; }
        if (edge.type === 'CALLBACK_TO') { return edge.profile || 'Callback'; }
        if (edge.type === 'DEPENDS_ON') {
            // I/O 扇出共享同一 profile，默认只保留入口标签；悬停仍展示完整关系语义。
            if (edge.profile === 'I/O' &&
                (edge.source === 'module:iohwab' || edge.target === 'concept:hardware')) {
                return '';
            }
            return edge.profile || edge.label || '';
        }
        return '';
    }

    function getEdgeLabelAnchor(edge) {
        if (edge.target === 'concept:hardware') { return 'source'; }
        return 'center';
    }

    function initializeGraph() {
        loadData();

        var elements = [];
        allNodes.forEach(function (n) {
            elements.push({
                group: 'nodes',
                data: {
                    id: n.id,
                    name: n.name,
                    shortName: circuitLabel(n),
                    tint: circuitTint(n),
                    type: n.type,
                    layer: n.layer || '',
                    classification: n.classification || '',
                    source: n.source || '',
                    document: n.document || '',
                    parentModule: n.parentModule || '',
                    _visible: n._visible
                }
            });
        });

        allEdges.forEach(function (e) {
            elements.push({
                group: 'edges',
                data: {
                    id: e.id,
                    source: e.source,
                    target: e.target,
                    type: e.type,
                    label: e.label || '',
                    canvasLabel: getEdgeCanvasLabel(e),
                    labelAnchor: getEdgeLabelAnchor(e),
                    profile: e.profile || '',
                    description: e.description || '',
                    evidence: e.evidence || '',
                    release: e.release || '',
                    _visible: false  // computed in applyVisibility
                }
            });
        });

        var container = document.getElementById('graph');
        var loadingOverlay = document.getElementById('loadingOverlay');

        keepCanvasZoomGesture(container);
        cy = cytoscape({
            container: container,
            elements: elements,
            style: buildStyles(),
            layout: { name: 'preset' },  // placeholder, the selected layout runs next
            minZoom: ZOOM_LIMITS.min,
            maxZoom: ZOOM_LIMITS.max,
            pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
            hideEdgesOnViewport: true,
            textureOnViewport: true,
            motionBlur: false
        });

        // hide loading overlay
        if (loadingOverlay) {
            loadingOverlay.style.display = 'none';
        }

        buildSearchIndex();
        setupEvents();
        setupControls();

        // initial visibility
        applyVisibility();
        updateZoomUi();
        updateTraceControls();
        updateFocusUi();
        showGraphHint();

        // run default layout
        runLayout('circuit');
    }

    /* ==========================================================
       Bootstrap
       ========================================================== */
    function bootstrap() {
        // check cytoscape
        if (typeof cytoscape === 'undefined') {
            var errEl = document.getElementById('engineError');
            if (errEl) { errEl.hidden = false; }
            var loadingEl = document.getElementById('loadingOverlay');
            if (loadingEl) { loadingEl.style.display = 'none'; }
            return;
        }

        // check data
        if (!window.AUTOSAR_GRAPH || !window.AUTOSAR_GRAPH.nodes) {
            var errEl2 = document.getElementById('engineError');
            if (errEl2) {
                errEl2.hidden = false;
                errEl2.querySelector('strong').textContent = '图数据未载入';
                errEl2.querySelector('p').textContent = '请确认 viewer/data/graph-data.js 存在并包含 window.AUTOSAR_GRAPH。';
            }
            return;
        }

        try {
            initializeGraph();
            console.log('AUTOSAR Architecture Atlas ready — ' +
                GRAPH_DATA.meta.nodeCount + ' nodes, ' +
                GRAPH_DATA.meta.edgeCount + ' edges');
        } catch (err) {
            console.error('图谱初始化失败:', err);
            var errEl3 = document.getElementById('engineError');
            if (errEl3) {
                errEl3.hidden = false;
                errEl3.querySelector('strong').textContent = '初始化失败';
                errEl3.querySelector('p').textContent = err.message;
            }
            var loadingEl2 = document.getElementById('loadingOverlay');
            if (loadingEl2) { loadingEl2.style.display = 'none'; }
        }
    }

    document.addEventListener('atlasNavigate', function (event) {
        clearPath();
        closeDetailsPanel();
        setPanelOpen('controlPanel', false);
        if (event.detail.path) {
            startTrace(event.detail.path, event.detail.edges);
        } else {
            focusNode(event.detail.id, true);
        }
    });

    // wait for DOM + scripts
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
