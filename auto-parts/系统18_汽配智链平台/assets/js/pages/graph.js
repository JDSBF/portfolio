/* ============================================================
   成均AI · 汽配智链平台 — 内部关系图谱
   替代 / 互换 / 从属 / 配套 / 适用 五类关系
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var st = {
    view: 'graph',          // graph | list
    hidden: {},             // type -> true 表示隐藏
    sel: 'G-001',           // 选中节点
    k: 1, dx: 0, dy: 0,     // 缩放平移
    drag: null
  };

  var TYPE_META = {
    center: { name: '中心产品', color: '#22d3ee' },
    replace: { name: '替代关系', color: '#f5b03c' },
    inter: { name: '互换关系', color: '#a78bfa' },
    child: { name: '从属子件', color: '#60a5fa' },
    kit: { name: '配套推荐', color: '#34d399' },
    app: { name: '适用车型', color: '#8fa5b8' }
  };

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('graph', '内部关系图谱', '替代 · 互换 · 从属 · 配套 · 适用，一图贯通制造与售后', function (root) {
    var html = '';
    html += '<div class="page-head"><div><div class="page-title">内部关系图谱<span class="tag">KNOWLEDGE GRAPH</span></div>' +
      '<div class="page-desc">节点 ' + D.GRAPH.nodes.length + ' · 关系 ' + D.GRAPH.edges.length + ' 条 · 中心产品 CJ-WP-0188A</div></div>' +
      '<div class="page-actions">' +
      '<div style="position:relative;width:240px"><span style="position:absolute;left:10px;top:8px;color:var(--text3)">' + UI.icon('search', 14) + '</span>' +
      '<input class="input" style="padding-left:32px" placeholder="定位节点（料号 / 名称）" id="g-search"></div>' +
      '<button class="btn ' + (st.view === 'graph' ? 'primary' : '') + '" data-v="graph">' + UI.icon('graph', 14) + ' 图谱视图</button>' +
      '<button class="btn ' + (st.view === 'list' ? 'primary' : '') + '" data-v="list">' + UI.icon('boxes', 14) + ' 关系清单</button>' +
      '</div></div>';

    if (st.view === 'graph') html += graphViewHtml();
    else html += listViewHtml();

    root.innerHTML = html;

    if (st.view === 'graph') bindGraph(root);
    else bindList(root);

    root.querySelectorAll('[data-v]').forEach(function (b) {
      b.addEventListener('click', function () { st.view = b.getAttribute('data-v'); render(root); });
    });
  });

  /* ================= 图谱视图 ================= */
  function layout(w, h) {
    var cx = w / 2, cy = h / 2;
    var R = Math.min(w, h) / 2 - 96;
    var pos = {};
    var by = { replace: [], inter: [], child: [], kit: [], app: [] };
    D.GRAPH.nodes.forEach(function (n) { if (n.type !== 'center') by[n.type].push(n); });
    function place(list, a0, a1, r) {
      list.forEach(function (nd, i) {
        var a = list.length === 1 ? (a0 + a1) / 2 : a0 + (a1 - a0) * i / (list.length - 1);
        var rad = a * Math.PI / 180;
        pos[nd.id] = { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
      });
    }
    pos['G-001'] = { x: cx, y: cy };
    place(by.replace, 198, 252, R * 0.52);
    place(by.inter, 300, 392, R * 0.60);
    place(by.child, 116, 196, R * 0.66);
    place(by.kit, 26, 106, R * 0.70);
    place(by.app, 0, 360, R * 0.99);
    return pos;
  }

  function graphViewHtml() {
    return '<div class="card" style="padding:0"><div id="graph-wrap">' +
      '<svg id="graph-svg" preserveAspectRatio="xMidYMid meet"></svg>' +
      '<div class="graph-legend" id="g-legend">' + legendHtml() + '</div>' +
      '<div class="graph-zoom">' +
      '<button class="icon-btn" id="g-zo" title="放大">' + UI.icon('plus', 15) + '</button>' +
      '<button class="icon-btn" id="g-zi" title="缩小">' + UI.icon('x', 14) + '</button>' +
      '<button class="icon-btn" id="g-reset" title="复位">' + UI.icon('refresh', 14) + '</button>' +
      '</div>' +
      '<div class="graph-hint">拖拽平移 · 滚轮缩放 · 点击节点查看详情 · 图例可开关关系类型</div>' +
      '<div id="g-detail"></div>' +
      '</div></div>';
  }

  function legendHtml() {
    return Object.keys(TYPE_META).filter(function (t) { return t !== 'center'; }).map(function (t) {
      var off = st.hidden[t];
      return '<div class="lg ' + (off ? 'off' : '') + '" data-t="' + t + '"><span class="sw" style="background:' + TYPE_META[t].color + '"></span>' + TYPE_META[t].name + '</div>';
    }).join('');
  }

  function nodeVisible(n) {
    if (n.type === 'center') return true;
    return !st.hidden[n.type];
  }

  function bindGraph(root) {
    var wrap = root.querySelector('#graph-wrap');
    var svg = root.querySelector('#graph-svg');

    function draw() {
      var w = wrap.clientWidth, h = wrap.clientHeight;
      var pos = layout(w, h);
      var selected = st.sel;
      var selEdges = D.GRAPH.edges.filter(function (e) { return e.s === selected || e.t === selected; });
      var selIds = {};
      if (selected) {
        selIds[selected] = 1;
        selEdges.forEach(function (e) { selIds[e.s] = 1; selIds[e.t] = 1; });
      }

      var g = '';
      g += '<g transform="translate(' + st.dx + ',' + st.dy + ') scale(' + st.k + ')">';
      /* 边 */
      D.GRAPH.edges.forEach(function (e) {
        var a = D.GRAPH.nodes.filter(function (n) { return n.id === e.s; })[0];
        var b = D.GRAPH.nodes.filter(function (n) { return n.id === e.t; })[0];
        if (!a || !b || !nodeVisible(a) || !nodeVisible(b)) return;
        var pa = pos[a.id], pb = pos[b.id];
        var isSel = selIds[a.id] && selIds[b.id];
        var col = TYPE_META[e.type].color;
        var mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
        var dx = pb.x - pa.x, dy = pb.y - pa.y;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var cx = mx - dy / len * len * 0.12, cy = my + dx / len * len * 0.12;
        g += '<path class="g-edge' + (isSel ? ' hl' : '') + '" d="M' + pa.x + ',' + pa.y + ' Q' + cx + ',' + cy + ' ' + pb.x + ',' + pb.y + '"' +
          ' stroke="' + col + '" stroke-opacity="' + (isSel ? 0.9 : 0.32) + '" data-e="' + e.s + '|' + e.t + '" fill="none"/>';
      });
      /* 节点 */
      D.GRAPH.nodes.forEach(function (n) {
        if (!nodeVisible(n)) return;
        var p = pos[n.id];
        var isSel = n.id === selected;
        var near = selected && selIds[n.id] && n.id !== selected;
        var dim = selected && !selIds[n.id];
        var meta = TYPE_META[n.type];
        var r = n.type === 'center' ? 34 : (n.type === 'app' ? 15 : 19);
        var op = dim ? 0.16 : 1;
        g += '<g class="g-node" data-id="' + n.id + '" opacity="' + op + '" transform="translate(' + p.x + ',' + p.y + ')">';
        if (n.type === 'center') {
          g += '<circle r="' + (r + 14) + '" fill="' + meta.color + '" opacity=".09"/>';
          g += '<circle r="' + (r + 6) + '" fill="none" stroke="' + meta.color + '" stroke-opacity="' + (isSel ? .9 : .35) + '" stroke-width="1.4" stroke-dasharray="4 4"/>';
        }
        if (n.type === 'center' || isSel || near) {
          g += '<circle r="' + (r + 5) + '" fill="' + meta.color + '" opacity=".12"/>';
        }
        var gradId = 'gn' + n.id.replace(/[^a-zA-Z0-9]/g, '');
        g += '<defs><radialGradient id="' + gradId + '"><stop offset="0%" stop-color="' + meta.color + '"/><stop offset="100%" stop-color="' + shade(meta.color) + '"/></radialGradient></defs>';
        g += '<circle r="' + r + '" fill="url(#' + gradId + ')" stroke="' + meta.color + '" stroke-width="' + (n.type === 'center' ? 2 : 1.3) + '"/>';
        var lab = n.label.length > 6 ? n.label.slice(0, 6) : n.label;
        g += '<text y="' + (4) + '" text-anchor="middle" font-size="' + (n.type === 'center' ? 12 : n.type === 'app' ? 9 : 10) + '" font-weight="600" fill="#08131c" class="g-node">' + UI.esc(lab) + '</text>';
        if (n.type === 'center' || isSel) {
          var nm = n.type === 'center' ? n.name : n.code;
          if (nm.length > 16) nm = nm.slice(0, 15) + '…';
          g += '<text y="' + (r + 20) + '" text-anchor="middle" font-size="11" fill="#cfe2ef">' + UI.esc(nm) + '</text>';
        }
        g += '</g>';
      });
      g += '</g>';
      svg.innerHTML = g;

      /* 详情面板 */
      renderDetail(root, selected);
    }

    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var f = e.deltaY < 0 ? 1.1 : 0.9;
      st.k = Math.min(2.2, Math.max(0.5, st.k * f));
      draw();
    }, { passive: false });

    svg.addEventListener('mousedown', function (e) {
      if (e.target.closest('.g-node')) return;
      st.drag = { x: e.clientX, y: e.clientY, dx: st.dx, dy: st.dy };
      svg.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', function (e) {
      if (!st.drag) return;
      st.dx = st.drag.dx + (e.clientX - st.drag.x);
      st.dy = st.drag.dy + (e.clientY - st.drag.y);
      draw();
    });
    window.addEventListener('mouseup', function () {
      if (st.drag) { st.drag = null; svg.style.cursor = 'grab'; }
    });

    svg.addEventListener('click', function (e) {
      var gEl = e.target.closest('.g-node');
      if (gEl) {
        var id = gEl.getAttribute('data-id');
        st.sel = id;
        st.k = Math.max(st.k, 1);
        draw();
      }
    });

    root.querySelector('#g-zo').addEventListener('click', function () { st.k = Math.min(2.2, st.k * 1.15); draw(); });
    root.querySelector('#g-zi').addEventListener('click', function () { st.k = Math.max(0.5, st.k / 1.15); draw(); });
    root.querySelector('#g-reset').addEventListener('click', function () { st.k = 1; st.dx = 0; st.dy = 0; draw(); });

    root.querySelectorAll('#g-legend .lg').forEach(function (lg) {
      lg.addEventListener('click', function () {
        var t = lg.getAttribute('data-t');
        st.hidden[t] = !st.hidden[t];
        root.querySelector('#g-legend').innerHTML = legendHtml();
        root.querySelectorAll('#g-legend .lg').forEach(function (x) { bindLegend(x, root); });
        draw();
      });
    });

    var sInput = root.querySelector('#g-search');
    sInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var q = e.target.value.trim().toUpperCase();
        var hit = D.GRAPH.nodes.filter(function (n) {
          return (n.code + ' ' + n.name + ' ' + n.label).toUpperCase().indexOf(q) >= 0;
        })[0];
        if (hit) {
          st.sel = hit.id; st.k = 1.15; draw();
          UI.toast('已定位到 ' + hit.code);
        } else {
          UI.toast('图谱中未检索到该节点，可切换关系清单查看全部', 'warn');
        }
      }
    });

    draw();
  }

  function bindLegend(lg, root) {
    lg.addEventListener('click', function () {
      var t = lg.getAttribute('data-t');
      st.hidden[t] = !st.hidden[t];
      root.querySelector('#g-legend').innerHTML = legendHtml();
      root.querySelectorAll('#g-legend .lg').forEach(function (x) { bindLegend(x, root); });
      window.PAGES.graph.render(document.getElementById('content'));
    });
  }

  function shade(hex) {
    var map = { '#22d3ee': '#0369a1', '#f5b03c': '#92400e', '#a78bfa': '#5b21b6', '#60a5fa': '#1d4ed8', '#34d399': '#065f46', '#8fa5b8': '#334155' };
    return map[hex] || '#1e293b';
  }

  function renderDetail(root, id) {
    var box = root.querySelector('#g-detail');
    var n = D.GRAPH.nodes.filter(function (x) { return x.id === id; })[0];
    if (!n) { box.innerHTML = ''; return; }
    var edges = D.GRAPH.edges.filter(function (e) { return e.s === id || e.t === id; });
    var h = '<div class="g-detail-card" style="position:absolute;right:12px;top:52px;width:272px;background:rgba(17,25,35,.94);border:1px solid var(--line2);border-radius:10px;padding:13px;backdrop-filter:blur(6px)">';
    h += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><span class="badge" style="background:rgba(34,211,238,.1);color:#22d3ee;border:1px solid rgba(34,211,238,.3)">' + TYPE_META[n.type].name + '</span><button class="close-x" id="gd-close">' + UI.icon('x', 15) + '</button></div>';
    h += '<div class="mono" style="font-size:12.5px;color:#9fd8f5">' + UI.esc(n.code) + '</div>';
    h += '<div style="font-size:13px;font-weight:600;margin:2px 0 8px">' + UI.esc(n.name) + '</div>';
    if (n.brand) h += '<div style="font-size:11px;color:var(--text2)">品牌：' + UI.esc(n.brand) + ' · 状态：' + UI.esc(n.status) + '</div>';
    if (n.type !== 'app') h += '<div style="font-size:11px;color:var(--text2);margin-top:2px">库存 ' + UI.fmtNum(n.stock) + ' 件 · 参考价 ' + UI.fmtMoney(n.price) + '</div>';
    h += '<div class="sec-title">关联关系（' + edges.length + '）</div><div style="max-height:210px;overflow-y:auto">';
    edges.forEach(function (e) {
      var other = e.s === id ? e.t : e.s;
      var on = D.GRAPH.nodes.filter(function (x) { return x.id === other; })[0];
      var col = TYPE_META[e.type].color;
      h += '<div class="g-rel" data-goto="' + other + '" style="display:flex;gap:8px;padding:7px 6px;border-radius:7px;cursor:pointer;align-items:center">' +
        '<span class="sw" style="width:12px;height:3px;background:' + col + ';border-radius:2px;flex:none"></span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:11.5px">' + UI.esc(on.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(e.note) + '</div></div>' +
        UI.icon('chev', 12) + '</div>';
    });
    h += '</div></div>';
    box.innerHTML = h;
    box.querySelector('#gd-close').addEventListener('click', function () { box.innerHTML = ''; st.sel = null; window.PAGES.graph.render(document.getElementById('content')); });
    box.querySelectorAll('[data-goto]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.sel = el.getAttribute('data-goto');
        window.PAGES.graph.render(document.getElementById('content'));
      });
    });
  }

  /* ================= 清单视图 ================= */
  function listViewHtml() {
    var rows = D.GRAPH.edges.map(function (e) {
      var a = D.GRAPH.nodes.filter(function (n) { return n.id === e.s; })[0];
      var b = D.GRAPH.nodes.filter(function (n) { return n.id === e.t; })[0];
      return { a: a, b: b, e: e };
    });
    var h = '<div class="card"><div class="toolbar">';
    Object.keys(TYPE_META).filter(function (t) { return t !== 'center'; }).forEach(function (t) {
      h += '<button class="filter-chip ' + (st.hidden[t] ? '' : 'on') + '" data-ft="' + t + '">' + TYPE_META[t].name + ' <span class="num">' + rows.filter(function (r) { return r.e.type === t; }).length + '</span></button>';
    });
    h += '<span class="spacer"></span><button class="btn sm" data-exp="1">' + UI.icon('down', 13) + ' 导出关系清单</button></div>';
    h += '<table class="tbl"><thead><tr><th>关系类型</th><th>源节点</th><th></th><th>目标节点</th><th>关系说明</th></tr></thead><tbody>';
    var shown = rows.filter(function (r) { return !st.hidden[r.e.type]; });
    shown.forEach(function (r) {
      var meta = TYPE_META[r.e.type];
      h += '<tr data-goto="' + (r.b.id === 'G-001' ? r.a.id : r.b.id) + '">' +
        '<td><span class="badge" style="background:' + hexA(meta.color) + ';color:' + meta.color + '">' + meta.name + '</span></td>' +
        '<td class="mono">' + UI.esc(r.a.code) + '</td><td style="color:var(--text3)">→</td><td class="mono">' + UI.esc(r.b.code) + '</td>' +
        '<td class="sub">' + UI.esc(r.e.note) + '</td></tr>';
    });
    h += '</tbody></table><div class="pager"><span>共 ' + shown.length + ' 条关系 · 按类型筛选</span></div></div>';
    return h;
  }

  function bindList(root) {
    root.querySelectorAll('[data-ft]').forEach(function (c) {
      c.addEventListener('click', function () {
        var t = c.getAttribute('data-ft');
        st.hidden[t] = !st.hidden[t];
        window.PAGES.graph.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-exp]').addEventListener('click', function () {
      var rows = D.GRAPH.edges.map(function (e) {
        var a = D.GRAPH.nodes.filter(function (n) { return n.id === e.s; })[0];
        var b = D.GRAPH.nodes.filter(function (n) { return n.id === e.t; })[0];
        return [TYPE_META[e.type].name, a.code, b.code, e.note];
      });
      UI.exportCSV('内部关系清单_中心件CJ-WP-0188A.csv', ['关系类型', '源节点', '目标节点', '关系说明'], rows);
      UI.toast('已导出 ' + rows.length + ' 条关系');
    });
    root.querySelectorAll('tr[data-goto]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        st.view = 'graph'; st.sel = tr.getAttribute('data-goto');
        window.PAGES.graph.render(document.getElementById('content'));
      });
    });
  }

  function hexA(hex) {
    return hex + '22';
  }
})();
