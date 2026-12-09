/* 成均AI · 星枢智能体平台 — M08 调用与成本 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { range: '近12时段', page: 1, size: 8 };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var pg = D.paginate(D.CALL_LOGS, st.page, st.size);
    var html = '<div class="page-head"><div><div class="page-title">调用与成本<span class="tag">USAGE &amp; COST</span></div>' +
      '<div class="page-desc">调用趋势 · token 消耗 · 成本分摊 · 60 条调用明细可检索可导出</div></div>' +
      '<div class="page-actions"><button class="btn" data-export>' + UI.icon('copy', 14) + ' 导出调用明细</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">今日调用</div><div class="v num" id="k-calls">' + UI.fmtNum(E.live.todayCalls) + '</div><div class="d"><span class="up">▲ 3.1%</span> 环比昨日</div></div>' +
      '<div class="kpi"><div class="k">今日 Token</div><div class="v num" id="k-tok">' + UI.fmtNum(E.live.todayTokens) + '</div><div class="d">≈ ' + (E.live.todayTokens / 1000).toFixed(0) + 'K tokens</div></div>' +
      '<div class="kpi"><div class="k">今日成本</div><div class="v" id="k-cost">¥' + E.live.todayCost.toFixed(2) + '</div><div class="d">分摊到 8 个部门</div></div>' +
      '<div class="kpi"><div class="k">单次平均成本</div><div class="v">¥0.57</div><div class="d">环比 <span class="down">▼ 4%</span></div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 调用趋势 · ' + st.range +
      '<div style="margin-left:auto;display:flex;gap:4px">' + ['近12时段', '今日', '近30日'].map(function (r) {
        return '<button class="filter-chip ' + (st.range === r ? 'on' : '') + '" data-r="' + r + '" style="height:24px;font-size:10.5px">' + r + '</button>';
      }).join('') + '</div></div>' +
      '<div style="display:flex;gap:18px;align-items:center">' +
      '<div>' + UI.sparkline(D.TRENDS.calls, 320, 90, '#e879f9') + '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">调用量</div></div>' +
      '<div>' + UI.sparkline(D.TRENDS.success, 320, 90, '#4ade80') + '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">成功率（%）</div></div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 成本分摊（按能力域）</div>' +
      '<div style="max-height:220px;overflow-y:auto">' +
      D.DOMAIN_DIST.map(function (d) {
        var max = 700;
        return '<div class="rank-bar"><div class="rk">' + (D.DOMAIN_DIST.indexOf(d) + 1) + '</div><div class="rb"><i style="width:' + (d.v / max * 100) + '%"></i></div><div class="rv">' + UI.esc(d.t) + ' · ¥' + (d.v / 10).toFixed(1) + '</div></div>';
      }).join('') + '</div></div>';
    html += '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 调用明细 <span class="badge gray">' + pg.total + ' 条</span></div>' +
      '<table class="tbl"><thead><tr><th>调用单号</th><th>智能体</th><th>路由</th><th>延迟</th><th>Token</th><th>成本</th><th>数据等级</th><th>状态</th><th>时间</th></tr></thead><tbody>';
    pg.items.forEach(function (c) {
      html += '<tr data-cl="' + c.id + '"><td class="mono">' + UI.esc(c.id) + '</td><td>' + UI.esc(c.agent) + '</td><td class="mono">' + UI.esc(c.route) + '</td>' +
        '<td class="num">' + c.latency + 'ms</td><td class="num">' + UI.fmtNum(c.tokens) + '</td><td class="num">¥' + c.cost.toFixed(2) + '</td>' +
        '<td>' + UI.statusBadge(c.level) + '</td><td>' + UI.statusBadge(c.status) + '</td><td class="num">' + UI.relTime(c.time) + '</td></tr>';
    });
    html += '</tbody></table>' + D.pagerBar(pg) + '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-r]').forEach(function (c) { c.addEventListener('click', function () { st.range = c.getAttribute('data-r'); renderSelf(); }); });
    root.querySelectorAll('[data-cl]').forEach(function (tr) {
      tr.addEventListener('click', function () { openCall(tr.getAttribute('data-cl')); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); renderSelf(); });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('调用明细.csv', ['单号', '智能体', '路由', '延迟', 'Token', '成本', '等级', '状态', '时间'],
        D.CALL_LOGS.map(function (c) { return [c.id, c.agent, c.route, c.latency + 'ms', c.tokens, c.cost, c.level, c.status, UI.fmtDT(c.time)]; }));
      window.STAR_LOG('调用', '导出调用明细', '—');
      UI.toast('调用明细已导出');
    });

    E.on('counts', function () {
      var kc = root.querySelector('#k-calls'), kt = root.querySelector('#k-tok'), kx = root.querySelector('#k-cost');
      if (kc) kc.textContent = UI.fmtNum(E.live.todayCalls);
      if (kt) kt.textContent = UI.fmtNum(E.live.todayTokens);
      if (kx) kx.textContent = '¥' + E.live.todayCost.toFixed(2);
    });

    function renderSelf() { window.STAR_MODS.m08.render(document.getElementById('content')); }
  });

  function openCall(id) {
    var c = D.CALL_LOGS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    UI.drawer('调用详情 · ' + c.id,
      '<div class="kv"><div class="kk">智能体</div><div class="kv-v">' + UI.esc(c.agent) + '</div>' +
      '<div class="kk">路由</div><div class="kv-v mono">' + UI.esc(c.route) + '</div>' +
      '<div class="kk">场景</div><div class="kv-v">' + UI.esc(c.scene) + '</div>' +
      '<div class="kk">延迟 / Token</div><div class="kv-v num">' + c.latency + 'ms · ' + UI.fmtNum(c.tokens) + '</div>' +
      '<div class="kk">成本</div><div class="kv-v num">¥' + c.cost.toFixed(2) + '</div>' +
      '<div class="kk">数据等级</div><div class="kv-v">' + UI.statusBadge(c.level) + '</div>' +
      '<div class="kk">发起人</div><div class="kv-v">' + UI.esc(c.user) + '</div></div>',
      '<button class="btn" data-c>关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
