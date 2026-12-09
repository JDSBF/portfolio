/* 成均AI · 匹配关系数据中心 — M05 关系质量看板 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { dim: 'quality' };
  var DIMS = [
    { key: 'quality', name: '覆盖率', unit: '%', color: '#a78bfa' },
    { key: 'health', name: '健康度', unit: '分', color: '#34d399' },
    { key: 'conflict', name: '冲突率', unit: '%', color: '#f87171' }
  ];

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  function srcDist() {
    return D.SOURCES.map(function (s) {
      var c = D.ENTRIES.filter(function (e) { return e.source === s; }).length;
      return { name: s, count: c };
    });
  }

  page('m05', function (root) {
    var m = DIMS.filter(function (x) { return x.key === st.dim; })[0];
    var last = D.TRENDS[m.key][11];
    var cov = D.TRENDS.quality[11], conflict = D.TRENDS.conflict[11], health = D.TRENDS.health[11];
    var pending = D.ENTRIES.filter(function (e) { return e.status === '待认证'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">关系质量看板<span class="tag">QUALITY</span></div>' +
      '<div class="page-desc">覆盖率 / 冲突率 / 来源分布 / 质量趋势 · 维度可切换</div></div>' +
      '<div class="page-actions"><button class="btn" data-go="m03">' + UI.icon('boxes', 14) + ' 进入条目管理</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" data-go="m03" style="cursor:pointer"><div class="k">关系覆盖率</div><div class="v"><span class="hero-num">' + cov + '</span><small>%</small></div><div class="d"><span class="up">▲ 0.2pp</span> 近 12 周</div></div>' +
      '<div class="kpi" data-go="m04" style="cursor:pointer"><div class="k">冲突率</div><div class="v"><span class="hero-num" style="color:#fca5a5">' + conflict + '</span><small>%</small></div><div class="d"><span class="down">▼ 0.3pp</span> 目标 5.0</div></div>' +
      '<div class="kpi"><div class="k">健康度</div><div class="v">' + health + ' <small>分</small></div><div class="d">综合质量评分</div></div>' +
      '<div class="kpi" data-go="m03" style="cursor:pointer"><div class="k">待认证关系</div><div class="v">' + pending + ' <small>条</small></div><div class="d">点击进入认证流转</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    /* 质量趋势 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 质量趋势（近 12 周）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      DIMS.map(function (x) { return '<button class="filter-chip ' + (st.dim === x.key ? 'on' : '') + '" data-dim="' + x.key + '" style="height:24px;font-size:10.5px">' + x.name + '</button>'; }).join('') + '</div></div>' +
      '<div style="display:flex;align-items:flex-end;gap:14px"><div id="q-spark" style="flex:1"></div>' +
      '<div style="text-align:right;flex:none"><div class="hero-num" style="font-size:30px;color:' + m.color + '">' + last + '</div><div style="font-size:11px;color:var(--text3)">' + m.name + ' (' + m.unit + ')</div></div></div>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:8px">近 12 周 ' + m.name + ' 走势，当前值 ' + last + ' ' + m.unit + '</div></div>';

    /* 来源分布 */
    html += '<div class="card"><div class="card-title">' + UI.icon('filter', 14) + ' 来源分布（' + D.SOURCES.length + ' 类）</div>' +
      '<div style="max-height:250px;overflow-y:auto">';
    var dist = srcDist();
    var max = Math.max.apply(null, dist.map(function (d) { return d.count; })) || 1;
    dist.forEach(function (d) {
      html += '<div class="metric-row" data-src="' + UI.esc(d.name) + '" style="cursor:pointer">' +
        '<div class="mk">' + UI.esc(d.name) + '</div><div class="mbar"><i style="width:' + Math.round(d.count / max * 100) + '%;background:linear-gradient(90deg,#6d28d9,#a78bfa)"></i></div>' +
        '<div class="mv">' + d.count + ' 条 · ' + Math.round(d.count / D.ENTRIES.length * 100) + '%</div></div>';
    });
    html += '</div></div>';
    html += '</div>';

    /* 关联矩阵（关系类型 × 来源 = 50 格） */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('dash', 14) + ' 关系类型 × 来源 关联矩阵（' + D.MATRIX.rows.length + ' × ' + D.MATRIX.cols.length + ' = 50 格）</div>' +
      '<div style="overflow-x:auto"><table class="tbl map-table"><thead><tr><th>关系类型</th>' +
      D.MATRIX.cols.map(function (c) { return '<th class="num" style="text-align:center">' + UI.esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    D.MATRIX.cells.forEach(function (row, i) {
      html += '<tr><td class="mono" style="font-weight:600">' + UI.esc(D.MATRIX.rows[i]) + '</td>';
      row.forEach(function (v, j) {
        html += '<td><div class="matrix-cell ' + (v >= 14 ? 'hot' : '') + '" title="' + UI.esc(D.MATRIX.rows[i]) + ' × ' + UI.esc(D.MATRIX.cols[j]) + '：' + v + ' 条" data-mc="' + i + ',' + j + '">' + v + '</div></td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table></div><div style="font-size:11px;color:var(--text3);margin-top:8px">点击单元格查看类型 × 来源明细统计</div></div>';

    root.innerHTML = html;
    root.querySelector('#q-spark').innerHTML = UI.sparkline(D.TRENDS[m.key], 400, 120, m.color);

    root.querySelectorAll('[data-dim]').forEach(function (c) {
      c.addEventListener('click', function () { st.dim = c.getAttribute('data-dim'); rerender(); });
    });
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelectorAll('[data-src]').forEach(function (r) {
      r.addEventListener('click', function () { UI.toast('来源「' + r.getAttribute('data-src') + '」见条目管理'); location.hash = '#/m03'; });
    });
    root.querySelectorAll('[data-mc]').forEach(function (c) {
      c.addEventListener('click', function () {
        var p = c.getAttribute('data-mc').split(',');
        var t = D.MATRIX.rows[parseInt(p[0], 10)], s = D.MATRIX.cols[parseInt(p[1], 10)], v = D.MATRIX.cells[parseInt(p[0], 10)][parseInt(p[1], 10)];
        UI.toast(t + ' × ' + s + '：累计 ' + v + ' 条关系');
      });
    });

    function rerender() { window.REL_MODS.m05.render(document.getElementById('content')); }
  });
})();
