/* 成均AI · 大模型底座接入中心 — M06 性能监控 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;
  var E = window.LLM_ENGINE;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var online = D.BASES.filter(function (b) { return b.status !== '维护'; });
    var p50 = Math.round(online.reduce(function (a, b) { return a + b.latencyP50; }, 0) / online.length);
    var p95 = Math.round(online.reduce(function (a, b) { return a + b.latencyP95; }, 0) / online.length);
    var succ = (online.reduce(function (a, b) { return a + b.success; }, 0) / online.length).toFixed(1);
    var nAlert = D.ALERTS.filter(function (a) { return a.status === '待处理'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">性能监控<span class="tag">OBSERVE</span></div>' +
      '<div class="page-desc">延迟 P50 / P95 · 成功率 · 告警处置（实时刷新）</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>实时采集</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">平均 P50 延迟</div><div class="v live-num" id="p50">' + p50 + ' <small>ms</small></div><div class="d">' + online.length + ' 个在线底座</div></div>' +
      '<div class="kpi"><div class="k">平均 P95 延迟</div><div class="v live-num" id="p95">' + p95 + ' <small>ms</small></div><div class="d">目标 ≤ 400ms</div></div>' +
      '<div class="kpi"><div class="k">平均成功率</div><div class="v live-num" id="succ">' + succ + '%</div><div class="d">目标 ≥ 99%</div></div>' +
      '<div class="kpi"><div class="k">待处理告警</div><div class="v" id="nalert">' + nAlert + '</div><div class="d">共 ' + D.ALERTS.length + ' 条告警</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 底座实时性能（P50 / P95 / 成功率）</div>' +
      '<div id="perf-list"></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('warn', 14) + ' 告警处置' +
      ['ALL', '待处理', '已确认', '已忽略'].map(function (f) {
        return '<span class="filter-chip ' + (st.filter === f ? 'on' : '') + '" style="margin-left:5px" data-sf="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</span>';
      }).join('') + '</div><div id="alerts-table"></div></div>';

    root.innerHTML = html;
    renderPerf(root);
    renderAlerts(root);

    root.querySelectorAll('[data-sf]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-sf'); renderAlerts(root); });
    });
    E.on('perf', function () { renderPerf(root); refreshKpi(root); });
  });

  function refreshKpi(root) {
    var online = D.BASES.filter(function (b) { return b.status !== '维护'; });
    var p50 = Math.round(online.reduce(function (a, b) { return a + b.latencyP50; }, 0) / online.length);
    var p95 = Math.round(online.reduce(function (a, b) { return a + b.latencyP95; }, 0) / online.length);
    var succ = (online.reduce(function (a, b) { return a + b.success; }, 0) / online.length).toFixed(1);
    root.querySelector('#p50').textContent = p50 + ' ms';
    root.querySelector('#p95').textContent = p95 + ' ms';
    root.querySelector('#succ').textContent = succ + '%';
    root.querySelector('#nalert').textContent = D.ALERTS.filter(function (a) { return a.status === '待处理'; }).length;
  }

  function renderPerf(root) {
    var box = root.querySelector('#perf-list');
    if (!box) return;
    box.innerHTML = D.BASES.map(function (b) {
      var maint = b.status === '维护';
      var p50w = maint ? 0 : Math.min(100, b.latencyP50 / 3);
      var p95w = maint ? 0 : Math.min(100, b.latencyP95 / 6);
      return '<div class="gauge-strip" style="cursor:pointer" data-b="' + b.id + '">' +
        '<span class="gk">' + UI.esc(b.name) + '</span>' +
        '<span class="gbar" title="P50"><i style="width:' + p50w + '%;background:#1d4ed8"></i></span>' +
        '<span class="gbar" title="P95"><i style="width:' + p95w + '%;background:#60a5fa"></i></span>' +
        '<span class="gbar" title="成功率"><i style="width:' + b.success + '%;background:#34d399"></i></span>' +
        '<span class="gv">' + (maint ? '维护中' : b.latencyP50 + '/' + b.latencyP95 + 'ms · ' + b.success + '%') + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-b]').forEach(function (el) {
      el.addEventListener('click', function () {
        var b = D.BASES.filter(function (x) { return x.id === el.getAttribute('data-b'); })[0];
        perfDetail(b);
      });
    });
  }

  function perfDetail(b) {
    var body = '<div class="kv"><div class="kk">底座</div><div class="kv-v">' + UI.esc(b.name) + '（' + UI.esc(b.id) + '）</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.esc(b.status) + '</div>' +
      '<div class="kk">P50 / P95</div><div class="kv-v mono">' + (b.status === '维护' ? '—' : b.latencyP50 + 'ms / ' + b.latencyP95 + 'ms') + '</div>' +
      '<div class="kk">成功率</div><div class="kv-v mono">' + b.success + '%</div></div>';
    body += '<div class="sec-title">近 12 时段 Token 趋势</div>' + UI.sparkline(b.trend, 460, 90, '#60a5fa');
    UI.drawer(b.name + ' · 性能详情', body, '<button class="btn" data-f="c">关闭</button>', 500).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function renderAlerts(root) {
    var box = root.querySelector('#alerts-table');
    if (!box) return;
    var arr = D.ALERTS.filter(function (a) { return st.filter === 'ALL' || a.status === st.filter; });
    var html = '<table class="tbl"><thead><tr><th>告警单号</th><th>底座</th><th>级别</th><th>类型</th><th>内容</th><th>时间</th><th>状态</th><th>操作</th></tr></thead><tbody>';
    arr.forEach(function (a) {
      html += '<tr><td class="mono">' + UI.esc(a.id) + '</td><td>' + UI.esc(a.base) + '</td>' +
        '<td>' + (a.level === '高' ? '<span class="badge red">高</span>' : a.level === '中' ? '<span class="badge amber">中</span>' : '<span class="badge gray">低</span>') + '</td>' +
        '<td>' + UI.esc(a.type) + '</td><td style="max-width:260px">' + UI.esc(a.msg) + '</td>' +
        '<td class="sub">' + UI.relTime(a.time) + '</td>' +
        '<td>' + (a.status === '待处理' ? '<span class="badge amber">待处理</span>' : a.status === '已确认' ? '<span class="badge blue">已确认</span>' : '<span class="badge gray">已忽略</span>') + '</td>' +
        '<td>' + (a.status === '待处理'
          ? '<button class="btn sm" data-a="ok" data-id="' + a.id + '">确认</button> <button class="btn sm" data-a="ig" data-id="' + a.id + '">忽略</button>'
          : '<span class="sub">—</span>') + '</td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () {
        var a = D.ALERTS.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
        var act = el.getAttribute('data-a');
        a.status = act === 'ok' ? '已确认' : '已忽略';
        window.LLM_LOG('性能监控', act === 'ok' ? '确认性能告警' : '忽略性能告警', a.id);
        UI.toast(a.id + (act === 'ok' ? ' 已确认' : ' 已忽略'));
        renderAlerts(root);
        refreshKpi(root);
        window.LLM_REFRESH_BADGES();
      });
    });
  }
})();
