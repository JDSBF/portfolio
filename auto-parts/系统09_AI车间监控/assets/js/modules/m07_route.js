/* 成均AI · AI 车间监控 — M07 路径对标 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;

  var st = { metric: 'score', hl: null };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  page('m07', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">路径对标<span class="tag">ROUTE BENCHMARK</span></div>' +
      '<div class="page-desc">软硬一体自研 vs 精益 + AI 增强 · 两种 AI 进车间路径的投入与效果对比</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 核心指标对比 <span class="sub" style="font-weight:400;color:var(--text3)">（点击指标切换）</span></div>' +
      '<div class="toolbar" style="margin-bottom:0">' +
      [['score', '综合评分'], ['cost', '硬件投入(万)'], ['weeks', '实施周期(周)'], ['cov', '质检覆盖率(%)'], ['fpr', '误报率(%)']].map(function (m) {
        return '<button class="filter-chip ' + (st.metric === m[0] ? 'on' : '') + '" data-metric="' + m[0] + '">' + m[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="route-cols" style="margin-top:12px">' +
      '<div class="route-col self"><div class="card-title" style="margin-bottom:6px">' + UI.icon('ai', 14) + ' 软硬一体自研 <span class="badge blue" style="margin-left:auto">路线 A</span></div>' +
      '<div class="route-score" style="color:#93c5fd">' + val('self') + '</div><div class="sub" style="color:var(--text3);margin-bottom:10px">' + metricLabel() + '</div>' +
      '<div class="sub" style="font-size:11px;color:var(--text2)">自研视觉检测 + 数据闭环 + 机器人集成，全链路自主可控，适合高节拍高价值工位。</div></div>' +
      '<div class="route-col lean"><div class="card-title" style="margin-bottom:6px">' + UI.icon('check', 14) + ' 精益 + AI 增强 <span class="badge green" style="margin-left:auto">路线 B</span></div>' +
      '<div class="route-score" style="color:#34d399">' + val('lean') + '</div><div class="sub" style="color:var(--text3);margin-bottom:10px">' + metricLabel() + '</div>' +
      '<div class="sub" style="font-size:11px;color:var(--text2)">精益流程不变，AI 补强质检与重复劳动，快速落地、低投入，适合成熟工位。</div></div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 逐维度对标 <span class="sub" style="font-weight:400;color:var(--text3)">（点击维度高亮）</span></div><div id="route-rows"></div></div>';

    root.innerHTML = html;
    renderRows(root);

    root.querySelectorAll('[data-metric]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-metric'); window.AIWS_MODS.m07.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-choose]').forEach(function (c) {
      c.addEventListener('click', function () {
        var r = c.getAttribute('data-choose');
        window.AIWS_LOG('路径对标', '选定落地路线', r);
        UI.toast('已选定 ' + (r === 'self' ? '软硬一体自研' : '精益 + AI 增强') + ' 作为试点路线');
      });
    });
  });

  function metricLabel() {
    var map = { score: '综合评分', cost: '硬件投入（万元）', weeks: '实施周期（周）', cov: '质检覆盖率（%）', fpr: '误报率（%）' };
    return map[st.metric];
  }
  function val(k) {
    var m = D.ROUTE_METRIC[k];
    var v = m[st.metric];
    if (st.metric === 'cost') return v + ' 万';
    if (st.metric === 'weeks') return v + ' 周';
    if (st.metric === 'cov') return v + '%';
    if (st.metric === 'fpr') return v + '%';
    return v;
  }

  function renderRows(root) {
    var box = root.querySelector('#route-rows');
    box.innerHTML = '<div class="route-dim" style="font-weight:600"><div class="rk">对标维度</div><div class="rv" style="color:#93c5fd">软硬一体自研</div><div class="rv" style="color:#34d399">精益 + AI 增强</div></div>' +
      D.ROUTES.map(function (r, i) {
        var hl = st.hl === i ? ' style="background:rgba(96,165,250,.06)"' : '';
        return '<div class="route-dim" data-dim="' + i + '"' + hl + '><div class="rk">' + UI.esc(r.dim) + '</div>' +
          '<div class="rv">' + UI.esc(r.self) + '</div><div class="rv">' + UI.esc(r.lean) + '</div></div>';
      }).join('') +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">' +
      '<button class="btn primary" data-choose="self">' + UI.icon('ai', 12) + ' 选择软硬一体自研</button>' +
      '<button class="btn" data-choose="lean">' + UI.icon('check', 12) + ' 选择精益 + AI 增强</button></div>';
    box.querySelectorAll('[data-dim]').forEach(function (row) {
      row.addEventListener('click', function () {
        st.hl = +row.getAttribute('data-dim');
        UI.toast('已高亮维度：' + D.ROUTES[st.hl].dim);
        renderRows(root);
      });
    });
  }
})();
