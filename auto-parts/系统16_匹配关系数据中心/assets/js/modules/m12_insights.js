/* 成均AI · 匹配关系数据中心 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { metric: 'growth', fs: '全部', page: 1 };
  var PER = 10;
  var METRICS = [
    { key: 'growth', name: '关系增长', unit: '条', color: '#a78bfa' },
    { key: 'health', name: '健康度', unit: '分', color: '#34d399' },
    { key: 'quality', name: '覆盖率', unit: '%', color: '#a78bfa' },
    { key: 'conflict', name: '冲突率', unit: '%', color: '#f87171' }
  ];
  var MODS = ['全部', '条目', '导入', '产品', '生态', '治理', '调用', '智能体', '洞察'];

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var m = METRICS.filter(function (x) { return x.key === st.metric; })[0];
    var audits = st.fs === '全部' ? D.AUDITS : D.AUDITS.filter(function (a) { return a.mod === st.fs; });
    var pages = Math.max(1, Math.ceil(audits.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = audits.slice((st.page - 1) * PER, st.page * PER);
    var last = D.TRENDS[m.key][11];

    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">增长趋势 · 健康度 · 审计日志 · 阈值设置</div></div>' +
      '<div class="page-actions"><span class="badge violet"><i class="dot"></i>审计 ' + D.AUDITS.length + ' 条</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr">';
    /* 趋势 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 关键趋势（近 12 周）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      METRICS.map(function (x) { return '<button class="filter-chip ' + (st.metric === x.key ? 'on' : '') + '" data-mt="' + x.key + '" style="height:24px;font-size:10.5px">' + x.name + '</button>'; }).join('') + '</div></div>' +
      '<svg id="trend-svg" width="100%" height="230" viewBox="0 0 620 230"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:6px">当前：' + UI.esc(m.name) + ' · 最新值 <b class="num" style="color:' + m.color + '">' + last + '</b> ' + m.unit + '</div></div>';

    /* 健康度 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 平台健康度</div>' +
      '<div style="display:flex;align-items:center;gap:16px"><div class="ring-wrap">' + UI.ring(D.TRENDS.health[11], 132, '#34d399') +
      '<div class="ring-center"><div class="pv">' + D.TRENDS.health[11] + '</div><div class="pk">综合评分</div></div></div>' +
      '<div style="flex:1;font-size:11.5px;color:var(--text2);line-height:1.9">覆盖率 92.8%<br>冲突率 4.1%<br>待认证 ' + D.ENTRIES.filter(function (e) { return e.status === '待认证'; }).length + ' 条<br>伙伴 ' + D.PARTNERS.length + ' 家</div></div></div>';
    html += '</div>';

    /* 审计日志 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 审计日志（关键操作自动留痕）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end;flex-wrap:wrap">' +
      MODS.map(function (f) { return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-af="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>'; }).join('') + '</div></div>' +
      '<div style="max-height:260px;overflow-y:auto">';
    rows.forEach(function (a) {
      html += '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5, 16) + '</span>' +
        '<span class="mono" style="flex:none;width:60px;color:var(--text3);font-size:10px">' + UI.esc(a.id) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.who) + ' · ' + UI.esc(a.act) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span></span></div>';
    });
    html += '</div><div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + audits.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    /* 设置 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 阈值设置</div>' +
      '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="form-row"><div class="label">覆盖率目标（%）</div><input class="input num" type="number" value="95" id="set-cov"></div>' +
      '<div class="form-row"><div class="label">冲突率警戒线（%）</div><input class="input num" type="number" value="5" id="set-cf"></div>' +
      '<div class="form-row"><div class="label">健康度警戒线（分）</div><input class="input num" type="number" value="90" id="set-hl"></div>' +
      '<div style="display:flex;align-items:flex-end;padding-bottom:12px"><button class="btn primary" data-save="1">' + UI.icon('check', 14) + ' 保存阈值</button></div></div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:6px">修改将写入审计日志并即时生效</div></div>';

    root.innerHTML = html;
    drawTrend(root, m);

    root.querySelectorAll('[data-mt]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-mt'); rerender(); });
    });
    root.querySelectorAll('[data-af]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-af'); st.page = 1; rerender(); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); rerender(); });
    });
    root.querySelector('[data-save]').addEventListener('click', function () {
      window.REL_LOG('洞察', '编辑系统阈值', '覆盖率/冲突率/健康度');
      UI.toast('阈值已保存并即时生效');
    });

    function rerender() { window.REL_MODS.m12.render(document.getElementById('content')); }
  });

  function drawTrend(root, m) {
    var svg = root.querySelector('#trend-svg');
    if (!svg) return;
    var data = D.TRENDS[m.key];
    var W = 620, H = 230, pad = 34;
    var min = Math.min.apply(null, data) * 0.9, max = Math.max.apply(null, data) * 1.05;
    var range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - 26 - (H - 52) * (v - min) / range; }
    var g = '';
    var linePts = data.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polygon points="' + pad + ',' + (H - 26) + ' ' + linePts.join(' ') + ' ' + (W - pad) + ',' + (H - 26) + '" fill="' + m.color + '20"/>';
    g += '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="' + m.color + '" stroke-width="1.8"/>';
    data.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="3" fill="' + m.color + '"><title>第 ' + (i + 1) + ' 周 · ' + v + ' ' + m.unit + '</title></circle>';
    });
    g += '<text x="' + (W - pad) + '" y="' + (H - 4) + '" font-size="10" fill="#5f7284" text-anchor="end">W1 → W12</text>';
    svg.innerHTML = g;
  }
})();
