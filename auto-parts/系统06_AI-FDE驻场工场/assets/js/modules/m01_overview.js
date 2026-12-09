/* 成均AI · AI-FDE 驻场工场 — M01 工场总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;
  var E = window.WKS_ENGINE;

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var benefit = D.TRENDS.benefit[11];
    var avgScore = (D.CUSTOMERS.reduce(function (a, c) { return a + c.score; }, 0) / D.CUSTOMERS.length).toFixed(1);
    var html = '<div class="page-head"><div><div class="page-title">工场总览<span class="tag">WORKSHOP</span></div>' +
      '<div class="page-desc">驻场项目数 · 交付周期 · 客户评分 · 收益指标 · 动态流实时滚动 · 交付倒计时</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>驻场引擎运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" data-go="m02"><div class="k">' + UI.icon('boxes', 13) + ' 驻场项目数</div><div class="v">' + D.PROJECTS.length + ' <small>个</small></div><div class="d">进行中 ' + D.PROJECTS.filter(function (p) { return p.stageIdx < 3; }).length + ' 个</div></div>' +
      '<div class="kpi" data-go="m02"><div class="k">' + UI.icon('cal', 13) + ' 平均交付周期</div><div class="v">' + D.TRENDS.cycle[11] + ' <small>天</small></div><div class="d"><span class="up">▼ 6 天</span> 同比优化</div></div>' +
      '<div class="kpi" data-go="m10"><div class="k">' + UI.icon('car', 13) + ' 客户综合评分</div><div class="v">' + avgScore + ' <small>/5.0</small></div><div class="d">' + D.CUSTOMERS.length + ' 家客户</div></div>' +
      '<div class="kpi" data-go="m07"><div class="k">' + UI.icon('graph', 13) + ' 累计交付收益</div><div class="v">' + UI.fmtMoney(benefit * 10000) + '</div><div class="d">按效果交付 · 累计 ' + benefit + ' 万</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 驻场动态流 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（实时滚动）</span></div>' +
      '<div id="stream-box" style="max-height:250px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 交付周期倒计时</div><div id="due-box" style="max-height:250px;overflow-y:auto"></div></div>';
    html += '</div>';

    /* 项目概览 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 驻场项目概览（点击进入看板）</div><div id="pj-overview"></div></div>';

    root.innerHTML = html;
    renderStream(root);
    renderDue(root);
    renderPj(root);

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    E.on('stream', function () { renderStream(root); });
    E.on('sec', function () { renderDue(root); });
  });

  function renderStream(root) {
    var box = root.querySelector('#stream-box');
    if (!box) return;
    box.innerHTML = D.STREAMS.slice(0, 11).map(function (s) {
      return '<div class="act-item"><span class="tm">' + UI.relTime(s.time) + '</span><span class="who">' + UI.esc(s.who) + '</span><span>' + UI.esc(s.act) + ' · ' + UI.esc(s.project) + '</span></div>';
    }).join('');
  }

  function renderDue(root) {
    var box = root.querySelector('#due-box');
    if (!box) return;
    var list = D.PROJECTS.slice().sort(function (a, b) { return a.due - b.due; }).slice(0, 6);
    box.innerHTML = list.map(function (p) {
      var d = E.dueLeft(p.due);
      var cls = d < 15 ? 'cd-err' : d < 30 ? 'cd-warn' : 'cd-ok';
      return '<div class="issue-row" data-pj="' + p.id + '" style="cursor:pointer"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(p.name) + '</div><div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(p.id) + ' · ' + UI.esc(p.stage) + '</div></div>' +
        '<div style="flex:none;text-align:right"><div class="countdown ' + cls + '">' + d + ' 天</div><span class="sub">剩余周期</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-pj]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m02'; });
    });
  }

  function renderPj(root) {
    var box = root.querySelector('#pj-overview');
    box.innerHTML = '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      D.STAGES.map(function (sg, si) {
        var cnt = D.PROJECTS.filter(function (p) { return p.stageIdx === si; }).length;
        return '<div class="kpi" data-stage="' + si + '" style="cursor:pointer"><div class="k">' + UI.esc(sg) + '</div><div class="v">' + cnt + ' <small>个</small></div><div class="d">点击查看该阶段项目</div></div>';
      }).join('') + '</div>';
    box.querySelectorAll('[data-stage]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m02'; });
    });
  }
})();
