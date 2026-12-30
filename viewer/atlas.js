(() => {
    'use strict';
    const data = window.AUTOSAR_GRAPH;
    if (!data) return;
    const atlas = document.querySelector('#atlas');
    const get = selector => atlas.querySelector(selector);
    const nodes = new Map(data.nodes.map(node => [node.id, node]));
    const modules = data.nodes.filter(node => node.type === 'module');
    const apis = data.nodes.filter(node => node.type === 'api');
    const dependencies = data.edges.filter(edge => edge.type === 'DEPENDS_ON');
    const label = id => nodes.get(id).name.match(/\(([^)]+)\)$/)?.[1] || nodes.get(id).name;
    const search = get('input');
    const results = get('#matches');
    const inspector = get('#inspector');
    let route = [];

    // 分组只决定排版，依赖方向与接口归属始终读取图数据。
    const layers = [
        ['应用层', 'Application', '#bba4ff', 'swc'],
        ['运行时环境', 'Runtime Environment', '#74d7ff', 'rte'],
        ['服务层', 'Services', '#67e0c8', 'com pdur cantp soad tcpip dcm dem nvm os'],
        ['ECU 抽象层', 'ECU Abstraction', '#87acf9', 'canif linif ethif memif fee iohwab'],
        ['微控制器抽象层', 'MCAL', '#f5bf80', 'can lin eth fls mcu adc dio port pwm gpt spi'],
        ['复杂驱动', 'Complex Drivers', '#efa2bd', 'cdd']
    ];
    const presets = [
        ['CAN 信号', 'swc rte com pdur canif can'],
        ['诊断通信', 'dcm pdur cantp canif can'],
        ['非易失存储', 'swc rte nvm memif fee fls'],
        ['以太网', 'swc rte com pdur soad tcpip ethif eth'],
        ['I/O', 'swc rte iohwab adc'],
        ['LIN', 'swc rte com pdur linif lin']
    ];
    const ids = names => names.split(' ').map(name => 'module:' + name);

    function button(title, action) {
        const item = document.createElement('button');
        item.type = 'button';
        item.textContent = title;
        item.onclick = action;
        return item;
    }

    function navigate(detail) {
        atlas.close();
        document.dispatchEvent(new CustomEvent('atlasNavigate', { detail }));
    }

    function moduleButton(id) {
        if (nodes.get(id).type !== 'module') {
            return button(label(id) + ' ↗', () => navigate({ id }));
        }
        return button(label(id), () => select(id));
    }

    function select(id, reveal = true) {
        const node = nodes.get(id);
        const apiId = node.type === 'api' ? id : null;
        const owner = apiId ? node.parentModule : id;
        const module = nodes.get(owner);
        const incoming = dependencies.filter(edge => edge.target === owner).map(edge => edge.source);
        const outgoing = dependencies.filter(edge => edge.source === owner).map(edge => edge.target);
        for (const tile of atlas.querySelectorAll('[data-module]')) {
            const key = tile.dataset.module;
            tile.classList.toggle('linked', incoming.includes(key) || outgoing.includes(key));
            tile.setAttribute('aria-pressed', key === owner);
            const step = route.indexOf(key);
            tile.querySelector('small').textContent = step < 0 ? '' : String(step + 1).padStart(2, '0');
            tile.classList.toggle('onRoute', step >= 0);
        }
        inspector.innerHTML = `
            <small>MODULE  /  模块详情</small>
            <h2></h2><p></p><div class="layerName"></div>
            <div class="actions"><a target="_blank" rel="noopener">模块文档 ↗</a><a target="_blank" rel="noopener">规范来源 ↗</a></div>
            <div class="relations"></div><div class="interfaces"></div>`;
        inspector.querySelector('h2').textContent = label(owner);
        inspector.querySelector('p').textContent = module.name;
        inspector.querySelector('.layerName').textContent = module.layer;
        const actions = get('.actions');
        actions.children[0].href = '../AUTOSAR-Knowledge-Graph/' + module.document;
        if (/^https?:/.test(module.source)) actions.children[1].href = module.source;
        else actions.children[1].remove();
        actions.prepend(button('聚焦图谱 ↗', () => navigate({ id })));
        for (const [title, list] of [['上游 · 依赖本模块', incoming], ['下游 · 本模块依赖', outgoing]]) {
            const group = document.createElement('div');
            const heading = document.createElement('h3');
            heading.textContent = title;
            group.append(heading, ...list.map(moduleButton));
            if (!list.length) group.append('暂无记录');
            get('.relations').append(group);
        }
        const entries = apis.filter(api => api.parentModule === owner);
        const target = get('.interfaces');
        target.innerHTML = '<h3>API 索引 · ' + entries.length + '</h3>';
        entries.sort((a, b) => Number(b.id === apiId) - Number(a.id === apiId));
        for (const api of entries) {
            const item = button(api.name, () => navigate({ id: api.id }));
            item.classList.toggle('chosen', api.id === apiId);
            const kind = document.createElement('span');
            kind.textContent = api.classification;
            item.append(kind);
            target.append(item);
        }
        inspector.scrollTop = 0;
        if (reveal && matchMedia('(max-width: 900px)').matches) {
            inspector.focus({ preventScroll: true });
            inspector.scrollIntoView({ block: 'start' });
        }
    }

    function showRoute(index) {
        route = ids(presets[index][1]);
        const edges = route.slice(1).map((target, i) =>
            dependencies.find(edge => edge.source === route[i] && edge.target === target).id);
        Array.from(get('#routes').children).forEach((tab, i) => tab.setAttribute('aria-pressed', index === i));
        const chain = get('#chain');
        chain.replaceChildren();
        route.forEach((id, i) => {
            if (i) chain.append('→');
            chain.append(moduleButton(id));
        });
        chain.append(button('▷  回放', () => navigate({ path: route, edges })));
        select(route.includes('module:pdur') ? 'module:pdur' : route[2], false);
    }

    get('#counts').textContent = modules.length + ' 模块   /   ' + apis.length + ' API';
    for (const [title, english, color, names] of layers) {
        const row = document.createElement('div');
        row.style.setProperty('--tone', color);
        row.innerHTML = '<div>' + title + '<small>' + english + '</small></div><div class="tiles"></div>';
        for (const id of ids(names)) {
            const tile = moduleButton(id);
            tile.dataset.module = id;
            tile.title = nodes.get(id).name;
            tile.append(document.createElement('small'));
            row.lastChild.append(tile);
        }
        get('#stack').append(row);
    }
    presets.forEach(([name], i) => get('#routes').append(button(name, () => showRoute(i))));
    search.oninput = () => {
        const term = search.value.trim().toLowerCase();
        results.hidden = !term;
        const hits = [...modules, ...apis].filter(node => node.name.toLowerCase().includes(term))
            .sort((a, b) => Number(label(b.id).toLowerCase() === term) - Number(label(a.id).toLowerCase() === term));
        results.replaceChildren(...hits.slice(0, 40).map(node => button(node.name, () => {
            results.hidden = true;
            search.value = '';
            select(node.id);
        })));
        if (!hits.length) results.textContent = '未找到模块或接口';
    };
    search.onfocus = () => { if (search.value) search.oninput(); };
    atlas.addEventListener('click', event => {
        if (!event.target.closest('#lookup')) results.hidden = true;
    });
    document.addEventListener('keydown', event => {
        if (!atlas.open) return;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' ||
            event.key === '/' && event.target !== search) {
            event.preventDefault();
            search.select();
            search.focus();
        }
        if (!results.hidden && event.key === 'Escape') {
            event.preventDefault();
            results.hidden = true;
        }
        if (!results.hidden && event.target === search && event.key === 'Enter') results.firstElementChild?.click();
    });
    get('#network').onclick = () => atlas.close();
    document.querySelector('#openAtlas').onclick = () => {
        atlas.showModal();
        search.blur();
    };
    showRoute(0);
    atlas.showModal();
    search.blur();
})();
