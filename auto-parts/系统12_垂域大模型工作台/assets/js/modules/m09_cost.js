/* 成均AI · 垂域大模型工作台 — M09 成本与用量 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var Q = D.QUOTA;
    var usedPct = Math.round(Q.used / Q.total * 100);
    var html = '<div class="page-head"><div><div class="page-title">成本与用量<span class="tag">COST & USAGE</span></div>' +
      '<div class="page-desc">token 消耗 · 成本 · 配额管理</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-exp">' + UI.icon('copy', 13) + ' 导出用量</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">今日 token 消耗</div><div class="v" id="k-tok">' + UI.fmtNum(E.live.todayTokens) + '</div><div class="d">实时累加</div></div>' +
      '<div class="kpi"><div class="k">今日成本</div><div class="v" id="k-cost">¥' + E.live.todayCost + '</div><div class="d">按 token 计费</div></div>' +
      '<div class="kpi"><div class="k">月配额已用</div><div class="v">' + UI.fmtNum(Q.used) + '<em> / ' + UI.fmtNum(Q.total) + '</em></div><div class="d">' + usedPct + '% 已用</div></div>' +
      '<div class="kpi"><div class="k">日配额</div><div class="v">' + UI.fmtNum(Q.limit) + '</div><div class="d">单日上限</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 成本趋势（近 12 日）</div>' +
      '<div id="cost-trend"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('globe', 14) + ' 月配额使用</div>' +
      '<div style="display:flex;align-items:center;gap:16px">' +
      '<div style="flex:1"><div class="metric-row"><div class="mk">已用</div><div class="mbar"><i style="width:' + usedPct + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">' + usedPct + '%</div></div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:8px">剩余 ' + UI.fmtNum(Q.total - Q.used) + ' token · 按当前速率预计可支持 ' + Math.floor((Q.total - Q.used) / Q.daily) + ' 天</div></div>' +
      UI.ring(usedPct, 110, '#f472b6', usedPct + '%') + '</div></div>';
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 每日用量明细</div>' +
      '<div id="daily-list"></div></div>';

    root.innerHTML = html;

    renderTrend(root);
    renderDaily(root);

    root.querySelector('#btn-exp').addEventListener('click', function () {
      UI.exportCSV('成本用量.csv', ['日期', '调用量', 'token', '成本'], D.COST_DAILY.map(function (c, i) {
        return ['第 ' + (i + 1) + ' 日', c, c * 1200, (c * 0.008).toFixed(2)];
      }));
      UI.toast('用量明细已导出');
    });

    E.on('counts', function () {
      var k = root.querySelector('#k-tok'); if (k) k.textContent = UI.fmtNum(E.live.todayTokens);
      var c = root.querySelector('#k-cost'); if (c) c.textContent = '¥' + E.live.todayCost;
    });
  });

  function renderTrend(root) {
    var box = root.querySelector('#cost-trend');
    box.innerHTML = UI.sparkline(D.COST_DAILY, 460, 100, '#f472b6');
  }

  function renderDaily(root) {
    var box = root.querySelector('#daily-list');
    var max = 0; D.COST_DAILY.forEach(function (c) { if (c > max) max = c; });
    box.innerHTML = D.COST_DAILY.map(function (c, i) {
      return '<div class="metric-row" data-d="' + i + '" style="cursor:pointer"><div class="mk" style="width:70px">第 ' + (i + 1) + ' 日</div>' +
        '<div class="mbar"><i style="width:' + (c / max * 100) + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div>' +
        '<div class="mv">' + UI.fmtNum(c) + ' 次 · ¥' + (c * 0.008).toFixed(1) + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-d]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.getAttribute('data-d');
        UI.toast('第 ' + (i + 1) + ' 日：调用 ' + D.COST_DAILY[i] + ' 次');
      });
    });
  }
})();
