/* 成均AI · AI 工厂成熟度评估 — M01 评估总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;
  var E = window.MAT_ENGINE;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  function levelMini(l) { return '<span class="level-mini ' + l.toLowerCase() + '">' + l + '</span>'; }

  page('m01', function (root) {
    var assessed = D.FACTORIES.length;
    var avg = Math.round(D.FACTORIES.reduce(function (a, f) { return a + f.score; }, 0) / assessed);
    var dist = { L0: 0, L1: 0, L2: 0, L3: 0 };
    D.FACTORIES.forEach(function (f) { dist[f.level]++; });

    var html = '<div class="page-head"><div><div class="page-title">评估总览<span class="tag">MATURITY</span></div>' +
      '<div class="page-desc">已评估工厂 · 等级分布 · 平均分 · 实时评估动态</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-go="m03">' + UI.icon('edit', 13) + ' 发起新评估</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">已评估工厂</div><div class="v">' + assessed + '</div><div class="d">工厂档案</div></div>' +
      '<div class="kpi"><div class="k">平均成熟度分</div><div class="v live-num" id="m1-avg">' + avg + '</div><div class="d">满分 100</div></div>' +
      '<div class="kpi"><div class="k">L3 领先工厂</div><div class="v">' + dist.L3 + '</div><div class="d">行业标杆</div></div>' +
      '<div class="kpi"><div class="k">累计评估次数</div><div class="v live-num" id="m1-total">' + E.live.totalAssessed + '</div><div class="d">历史累计</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 工厂档案（' + assessed + '）' +
      ['ALL', 'L0', 'L1', 'L2', 'L3'].map(function (l) {
        return '<span class="filter-chip ' + (st.filter === l ? 'on' : '') + '" style="margin-left:5px" data-f="' + l + '">' + (l === 'ALL' ? '全部' : l) + '</span>';
      }).join('') + '</div><div id="factory-grid" class="grid" style="grid-template-columns:repeat(2,1fr)"></div></div>';
    html += '<div><div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 等级分布</div><div id="dist-box"></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 评估动态流</div><div id="feed-box" style="max-height:240px;overflow-y:auto"></div></div></div>';
    html += '</div>';
    root.innerHTML = html;

    renderFactories(root);
    renderDist(root, dist);
    renderFeed(root);

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderFactories(root); });
    });
    E.on('tick', function () {
      var a = root.querySelector('#m1-avg'); var t = root.querySelector('#m1-total');
      if (a) a.textContent = E.live.avgScore.toFixed(1);
      if (t) t.textContent = E.live.totalAssessed;
    });
    E.on('feed', function () { renderFeed(root); });
  });

  function renderFactories(root) {
    var box = root.querySelector('#factory-grid');
    if (!box) return;
    var arr = D.FACTORIES.filter(function (f) { return st.filter === 'ALL' || f.level === st.filter; });
    box.innerHTML = arr.map(function (f) {
      return '<div class="paradigm-card" data-fid="' + f.id + '" style="cursor:pointer">' +
        '<div class="pc-tag">' + levelMini(f.level) + '</div>' +
        '<div style="font-size:13px;font-weight:600">' + UI.esc(f.name) + '</div>' +
        '<div class="sub" style="margin:3px 0 8px">' + UI.esc(f.type) + ' · ' + UI.esc(f.products) + '</div>' +
        '<div class="pc-dim"><span>成熟度分</span><b>' + f.score + '</b></div>' +
        '<div class="progress" style="height:6px"><i style="width:' + f.score + '%"></i></div>' +
        '<div class="sub" style="margin-top:8px">' + UI.esc(f.location) + ' · ' + f.scale + ' 人</div></div>';
    }).join('');
    box.querySelectorAll('[data-fid]').forEach(function (el) {
      el.addEventListener('click', function () {
        D._openFactory = el.getAttribute('data-fid');
        location.hash = '#/m04';
      });
    });
  }

  function renderDist(root, dist) {
    var box = root.querySelector('#dist-box');
    if (!box) return;
    var order = ['L3', 'L2', 'L1', 'L0'];
    var colors = { L3: '#34d399', L2: '#f5b03c', L1: '#60a5fa', L0: '#94a3b8' };
    box.innerHTML = order.map(function (l) {
      return '<div class="rank-bar"><span class="rk">' + l + '</span>' +
        '<span class="rb"><i style="width:' + (dist[l] / D.FACTORIES.length * 100) + '%;background:' + colors[l] + '"></i></span>' +
        '<span class="rv">' + dist[l] + ' 个工厂</span></div>';
    }).join('');
  }

  function renderFeed(root) {
    var box = root.querySelector('#feed-box');
    if (!box) return;
    box.innerHTML = D.MAT_FEED.slice(0, 14).map(function (fd) {
      return '<div class="mat-feed' + (fd.fresh ? ' new' : '') + '"><span class="f-ic">' + UI.icon('ai', 13) + '</span>' +
        '<div style="flex:1;min-width:0"><span style="font-weight:600">' + UI.esc(fd.factory) + '</span> ' + UI.esc(fd.msg) +
        ' <span class="mono" style="color:var(--text3)">(' + fd.score + ' 分 · ' + fd.level + ')</span></div>' +
        '<span class="sub">' + UI.relTime(fd.time) + '</span></div>';
    }).join('');
  }
})();
