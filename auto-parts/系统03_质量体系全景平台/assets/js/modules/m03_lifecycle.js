/* 成均AI · 质量体系全景平台 — M03 全生命周期数据链 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;
  var st = { view: 'chain', stage: '全部' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">全生命周期数据链<span class="tag">DATA CHAIN</span></div>' +
      '<div class="page-desc">研发 → 来料 → 过程 → 交付 → 售后 全链条可点击追溯 · 关联矩阵 60 格</div></div>' +
      '<div class="page-actions">' +
      '<button class="filter-chip ' + (st.view === 'chain' ? 'on' : '') + '" data-v="chain">数据链</button>' +
      '<button class="filter-chip ' + (st.view === 'matrix' ? 'on' : '') + '" data-v="matrix">关联矩阵</button></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('search', 14) + ' 批次追溯查询 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（输入批次号定位所属阶段）</span>' +
      '<div style="margin-left:auto;display:flex;gap:8px"><input class="input" id="trace-q" placeholder="如 WP-2601 / LB-2607" style="width:220px"><button class="btn primary" id="trace-go">追溯</button></div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('link', 14) + ' 全生命周期数据链 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击节点下钻追溯）</span></div>' +
      '<div id="chain-host"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-v]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.view = c.getAttribute('data-v');
        window.QMS_MODS.m03.render(document.getElementById('content'));
      });
    });
    document.getElementById('trace-go').addEventListener('click', doTrace);
    document.getElementById('trace-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') doTrace(); });

    if (st.view === 'chain') drawChain(root);
    else drawMatrix(root);
  });

  function doTrace() {
    var q = (document.getElementById('trace-q').value || '').trim().toUpperCase();
    if (!q) { UI.toast('请输入批次号', 'warn'); return; }
    var stage = '过程控制';
    if (q.indexOf('LB') === 0) stage = '来料检验';
    else if (q.indexOf('CC') === 0) stage = '售后服务';
    else if (q.indexOf('PPAP') === 0 || q.indexOf('DF') === 0) stage = '研发设计';
    var node = D.LIFE_CHAIN.filter(function (n) { return n.name === stage; })[0];
    if (!node) node = D.LIFE_CHAIN[2];
    var box = document.getElementById('chain-host');
    box.querySelectorAll('.life-node').forEach(function (g) { g.setAttribute('opacity', '1'); });
    var g = box.querySelector('[data-lc="' + node.id + '"]');
    if (g) {
      g.setAttribute('opacity', '1');
      box.querySelectorAll('.life-node').forEach(function (x) { if (x !== g) x.setAttribute('opacity', '.35'); });
    }
    UI.toast('批次 ' + q + ' 定位至「' + node.name + '」阶段 · 记录 ' + node.records + ' 条');
    window.QMS_LOG('数据链', '批次追溯定位', q);
  }

  function drawChain(root) {
    var box = root.querySelector('#chain-host');
    box.innerHTML = '<svg id="life-svg" viewBox="0 0 920 300"></svg>';
    var svg = box.querySelector('#life-svg');
    var nodes = D.LIFE_CHAIN;
    var W = 920, y = 150, gap = 150, x0 = 90;
    var g = '';
    nodes.forEach(function (n, i) {
      var x = x0 + i * gap;
      if (i < nodes.length - 1) {
        g += '<line class="life-link" x1="' + (x + 80) + '" y1="' + y + '" x2="' + (x + gap - 20) + '" y2="' + y + '"/>';
        g += '<polygon points="' + (x + gap - 20) + ',' + (y - 5) + ' ' + (x + gap - 20) + ',' + (y + 5) + ' ' + (x + gap - 11) + ',' + y + '" fill="#f5b03c"/>';
      }
      g += '<g class="life-node" data-lc="' + n.id + '" transform="translate(' + x + ',' + (y - 55) + ')">' +
        '<rect class="ln-box" x="0" y="0" width="120" height="110" rx="12"/>' +
        '<text x="12" y="24" class="ln-label">' + (i + 1) + ' · ' + UI.esc(n.name) + '</text>' +
        '<text x="12" y="50" class="ln-val">' + n.val + ' ' + n.unit + '</text>' +
        '<text x="12" y="70" class="ln-label" style="font-size:9px">' + UI.esc(n.kpi.slice(0, 10)) + '</text>' +
        '<text x="12" y="90" class="ln-label" style="font-size:9px">记录 ' + n.records + ' 条</text></g>';
    });
    svg.innerHTML = g;
    box.querySelectorAll('.life-node').forEach(function (el) {
      el.addEventListener('click', function () { openNode(el.getAttribute('data-lc')); });
    });
  }

  function openNode(id) {
    var n = D.LIFE_CHAIN.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    var body = '<div class="kv"><div class="kk">阶段</div><div class="kv-v">' + UI.esc(n.name) + '</div>' +
      '<div class="kk">核心指标</div><div class="kv-v">' + UI.esc(n.kpi) + ' · <span class="count-chip count-ok">' + n.val + ' ' + n.unit + '</span></div>' +
      '<div class="kk">子节点 / 记录</div><div class="kv-v num">' + n.nodes + ' 节点 · ' + n.records + ' 条记录</div>' +
      '<div class="kk">说明</div><div class="kv-v">' + UI.esc(n.sub) + '</div></div>';
    body += '<div class="sec-title">数据链追溯明细</div>';
    n.items.forEach(function (it) {
      body += '<div class="issue-row" style="cursor:default"><span style="color:var(--gold)">' + UI.icon('check', 14) + '</span><div>' + UI.esc(it) + '</div></div>';
    });
    body += '<div class="sec-title">上下游联动</div>';
    var idx = D.LIFE_CHAIN.indexOf(n);
    if (idx > 0) body += '<div class="issue-row" style="cursor:pointer" data-up="' + D.LIFE_CHAIN[idx - 1].id + '"><span style="color:var(--text3)">' + UI.icon('chevL', 13) + '</span><div>上游 · ' + UI.esc(D.LIFE_CHAIN[idx - 1].name) + '（点击跳转）</div></div>';
    if (idx < D.LIFE_CHAIN.length - 1) body += '<div class="issue-row" style="cursor:pointer" data-down="' + D.LIFE_CHAIN[idx + 1].id + '"><span style="color:var(--text3)">' + UI.icon('chev', 13) + '</span><div>下游 · ' + UI.esc(D.LIFE_CHAIN[idx + 1].name) + '（点击跳转）</div></div>';
    UI.drawer(n.name + ' · 数据链追溯', body, '<button class="btn" data-f="c">关闭</button>', 560);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var up = d.querySelector('[data-up]'), down = d.querySelector('[data-down]');
    if (up) up.addEventListener('click', function () { UI.closeDrawer(); openNode(up.getAttribute('data-up')); });
    if (down) down.addEventListener('click', function () { UI.closeDrawer(); openNode(down.getAttribute('data-down')); });
  }

  function drawMatrix(root) {
    var box = root.querySelector('#chain-host');
    var M = D.REL_MATRIX;
    var html = '<div class="toolbar"><span class="badge blue"><i class="dot"></i>供应商 × 评价维度 = ' + M.rows.length + ' × ' + M.cols.length + ' = ' + (M.rows.length * M.cols.length) + ' 格</span>' +
      '<span class="spacer"></span><span class="sub" style="font-size:10.5px;color:var(--text3)">点击单元格查看供方明细</span></div>';
    html += '<table class="tbl"><thead><tr><th>供应商</th>' + M.cols.map(function (c) { return '<th class="num">' + UI.esc(c) + '</th>'; }).join('') + '<th class="num">综合</th></tr></thead><tbody>';
    M.rows.forEach(function (r, ri) {
      html += '<tr><td>' + UI.esc(r) + '</td>' + M.cells[ri].map(function (v, ci) {
        var cls = v >= 88 ? 'count-ok' : v >= 78 ? 'count-warn' : 'count-err';
        return '<td class="num" style="cursor:pointer" data-cell="' + ri + ':' + ci + '"><span class="count-chip ' + cls + '">' + v + '</span></td>';
      }).join('') + '<td class="num"><span class="badge ' + (D.SUPPLIERS[ri].grade === 'A' ? 'green' : D.SUPPLIERS[ri].grade === 'B' ? 'blue' : 'red') + '">' + D.SUPPLIERS[ri].grade + '</span></td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-cell]').forEach(function (td) {
      td.addEventListener('click', function () {
        var p = td.getAttribute('data-cell').split(':');
        var s = D.SUPPLIERS[Number(p[0])];
        UI.toast(s.name + ' · ' + D.SUP_DIM[Number(p[1])] + ' = ' + s.dims[Number(p[1])] + ' 分');
      });
    });
  }
})();
