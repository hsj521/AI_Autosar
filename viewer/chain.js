// 每个 profile 独立遍历，防止在共用 API 处串入另一条运行流程。
function createChainView({ nodeById, allEdges, apiByParent, escapeHtml, onInspect, onTrace, onOpen }) {
    const panel = document.getElementById('chainView');
    const graph = document.getElementById('graphStage');
    const names = {
        can_tx: 'CAN 发送', can_rx: 'CAN 接收', diagnostic_rx: '诊断接收',
        memory_write: '存储写入', spi_async: 'SPI 异步传输'
    };
    const relations = {
        DEPENDS_ON: '依赖', CALLBACK_TO: '回调', SPECIAL_ACCESS: '例外访问',
        SCHEDULES_OR_ACTIVATES: '调度 / 激活'
    };
    const routes = new Map();
    const esc = text => escapeHtml(text).replaceAll('"', '&quot;');
    const short = node => node.name.match(/\(([^()]+)\)$/)?.[1] || node.name;
    const number = index => String(index + 1).padStart(2, '0');
    const owner = node => nodeById[node.parentModule];
    const arrow = '<span class="direction" aria-label="流向下一步"></span>';
    let previousFocus;

    for (const profile of Object.keys(names)) {
        const links = allEdges.filter(edge => edge.type === 'CALLS_OR_FLOWS_TO' && edge.profile === profile);
        const next = new Map(links.map(edge => [edge.source, edge.target]));
        const targets = new Set(next.values());
        const first = links.find(edge => !targets.has(edge.source));
        const route = [];
        let id = first?.source;
        while (id && route.length <= links.length) {
            route.push(nodeById[id]);
            id = next.get(id);
        }
        // 仅发布完整的线性流程。分支、环或断链交给构建校验报告。
        if (!id && route.length === links.length + 1) { routes.set(profile, route); }
    }

    function hash(id, profile, step) {
        const params = new URLSearchParams({ module: id.slice(7) });
        if (profile) { params.set('flow', profile); }
        if (step !== undefined) { params.set('step', String(step + 1)); }
        return '#' + params.toString();
    }

    function button(text, id, className = '') {
        return `<button class="${className}" data-inspect="${esc(id)}">${esc(text)}</button>`;
    }

    function stepLink(route, profile, index, current, compact) {
        const node = route[index];
        if (!node) { return '<div class="chain-end">流程边界</div>'; }
        const module = owner(node);
        const active = index === current;
        const label = module ? short(module) : '运行步骤';
        const inner = compact
            ? `<span>${number(index)}</span><b>${esc(label)}</b><code>${esc(node.name).replaceAll('_', '_<wbr>')}</code>`
            : `<small>${number(index)}　${active ? '当前步骤' : index < current ? '上游' : '下游'}</small>
                <strong>${esc(label)}</strong><code>${esc(node.name).replaceAll('_', '_<wbr>')}</code>`;
        const attrs = `class="${compact ? 'route-step' : 'chain-node'}" ${active ? 'aria-current="step"' : ''}`;
        if (module && !active) {
            return `<a ${attrs} href="${hash(module.id, profile, index)}">${inner}</a>`;
        }
        return `<button ${attrs} data-inspect="${esc(node.id)}" title="查看节点详情">${inner}</button>`;
    }

    function runtime(route, profile, current) {
        const steps = route.map((node, index) => stepLink(route, profile, index, current, true)).join('');
        const neighbor = index => stepLink(route, profile, index, current, false);
        return `<div class="chain-hero">
            ${neighbor(current - 1)}${current ? arrow : '<span></span>'}
            ${neighbor(current)}${current < route.length - 1 ? arrow : '<span></span>'}${neighbor(current + 1)}
        </div>
        <section class="route-section">
            <div class="route-heading">
                <h3>完整流程 <small>${route.length} 个步骤</small></h3>
                <div class="route-scroll" hidden>
                    <button data-scroll="-1" aria-label="向前查看流程">←</button>
                    <button data-scroll="1" aria-label="向后查看流程">→</button>
                </div>
            </div>
            <p>箭头表示运行调用或数据流，选择前后步骤继续探索，点击当前步骤查看详情。</p>
            <div class="route-track">${steps}</div>
        </section>`;
    }

    function relationList(edges, incoming) {
        return edges.map(edge => {
            const node = nodeById[incoming ? edge.source : edge.target];
            const body = `<b>${esc(short(node))}</b><span>${relations[edge.type]} · ${esc(edge.profile || edge.label)}</span>`;
            return node.type === 'module' ? `<a href="${hash(node.id)}">${body}</a>`
                : `<button data-inspect="${esc(node.id)}">${body}</button>`;
        }).join('') || '<p>暂无记录</p>';
    }

    // 依赖示例仅取连续的 DEPENDS_ON 边，避免混入回调、调度和 API 归属。
    function dependencyExample(id, links) {
        const path = [id];
        const dependencies = links.filter(edge => edge.type === 'DEPENDS_ON');
        for (const incoming of [true, false]) {
            for (let depth = 0; depth < 4; depth++) {
                const edge = dependencies.find(item => incoming
                    ? item.target === path[0] && !path.includes(item.source)
                    : item.source === path.at(-1) && !path.includes(item.target));
                if (!edge) { break; }
                if (incoming) { path.unshift(edge.source); }
                else { path.push(edge.target); }
            }
        }
        if (path.length < 3) { return ''; }
        const steps = path.map(key => {
            const node = nodeById[key];
            const label = esc(short(node));
            if (key === id) { return `<b>${label}</b>`; }
            return node.type === 'module' ? `<a href="${hash(key)}">${label}</a>` : button(short(node), key);
        });
        return `<section class="route-section"><h3>多跳依赖示例 <small>仅沿 DEPENDS_ON 展开</small></h3>
            <div class="dependency-path">${steps.join('<span>→</span>')}</div></section>`;
    }

    function alignSteps() {
        const active = panel.querySelector('.route-step[aria-current]');
        if (!active || panel.hidden) { return; }
        const track = active.parentElement;
        const controls = panel.querySelector('.route-scroll');
        controls.hidden = track.scrollWidth <= track.clientWidth;
        track.scrollLeft = active.offsetLeft - (track.clientWidth - active.clientWidth) / 2;
    }

    function render() {
        const params = new URLSearchParams(location.hash.slice(1));
        const id = 'module:' + params.get('module');
        const module = nodeById[id];
        if (!module) {
            if (!panel.hidden) {
                panel.hidden = true;
                graph.inert = false;
                previousFocus?.focus({ preventScroll: true });
            }
            return;
        }
        if (panel.hidden) {
            previousFocus = graph.querySelector('#graph');
            onOpen();
            graph.inert = true;
            panel.hidden = false;
        }
        const profiles = [...routes.keys()].filter(key => routes.get(key).some(node => node.parentModule === id));
        const profile = profiles.includes(params.get('flow')) ? params.get('flow') : profiles[0];
        const route = routes.get(profile);
        const requested = Number(params.get('step')) - 1;
        const current = route?.[requested]?.parentModule === id ? requested : route?.findIndex(node => node.parentModule === id);
        const links = allEdges.filter(edge => relations[edge.type]);
        const incoming = links.filter(edge => edge.target === id);
        const outgoing = links.filter(edge => edge.source === id);
        const apis = apiByParent[id] || [];
        const tabs = profiles.map(key => `<a href="${hash(id, key)}" ${key === profile ? 'aria-current="page"' : ''}>${names[key]}</a>`).join('');
        panel.innerHTML = `<div class="chain-body">
            <nav class="chain-nav"><a href="#overview">← 行星总览</a><span>/</span> 模块链路
                <button data-trace="${id}">路径分析 ↗</button></nav>
            <header class="chain-header"><h2>${esc(short(module))}</h2>
                <div><b>${esc(module.name)}</b><p>${esc(module.layer)}</p></div>
                ${button('模块详情 ↗', id)}
            </header>
            ${route ? `<nav class="chain-tabs" aria-label="运行场景">${tabs}</nav>${runtime(route, profile, current)}`
                : '<p class="chain-note">该模块暂无运行流程记录。下方按实际关系方向展示，依赖不代表直接调用。</p>'}
            <section class="relation-section"><h3>模块关系 <small>按关系类型区分方向</small></h3>
                <div class="relation-grid">
                    <div><h4>上游 · 指向 ${esc(short(module))}</h4>${relationList(incoming, true)}</div>
                    ${incoming.length ? arrow : '<span></span>'}
                    <div class="relation-center">${esc(short(module))}</div>
                    ${outgoing.length ? arrow : '<span></span>'}
                    <div><h4>下游 · 由 ${esc(short(module))} 指向</h4>${relationList(outgoing, false)}</div>
                </div>
            </section>
            ${route ? '' : dependencyExample(id, links)}
            <details class="chain-apis"><summary>所属 API · ${apis.length}</summary>
                <div>${apis.map(api => button(nodeById[api].name, api)).join('')}</div>
            </details></div>`;
        panel.scrollTop = 0;
        panel.querySelector('h2').tabIndex = -1;
        panel.querySelector('h2').focus({ preventScroll: true });
        alignSteps();
    }

    function close() {
        if (!panel.hidden) {
            location.hash = 'overview';
            render();
        }
    }

    panel.addEventListener('click', event => {
        const target = event.target.closest('button');
        if (!target) { return; }
        const { inspect, trace, scroll } = target.dataset;
        if (scroll) {
            const track = panel.querySelector('.route-track');
            track.scrollLeft += Number(scroll) * track.clientWidth * 0.75;
            return;
        }
        close();
        if (trace) { onTrace(trace); }
        else if (inspect) { onInspect(inspect); }
    });
    window.addEventListener('resize', alignSteps);
    window.addEventListener('hashchange', render);
    render();
    return {
        open(id) { location.hash = hash(id); },
        close,
        isOpen() { return !panel.hidden; }
    };
}
