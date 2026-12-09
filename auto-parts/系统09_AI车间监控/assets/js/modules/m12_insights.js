/* 成均AI · AI 车间监控 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;

  var st = { tab: 'trend', metric: 'detect', page: 1, size: 12 };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 · 帕累托 · 审计日志 · 系统设置</div></div></div>';

    html += '<div class="tabs" style="margin-bottom:12px">' +
      [['trend', '趋势分析'], ['pareto', '缺陷帕累托'], ['audit', '审计日志'], ['setting', '系统设置']].map(function (t) {
        return '<div class="tab ' + (st.tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</div>';
      }).join('') + '</div>';

    html += '<div id="insight-body"></div>';
    root.innerHTML = html;
    renderBody(root);

    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); window.AIWS_MODS.m12.render(document.getElementById('content')); });
    });
  });

  function renderBody(root) {
    var box = root.querySelector('#insight-body');
    if (st.tab === 'trend') renderTrend(box);
    else if (st.tab === 'pareto') renderPareto(box);
    else if (st.tab === 'audit') renderAudit(box);
    else renderSetting(box);
  }

  function renderTrend(box) {
    var metrics = { detect: '视觉检出率(%)', closure: '质检闭环率(%)', energy: '单位能耗(kWh/件)' };
    box.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 近 12 月趋势 <span class="sub" style="font-weight:400;color:var(--text3)">（点击指标切换）</span></div>' +
      '<div class="toolbar" style="margin-bottom:8px">' + Object.keys(metrics).map(function (k) {
        return '<button class="filter-chip ' + (st.metric === k ? 'on' : '') + '" data-metric="' + k + '">' + metrics[k] + '</button>';
      }).join('') + '</div>' +
      '<svg id="trend-svg" width="100%" height="200" viewBox="0 0 720 200"></svg></div>';
    box.querySelectorAll('[data-metric]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-metric'); window.AIWS_MODS.m12.render(document.getElementById('content')); });
    });
    var vals = D.TRENDS[st.metric];
    var svg = box.querySelector('#trend-svg');
    var W = 720, H = 200, pad = 30;
    var max = Math.max.apply(null, vals) * 1.1, min = Math.min.apply(null, vals) * 0.9;
    var pts = vals.map(function (v, i) { return (pad + (W - pad * 2) * i / (vals.length - 1)) + ',' + (H - pad - (H - pad * 2) * (v - min) / (max - min)); });
    var g = '<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd" stop-opacity=".26"/><stop offset="1" stop-color="#93c5fd" stop-opacity="0"/></linearGradient></defs>';
    g += '<polygon points="' + pad + ',' + (H - pad) + ' ' + pts.join(' ') + ' ' + (W - pad) + ',' + (H - pad) + '" fill="url(#tg)"/>';
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#93c5fd" stroke-width="2"/>';
    vals.forEach(function (v, i) {
      g += '<circle cx="' + (pad + (W - pad * 2) * i / (vals.length - 1)) + '" cy="' + (H - pad - (H - pad * 2) * (v - min) / (max - min)) + '" r="3" fill="#93c5fd"/>';
    });
    svg.innerHTML = g;
  }

  function renderPareto(box) {
    var total = D.PARETO.reduce(function (a, p) { return a + p.v; }, 0);
    var cum = 0;
    var max = D.PARETO[0].v;
    box.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 缺陷帕累托（近 30 天）</div>' +
      D.PARETO.map(function (p) {
        cum += p.v;
        var pct = (cum / total * 100).toFixed(0);
        return '<div class="rank-bar"><div class="rk">' + p.v + '</div>' +
          '<div class="rb"><i style="width:' + (p.v / max * 100) + '%"></i></div>' +
          '<div class="rv">' + UI.esc(p.t) + ' · 累计 ' + pct + '%</div></div>';
      }).join('') + '</div>';
    box.innerHTML += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 洞察结论</div>' +
      '<div class="kv"><div class="kk">TOP1</div><div class="kv-v">' + D.PARETO[0].t + '（' + D.PARETO[0].v + ' 件）占总量 ' + (D.PARETO[0].v / total * 100).toFixed(0) + '%</div>' +
      '<div class="kk">前 3 类</div><div class="kv-v">累计占比 ' + ((D.PARETO[0].v + D.PARETO[1].v + D.PARETO[2].v) / total * 100).toFixed(0) + '%，建议优先聚焦</div></div></div>';
  }

  function renderAudit(box) {
    var total = Math.max(1, Math.ceil(D.AUDITS.length / st.size));
    var pageItems = D.AUDITS.slice((st.page - 1) * st.size, st.page * st.size);
    box.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 审计日志 <span class="sub" style="font-weight:400;color:var(--text3)">（共 ' + D.AUDITS.length + ' 条）</span>' +
      '<button class="btn sm" data-export style="margin-left:auto">' + UI.icon('upload', 12) + ' 导出</button></div>' +
      pageItems.map(function (a) {
        return '<div class="audit-row"><span class="at">' + UI.relTime(a.time) + '</span><span class="am">' + UI.esc(a.who) + '</span><span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:var(--accent)">' + UI.esc(a.obj) + '</span></span><span class="sub" style="flex:none">' + UI.esc(a.mod) + '</span></div>';
      }).join('') +
      '<div class="pager"><span>第 ' + st.page + ' / ' + total + ' 页</span><div class="btns" id="audit-pager"></div></div></div>';
    box.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '动作', '对象', '模块'], D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.act, a.obj, a.mod]; }));
      UI.toast('审计日志已导出');
    });
    var pg = box.querySelector('#audit-pager');
    var h = '';
    for (var i = 1; i <= total; i++) h += '<button class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    pg.innerHTML = h;
    pg.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = +b.getAttribute('data-pg'); window.AIWS_MODS.m12.render(document.getElementById('content')); });
    });
  }

  function renderSetting(box) {
    box.innerHTML = '<div class="grid" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="card"><div class="card-title">' + UI.icon('refresh', 14) + ' 实时引擎</div>' +
      settingsRow('工位参数刷新', '每 1 秒', true) +
      settingsRow('视觉检出流滚动', '每 4 秒', true) +
      settingsRow('质检事件自动生成', '每 12-20 秒', true) +
      settingsRow('机器人负载刷新', '每 2 秒', true) + '</div>' +
      '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 阈值与告警</div>' +
      settingsRow('视觉置信度阈值', '0.80', false) +
      settingsRow('平衡率告警线', '85%', false) +
      settingsRow('能耗峰值告警', '95 kW', false) +
      settingsRow('机器人负载告警', '85%', false) + '</div></div>';
    box.innerHTML += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 关于系统</div>' +
      '<div class="kv"><div class="kk">系统版本</div><div class="kv-v mono">WS-AI v1.3.0</div>' +
      '<div class="kk">数据引擎</div><div class="kv-v">实时秒级 · 全静态零依赖</div>' +
      '<div class="kk">模块数量</div><div class="kv-v">12 个业务模块</div>' +
      '<div class="kk">数据规模</div><div class="kv-v num">工位 30 · 机器人 8 · 模型 10 · 检出流 60 · 质检 40</div></div></div>';
    box.querySelectorAll('[data-toggle]').forEach(function (t) {
      t.addEventListener('click', function () {
        t.classList.toggle('off');
        UI.toast(t.classList.contains('off') ? '已关闭：' + t.getAttribute('data-name') : '已开启：' + t.getAttribute('data-name'));
      });
    });
  }

  function settingsRow(name, val, isToggle) {
    return '<div class="issue-row" style="cursor:default"><div style="flex:1"><div style="font-size:12.5px">' + name + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + val + '</div></div>' +
      '<button class="btn sm" data-toggle="1" data-name="' + name + '">' + (isToggle ? '<span class="led" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#34d399"></span> 已开启' : '编辑') + '</button></div>';
  }
})();
