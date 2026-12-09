/* 成均AI · 数字件档案平台 — M10 关联图谱 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { show: { arch: 1, veh: 1, sup: 1, bat: 1 }, scale: 1, tx: 0, ty: 0, drag: null };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  var COLORS = { arch: '#94a3b8', veh: '#60a5fa', sup: '#f5b03c', bat: '#a78bfa' };
  var RADIUS = { arch: 16, veh: 13, sup: 13, bat: 12 };

  /* 布局：按类型分区 */
  function layout() {
    var pos = {};
    var byType = { arch: [], veh: [], sup: [], bat: [] };
    D.GRAPH_NODES.forEach(function (n) { byType[n.type].push(n); });
    function col(list, x, y0, gap) {
      list.forEach(function (n, i) { pos[n.id] = { x: x, y: y0 + i * gap }; });
    }
    col(byType.veh, 120, 70, 78);
    col(byType.arch, 450, 40, 40);
    col(byType.sup, 780, 70, 78);
    col(byType.bat, 320, 540, 90);
    return pos;
  }
  var POS = layout();

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">关联图谱<span class="tag">RELATION GRAPH</span></div>' +
      '<div class="page-desc">档案 - 车型 - 供应商 - 批次 关系图（点击节点下钻）</div></div>' +
      '<div class="page-actions">' +
      '<button class="btn sm" id="g-in">' + UI.icon('plus', 13) + '</button>' +
      '<button class="btn sm" id="g-out">' + UI.icon('down', 13) + '</button>' +
      '<button class="btn sm" id="g-reset">重置</button></div></div>';

    html += '<div id="arch-graph">' +
      '<div class="graph-legend">' +
      lg('arch', '档案') + lg('veh', '车型平台') + lg('sup', '供应商') + lg('bat', '批次') +
      '</div>' +
      '<svg id="arch-graph-svg" viewBox="0 0 900 600"><g id="g-root"></g></svg>' +
      '<div class="graph-hint">拖拽平移 · 滚轮 / 按钮缩放 · 点击节点下钻</div></div>';

    root.innerHTML = html;

    draw(root);
    var svg = root.querySelector('#arch-graph-svg');

    function lg(t, label) {
      return '<div class="lg' + (st.show[t] ? '' : ' off') + '" data-lg="' + t + '"><span class="sw" style="background:' + COLORS[t] + '"></span>' + label + '（' + D.GRAPH_NODES.filter(function (n) { return n.type === t; }).length + '）</div>';
    }

    root.querySelectorAll('[data-lg]').forEach(function (el) {
      el.addEventListener('click', function () {
        var t = el.getAttribute('data-lg');
        st.show[t] = st.show[t] ? 0 : 1;
        el.classList.toggle('off', !st.show[t]);
        draw(root);
      });
    });
    root.querySelector('#g-in').addEventListener('click', function () { st.scale = Math.min(2, st.scale * 1.2); applyT(root); });
    root.querySelector('#g-out').addEventListener('click', function () { st.scale = Math.max(0.5, st.scale / 1.2); applyT(root); });
    root.querySelector('#g-reset').addEventListener('click', function () { st.scale = 1; st.tx = 0; st.ty = 0; applyT(root); });

    /* 拖拽平移 */
    svg.addEventListener('mousedown', function (e) {
      st.drag = { x: e.clientX, y: e.clientY, tx: st.tx, ty: st.ty };
    });
    window.addEventListener('mousemove', function (e) {
      if (!st.drag) return;
      st.tx = st.drag.tx + (e.clientX - st.drag.x);
      st.ty = st.drag.ty + (e.clientY - st.drag.y);
      applyT(root);
    });
    window.addEventListener('mouseup', function () { st.drag = null; });
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      st.scale = Math.max(0.5, Math.min(2, st.scale + (e.deltaY < 0 ? 0.1 : -0.1)));
      applyT(root);
    }, { passive: false });

    E.on('pipe', function () { draw(root); });
  });

  function applyT(root) {
    var g = root.querySelector('#g-root');
    if (g) g.setAttribute('transform', 'translate(' + st.tx + ',' + st.ty + ') scale(' + st.scale + ')');
  }

  function draw(root) {
    var g = root.querySelector('#g-root');
    var edges = '';
    D.GRAPH_EDGES.forEach(function (e) {
      var a = POS[e.s], b = POS[e.t];
      if (!a || !b) return;
      var n1 = D.GRAPH_NODES.filter(function (x) { return x.id === e.s; })[0];
      var n2 = D.GRAPH_NODES.filter(function (x) { return x.id === e.t; })[0];
      if (!n1 || !n2) return;
      if (!st.show[n1.type] || !st.show[n2.type]) return;
      edges += '<line class="ag-edge" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>';
    });
    var nodes = '';
    D.GRAPH_NODES.forEach(function (n) {
      if (!st.show[n.type]) return;
      var p = POS[n.id];
      nodes += '<g class="ag-node" data-id="' + n.id + '" data-type="' + n.type + '" transform="translate(' + p.x + ',' + p.y + ')">' +
        '<circle r="' + RADIUS[n.type] + '" fill="' + COLORS[n.type] + '" fill-opacity=".16" stroke="' + COLORS[n.type] + '" stroke-width="1.6"/>' +
        '<text text-anchor="middle" dy="-22">' + UI.esc(n.label) + '</text>' +
        '<text class="tag" text-anchor="middle" dy="30" fill="' + COLORS[n.type] + '">' + n.type.toUpperCase() + '</text></g>';
    });
    g.innerHTML = edges + nodes;

    g.querySelectorAll('.ag-node').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var id = el.getAttribute('data-id');
        g.querySelectorAll('.ag-edge').forEach(function (ln) {
          if (ln.getAttribute('x1') === String(POS[id] && POS[id].x) || ln.getAttribute('x2') === String(POS[id] && POS[id].x)) ln.classList.add('hl');
        });
      });
      el.addEventListener('mouseleave', function () { g.querySelectorAll('.ag-edge').forEach(function (ln) { ln.classList.remove('hl'); }); });
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-id');
        var type = el.getAttribute('data-type');
        if (type === 'arch') { window.DPA_OPEN_ARCH(id); return; }
        var n = D.GRAPH_NODES.filter(function (x) { return x.id === id; })[0];
        var rel = D.GRAPH_EDGES.filter(function (e) { return e.s === id || e.t === id; }).length;
        UI.modal('图谱节点 · ' + UI.esc(n.label),
          '<div class="kv"><div class="kk">节点类型</div><div class="kv-v">' + ({ arch: '档案', veh: '车型平台', sup: '供应商', bat: '批次' }[type]) + '</div>' +
          '<div class="kk">关联数</div><div class="kv-v">' + rel + ' 条关系</div>' +
          '<div class="kk">标识</div><div class="kv-v mono">' + UI.esc(id) + '</div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 440);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    applyT(root);
  }
})();
