/* 成均AI · AI 工厂成熟度评估 — M08 评估历史 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { sort: 'time' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var scores = D.HISTORY.slice().reverse().map(function (h) { return h.score; });
    var html = '<div class="page-head"><div><div class="page-title">评估历史<span class="tag">HISTORY</span></div>' +
      '<div class="page-desc">8 条历史评估记录 · 趋势 · 点击回看报告</div></div>' +
      '<div class="page-actions"><button class="btn" id="h-export">' + UI.icon('copy', 13) + ' 导出历史</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">评估记录</div><div class="v">' + D.HISTORY.length + '</div><div class="d">历史评估</div></div>' +
      '<div class="kpi"><div class="k">最高分</div><div class="v">' + Math.max.apply(null, D.HISTORY.map(function (h) { return h.score; })) + '</div><div class="d">历史峰值</div></div>' +
      '<div class="kpi"><div class="k">平均分</div><div class="v">' + Math.round(D.HISTORY.reduce(function (a, h) { return a + h.score; }, 0) / D.HISTORY.length) + '</div><div class="d">整体水平</div></div></div>';

    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 评分趋势</div>' +
      '<div style="display:flex;align-items:center;gap:14px"><div style="flex:1">' + UI.sparkline(scores, 480, 90, '#34d399') + '</div>' +
      '<div style="font-size:11px;color:var(--text3);flex:none;text-align:right">最新 ' + scores[scores.length - 1] + ' 分</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 历史记录' +
      '<select class="select" id="h-sort" style="width:140px;margin-left:auto"><option value="time">按时间</option><option value="score">按得分</option></select></div>' +
      '<div id="history-table"></div></div>';

    root.innerHTML = html;
    renderTable(root);

    root.querySelector('#h-sort').addEventListener('change', function (e) { st.sort = e.target.value; renderTable(root); });
    root.querySelector('#h-export').addEventListener('click', function () {
      UI.exportCSV('评估历史.csv', ['编号', '工厂', '评级', '得分', '评估师', '时间'], D.HISTORY.map(function (h) { return [h.id, h.factory, h.level, h.score, h.assessor, UI.fmtDT(h.time)]; }));
      window.MAT_LOG('报告', '导出评估历史', '—');
      UI.toast('评估历史已导出');
    });
  });

  function renderTable(root) {
    var box = root.querySelector('#history-table');
    if (!box) return;
    var arr = D.HISTORY.slice().sort(function (a, b) {
      if (st.sort === 'score') return b.score - a.score;
      return b.time - a.time;
    });
    var html = '<table class="tbl"><thead><tr><th>编号</th><th>工厂</th><th>评级</th><th>得分</th><th>评估师</th><th>评估时间</th><th>操作</th></tr></thead><tbody>';
    arr.forEach(function (h) {
      var f = D.FACTORIES.filter(function (x) { return x.id === h.factory; })[0];
      html += '<tr data-h="' + h.id + '"><td class="mono">' + UI.esc(h.id) + '</td>' +
        '<td>' + UI.esc(f ? f.name : h.factory) + '</td>' +
        '<td><span class="level-mini ' + h.level.toLowerCase() + '">' + h.level + '</span></td>' +
        '<td class="mono num">' + h.score + '</td><td>' + UI.esc(h.assessor) + '</td>' +
        '<td class="sub">' + UI.relTime(h.time) + '</td>' +
        '<td><button class="btn sm" data-view="' + h.factory + '">' + UI.icon('eye', 12) + ' 回看报告</button></td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-view]').forEach(function (el) {
      el.addEventListener('click', function () {
        D._openFactory = el.getAttribute('data-view');
        location.hash = '#/m04';
      });
    });
  }
})();
