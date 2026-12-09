/* 成均AI · AI 车间监控 — M03 机器人协同 */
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

  page('m03', function (root) {
    var online = D.ROBOTS.filter(function (r) { return r.status === '运行中'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">机器人协同<span class="tag">ROBOT FLEET</span></div>' +
      '<div class="page-desc">8 台机器人任务 / 负载 / 能耗 / 安全区 · 点击卡片下钻下发任务</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-scan>' + UI.icon('scan', 12) + ' 全量巡检</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">在线机器人</div><div class="v">' + online + ' / 8</div><div class="d">综合利用率 ' + (D.ROBOTS.reduce(function (a, r) { return a + r.load; }, 0) / 8).toFixed(1) + '%</div></div>' +
      '<div class="kpi"><div class="k">总能耗</div><div class="v">' + D.ENERGY.robotTotal + ' <small>kW</small></div><div class="d">峰值 ' + D.ENERGY.peak + ' kW</div></div>' +
      '<div class="kpi"><div class="k">平均无故障时长</div><div class="v">' + (D.ROBOTS.reduce(function (a, r) { return a + r.uptime; }, 0) / 8).toFixed(1) + '<small>%</small></div><div class="d">目标 98.5%</div></div>' +
      '<div class="kpi"><div class="k">安全事件</div><div class="v">' + D.SAFETY_EVENTS.filter(function (e) { return e.status !== '已闭环'; }).length + '</div><div class="d">待处置 ' + D.SAFETY_EVENTS.filter(function (e) { return e.status === '待确认'; }).length + ' 条</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      ['ALL', '运行中', '待机', '维护', '报警'].map(function (f) { return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</button>'; }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)" id="robot-grid"></div>';
    root.innerHTML = html;

    renderGrid(root);

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderGrid(root); });
    });
    root.querySelector('[data-scan]').addEventListener('click', function () {
      UI.toast('已完成 8 台机器人全量巡检，未发现新异常');
      window.AIWS_LOG('机器人协同', '执行机器人全量巡检', '8 台');
    });

    E.on('robot', function () { refreshLoads(root); });
  });

  function robots() {
    if (st.filter === 'ALL') return D.ROBOTS;
    return D.ROBOTS.filter(function (r) { return r.status === st.filter; });
  }

  function renderGrid(root) {
    var box = root.querySelector('#robot-grid');
    box.innerHTML = robots().map(function (r) {
      var stBadge = r.status === '运行中' ? 'green' : r.status === '报警' ? 'red' : r.status === '维护' ? 'amber' : 'gray';
      var load = Math.round(E.live.robotLoad[r.id] || r.load);
      return '<div class="model-card" data-robot="' + r.id + '"><div class="mc-head"><span class="mono" style="color:var(--accent);font-weight:700">' + r.id + '</span>' +
        '<b style="font-size:13px;flex:1">' + UI.esc(r.name) + '</b><span class="badge ' + stBadge + '"><i class="dot"></i>' + r.status + '</span></div>' +
        '<div class="sub" style="font-size:11px;color:var(--text2);margin-bottom:8px">' + UI.esc(r.type) + ' · ' + UI.esc(r.task) + '</div>' +
        '<div class="metric-row"><div class="mk">负载</div><div class="mbar"><i style="width:' + load + '%;background:' + (load > 85 ? '#f87171' : '#93c5fd') + '"></i></div><div class="mv">' + load + '%</div></div>' +
        '<div class="metric-row" style="margin-bottom:0"><div class="mk">能耗</div><div class="mbar"><i style="width:' + Math.round((E.live.robotEnergy[r.id] || r.energy) / 5 * 100) + '%;background:#60a5fa"></i></div><div class="mv" id="en-' + r.id + '">' + (E.live.robotEnergy[r.id] || r.energy) + 'kW</div></div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:9px;font-size:10.5px;color:var(--text3)"><span>安全区 · ' + UI.esc(r.safety) + '</span><span>节拍 ' + UI.esc(r.cycle) + '</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-robot]').forEach(function (c) {
      c.addEventListener('click', function () { openRobot(c.getAttribute('data-robot'), root); });
    });
  }

  function refreshLoads(root) {
    var box = root.querySelector('#robot-grid');
    if (!box) return;
    D.ROBOTS.forEach(function (r) {
      var en = box.querySelector('#en-' + r.id);
      if (en) en.textContent = (E.live.robotEnergy[r.id] || r.energy) + 'kW';
    });
  }

  function openRobot(id, root) {
    var r = D.ROBOTS.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var stn = D.STATIONS.filter(function (s) { return s.robot === r.id; })[0];
    var body = '<div class="kv"><div class="kk">机器人</div><div class="kv-v">' + UI.esc(r.name) + ' · ' + UI.esc(r.type) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(r.status) + '</div>' +
      '<div class="kk">当前任务</div><div class="kv-v">' + UI.esc(r.task) + '</div>' +
      '<div class="kk">关联工位</div><div class="kv-v">' + (stn ? UI.esc(stn.name) : '跨线作业') + '</div>' +
      '<div class="kk">安全区</div><div class="kv-v">' + UI.esc(r.safety) + '</div>' +
      '<div class="kk">综合利用率</div><div class="kv-v num">' + r.uptime + '%</div></div>';
    body += '<div class="sec-title">负载 / 能耗实时曲线</div>';
    body += '<div style="background:#070b10;border:1px solid var(--line2);border-radius:9px;padding:8px"><svg id="rb-curve" width="100%" height="130" viewBox="0 0 460 130"></svg></div>';
    body += '<div class="sec-title">任务下发</div>';
    body += '<div class="form-row c2"><select class="select" id="rb-task">' +
      ['密封圈压装', '轴承压入', '热压上料', '消音片铆接', '旧件拆解', '转子组装', '物料配送', '台架上下料'].map(function (t) { return '<option' + (t === r.task ? ' selected' : '') + '>' + t + '</option>'; }).join('') +
      '</select><button class="btn primary" id="rb-go">' + UI.icon('send', 12) + ' 下发任务</button></div>';
    var d = UI.drawer(r.id + ' · 机器人协同下钻', body, '<button class="btn" data-f="c">关闭</button>', 540);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('#rb-go').addEventListener('click', function () {
      var t = d.querySelector('#rb-task').value;
      r.task = t;
      window.AIWS_LOG('机器人协同', '下发机器人任务', r.id + ' → ' + t);
      UI.toast('任务已下发至 ' + r.id + '：' + t);
      d.querySelector('#rb-go').textContent = '已下发';
      d.querySelector('#rb-go').disabled = true;
      window.AIWS_REFRESH_BADGES();
      window.AIWS_MODS.m03.render(document.getElementById('content'));
    });
    drawRbCurve(r);
  }

  function drawRbCurve(r) {
    var svg = document.querySelector('#rb-curve');
    if (!svg) return;
    var vals = [];
    var base = E.live.robotLoad[r.id] || r.load;
    for (var i = 0; i < 24; i++) vals.push(Math.max(5, Math.min(100, base + (Math.random() - 0.5) * 20)));
    var W = 460, H = 130, pad = 14;
    var pts = vals.map(function (v, i) { return (pad + (W - pad * 2) * i / 23) + ',' + (H - pad - (H - pad * 2) * v / 100); });
    var g = '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#93c5fd" stroke-width="1.6"/>';
    g += '<circle cx="' + (pad + (W - pad * 2)) + '" cy="' + (H - pad - (H - pad * 2) * vals[23] / 100) + '" r="3" fill="#93c5fd"/>';
    svg.innerHTML = g;
  }
})();
