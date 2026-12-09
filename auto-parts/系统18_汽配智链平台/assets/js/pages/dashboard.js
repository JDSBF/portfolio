/* ============================================================
   成均AI · 汽配智链平台 — 工作台
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('dashboard', '工作台', '数据治理与业务运营总览', function (root) {
    var S = D.STATS;
    var openIssues = D.ISSUES.filter(function (i) { return i.status === '待处理' || i.status === '处理中'; });
    var waitPub = D.PUBLISH.filter(function (p) { return p.status === '待审核'; });
    var errPub = D.PUBLISH.filter(function (p) { return p.status === '校验失败'; });

    var html = '';
    html += '<div class="page-head"><div><div class="page-title">工作台<span class="tag">LIVE</span></div><div class="page-desc">' + D.USER.org + ' · ' + D.USER.dept + '</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>主数据服务正常</span>' +
      '<span class="badge blue"><i class="dot"></i>TecDoc IDP 已连接</span></div></div>';

    /* KPI 行 */
    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">';
    html += '<div class="kpi"><div class="k">主数据映射覆盖率</div><div class="v">' + S.mapCoverage + '%</div><div class="d">' + UI.sparkline(S.trend, 130, 30) + '</div></div>';
    html += '<div class="kpi"><div class="k">本周目录发布</div><div class="v">' + UI.fmtNum(S.publishWeek) + '<small> SKU</small></div><div class="d"><span class="up">▲ 12.4%</span> 较上周</div></div>';
    html += '<div class="kpi"><div class="k">待处理异常单</div><div class="v" style="color:' + (openIssues.length > 4 ? 'var(--amber)' : 'var(--green)') + '">' + openIssues.length + '<small> 张</small></div><div class="d">高优先级 ' + openIssues.filter(function (i) { return i.pri === '高'; }).length + ' 张</div></div>';
    html += '<div class="kpi"><div class="k">AI 工作台会话</div><div class="v">' + UI.fmtNum(S.agentSessions) + '<small> 次</small></div><div class="d"><span class="up">▲ 18.2%</span> 本月</div></div>';
    html += '</div>';

    /* 中区：待办 + 数据健康 + 快捷 */
    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr 1fr;margin-top:12px">';

    /* 待办 */
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 待办事项 <span class="more" data-nav="govern">进入数据治理 →</span></div><div style="max-height:320px;overflow-y:auto">';
    waitPub.forEach(function (p) {
      html += '<div class="todo-item" data-nav="publish"><div class="ti-ic" style="background:var(--amber-bg);color:var(--amber)">' + UI.icon('upload', 15) + '</div>' +
        '<div><div class="t">' + UI.esc(p.channel) + ' 批次待审核</div><div class="s">' + UI.esc(p.id) + ' · ' + UI.esc(p.batch) + ' · ' + p.sku + ' SKU</div></div>' +
        '<div class="r">' + UI.relTime(p.time) + '</div></div>';
    });
    errPub.forEach(function (p) {
      html += '<div class="todo-item" data-nav="publish"><div class="ti-ic" style="background:var(--red-bg);color:var(--red)">' + UI.icon('warn', 15) + '</div>' +
        '<div><div class="t">' + UI.esc(p.channel) + ' 批次校验失败</div><div class="s">' + UI.esc(p.id) + ' · ' + p.err + ' 项错误需整改</div></div>' +
        '<div class="r">' + UI.relTime(p.time) + '</div></div>';
    });
    openIssues.slice(0, 5).forEach(function (i) {
      var icBg = i.pri === '高' ? 'var(--red-bg)' : 'var(--blue-bg)';
      var icC = i.pri === '高' ? 'var(--red)' : 'var(--blue)';
      html += '<div class="todo-item" data-nav="govern"><div class="ti-ic" style="background:' + icBg + ';color:' + icC + '">' + UI.icon('shield', 15) + '</div>' +
        '<div><div class="t">' + UI.esc(i.type) + ' · ' + UI.esc(i.item.split(' ')[0]) + '</div><div class="s">' + UI.esc(i.id) + ' · ' + UI.esc(i.by) + ' 提交</div></div>' +
        '<div class="r">' + UI.relTime(i.time) + '</div></div>';
    });
    if (!waitPub.length && !errPub.length && !openIssues.length) html += UI.empty('当前没有待办事项');
    html += '</div></div>';

    /* 数据健康 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 数据健康 <span class="more" data-nav="govern">详情 →</span></div>' +
      '<div style="display:flex;gap:16px;align-items:center">' +
      '<div class="ring-wrap">' + UI.ring(S.mapCoverage, 116, '#22d3ee') + '<div class="ring-center"><div class="pv">' + S.mapCoverage + '%</div><div class="pk">映射覆盖</div></div></div>' +
      '<div style="flex:1;min-width:0">';
    S.catDist.slice(0, 6).forEach(function (c) {
      var pct = Math.round(88 + ((c.k.length * 13) % 11));
      html += '<div class="metric-row"><div class="mk">' + UI.esc(c.k) + '</div><div class="mbar"><i style="width:' + pct + '%;background:linear-gradient(90deg,#0284c7,#22d3ee)"></i></div><div class="mv">' + pct + '%</div></div>';
    });
    html += '</div></div></div>';

    /* 快捷入口 */
    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 快捷入口</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px">';
    [['master', 'boxes', '产品主数据', '四码合一 · 主数据维护'], ['graph', 'graph', '内部关系图谱', '替代 / 互换 / 从属 / 配套'],
     ['fitment', 'car', '车型适配', 'VIN 解析 · 适配件查询'], ['agent', 'bot', 'AI 工作台', '多智能体协同']].forEach(function (q) {
      html += '<div class="todo-item" data-nav="' + q[0] + '"><div class="ti-ic" style="background:rgba(56,189,248,.1);color:var(--accent)">' + UI.icon(q[1], 15) + '</div>' +
        '<div><div class="t">' + q[2] + '</div><div class="s">' + q[3] + '</div></div><div class="r">' + UI.icon('chev', 13) + '</div></div>';
    });
    html += '</div></div>';
    html += '</div>';

    /* 底区：活动流 + 渠道分布 */
    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 最近动态</div><div style="max-height:300px;overflow-y:auto">';
    D.ACTIVITIES.forEach(function (a) {
      html += '<div class="act-item"><div class="tm">' + UI.relTime(a.time) + '</div><div><span class="who">' + UI.esc(a.who) + '</span> ' + UI.esc(a.act) + '</div></div>';
    });
    html += '</div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('globe', 14) + ' 渠道发布量（本周）</div>';
    var maxV = Math.max.apply(null, S.channelDist.map(function (c) { return c.v; }));
    S.channelDist.forEach(function (c) {
      html += '<div class="metric-row"><div class="mk">' + UI.esc(c.k) + '</div><div class="mbar"><i style="width:' + Math.round(c.v / maxV * 100) + '%;background:linear-gradient(90deg,#7c3aed,#a78bfa)"></i></div><div class="mv">' + UI.fmtNum(c.v) + '</div></div>';
    });
    html += '<div style="margin-top:12px;font-size:11px;color:var(--text3)">数据出口：TecDoc · ACES/PIES · GB/T 32007 · 电商渠道</div></div>';
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function () {
        var to = el.getAttribute('data-nav');
        location.hash = '#/' + to;
      });
    });
  });
})();
