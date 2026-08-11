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

        // build parent->api index
        apiByParent = {};
        allEdges.forEach(function (e) {
            if (e.type === 'EXPOSES') {
                if (!apiByParent[e.source]) { apiByParent[e.source] = []; }
                apiByParent[e.source].push(e.target);
            }
        });

        // initial visibility: show modules + concepts, hide apis + flow-steps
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
                    'background-color': '#2FD1C3',
                    'label': 'data(name)',
                    'color': '#E8F1F5',
                    'font-size': '13px',
                    'font-family': '"Bahnschrift","Microsoft YaHei",sans-serif',
                    'font-weight': '600',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-max-width': '140px',
                    'shape': 'round-rectangle',
                    'width': 160,
                    'height': 40,
                    'padding': '12px 18px',
                    'border-width': 2,
                    'border-color': '#1A8C82',
                    'text-outline-width': 2,
                    'text-outline-color': '#07131D',
                    'text-outline-opacity': 0.6
                }
            },
            /* ---- concept nodes ---- */
            {
                selector: 'node[type="concept"]',
                style: {
                    'background-color': '#E6B85C',
                    'label': 'data(name)',
                    'color': '#07131D',
                    'font-size': '13px',
                    'font-family': '"Bahnschrift","Microsoft YaHei",sans-serif',
                    'font-weight': '600',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-max-width': '120px',
                    'shape': 'hexagon',
                    'width': 50,
                    'height': 50,
                    'border-width': 2,
                    'border-color': '#B8943B',
                    'text-outline-width': 0
                }
            },
            /* ---- api nodes ---- */
            {
                selector: 'node[type="api"]',
                style: {
                    'background-color': '#7CA7FF',
                    'label': 'data(name)',
                    'color': '#E8F1F5',
                    'font-size': '10px',
                    'font-family': '"Cascadia Code","Consolas",monospace',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-max-width': '100px',
                    'shape': 'ellipse',
                    'width': 28,
                    'height': 28,
                    'border-width': 1,
                    'border-color': '#4A6EC4',
                    'text-outline-width': 2,
                    'text-outline-color': '#07131D',
                    'text-outline-opacity': 0.6
                }
            },
            /* ---- flow-step nodes ---- */
            {
                selector: 'node[type="flow-step"]',
                style: {
                    'background-color': '#FF7A59',
                    'label': 'data(name)',
                    'color': '#07131D',
                    'font-size': '10px',
                    'font-family': '"Bahnschrift","Microsoft YaHei",sans-serif',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'text-wrap': 'wrap',
                    'text-max-width': '100px',
                    'shape': 'diamond',
                    'width': 36,
                    'height': 36,
                    'border-width': 1,
                    'border-color': '#C95A3D',
                    'text-outline-width': 0
                }
            },
            /* ---- edges ---- */
            {
                selector: 'edge[type="DEPENDS_ON"]',
                style: {
                    'width': 2.5,
                    'line-color': '#5D93FF',
                    'target-arrow-color': '#5D93FF',
                    'target-arrow-shape': 'triangle',
                    'arrow-scale': 1.2,
                    'line-style': 'solid',
                    'curve-style': 'bezier',
                    'opacity': 0.65
                }
            },
            {
                selector: 'edge[type="EXPOSES"]',
                style: {
                    'width': 1.5,
                    'line-color': '#748895',
                    'target-arrow-color': '#748895',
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
                    'line-color': '#F0A44B',
                    'target-arrow-color': '#F0A44B',
                    'target-arrow-shape': 'triangle',
                    'arrow-scale': 1.1,
                    'line-style': 'solid',
                    'curve-style': 'bezier',
                    'opacity': 0.6
                }
            },
            /* ---- interaction states ---- */
            {
                selector: 'node:selected',
                style: {
                    'border-width': 3,
                    'border-color': '#E8F1F5',
                    'overlay-opacity': 0.15,
                    'overlay-color': '#E8F1F5',
                    'overlay-padding': 6
                }
            },
            {
                selector: 'edge:selected',
                style: {
                    'width': 4,
                    'line-color': '#E8F1F5',
                    'target-arrow-color': '#E8F1F5',
                    'opacity': 1
                }
            },
            {
                selector: 'node.highlighted',
                style: {
                    'border-width': 3,
                    'border-color': '#FF5C6C'
                }
            },
            {
                selector: 'node.path-node',
                style: {
                    'border-width': 3,
                    'border-color': '#F0A44B',
                    'background-blacken': -0.15
                }
            },
            {
                selector: 'edge.path-edge',
                style: {
                    'width': 4,
                    'line-color': '#F0A44B',
                    'target-arrow-color': '#F0A44B',
                    'opacity': 1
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

    /* ==========================================================
       Calculate semantic (AUTOSAR layered) positions
       ========================================================== */
    function calculateSemanticPositions() {
        var layerOrder = {
            'Application Layer': 0,
            'Runtime Environment': 1,
            'BSW / Communication Services': 2,
            'BSW / Diagnostic Services': 3,
            'BSW / Memory Services': 4,
            'BSW / System Services': 5,
            'BSW / Communication Hardware Abstraction': 6,
            'BSW / ECU Abstraction Layer': 7,
            'Complex Drivers': 8,
            'MCAL / I/O Drivers': 9,
            'MCAL / Communication Drivers': 10,
            'MCAL / Microcontroller Drivers': 11,
            'BSW / Services': 12,
            'MCAL': 13,
            'Hardware': 14,
            'Cross-layer': 8,
            'BSW / Memory Drivers (MCAL)': 11,
            'BSW / Memory Hardware Abstraction': 7,
            'Knowledge graph': 15
        };

        // group modules by layer
        var layerGroups = {};
        var layerMaxOrder = {};
        allNodes.forEach(function (n) {
            if (n.type !== 'module' && n.type !== 'concept') { return; }
            var layer = n.layer || 'Unknown';
            var order = layerOrder[layer];
            if (order === undefined) { order = 20; }
            if (!layerGroups[layer]) { layerGroups[layer] = []; }
            layerGroups[layer].push(n);
            layerMaxOrder[layer] = order;
        });

        var positions = {};
        var canvasWidth = 1400;
        var canvasHeight = 1000;
        var layerKeys = Object.keys(layerGroups).sort(function (a, b) {
            return (layerMaxOrder[a] || 20) - (layerMaxOrder[b] || 20);
        });

        var xSpacing = 160;
        var yBase = 60;
        var xStart = 80;

        layerKeys.forEach(function (layer, li) {
            var nodes = layerGroups[layer];
            var x = xStart + li * xSpacing;
            nodes.forEach(function (n, ni) {
                var y = yBase + ni * 70;
                if (y > canvasHeight - 60) { y = yBase + (ni % 12) * 70; }
                positions[n.id] = { x: x, y: y };
            });
        });

        return positions;
    }

    /* ==========================================================
       Run a named layout
       ========================================================== */
    function runLayout(layoutName) {
        if (!cy) { return; }

        var layoutOptions;
        var layoutRun;

        switch (layoutName) {
            case 'semantic':
                var positions = calculateSemanticPositions();
                layoutRun = cy.layout({
                    name: 'preset',
                    positions: function (node) {
                        var pos = positions[node.id()];
                        if (pos) { return pos; }
                        // fallback: place unknown nodes near center
                        return { x: 700 + Math.random() * 200, y: 500 + Math.random() * 200 };
                    },
                    animate: true,
                    animationDuration: 500,
                    fit: true,
                    padding: 60
                });
                break;

            case 'cose':
                layoutRun = cy.layout({
                    name: 'cose',
                    animate: true,
                    animationDuration: 600,
                    fit: true,
                    padding: 40,
                    nodeRepulsion: function () { return 8000; },
                    idealEdgeLength: function () { return 100; },
                    gravity: 0.3,
                    numIter: 2000,
                    initialTemp: 200,
                    coolingFactor: 0.95
                });
                break;

            case 'breadthfirst':
                layoutRun = cy.layout({
                    name: 'breadthfirst',
                    animate: true,
                    animationDuration: 500,
                    fit: true,
                    padding: 30,
                    directed: true,
                    spacingFactor: 1.3
                });
                break;

            case 'concentric':
                layoutRun = cy.layout({
                    name: 'concentric',
                    animate: true,
                    animationDuration: 500,
                    fit: true,
                    padding: 30,
                    concentric: function (node) {
                        var type = node.data('type');
                        if (type === 'module') { return 2; }
                        if (type === 'concept') { return 1; }
                        if (type === 'api') { return 3; }
                        return 4;
                    },
                    minNodeSpacing: 40
                });
                break;

            default:
                layoutRun = cy.layout({
                    name: 'cose',
                    animate: true,
                    fit: true,
                    padding: 40
                });
        }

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
    }

    /* ==========================================================
       Module expand / collapse
       ========================================================== */
    function expandModule(moduleId) {
        if (!cy) { return; }
        expandedModules[moduleId] = true;

        // get module node position for placing nearby APIs
        var moduleNode = cy.getElementById(moduleId);
        var basePos = moduleNode.position();
        var apiIds = apiByParent[moduleId] || [];

        apiIds.forEach(function (apiId, idx) {
            var apiNode = cy.getElementById(apiId);
            if (!apiNode || apiNode.length === 0) { return; }
            apiNode.data('_visible', true);
            apiNode.style('display', 'element');

            // arrange in a ring around the module
            var angle = (idx / Math.max(apiIds.length, 1)) * 2 * Math.PI;
            var radius = 120;
            var posX = basePos.x + Math.cos(angle) * radius;
            var posY = basePos.y + Math.sin(angle) * radius;
            apiNode.position({ x: posX, y: posY });
        });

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
        cy.animate({
            fit: { eles: cy.getElementById(moduleId).union(cy.collection(apiIds.map(function (id) { return cy.getElementById(id); }))), padding: 100 },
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

        cy.fit(undefined, 40);
        updateStats();
    }

    /* ==========================================================
       Path finding — BFS on directed graph
       ========================================================== */
    function findPathBFS(sourceId, targetId, directed) {
        var visited = {};
        var queue = [[sourceId]];
        visited[sourceId] = true;

        while (queue.length > 0) {
            var path = queue.shift();
            var current = path[path.length - 1];

            if (current === targetId) {
                return path;
            }

            // get neighbors
            var neighbors = [];
            cy.getElementById(current).connectedEdges().forEach(function (e) {
                var src = e.data('source');
                var tgt = e.data('target');
                if (directed) {
                    if (src === current && !visited[tgt]) {
                        neighbors.push(tgt);
                    }
                } else {
                    var other = (src === current) ? tgt : src;
                    if (!visited[other]) {
                        neighbors.push(other);
                    }
                }
            });

            for (var i = 0; i < neighbors.length; i++) {
                var n = neighbors[i];
                if (!visited[n]) {
                    visited[n] = true;
                    queue.push(path.concat([n]));
                }
            }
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

        // try directed first
        var path = findPathBFS(sourceId, targetId, true);
        var isDirected = true;

        if (!path) {
            // fallback: undirected
            path = findPathBFS(sourceId, targetId, false);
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
        document.getElementById('pathStatus').textContent = statusText;
        document.getElementById('pathStatus').className = 'path-status success';

        // render in details panel
        renderPathDetails(path, isDirected);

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
        html += '<div class="detail-header"><h2>' + escapeHtml(data.name) + '</h2></div>';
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
            'DEPENDS_ON': '模块或概念间的静态架构依赖关系。上层模块依赖下层模块提供的服务。',
            'EXPOSES': '模块暴露或拥有的 API。通过模块的 API Reference 定义。',
            'CALLS_OR_FLOWS_TO': '运行期调用链或数据流向。表示执行顺序或信号传递方向。'
        }[data.type] || '知识图谱中的关系边。';

        var evidenceLink = '';
        if (data.evidence) {
            var evPath = '../AUTOSAR-Knowledge-Graph/' + data.evidence;
            evidenceLink = '<a href="' + escapeHtml(evPath) + '" target="_blank" rel="noopener">' + escapeHtml(data.evidence) + '</a>';
        }

        var html = '<div class="detail-block">';
        html += '<div class="detail-header"><h2>' + escapeHtml(data.type) + '</h2></div>';
        html += '<div class="detail-field"><span class="field-label">关系类型</span><span class="field-value">' + escapeHtml(data.type) + '</span></div>';
        html += '<div class="detail-field"><span class="field-label">起点</span><span class="field-value">' + escapeHtml(srcName) + ' <code style="font-size:10px;">(' + escapeHtml(data.source) + ')</code></span></div>';
        html += '<div class="detail-field"><span class="field-label">终点</span><span class="field-value">' + escapeHtml(tgtName) + ' <code style="font-size:10px;">(' + escapeHtml(data.target) + ')</code></span></div>';
        if (evidenceLink) {
            html += '<div class="detail-field"><span class="field-label">证据</span><span class="field-value">' + evidenceLink + '</span></div>';
        }
        html += '<div class="detail-field"><span class="field-label">语义</span><span class="field-value" style="font-size:12px;line-height:1.5;">' + escapeHtml(semanticDesc) + '</span></div>';
        html += '</div>';

        panel.innerHTML = html;
    }

    /* ==========================================================
       Render path details
       ========================================================== */
    function renderPathDetails(path, isDirected) {
        var panel = document.getElementById('detailsPanel');

        var html = '<div class="detail-block">';
        html += '<h3>路径分析结果</h3>';
        html += '<p style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">';
        html += (isDirected ? '有向' : '无向（回退）') + '最短路径，共 ' + path.length + ' 个节点';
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
            html += '</li>';
        });
        html += '</ol>';
        html += '</div>';

        panel.innerHTML = html;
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
        var activeItem = container.querySelector('.search-result-item.active');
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
                bg: '#07131D',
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

        /* --- Background click: deselect --- */
        cy.on('tap', function (evt) {
            if (evt.target === cy) {
                document.getElementById('detailsPanel').innerHTML =
                    '<div class="details-empty">' +
                    '<div class="empty-orbit" aria-hidden="true"><span></span></div>' +
                    '<p class="section-kicker">NODE INSPECTOR</p>' +
                    '<h2>选择一个节点</h2>' +
                    '<p>这里会显示类型、分层、上下游关系、来源和对应工程文档。</p>' +
                    '</div>';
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
        });
    }

    /* ==========================================================
       Set up UI control bindings
       ========================================================== */
    function setupControls() {
        /* --- Filters --- */
        var filterIds = [
            'filterModules', 'filterApis', 'filterConcepts', 'filterFlows',
            'filterDepends', 'filterExposes', 'filterFlowsTo'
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
                });
            }
        });

        /* --- Layout selector --- */
        document.getElementById('layoutSelect').addEventListener('change', function () {
            runLayout(this.value);
        });

        /* --- Toolbar buttons --- */
        document.getElementById('fitButton').addEventListener('click', function () {
            if (cy) { cy.fit(undefined, 40); }
        });
        document.getElementById('zoomInButton').addEventListener('click', function () {
            if (cy) { cy.zoom(cy.zoom() * 1.3); }
        });
        document.getElementById('zoomOutButton').addEventListener('click', function () {
            if (cy) { cy.zoom(cy.zoom() / 1.3); }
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
            document.getElementById('filterExposes').checked = true;
            document.getElementById('filterFlowsTo').checked = true;
            expandedModules = {};
            applyVisibility();
            clearPath();
            if (cy) {
                cy.fit(undefined, 40);
            }
            document.getElementById('layoutSelect').value = 'semantic';
            runLayout('semantic');
        });

        /* --- Show all APIs --- */
        document.getElementById('showAllApisButton').addEventListener('click', function () {
            document.getElementById('filterApis').checked = true;
            document.getElementById('filterExposes').checked = true;
            applyVisibility();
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
                    evidence: e.evidence || '',
                    release: e.release || '',
                    _visible: false  // computed in applyVisibility
                }
            });
        });

        var container = document.getElementById('graph');
        var loadingOverlay = document.getElementById('loadingOverlay');

        cy = cytoscape({
            container: container,
            elements: elements,
            style: buildStyles(),
            layout: { name: 'preset' },  // placeholder, semantic layout runs next
            minZoom: 0.08,
            maxZoom: 4,
            wheelSensitivity: 0.3,
            pixelRatio: typeof window !== 'undefined' && window.devicePixelRatio || 1,
            hideEdgesOnViewport: true,
            textureOnViewport: false,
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
        runLayout('semantic');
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
