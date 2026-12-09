/* 成均AI · AI 车间监控 — M09 能耗与安全 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;
  var E = window.AIWS_ENGINE;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">能耗与安全<span class="tag">ENERGY &amp; SAFETY</span></div>' +
      '<div class="page-desc">车间能耗曲线 · 机器人能耗占比 · 安全事件闭环</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">当前总能耗</div><div class="v">' + D.ENERGY.robotTotal + ' <small>kW</small></div><div class="d">机器人 + 产线设备</div></div>' +
      '<div class="kpi"><div class="k">今日峰值</div><div class="v">' + D.ENERGY.peak + ' <small>kW</small></div><div class="d">时段 12:00-13:00</div></div>' +
      '<div class="kpi"><div class="k">安全事件</div><div class="v">' + D.SAFETY_EVENTS.length + '</div><div class="d">待处置 ' + D.SAFETY_EVENTS.filter(function (e) { return e.status !== '已闭环'; }).length + ' 条</div></div>' +
      '<div class="kpi"><div class="k">今日能耗强度</div><div class="v">0.42 <small>kWh/件</small></div><div class="d">目标 0.45 以内</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 24 小时能耗曲线 <span class="sub" style="font-weight:400;color:var(--text3)">（kW · 实时）</span></div>' +
      '<div style="background:radial-gradient(500px 240px at 50% 0%,rgba(147,197,253,.06),transparent 70%)"><svg id="energy-svg" width="100%" height="180" viewBox="0 0 620 180"></svg></div></div>';
    html += '<div><div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 机器人能耗占比</div><div id="robot-energy"></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 安全事件 <span class="more" data-go="m03">机器人 →</span></div>' +
      '<div class="toolbar" style="margin-bottom:8px">' +
      ['ALL', '待确认', '处置中', '已闭环'].map(function (f) { return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + f + '</button>'; }).join('') + '</div>' +
      '<div id="safety-list" style="max-height:300px;overflow-y:auto"></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawEnergy(root);
    renderRobotEnergy(root);
    renderSafety(root);

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderSafety(root); });
    });
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    E.on('robot', function () { renderRobotEnergy(root); });
  });

  function drawEnergy(root) {
    var svg = root.querySelector('#energy-svg');
    var vals = D.ENERGY.curve;
    var W = 620, H = 180, pad = 24;
    var pts = vals.map(function (v, i) {
      return (pad + (W - pad * 2) * i / (vals.length - 1)) + ',' + (H - pad - (H - pad * 2) * v / 110);
    });
    var g = '<defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd" stop-opacity=".28"/><stop offset="1" stop-color="#93c5fd" stop-opacity="0"/></linearGradient></defs>';
    g += '<polygon points="' + pad + ',' + (H - pad) + ' ' + pts.join(' ') + ' ' + (W - pad) + ',' + (H - pad) + '" fill="url(#eg)"/>';
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#93c5fd" stroke-width="1.8"/>';
    g += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#2b3d4f"/>';
    [0, 6, 12, 18, 23].forEach(function (i) {
      var x = pad + (W - pad * 2) * i / 23;
      g += '<text x="' + x + '" y="' + (H - 4) + '" font-size="9" fill="#5f7284" text-anchor="middle">' + i + ':00</text>';
    });
    svg.innerHTML = g;
  }

  function renderRobotEnergy(root) {
    var box = root.querySelector('#robot-energy');
    box.innerHTML = D.ROBOTS.map(function (r) {
      var en = E.live.robotEnergy[r.id] || r.energy;
      var pct = en / 5 * 100;
      return '<div class="metric-row"><div class="mk mono">' + r.id + '</div>' +
        '<div class="mbar"><i style="width:' + pct + '%;background:#60a5fa"></i></div>' +
        '<div class="mv">' + en + 'kW</div></div>';
    }).join('');
  }

  function renderSafety(root) {
    var box = root.querySelector('#safety-list');
    var evs = st.filter === 'ALL' ? D.SAFETY_EVENTS : D.SAFETY_EVENTS.filter(function (e) { return e.status === st.filter; });
    box.innerHTML = evs.map(function (e) {
      var stBadge = e.status === '已闭环' ? 'green' : e.status === '处置中' ? 'blue' : 'amber';
      return '<div class="issue-row" data-sf="' + e.id + '" style="cursor:pointer"><span class="badge ' + (e.sev === '高' ? 'red' : e.sev === '中' ? 'amber' : 'blue') + '" style="flex:none">' + e.sev + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.type) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(e.id) + ' · ' + UI.esc(e.area) + ' · 机器人 ' + UI.esc(e.robot) + ' · ' + UI.relTime(e.time) + '</div></div>' +
        '<span class="badge ' + stBadge + '"><i class="dot"></i>' + e.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-sf]').forEach(function (row) {
      row.addEventListener('click', function () { openSafety(row.getAttribute('data-sf')); });
    });
  }

  function openSafety(id) {
    var e = D.SAFETY_EVENTS.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var order = ['待确认', '处置中', '已闭环'];
    var body = '<div class="kv"><div class="kk">事件</div><div class="kv-v">' + UI.esc(e.id) + ' · ' + UI.esc(e.type) + '</div>' +
      '<div class="kk">区域 / 机器人</div><div class="kv-v">' + UI.esc(e.area) + ' · ' + UI.esc(e.robot) + '</div>' +
      '<div class="kk">等级</div><div class="kv-v">' + e.sev + '</div>' +
      '<div class="kk">说明</div><div class="kv-v">' + UI.esc(e.note) + '</div></div>';
    var next = e.status !== '已闭环' ? '<button class="btn primary" id="sf-next">' + UI.icon('chev', 12) + ' 推进处置</button>' : '';
    var d = UI.drawer(e.id + ' · 安全事件详情', body, next + '<button class="btn" data-c>关闭</button>', 480);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    var nb = d.querySelector('#sf-next');
    if (nb) nb.addEventListener('click', function () {
      var i = order.indexOf(e.status);
      e.status = order[Math.min(i + 1, order.length - 1)];
      window.AIWS_LOG('能耗与安全', '处置安全事件', e.id + ' → ' + e.status);
      UI.toast(e.id + ' 已推进至「' + e.status + '」');
      window.AIWS_REFRESH_BADGES();
      UI.closeDrawer();
      window.AIWS_MODS.m09.render(document.getElementById('content'));
    });
  }
})();
