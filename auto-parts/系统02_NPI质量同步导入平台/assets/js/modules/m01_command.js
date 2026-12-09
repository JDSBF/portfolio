/* 成均AI · NPI 质量同步导入平台 — M01 导入指挥台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;
  var E = window.NPI_ENGINE;

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var cur = D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
    var near = D.PROJECTS.filter(function (p) { return p.status !== '已量产'; })
      .sort(function (a, b) { return a.ms.at - b.ms.at; }).slice(0, 4);
    var running = D.PROJECTS.filter(function (p) { return p.status !== '已量产'; });

    var html = '<div class="page-head"><div><div class="page-title">导入指挥台<span class="tag">PORTFOLIO COMMAND</span></div>' +
      '<div class="page-desc">项目组合 · 阶段门总览 · 里程碑倒计时 · 同步事件流（实时）</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>当前上下文 ' + UI.esc(cur.id) + ' · ' + UI.esc(cur.gm) + '</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">进行中项目</div><div class="v">' + running.length + '</div><div class="d">已量产 ' + (D.PROJECTS.length - running.length) + ' 个</div></div>' +
      '<div class="kpi"><div class="k">本月阶段门评审</div><div class="v">3</div><div class="d">通过 2 · 附条件 1</div></div>' +
      '<div class="kpi"><div class="k">试产缺陷关闭率</div><div class="v">96.4%</div><div class="d">目标 100%</div></div>' +
      '<div class="kpi"><div class="k">里程碑达成率</div><div class="v">91%</div><div class="d">近 30 天 10/11 达成</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    /* 项目组合 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 项目组合 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击卡片进入项目中心）</span></div>' +
      '<div class="case-grid" style="grid-template-columns:repeat(2,1fr)">';
    D.PROJECTS.forEach(function (p) {
      var col = p.risk === '高' ? '#f87171' : p.risk === '中' ? '#fbbf24' : '#34d399';
      html += '<div class="case-card" data-proj="' + p.id + '" style="min-height:0">' +
        '<div class="cc-head"><div class="cc-no" style="background:rgba(129,140,248,.12);color:#a5b4fc;width:34px;height:34px;font-size:11px">' + p.id.slice(4) + '</div>' +
        '<div style="flex:1"><div class="cc-title" style="font-size:12.5px">' + UI.esc(p.name) + '</div>' +
        '<div class="cc-org" style="font-size:10.5px">' + UI.esc(p.line) + ' · ' + UI.esc(p.site) + ' · ' + UI.esc(p.pm) + '</div></div>' +
        '<span class="st-dot" style="width:8px;height:8px;border-radius:50%;background:' + col + ';box-shadow:0 0 6px ' + col + '"></span></div>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><div class="progress" style="flex:1"><i style="width:' + p.progress + '%;background:linear-gradient(90deg,#4f46e5,#818cf8)"></i></div>' +
        '<span class="num" style="font-size:10.5px">' + p.progress + '%</span></div>' +
        '<div class="cc-tags" style="margin-top:auto"><span class="cc-tag">' + UI.esc(p.gm) + '</span>' +
        '<span class="cc-tag">SOP ' + (p.status === '已量产' ? '已达成' : UI.esc(p.sop.getMonth() + 1 + '/' + p.sop.getDate())) + '</span></div></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 当前项目阶段甘特</div>' +
      '<svg id="gantt-svg" viewBox="0 0 680 120" width="100%" height="120"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">G1 立项 → G2 设计验证 → G3 过程验证 → G4 试产 → G5 量产放行 · 点击色块查看节点</div></div></div>';

    /* 倒计时 + 事件流 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 里程碑倒计时（实时）</div><div id="ms-list">';
    near.forEach(function (p) {
      var ms = E.msLeft(p);
      var nearCls = ms > 0 && ms < 3 * 86400e3 ? ' near' : '';
      html += '<div class="ms-block' + nearCls + '" data-pj="' + p.id + '" style="margin-bottom:9px">' +
        '<div class="ms-name">' + UI.esc(p.ms.name) + '</div>' +
        '<div class="ms-proj">' + UI.esc(p.id) + ' · ' + UI.esc(p.name) + '</div>' +
        '<div class="ms-left" data-ms="' + p.id + '">' + E.msText(ms) + '</div></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('globe', 14) + ' 同步事件流（实时）</div>' +
      '<div id="sync-stream" style="max-height:220px;overflow-y:auto"></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawGantt(root, cur);
    renderStream(root);

    root.querySelectorAll('[data-proj]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.NPI_SETCTX(el.getAttribute('data-proj'));
        location.hash = '#/m02';
      });
    });

    E.on('sec', function () {
      root.querySelectorAll('[data-ms]').forEach(function (el) {
        var p = D.PROJECTS.filter(function (x) { return x.id === el.getAttribute('data-ms'); })[0];
        if (p) el.textContent = E.msText(E.msLeft(p));
      });
    });
    E.on('sync', function () { renderStream(root); });
  });

  function renderStream(root) {
    var box = root.querySelector('#sync-stream');
    if (!box) return;
    var items = E.live.sync.slice(0, 10);
    if (!items.length) { box.innerHTML = UI.empty('同步事件将在此滚动'); return; }
    box.innerHTML = items.map(function (s) {
      return '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">' + UI.relTime(s.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(s.act) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(s.who) + ' · ' + UI.esc(s.proj) + '</div></div></div>';
    }).join('');
  }

  function drawGantt(root, p) {
    var svg = root.querySelector('#gantt-svg');
    if (!svg) return;
    var segs = [
      { name: 'G1 立项', w: 12, col: '#6366f1' },
      { name: 'G2 设计验证', w: 18, col: '#818cf8' },
      { name: 'G3 过程验证', w: 20, col: '#a5b4fc' },
      { name: 'G4 试产', w: 22, col: '#818cf8' },
      { name: 'G5 量产放行', w: 12, col: '#34d399' }
    ];
    var x = 30, y = 38, h = 22;
    var g = '';
    var doneW = 0;
    segs.forEach(function (s) {
      var w = s.w * 10;
      var cur = p.gate >= parseInt(s.name.charAt(1), 10) && p.status !== '已量产';
      var done = p.gate > parseInt(s.name.charAt(1), 10) || p.status === '已量产';
      var col = done || cur ? s.col : '#263747';
      var op = done || cur ? 1 : 0.5;
      g += '<rect class="gantt-bar" data-g="' + s.name + '" x="' + x + '" y="' + y + '" width="' + (w - 6) + '" height="' + h + '" rx="5" fill="' + col + '" opacity="' + op + '"/>';
      g += '<text x="' + (x + w / 2 - 3) + '" y="' + (y + h / 2 + 4) + '" text-anchor="middle" font-size="10" fill="#0a0e13" font-weight="700">' + s.name + '</text>';
      g += '<text x="' + x + '" y="' + (y - 8) + '" font-size="9" fill="#5f7284">' + Math.round(p.progress / 100 * 84) + '</text>';
      x += w;
    });
    g += '<line x1="30" y1="' + (y + h + 10) + '" x2="' + x + '" y2="' + (y + h + 10) + '" stroke="#1d2a38"/>';
    g += '<circle cx="' + (30 + p.progress / 100 * 840 * 0.97) + '" cy="' + (y + h + 10) + '" r="4.5" fill="#a5b4fc"><title>当前进度 ' + p.progress + '%</title></circle>';
    svg.innerHTML = g;
    svg.querySelectorAll('[data-g]').forEach(function (el) {
      el.addEventListener('click', function () {
        UI.toast(el.getAttribute('data-g') + ' 节点 · ' + (p.gm === el.getAttribute('data-g') ? '当前门' : '历史节点'));
      });
    });
  }
})();
