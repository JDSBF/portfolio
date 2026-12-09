/* 成均AI · 零配件找件方案 — M01 方案总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;
  var E = window.FIND_ENGINE;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var serving = D.CUSTOMERS.filter(function (c) { return c.sub === '在服'; }).length;
    var monthFind = D.TRENDS.find[11];
    var mismatch = D.TRENDS.mismatch[11];

    var html = '<div class="page-head"><div><div class="page-title">零配件找件方案<span class="tag">PARTS FINDER SaaS</span></div>' +
      '<div class="page-desc">在服客户 · 月找件量 · 平均耗时 · 不匹配率 · 找件引擎秒级跳动 · 实时找件流</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>找件引擎运行中</span></div></div>';

    /* KPI */
    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">' + UI.icon('car', 12) + ' 在服客户</div><div class="v">' + serving + ' <small>家</small></div><div class="d"><span class="up">▲ 2</span> 本月新增 2 家</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('search', 12) + ' 月找件量</div><div class="v">' + UI.fmtNum(monthFind) + ' <small>次</small></div><div class="d"><span class="up">▲ 7.5%</span> 环比上月</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('history', 12) + ' 平均找件耗时</div><div class="v">6.2 <small>秒</small></div><div class="d">较接入前缩短 81%</div></div>' +
      '<div class="kpi live"><div class="k">' + UI.icon('warn', 12) + ' 不匹配率</div><div class="v"><span class="accent" id="k-mismatch">' + mismatch + '</span> <small>%</small></div><div class="d">目标 ≤ 5% · 持续优化中</div></div></div>';

    /* 今日找件量跳动 + 快捷入口 */
    html += '<div class="grid" style="grid-template-columns:1fr 1.6fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('dash', 14) + ' 今日实时看板</div>' +
      '<div class="kpi live" style="margin-bottom:12px"><div class="k">今日找件量（秒级跳动）</div>' +
      '<div class="v"><span class="accent" id="k-today">' + E.live.todayFind + '</span></div>' +
      '<div class="d">引擎实时累计 · 每 3 秒更新</div></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center">' +
      '<div class="oe-stat-card"><div class="os-v" id="k-parse">' + E.live.todayParse + '</div><div class="k" style="font-size:9.5px;color:var(--text3)">今日解析</div></div>' +
      '<div class="oe-stat-card"><div class="os-v" id="k-quote">' + E.live.todayQuote + '</div><div class="k" style="font-size:9.5px;color:var(--text3)">今日询价</div></div>' +
      '<div class="oe-stat-card"><div class="os-v">' + D.FIND_RECORDS.filter(function (f) { return f.status === '已完成'; }).length + '</div><div class="k" style="font-size:9.5px;color:var(--text3)">已完成</div></div></div></div>';

    /* 快捷入口 */
    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 快捷入口</div><div class="quick-grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="quick-card" data-q="m02"><div class="qi">' + UI.icon('search', 16) + '</div><div class="qn">找件工具</div><div class="qd">车型 + 关键词流式检索</div><div class="arr">' + UI.icon('chev', 14) + '</div></div>' +
      '<div class="quick-card" data-q="m03"><div class="qi">' + UI.icon('scan', 16) + '</div><div class="qn">VIN 解析</div><div class="qd">17 位码还原车型档案</div><div class="arr">' + UI.icon('chev', 14) + '</div></div>' +
      '<div class="quick-card" data-q="m04"><div class="qi">' + UI.icon('boxes', 16) + '</div><div class="qn">OE 库</div><div class="qd">' + D.OE_LIBRARY.length + ' 条 OE 码检索</div><div class="arr">' + UI.icon('chev', 14) + '</div></div>' +
      '<div class="quick-card" data-q="m05"><div class="qi">' + UI.icon('edit', 16) + '</div><div class="qn">适配数据</div><div class="qd">20 条规则 · 60 格矩阵</div><div class="arr">' + UI.icon('chev', 14) + '</div></div>' +
      '<div class="quick-card" data-q="m06"><div class="qi">' + UI.icon('car', 16) + '</div><div class="qn">客户运营</div><div class="qd">20 家订阅与续费</div><div class="arr">' + UI.icon('chev', 14) + '</div></div>' +
      '<div class="quick-card" data-q="m07"><div class="qi">' + UI.icon('graph', 16) + '</div><div class="qn">渠道订单</div><div class="qd">30 单回款与对账</div><div class="arr">' + UI.icon('chev', 14) + '</div></div></div></div>';
    html += '</div>';

    /* 实时找件流 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 实时找件流 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击查看 · 可直接询价）</span></div>' +
      '<div id="find-stream" style="max-height:320px;overflow-y:auto">';
    D.FIND_RECORDS.slice(0, 10).forEach(function (f) {
      html += streamRow(f);
    });
    html += '</div></div>';

    root.innerHTML = html;

    /* 快捷入口跳转 */
    root.querySelectorAll('[data-q]').forEach(function (c) {
      c.addEventListener('click', function () { location.hash = '#/' + c.getAttribute('data-q'); });
    });

    /* 实时找件流交互 */
    root.querySelectorAll('#find-stream [data-fj]').forEach(function (row) {
      row.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        location.hash = '#/m02';
      });
    });
    root.querySelectorAll('#find-stream [data-quote]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var oe = D.OE_LIBRARY.filter(function (o) { return o.oe === b.getAttribute('data-quote'); })[0];
        if (!oe) return;
        var o = window.FIND_QUOTE(oe);
        UI.toast('已生成询价订单 ' + o.id);
      });
    });

    /* 订阅引擎：今日找件量跳动 */
    E.on('counts', function () {
      var k = root.querySelector('#k-today');
      if (k) k.textContent = E.live.todayFind;
      var p = root.querySelector('#k-parse');
      if (p) p.textContent = E.live.todayParse;
      var q = root.querySelector('#k-quote');
      if (q) q.textContent = E.live.todayQuote;
      var m = root.querySelector('#k-mismatch');
      if (m) m.textContent = E.live.todayMismatch;
    });
  });

  function streamRow(f) {
    return '<div class="find-stream-row" data-fj="' + f.id + '">' +
      '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">' + UI.relTime(f.time) + '</span>' +
      '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.part) + ' <span class="sub" style="font-size:10.5px;color:var(--text3)">· ' + UI.esc(f.vehName) + '</span></div>' +
      '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(f.id) + ' · ' + UI.esc(f.oe) + ' · 匹配 ' + f.match + '%</div></div>' +
      window.FIND_BADGE(f.status) +
      '<button class="btn sm primary" data-quote="' + f.oe + '">' + UI.icon('send', 12) + ' 询价</button></div>';
  }
})();
