/* 成均AI · 星枢智能体平台 — M03 编排画布 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { sel: null, show: { entry: true, router: true, agent: true, data: true } };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function buildNodes() {
    var nodes = [];
    nodes.push({ id: 'ENT-1', type: 'entry', label: '研发任务入口', x: 60, y: 120, r: 30 });
    nodes.push({ id: 'ENT-2', type: 'entry', label: '生产任务入口', x: 60, y: 380, r: 30 });
    nodes.push({ id: 'RTR-1', type: 'router', label: '主路由', x: 300, y: 120, r: 28 });
    nodes.push({ id: 'RTR-2', type: 'router', label: '降级路由', x: 300, y: 380, r: 28 });
    D.AGENTS.forEach(function (a, i) {
      var col = i % 4, row = Math.floor(i / 4);
      nodes.push({ id: a.id, type: 'agent', label: a.name, domain: a.domain, x: 600 + col * 100, y: 66 + row * 122, r: 30 });
    });
    ['主数据仓库', '知识文档库', '设备时序库', '经营指标仓'].forEach(function (n, i) {
      nodes.push({ id: 'DATA-' + (i + 1), type: 'data', label: n, x: 600 + i * 100, y: 500, r: 24 });
    });
    return nodes;
  }
  function buildEdges(nodes) {
    var edges = [];
    function pt(id) { return nodes.filter(function (n) { return n.id === id; })[0]; }
    edges.push({ a: 'ENT-1', b: 'RTR-1' }, { a: 'ENT-1', b: 'RTR-2' }, { a: 'ENT-2', b: 'RTR-1' }, { a: 'ENT-2', b: 'RTR-2' });
    D.AGENTS.forEach(function (a, i) { edges.push({ a: i % 2 ? 'RTR-2' : 'RTR-1', b: a.id }); });
    D.AGENTS.forEach(function (a, i) { edges.push({ a: a.id, b: 'DATA-' + (i % 4 + 1) }); });
    return edges.filter(function (e) {
      var na = pt(e.a), nb = pt(e.b);
      return na && nb && st.show[na.type] && st.show[nb.type];
    });
  }

  function color(type) {
    return type === 'entry' ? '#60a5fa' : type === 'router' ? '#f5b03c' : type === 'agent' ? '#e879f9' : '#4ade80';
  }

  page('m03', function (root) {
    var nodes = buildNodes().filter(function (n) { return st.show[n.type]; });
    var edges = buildEdges(buildNodes());

    var html = '<div class="page-head"><div><div class="page-title">编排画布<span class="tag">ORCHESTRATION CANVAS</span></div>' +
      '<div class="page-desc">多智能体编排拓扑 · 点击节点高亮链路并查看配置 · 连线动画表示数据流动</div></div>' +
      '<div class="page-actions"><button class="btn" data-reset>' + UI.icon('refresh', 14) + ' 重置视图</button>' +
      '<button class="btn primary" data-autolayout>' + UI.icon('graph', 14) + ' 自动布局</button></div></div>';

    html += '<div id="canvas-wrap"><svg id="canvas-svg" viewBox="0 0 1000 560"></svg>' +
      '<div class="canvas-legend">' +
      [['entry', '任务入口'], ['router', '路由节点'], ['agent', '智能体'], ['data', '数据源']].map(function (p) {
        return '<div class="lg' + (st.show[p[0]] ? '' : ' off') + '" data-lg="' + p[0] + '"><span class="sw" style="background:' + color(p[0]) + '"></span>' + p[1] + '</div>';
      }).join('') +
      '</div>' +
      '<div class="canvas-tip">' + nodes.length + ' 个节点 · ' + edges.length + ' 条连线 · 点击节点查看链路</div>' +
      (st.sel ? configCard(nodes) : '') +
      '</div>';

    root.innerHTML = html;
    draw(root, nodes, edges);

    root.querySelectorAll('[data-lg]').forEach(function (el) {
      el.addEventListener('click', function () {
        var k = el.getAttribute('data-lg');
        st.show[k] = !st.show[k];
        renderSelf();
      });
    });
    root.querySelector('[data-reset]').addEventListener('click', function () { st.sel = null; renderSelf(); });
    root.querySelector('[data-autolayout]').addEventListener('click', function () {
      window.STAR_LOG('画布', '重新自动布局', 'CANVAS');
      UI.toast('编排拓扑已重新布局');
    });

    function renderSelf() { window.STAR_MODS.m03.render(document.getElementById('content')); }
  });

  function configCard(nodes) {
    var n = nodes.filter(function (x) { return x.id === st.sel; })[0];
    if (!n) return '';
    var info;
    if (n.type === 'agent') {
      var a = D.AGENTS.filter(function (x) { return x.id === n.id; })[0];
      info = '<div class="kv"><div class="kk">版本</div><div class="kv-v mono">' + UI.esc(a.version) + '</div>' +
        '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(a.status) + '</div>' +
        '<div class="kk">数据等级</div><div class="kv-v">' + UI.statusBadge(a.level) + '</div></div>';
    } else if (n.type === 'data') {
      info = '<div style="font-size:12px;color:var(--text2)">企业数据中台数据源 · 仅私有域内可访问</div>';
    } else if (n.type === 'router') {
      info = '<div style="font-size:12px;color:var(--text2)">按规则匹配进行任务分流，支持降级兜底</div>';
    } else {
      info = '<div style="font-size:12px;color:var(--text2)">任务入口，接收上游系统事件并标准化</div>';
    }
    return '<div class="g-detail-card" style="position:absolute;right:12px;top:12px;width:250px;background:rgba(23,10,24,.94);border:1px solid var(--line2);border-radius:10px;padding:12px;z-index:6">' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span class="badge violet">' + typeLabel(n.type) + '</span><b style="flex:1;font-size:13px">' + UI.esc(n.label) + '</b>' +
      '<button class="close-x" data-cc>' + UI.icon('x', 15) + '</button></div>' +
      '<div class="mono" style="font-size:10px;color:var(--text3);margin-bottom:8px">' + UI.esc(n.id) + '</div>' + info +
      '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm" data-cfg>查看配置</button><button class="btn sm" data-jump>关联模块</button></div></div>';
  }
  function typeLabel(t) {
    return { entry: '入口', router: '路由', agent: '智能体', data: '数据源' }[t] || t;
  }

  function draw(root, nodes, edges) {
    var svg = root.querySelector('#canvas-svg');
    if (!svg) return;
    function pt(id) { return nodes.filter(function (n) { return n.id === id; })[0]; }
    var g = '';
    edges.forEach(function (e) {
      var na = pt(e.a), nb = pt(e.b);
      var touch = st.sel && (e.a === st.sel || e.b === st.sel);
      g += '<line class="c-edge flow' + (touch ? ' hl' : '') + '" x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '"/>';
    });
    nodes.forEach(function (n) {
      var on = st.sel === n.id;
      var c = color(n.type);
      var short = n.type === 'agent' ? n.label : n.label;
      g += '<g class="c-node' + (on ? ' on' : '') + '" data-node="' + n.id + '" transform="translate(' + n.x + ',' + n.y + ')">' +
        '<circle class="glow" r="' + (n.r + 7) + '" fill="none" stroke="' + c + '" stroke-width="2" opacity=".45"/>' +
        '<circle r="' + n.r + '" fill="#1d0e1f" stroke="' + c + '" stroke-width="1.6"/>' +
        '<text text-anchor="middle" y="-4" font-weight="700">' + UI.esc(short.slice(0, 8)) + '</text>' +
        (n.type === 'agent' ? '<text text-anchor="middle" y="10" font-size="8.5" fill="#7a617c">' + UI.esc((n.domain || '').slice(0, 4)) + '</text>' : '') +
        '</g>';
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-node]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.sel = el.getAttribute('data-node');
        renderAll();
      });
    });
    var card = root.querySelector('.g-detail-card');
    if (card) {
      card.querySelector('[data-cc]').addEventListener('click', function () { st.sel = null; renderAll(); });
      card.querySelector('[data-cfg]').addEventListener('click', function () {
        var n = nodes.filter(function (x) { return x.id === st.sel; })[0];
        UI.modal('节点配置 · ' + n.label,
          '<div class="kv"><div class="kk">节点 ID</div><div class="kv-v mono">' + UI.esc(n.id) + '</div>' +
          '<div class="kk">类型</div><div class="kv-v">' + typeLabel(n.type) + '</div>' +
          '<div class="kk">位置</div><div class="kv-v mono">x=' + n.x + ' y=' + n.y + '</div></div>' +
          '<div class="sec-title">运行参数</div>' +
          '<div class="form-row"><div class="label">超时（ms）</div><input class="input" value="800"></div>' +
          '<div class="form-row"><div class="label">并发上限</div><input class="input" value="16"></div>',
          '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>保存</button>');
        document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-ok]').addEventListener('click', function () {
          window.STAR_LOG('画布', '编辑节点配置', n.id);
          UI.closeModal();
          UI.toast('节点配置已保存');
        });
      });
      card.querySelector('[data-jump]').addEventListener('click', function () {
        var n = nodes.filter(function (x) { return x.id === st.sel; })[0];
        location.hash = n.type === 'data' ? '#/m05' : n.type === 'router' ? '#/m04' : '#/m02';
      });
    }
    function renderAll() { window.STAR_MODS.m03.render(document.getElementById('content')); }
  }
})();
