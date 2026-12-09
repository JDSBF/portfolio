/* 成均AI · 匹配关系数据中心 — M02 关系图谱 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { focus: 'CP-8261', hidden: {}, zoom: 1, sel: null };
  var W = 900, H = 560;

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  function typeOf(t) { return D.REL_TYPES.filter(function (x) { return x.key === t; })[0]; }
  function nodeByCode(code) { return D.NODES.filter(function (n) { return n.code === code; })[0]; }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">关系图谱<span class="tag">RELATION GRAPH</span></div>' +
      '<div class="page-desc">中心件关系网 · 替代 / 互换 / 从属 / 配套 / 适用 五色发光边 · 图例开关 · 聚焦切换</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + D.NODES.length + ' 节点 · ' + D.EDGES.length + ' 关系边</span></div></div>';

    html += '<div id="rel-graph-wrap"><div class="flow-dots">' + particles() + '</div>';
    /* 图例 */
    html += '<div class="rel-legend"><div style="font-size:10px;color:var(--text3);letter-spacing:1px;margin-bottom:2px">关系类型</div>';
    D.REL_TYPES.forEach(function (t) {
      html += '<div class="lg' + (st.hidden[t.key] ? ' off' : '') + '" data-lg="' + t.key + '"><span class="sw" style="background:' + t.color + '"></span>' + t.name + ' <span class="mono" style="margin-left:auto;color:var(--text3)">' + D.EDGES.filter(function (e) { return e.t === t.key; }).length + '</span></div>';
    });
    html += '</div>';
    /* 缩放 */
    html += '<div class="rel-zoom">' +
      '<button class="icon-btn" data-zoom="in" title="放大" style="background:var(--panel2)">' + UI.icon('plus', 15) + '</button>' +
      '<button class="icon-btn" data-zoom="out" title="缩小" style="background:var(--panel2)">' + UI.icon('scan', 15) + '</button>' +
      '<button class="icon-btn" data-zoom="reset" title="复位" style="background:var(--panel2)">' + UI.icon('refresh', 15) + '</button></div>';
    /* 聚焦中心件 */
    html += '<div class="rel-focus"><span style="font-size:10.5px;color:var(--text3);align-self:center">聚焦：</span>';
    D.HUB_CODES.forEach(function (c) {
      var n = nodeByCode(c);
      html += '<button class="filter-chip ' + (st.focus === c ? 'on' : '') + '" data-focus="' + c + '" style="height:24px;font-size:10.5px">' + UI.esc(c) + ' ' + UI.esc(n.name.replace(/·.*/, '')) + '</button>';
    });
    html += '</div>';
    html += '<svg id="rel-graph-svg" viewBox="0 0 ' + W + ' ' + H + '"></svg></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 图例说明</div>' +
      '<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:11.5px;color:var(--text2)">' +
      D.REL_TYPES.map(function (t) {
        var desc = { alt: '可替代的替换方案（单向）', inter: '等效互换件（双向）', sub: '零部件从属于总成', kit: '协同配套使用', fit: '适配 / 适用于目标件' }[t.key];
        return '<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:12px;height:4px;border-radius:2px;background:' + t.color + '"></span><b style="color:var(--text)">' + t.name + '</b>' + desc + '</span>';
      }).join('') +
      '</div><div style="font-size:11px;color:var(--text3);margin-top:6px">点击节点查看详情与关联条目 · 点击图例隐藏 / 显示该类边 · 点击聚焦按钮切换中心件邻域</div></div>';

    root.innerHTML = html;
    draw(root);

    root.querySelectorAll('[data-lg]').forEach(function (el) {
      el.addEventListener('click', function () {
        var k = el.getAttribute('data-lg');
        st.hidden[k] = !st.hidden[k];
        window.REL_MODS.m02.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-zoom]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-zoom');
        if (k === 'in') st.zoom = Math.min(1.6, st.zoom + 0.15);
        else if (k === 'out') st.zoom = Math.max(0.6, st.zoom - 0.15);
        else st.zoom = 1;
        draw(root);
      });
    });
    root.querySelectorAll('[data-focus]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.focus = b.getAttribute('data-focus');
        st.sel = null;
        window.REL_MODS.m02.render(document.getElementById('content'));
      });
    });
  });

  function particles() {
    var s = '';
    for (var i = 0; i < 18; i++) {
      var left = Math.floor(Math.random() * 100);
      var dur = 6 + Math.random() * 8;
      var delay = Math.random() * 8;
      s += '<i style="left:' + left + '%;animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>';
    }
    return s;
  }

  function draw(root) {
    var svg = root.querySelector('#rel-graph-svg');
    if (!svg) return;
    var focusNode = nodeByCode(st.focus);
    var z = st.zoom;
    var g = '';
    g += '<g transform="translate(450 280) scale(' + z + ') translate(-450 -280)">';

    /* 边 */
    D.EDGES.forEach(function (e) {
      if (st.hidden[e.t]) return;
      var na = D.NODES.filter(function (n) { return n.id === e.a; })[0];
      var nb = D.NODES.filter(function (n) { return n.id === e.b; })[0];
      if (!na || !nb) return;
      var c = typeOf(e.t).color;
      var isFocus = focusNode && (e.a === focusNode.id || e.b === focusNode.id);
      var dim = focusNode && !isFocus;
      var w = 1.4 + e.w / 4;
      g += '<line class="rel-edge' + (dim ? ' dim' : '') + '" x1="' + na.x + '" y1="' + na.y + '" x2="' + nb.x + '" y2="' + nb.y + '" stroke="' + c + '" stroke-width="' + w + '">' +
        '<title>' + na.code + ' ↔ ' + nb.code + ' · ' + typeOf(e.t).name + ' · ' + e.w + '%</title></line>';
    });

    /* 节点 */
    D.NODES.forEach(function (n) {
      var r = n.hub ? 17 : 12;
      var isF = focusNode && n.id === focusNode.id;
      var fill = isF ? '#2a1f4d' : (n.hub ? '#1c1633' : '#14121f');
      g += '<g class="g-node" data-node="' + n.id + '">';
      if (n.hub) g += '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + (r + 5) + '" fill="none" class="hub-ring" stroke-width="1"/>';
      g += '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="' + fill + '" stroke="' + (isF ? '#a78bfa' : '#3a3160') + '" stroke-width="' + (isF ? 2.4 : 1.4) + '"/>';
      g += '<text x="' + n.x + '" y="' + (n.y + r + 13) + '" text-anchor="middle" style="font-size:10px;fill:' + (n.hub ? '#e9e0ff' : '#cbbcf0') + '">' + UI.esc(n.code) + '</text>';
      if (n.hub) g += '<text x="' + n.x + '" y="' + (n.y + r + 25) + '" text-anchor="middle" style="font-size:9px;fill:#8f7fc9">' + UI.esc(n.name.replace(/·.*/, '').slice(0, 5)) + '</text>';
      g += '</g>';
    });

    g += '</g>';
    svg.innerHTML = g;

    svg.querySelectorAll('[data-node]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        st.sel = el.getAttribute('data-node');
        openDetail(root, st.sel);
      });
    });
    svg.addEventListener('click', function () { closeDetail(root); });
  }

  function openDetail(root, id) {
    var n = D.NODES.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    closeDetail(root);
    var edges = D.EDGES.filter(function (e) { return e.a === id || e.b === id; });
    var byType = {};
    edges.forEach(function (e) { byType[e.t] = (byType[e.t] || 0) + 1; });
    var body = '<div style="display:flex;align-items:center;gap:9px"><span class="mono" style="font-size:15px;font-weight:700;color:#c4b5fd">' + UI.esc(n.code) + '</span>' +
      '<span class="badge violet">' + UI.esc(n.cat) + '</span>' + (n.hub ? '<span class="badge blue">中心件</span>' : '') + '</div>' +
      '<div style="font-size:12px;color:var(--text2);margin:6px 0 10px">' + UI.esc(n.name) + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' +
      D.REL_TYPES.map(function (t) {
        var c = byType[t.key] || 0;
        return '<span class="type-chip ' + t.key + '">' + t.name + ' ×' + c + '</span>';
      }).join('') + '</div>';
    body += '<div class="sec-title">关联条目（' + edges.length + '）</div>';
    var list = edges.slice(0, 5).map(function (e) {
      var o = e.a === id ? D.NODES.filter(function (x) { return x.id === e.b; })[0] : D.NODES.filter(function (x) { return x.id === e.a; })[0];
      return '<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--line);font-size:11.5px">' +
        '<span class="type-chip ' + e.t + '">' + typeOf(e.t).name + '</span><span class="mono" style="color:var(--text2)">' + UI.esc(o.code) + '</span>' +
        '<span style="color:var(--text3);flex:1;text-align:right">' + UI.esc(o.name) + '</span></div>';
    }).join('');
    body += list || UI.empty('暂无关联条目');
    body += '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn sm primary" data-goto="1">' + UI.icon('boxes', 12) + ' 查看关联条目</button>' +
      '<button class="btn sm" data-focus2="1">' + UI.icon('scan', 12) + ' 聚焦此中心件</button></div>';

    var wrap = root.querySelector('#rel-graph-wrap');
    var pop = document.createElement('div');
    pop.className = 'g-detail-pop';
    pop.style.right = '12px';
    pop.style.top = '52px';
    pop.innerHTML = '<div style="display:flex;align-items:flex-start"><div style="flex:1">' + body + '</div></div>';
    wrap.appendChild(pop);
    pop.querySelector('[data-goto]').addEventListener('click', function () {
      window.__REL__.focusCode = n.code;
      location.hash = '#/m03';
    });
    pop.querySelector('[data-focus2]').addEventListener('click', function () {
      st.focus = n.code;
      window.REL_MODS.m02.render(document.getElementById('content'));
    });
  }

  function closeDetail(root) {
    var pop = root.querySelector('.g-detail-pop');
    if (pop) pop.remove();
  }
})();
