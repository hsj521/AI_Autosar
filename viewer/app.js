/* ============================================================
   AUTOSAR Engineering Brain — Interactive Knowledge Graph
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
    }

    function openDetailsPanel() {
        setPanelOpen('controlPanel', false);
        setPanelOpen('detailsPanel', true);
    }

    function closeDetailsPanel() {
        setPanelOpen('detailsPanel', false);
        if (cy) { cy.$(':selected').unselect(); }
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
    var edgeById = {};
    var apiByParent = {};       // parent module ID -> [api node ids]
    var expandedModules = {};   // moduleId -> bool
    var cy = null;
    var pathHighlighted = false;
    var searchIndex = [];
    var selectedSearchIdx = -1;
    var FORCE_LAYOUT_LABEL_LIMIT = 5;
    var activeLayoutRun = null;
    var orbitBackdropFrame = null;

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

        edgeById = {};
        allEdges.forEach(function (e) { edgeById[e.id] = e; });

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
                    'font-size': '16px',
                    'font-family': '"Noto Sans SC","Microsoft YaHei UI",sans-serif',
                    'font-weight': 'bold',
                    'text-valign': 'bottom',
                    'text-halign': 'center',
                    'text-margin-y': 8,
                    'text-wrap': 'wrap',
                    'text-max-width': '150px',
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.94,
                    'text-background-padding': 4,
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
                    'font-size': '14px',
                    'font-family': '"JetBrains Mono","Cascadia Mono","Consolas",monospace',
                    'text-valign': 'bottom',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-margin-y': 5,
                    'text-max-width': '120px',
                    'text-background-color': '#0F1521',
                    'text-background-opacity': 0.94,
                    'text-background-padding': 3,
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
                    'taxi-turn-min-distance': 24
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

    function getLayoutZoomFloor(layoutName) {
        var isMobile = window.innerWidth <= 720;
        var desktopFloors = {
            orbit: 0.64,
            semantic: 0.56,
            cose: 0.68,
            breadthfirst: 0.54,
            concentric: 0.56
        };
        var mobileFloors = {
            orbit: 0.72,
            semantic: 0.64,
            cose: 0.74,
            breadthfirst: 0.64,
            concentric: 0.66
        };
        var floors = isMobile ? mobileFloors : desktopFloors;
        return floors[layoutName] || (isMobile ? 0.68 : 0.60);
    }

    function getEffectiveLayoutZoomFloor(layoutName) {
        var floor = getLayoutZoomFloor(layoutName);
        var hasVisibleApis = cy && cy.nodes('[type="api"]').filter(function (node) {
            return node.visible();
        }).length > 0;
        if (hasVisibleApis) {
            floor = Math.max(floor, window.innerWidth <= 720 ? 0.82 : 0.76);
        }
        return floor;
    }

    function applyReadableZoomConstraint(layoutName) {
        if (!cy) { return getLayoutZoomFloor(layoutName); }
        var floor = getEffectiveLayoutZoomFloor(layoutName);
        cy.minZoom(floor);
        if (cy.zoom() < floor) { cy.zoom(floor); }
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
        if (!cy || layoutName === 'orbit' || layoutName === 'semantic') { return; }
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

    function centerLayoutViewport(layoutName) {
        var focusNodeIds = {
            orbit: 'concept:hardware',
            semantic: 'module:rte',
            cose: 'concept:hardware',
            breadthfirst: 'module:pdur',
            concentric: 'concept:hardware'
        };
        var focusNode = cy.getElementById(focusNodeIds[layoutName]);
        if (!focusNode.empty() && focusNode.visible()) {
            cy.center(focusNode);
        } else {
            cy.center();
        }
    }

    function fitVisibleGraph(layoutName, padding) {
        if (!cy) { return; }
        var floor = applyReadableZoomConstraint(layoutName);
        cy.fit(cy.elements(':visible'), padding);
        if (cy.zoom() <= floor + 0.001) {
            cy.zoom(floor);
            centerLayoutViewport(layoutName);
        }
        syncOrbitBackdrop();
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
        var stageModes = ['orbit-mode', 'semantic-mode', 'cose-mode', 'breadthfirst-mode', 'concentric-mode'];
        if (stage) {
            stage.classList.remove.apply(stage.classList, stageModes);
            stage.classList.add(layoutName + '-mode');
        }
        if (!cy) { return; }

        cy.nodes().removeClass('atlas-planet atlas-core atlas-anchor orbit-planet orbit-core orbit-anchor node-hover');
        cy.edges().removeClass('atlas-edge orbit-edge semantic-edge force-edge force-label-primary hierarchy-edge impact-edge');
        cy.nodes('[type="module"]').addClass('atlas-planet');
        cy.getElementById('concept:hardware').addClass('atlas-core');
        cy.nodes('[type="concept"]').forEach(function (node) {
            if (node.id() !== 'concept:hardware') { node.addClass('atlas-anchor'); }
        });

        var layoutEdgeClass = {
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
                    spacingFactor: 2.20,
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
            // Cytoscape 的 layout fit 可能把 display:none 节点的旧边界计入缩放；稳定后仅适配可见元素。
            cy.fit(cy.elements(':visible'), layoutName === 'orbit' ? 70 : 100);
            // 窄屏优先保证节点可读，允许用户通过拖动画布浏览完整架构。
            var minReadableZoom = getLayoutZoomFloor(layoutName);
            minReadableZoom = applyReadableZoomConstraint(layoutName);
            if (cy.zoom() <= minReadableZoom + 0.001) {
                cy.zoom(minReadableZoom);
                centerLayoutViewport(layoutName);
                if (layoutName === 'semantic' && window.innerWidth > 720) {
                    cy.panBy({ x: 0, y: 42 });
                } else if (layoutName === 'cose' && window.innerWidth > 720) {
                    cy.panBy({ x: 0, y: 70 });
                } else if (layoutName === 'concentric') {
                    cy.panBy({ x: 0, y: 36 });
                }
            }
            syncOrbitBackdrop();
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

        updateStats();
    }

    /* ==========================================================
       Update visible node/edge stats
       ========================================================== */
    function updateStats() {
        if (!cy) { return; }
        var visibleNodes = cy.nodes().filter(function (n) { return n.data('_visible'); });
        var visibleEdges = cy.edges().filter(function (e) { return e.data('_visible'); });
        document.getElementById('visibleNodeCount').textContent = visibleNodes.length;
        document.getElementById('visibleEdgeCount').textContent = visibleEdges.length;
    }

    /* ==========================================================
       Focus / center on a node
       ========================================================== */
    function focusNode(nodeId) {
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

        cy.animate({
            fit: { eles: node, padding: 120 },
            center: { eles: node },
            duration: 400
        });

        node.addClass('highlighted');
        setTimeout(function () { node.removeClass('highlighted'); }, 2000);
        node.select();
        renderNodeDetails(node);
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

        // fit to show expanded nodes
        applyReadableZoomConstraint(document.getElementById('layoutSelect').value);
        cy.animate({
            fit: { eles: cy.getElementById(moduleId).union(apiNodes), padding: 100 },
            duration: 400
        });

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

        fitVisibleGraph(document.getElementById('layoutSelect').value, 60);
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

        // make all path nodes visible
        var pathNodeSet = {};
        path.forEach(function (nid) { pathNodeSet[nid] = true; });

        cy.batch(function () {
            path.forEach(function (nid) {
                var n = cy.getElementById(nid);
                if (!n.data('_visible')) {
                    n.data('_visible', true);
                    n.style('display', 'element');
                }
                n.addClass('path-node');
            });

            // highlight path edges
            for (var i = 0; i < path.length - 1; i++) {
                var s = path[i];
                var t = path[i + 1];
                var connectingEdges = cy.getElementById(s).edgesTo(cy.getElementById(t));
                if (connectingEdges.length === 0 && !isDirected) {
                    connectingEdges = cy.getElementById(s).edgesWith(cy.getElementById(t));
                }
                connectingEdges.forEach(function (e) {
                    if (!e.data('_visible')) {
                        e.data('_visible', true);
                        e.style('display', 'element');
                    }
                    e.addClass('path-edge');
                });
            }

            // dim everything else
            cy.nodes().forEach(function (n) {
                if (!pathNodeSet[n.id()]) {
                    n.addClass('dimmed');
                }
            });
            cy.edges().forEach(function (e) {
                if (!e.hasClass('path-edge')) {
                    e.addClass('dimmed');
                }
            });
        });

        pathHighlighted = true;

        // build path display
        var pathDisplay = path.map(function (nid, idx) {
            var n = cy.getElementById(nid);
            return (idx + 1) + '. ' + escapeHtml(n.data('name'));
        }).join('\n');

        var statusText = (isDirected ? '有向' : '无向（回退）') + '最短路径，' + path.length + ' 步';
        if (routePreference) {
            statusText += ' · route: ' + routePreference;
        }
        document.getElementById('pathStatus').textContent = statusText;
        document.getElementById('pathStatus').className = 'path-status success';

        // render in details panel
        renderPathDetails(path, isDirected, routePreference);

        // fit to path
        cy.animate({
            fit: { eles: cy.nodes('.path-node'), padding: 100 },
            duration: 400
        });

        updateStats();
    }

    function clearPath() {
        if (!cy) { return; }
        cy.batch(function () {
            cy.nodes('.path-node').removeClass('path-node');
            cy.edges('.path-edge').removeClass('path-edge');
            cy.nodes('.dimmed').removeClass('dimmed');
            cy.edges('.dimmed').removeClass('dimmed');
        });
        pathHighlighted = false;
        applyVisibility();
        document.getElementById('pathStatus').textContent = '选择任意两个节点分析依赖或调用路径。';
        document.getElementById('pathStatus').className = 'path-status';
        updateStats();
    }

    /* ==========================================================
       Render node details in right panel
       ========================================================== */
    function renderNodeDetails(node) {
        var data = node.data();
        var panel = document.getElementById('detailsPanel');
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
        var isExpanded = expandedModules[moduleId];
        var hasApis = apiByParent[moduleId] && apiByParent[moduleId].length > 0;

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
        html += '<div class="detail-field"><span class="field-label">入边</span><span class="field-value">' + inEdges.length + '</span></div>';
        html += '<div class="detail-field"><span class="field-label">出边</span><span class="field-value">' + outEdges.length + '</span></div>';
        if (edgeTypeStr) {
            html += '<div class="detail-field"><span class="field-label">关系</span><span class="field-value">' + escapeHtml(edgeTypeStr) + '</span></div>';
        }
        html += '</div>';

        // Module actions
        if (isModule && hasApis) {
            html += '<div class="detail-block">';
            html += '<h3>操作</h3>';
            html += '<div class="detail-actions">';
            html += '<button id="detailExpandBtn" type="button">' + escapeHtml(expandLabel) + '</button>';
            html += '</div></div>';
        }

        // Adjacent nodes
        html += '<div class="detail-block"><h3>相邻节点 (' + connectedEdges.length + ')</h3>';
        if (connectedEdges.length === 0) {
            html += '<p style="color:var(--text-muted);font-size:12px;">无相邻节点</p>';
        } else {
            html += '<ul class="adjacent-list">';
            connectedEdges.forEach(function (e) {
                var isSource = (e.data('source') === data.id);
                var otherId = isSource ? e.data('target') : e.data('source');
                var otherNode = nodeById[otherId];
                var otherName = otherNode ? otherNode.name : otherId;
                var dirIcon = isSource ? '→' : '←';
                var etype = e.data('type');
                html += '<li data-node-id="' + escapeHtml(otherId) + '" title="' + escapeHtml(etype) + '">';
                html += '<span class="adj-dir">' + dirIcon + '</span>';
                html += '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(otherName) + '</span>';
                html += '<span style="font-size:10px;color:var(--text-muted);flex-shrink:0;">' + escapeHtml(etype) + '</span>';
                html += '</li>';
            });
            html += '</ul>';
        }
        html += '</div>';

        panel.innerHTML = html;
        openDetailsPanel();
        bindDetailsClose();

        // bind expand/collapse button
        var expandBtn = document.getElementById('detailExpandBtn');
        if (expandBtn) {
            expandBtn.addEventListener('click', function () {
                if (expandedModules[moduleId]) {
                    collapseModule(moduleId);
                } else {
                    expandModule(moduleId);
                }
                renderNodeDetails(node);
                updateStats();
            });
        }

        // bind adjacent node clicks
        panel.querySelectorAll('.adjacent-list li[data-node-id]').forEach(function (li) {
            li.addEventListener('click', function () {
                var nid = li.getAttribute('data-node-id');
                focusNode(nid);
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
        html += '<div class="detail-field"><span class="field-label">起点</span><span class="field-value">' + escapeHtml(srcName) + ' <code style="font-size:10px;">(' + escapeHtml(data.source) + ')</code></span></div>';
        html += '<div class="detail-field"><span class="field-label">终点</span><span class="field-value">' + escapeHtml(tgtName) + ' <code style="font-size:10px;">(' + escapeHtml(data.target) + ')</code></span></div>';
        if (data.label) {
            html += '<div class="detail-field"><span class="field-label">显示标签</span><span class="field-value">' + escapeHtml(data.label) + '</span></div>';
        }
        if (data.profile) {
            html += '<div class="detail-field"><span class="field-label">Channel / Profile</span><span class="field-value">' + escapeHtml(data.profile) + '</span></div>';
        }
        if (evidenceLink) {
            html += '<div class="detail-field"><span class="field-label">证据</span><span class="field-value">' + evidenceLink + '</span></div>';
        }
        html += '<div class="detail-field"><span class="field-label">语义</span><span class="field-value" style="font-size:12px;line-height:1.5;">' + escapeHtml(semanticDesc) + '</span></div>';
        html += '</div>';

        panel.innerHTML = html;
        openDetailsPanel();
        bindDetailsClose();
    }

    /* ==========================================================
       Render path details
       ========================================================== */
    function renderPathDetails(path, isDirected, routePreference) {
        var panel = document.getElementById('detailsPanel');

        var html = '<div class="detail-block">';
        html += '<div class="detail-header"><h2>路径分析</h2><button class="drawer-close" type="button" data-close-details aria-label="关闭详情">×</button></div>';
        html += '<h3>路径分析结果</h3>';
        html += '<p style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">';
        html += (isDirected ? '有向' : '无向（回退）') + '最短路径，共 ' + path.length + ' 个节点';
        if (routePreference) {
            html += '；route: ' + escapeHtml(routePreference);
        }
        html += '</p>';
        html += '<ol class="path-node-list">';
        path.forEach(function (nid, idx) {
            var n = nodeById[nid];
            var name = n ? n.name : nid;
            var typeClass = n ? n.type : '';
            html += '<li>';
            html += '<span class="path-step-num">' + (idx + 1) + '</span>';
            if (n && n.type) {
                html += '<span class="type-badge ' + typeClass + '" style="font-size:9px;padding:0 4px;">' + escapeHtml(n.type) + '</span>';
            }
            html += '<span>' + escapeHtml(name) + '</span>';
            if (idx < path.length - 1) {
                var nextNode = cy.getElementById(path[idx + 1]);
                var candidates = cy.getElementById(nid).edgesTo(nextNode);
                if (candidates.length === 0 && !isDirected) {
                    candidates = cy.getElementById(nid).edgesWith(nextNode);
                }
                var relation = candidates.filter(function (edge) {
                    return isPathEdgeEnabled(edge);
                }).sort(function (a, b) {
                    return getPathEdgeCost(a, routePreference) - getPathEdgeCost(b, routePreference);
                })[0];
                if (relation) {
                    html += '<small class="path-relation">' +
                        escapeHtml(relation.data('type')) + ' · ' +
                        escapeHtml(relation.data('label') || '') + ' · ' +
                        escapeHtml(relation.data('profile') || '') +
                        '</small>';
                }
            }
            html += '</li>';
        });
        html += '</ol>';
        html += '</div>';

        panel.innerHTML = html;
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
        var container = document.getElementById('searchResults');
        if (!container) {
            container = document.createElement('div');
            container.id = 'searchResults';
            container.className = 'search-results';
            var searchField = document.querySelector('.search-field');
            if (searchField) { searchField.appendChild(container); }
        }

        if (results.length === 0) {
            container.classList.remove('active');
            return;
        }

        selectedSearchIdx = -1;
        var html = '';
        results.forEach(function (r, idx) {
            html += '<div class="search-result-item" data-idx="' + idx + '" data-node-id="' + escapeHtml(r.id) + '">';
            html += '<span class="type-badge ' + escapeHtml(r.type) + '">' + escapeHtml(r.type) + '</span>';
            html += '<span class="result-name">' + escapeHtml(r.name) + '</span>';
            if (r.layer) {
                html += '<span class="result-layer">' + escapeHtml(r.layer) + '</span>';
            }
            html += '</div>';
        });
        container.innerHTML = html;
        container.classList.add('active');

        // bind clicks
        container.querySelectorAll('.search-result-item').forEach(function (item) {
            item.addEventListener('click', function () {
                var nid = item.getAttribute('data-node-id');
                container.classList.remove('active');
                document.getElementById('searchInput').value = '';
                focusNode(nid);
            });
        });
    }

    function selectSearchResult(delta) {
        var container = document.getElementById('searchResults');
        if (!container || !container.classList.contains('active')) { return; }
        var items = container.querySelectorAll('.search-result-item');
        if (items.length === 0) { return; }

        items.forEach(function (item) { item.classList.remove('active'); });

        selectedSearchIdx += delta;
        if (selectedSearchIdx < 0) { selectedSearchIdx = items.length - 1; }
        if (selectedSearchIdx >= items.length) { selectedSearchIdx = 0; }

        items[selectedSearchIdx].classList.add('active');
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
            document.getElementById('searchInput').value = '';
            focusNode(nid);
        }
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
        var stage = document.querySelector('.graph-stage');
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
    function setupEvents() {
        /* --- Node click --- */
        cy.on('tap', 'node', function (evt) {
            var node = evt.target;
            renderNodeDetails(node);
        });

        /* --- Edge click --- */
        cy.on('tap', 'edge', function (evt) {
            var edge = evt.target;
            renderEdgeDetails(edge);
        });

        /* --- Edge label focus: compact by default, full text on hover --- */
        cy.on('mouseover', 'edge', function (evt) {
            evt.target.addClass('edge-label-focus');
        });

        cy.on('mouseout', 'edge', function (evt) {
            evt.target.removeClass('edge-label-focus');
        });

        /* --- 节点悬停只做轻量放大，保持全局空间稳定 --- */
        cy.on('mouseover', 'node[type="module"]', function (evt) {
            evt.target.addClass('node-hover');
        });

        cy.on('mouseout', 'node[type="module"]', function (evt) {
            evt.target.removeClass('node-hover');
        });

        /* --- 让轨道装饰与 Cytoscape 使用同一模型坐标系。 --- */
        cy.on('pan zoom resize', syncOrbitBackdrop);

        /* --- Background click: deselect --- */
        cy.on('tap', function (evt) {
            if (evt.target === cy) {
                closeDetailsPanel();
                if (pathHighlighted) { clearPath(); }
            }
        });

        /* --- Programmatic select also renders details --- */
        cy.on('select', 'node', function (evt) {
            var node = evt.target;
            renderNodeDetails(node);
        });

        /* --- Unselect edge when node selected --- */
        cy.on('select', 'node', function () {
            cy.edges().unselect();
        });

        /* --- Double-click module to expand/collapse APIs --- */
        cy.on('dbltap', 'node[type="module"]', function (evt) {
            var node = evt.target;
            var moduleId = node.id();
            if (expandedModules[moduleId]) {
                collapseModule(moduleId);
            } else {
                expandModule(moduleId);
            }
            renderNodeDetails(node);
            updateStats();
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
                            focusNode(results[0].id);
                        }
                    }
                }
            } else if (evt.key === 'Escape') {
                var container2 = document.getElementById('searchResults');
                if (container2) { container2.classList.remove('active'); }
                searchInput.value = '';
                searchInput.blur();
            }
        });

        searchInput.addEventListener('blur', function () {
            setTimeout(function () {
                var container = document.getElementById('searchResults');
                if (container) { container.classList.remove('active'); }
            }, 200);
        });

        /* --- Global keyboard shortcuts --- */
        document.addEventListener('keydown', function (evt) {
            // / to focus search
            if (evt.key === '/' && document.activeElement !== searchInput &&
                document.activeElement !== document.getElementById('sourceInput') &&
                document.activeElement !== document.getElementById('targetInput')) {
                evt.preventDefault();
                searchInput.focus();
                searchInput.select();
            }
            // Escape to clear path
            if (evt.key === 'Escape' && pathHighlighted) {
                evt.preventDefault();
                clearPath();
            }
            if (evt.key === 'Escape' && !pathHighlighted) {
                closeDetailsPanel();
                setPanelOpen('controlPanel', false);
            }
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
            runLayout(this.value);
        });

        /* --- Toolbar buttons --- */
        document.getElementById('fitButton').addEventListener('click', function () {
            fitVisibleGraph(document.getElementById('layoutSelect').value, 60);
        });
        document.getElementById('zoomInButton').addEventListener('click', function () {
            if (cy) { cy.zoom(cy.zoom() * 1.3); }
        });
        document.getElementById('zoomOutButton').addEventListener('click', function () {
            if (cy) { cy.zoom(Math.max(cy.minZoom(), cy.zoom() / 1.3)); }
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
            applyVisibility();
            clearPath();
            document.getElementById('layoutSelect').value = 'orbit';
            runLayout('orbit');
        });

        /* --- Show all APIs --- */
        document.getElementById('showAllApisButton').addEventListener('click', function () {
            document.getElementById('filterApis').checked = true;
            document.getElementById('filterExposes').checked = true;
            applyVisibility();
            document.getElementById('layoutSelect').value = 'semantic';
            runLayout('semantic');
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
            minZoom: 0.64,
            maxZoom: 4,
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

        // run default layout
        runLayout('orbit');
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
            console.log('AUTOSAR Engineering Brain ready — ' +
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

    // wait for DOM + scripts
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
