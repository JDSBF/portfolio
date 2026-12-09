/* 成均AI · AI 车间监控 — M01 车间总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;
  var E = window.AIWS_ENGINE;

  var st = { line: 'ALL', sel: null, win: {} };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }
  function lines() { return st.line === 'ALL' ? ['A', 'B', 'C'] : [st.line]; }
  function stations() {
    var ls = lines();
    return D.STATIONS.filter(function (s) { return ls.indexOf(s.line) >= 0; });
  }

  page('m01', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">车间总览<span class="tag">LIVE FLOOR</span></div>' +
      '<div class="page-desc">30 工位实时监测 · 8 台机器人协同 · 4 个 AI 视觉工位 · 状态呼吸灯秒级刷新</div></div>' +
      '<div class="page-actions">' +
      ['ALL', 'A', 'B', 'C'].map(function (l) {
        return '<button class="filter-chip ' + (st.line === l ? 'on' : '') + '" data-line="' + l + '">' + (l === 'ALL' ? '全车间' : l + ' 线') + '</button>';
      }).join('') +
      '<span class="badge green" style="margin-left:8px"><i class="dot"></i>实时引擎运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">当日产量</div><div class="v" id="k-out">' + UI.fmtNum(E.live.todayOutput) + '</div><div class="d">三线合计 · 目标 1800 件</div></div>' +
      '<div class="kpi"><div class="k">今日缺陷拦截</div><div class="v" id="k-intercept">' + E.live.todayIntercept + '</div><div class="d">AI 视觉 + 机器人防错</div></div>' +
      '<div class="kpi"><div class="k">质检闭环率</div><div class="v">96.1%</div><div class="d">目标 96% · 实时刷新</div></div>' +
      '<div class="kpi"><div class="k">机器人在线</div><div class="v">' + D.ROBOTS.filter(function (r) { return r.status === '运行中'; }).length + ' / 8</div><div class="d">报警 ' + D.ROBOTS.filter(function (r) { return r.status === '报警'; }).length + ' · 维护 ' + D.ROBOTS.filter(function (r) { return r.status === '维护'; }).length + '</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.7fr 1fr;margin-top:12px">';
    html += '<div class="floor-panel"><div class="card-title">' + UI.icon('scan', 14) + ' 车间平面布局 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击工位下钻 · 视觉工位蓝色描边 · 状态灯呼吸）</span>' +
      '<span style="margin-left:auto;display:flex;gap:10px;font-size:10px;color:var(--text3)"><span><i class="led-run" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#34d399"></i> 正常</span><span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#f5b03c"></i> 预警</span><span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#f87171"></i> 异常</span></span></div>' +
      '<svg id="floor-svg" class="floor-svg" viewBox="0 0 940 360"></svg></div>';

    html += '<div><div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 机器人状态 <span class="more" data-go="m03">全部 →</span></div>' +
      '<div id="robot-list" style="max-height:210px;overflow-y:auto"></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('warn', 14) + ' 最新质检事件</div>' +
      '<div id="qc-list" style="max-height:190px;overflow-y:auto"></div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    D.STATIONS.forEach(function (s) { if (s.lcl > 0) st.win[s.id] = [E.live.params[s.id]]; });

    drawFloor(root);
    renderRobots(root);
    renderQc(root);

    root.querySelectorAll('[data-line]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.line = c.getAttribute('data-line');
        window.AIWS_MODS.m01.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });

    E.on('param', function () {
      if (st.sel) { drawCurve(); return; }
      var svg = root.querySelector('#floor-svg');
      if (!svg) return;
      stations().forEach(function (s) {
        var vEl = svg.querySelector('.st-val[data-p="' + s.id + '"]');
        var box = svg.querySelector('.st-block[data-b="' + s.id + '"]');
        var dot = svg.querySelector('.light-dot[data-l="' + s.id + '"]');
        if (vEl && s.lcl > 0) vEl.textContent = E.live.params[s.id];
        var stt = E.stState(s);
        if (box) box.setAttribute('class', 'st-block' + (s.vision ? ' vs' : '') + (stt === 'err' ? ' err' : stt === 'warn' ? ' warn' : ''));
        if (dot) dot.setAttribute('class', 'light-dot ' + (stt === 'err' ? 'led-err' : stt === 'warn' ? 'led-warn' : 'led-run'));
      });
    });
    E.on('counts', function () {
      var k = root.querySelector('#k-out'); if (k) k.textContent = UI.fmtNum(E.live.todayOutput);
      var i = root.querySelector('#k-intercept'); if (i) i.textContent = E.live.todayIntercept;
    });
    E.on('qc', function () { renderQc(root); renderRobots(root); });
  });

  /* ---------- 车间平面 SVG ---------- */
  function drawFloor(root) {
    var svg = root.querySelector('#floor-svg');
    var g = '<marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="#2b3d4f"/></marker>';
    var yBase = 18;
    lines().forEach(function (ln, li) {
      var sts = stations().filter(function (s) { return s.line === ln; });
      var rowH = 106;
      var y = yBase + li * rowH;
      g += '<line class="rail" x1="16" y1="' + (y + 40) + '" x2="924" y2="' + (y + 40) + '"/>';
      g += '<text x="16" y="' + (y + 18) + '" font-size="11" fill="#93c5fd" font-weight="700">' + ln + ' 线 · ' + ['电子水泵总成', '制动钳总成', '发电机再制造'][['A', 'B', 'C'].indexOf(ln)] + '</text>';
      sts.forEach(function (s, i) {
        var bw = Math.min(84, (900 - 30) / 10 - 6);
        var x = 22 + i * (bw + 6);
        var state = E.stState(s);
        var cls = 'st-block' + (s.vision ? ' vs' : '') + (state === 'err' ? ' err' : state === 'warn' ? ' warn' : '');
        g += '<g data-st="' + s.id + '" transform="translate(' + x + ',' + (y + 22) + ')">' +
          '<rect class="' + cls + '" data-b="' + s.id + '" x="0" y="0" width="' + bw + '" height="40"/>' +
          '<circle class="light-dot ' + (state === 'err' ? 'led-err' : state === 'warn' ? 'led-warn' : 'led-run') + '" data-l="' + s.id + '" cx="' + (bw - 8) + '" cy="8" r="3.5"/>' +
          '<text class="st-label" x="5" y="11">' + s.id + '</text>' +
          '<text class="st-label" x="5" y="21">' + UI.esc(s.name.replace(/^ST-\d+ /, '').slice(0, 7)) + '</text>' +
          (s.lcl > 0 ? '<text class="st-val" data-p="' + s.id + '" x="5" y="33">' + (E.live.params[s.id] || '—') + '</text>' : '<text class="st-val" x="5" y="33">' + UI.esc(s.takt) + '</text>') +
          (s.robot ? '<text class="st-label" x="' + (bw - 8) + '" y="33" text-anchor="end">' + s.robot + '</text>' : '') +
          '</g>';
      });
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-st]').forEach(function (el) {
      el.addEventListener('click', function () { openStation(el.getAttribute('data-st')); });
    });
  }

  /* ---------- 工位下钻 ---------- */
  function openStation(id) {
    var s = D.STATIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    st.sel = s.id;
    var body = '<div class="kv"><div class="kk">工位</div><div class="kv-v">' + UI.esc(s.name) + ' · ' + UI.esc(s.type) + (s.vision ? ' · <span class="badge blue">AI 视觉</span>' : '') + '</div>' +
      '<div class="kk">节拍</div><div class="kv-v num">' + UI.esc(s.takt) + '</div>' +
      '<div class="kk">规格限</div><div class="kv-v mono">' + (s.lcl > 0 ? s.lcl + ' ~ ' + s.ucl + ' ' + s.unit : '—') + '</div>' +
      '<div class="kk">机器人</div><div class="kv-v">' + (s.robot ? '<span class="badge blue">' + s.robot + ' 协同</span>' : '<span class="badge gray">无</span>') + '</div></div>';
    body += '<div class="sec-title">' + UI.esc(s.param) + ' · 实时曲线</div>';
    body += '<div id="st-curve" style="background:#070b10;border:1px solid var(--line2);border-radius:9px;padding:8px"><svg id="st-curve-svg" width="100%" height="140" viewBox="0 0 460 140"></svg></div>';
    body += '<div class="sec-title">快捷跳转</div>';
    body += '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn sm" data-j="m02">' + UI.icon('scan', 12) + ' 工位监控</button>' +
      (s.robot ? '<button class="btn sm" data-j="m03">' + UI.icon('bot', 12) + ' 机器人协同</button>' : '') +
      (s.vision ? '<button class="btn sm" data-j="m04">' + UI.icon('eye', 12) + ' AI 视觉工位</button>' : '') +
      '<button class="btn sm" data-j="m05">' + UI.icon('check', 12) + ' 质检闭环</button></div>';
    var d = UI.drawer(s.name + ' · 工位实时下钻', body, '<button class="btn" data-f="c">关闭</button>', 540);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-j]').forEach(function (b) {
      b.addEventListener('click', function () { UI.closeDrawer(); location.hash = '#/' + b.getAttribute('data-j'); });
    });
    var onClose = function () { st.sel = null; };
    d.querySelector('.close-x').addEventListener('click', onClose);
    drawCurve();
  }

  function drawCurve() {
    var svg = document.querySelector('#st-curve-svg');
    if (!svg) return;
    var s = D.STATIONS.filter(function (x) { return x.id === st.sel; })[0];
    if (!s) return;
    var win = st.win[s.id] || [E.live.params[s.id]];
    var W = 460, H = 140, pad = 16;
    var range = s.ucl - s.lcl || 1;
    var min = s.lcl - range * 0.4, max = s.ucl + range * 0.4;
    function px(i) { return pad + (W - pad * 2) * i / (win.length - 1 || 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / (max - min); }
    var g = '';
    g += '<line x1="' + pad + '" y1="' + py(s.ucl) + '" x2="' + (W - pad) + '" y2="' + py(s.ucl) + '" stroke="#f87171" stroke-dasharray="5 4" opacity=".7"/>';
    g += '<line x1="' + pad + '" y1="' + py(s.lcl) + '" x2="' + (W - pad) + '" y2="' + py(s.lcl) + '" stroke="#f87171" stroke-dasharray="5 4" opacity=".7"/>';
    var pts = win.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#93c5fd" stroke-width="1.6"/>';
    g += '<circle cx="' + px(win.length - 1) + '" cy="' + py(win[win.length - 1]) + '" r="3" fill="#93c5fd"/>';
    svg.innerHTML = g;
  }

  /* ---------- 机器人列表 ---------- */
  function renderRobots(root) {
    var box = root.querySelector('#robot-list');
    if (!box) return;
    box.innerHTML = D.ROBOTS.map(function (r) {
      var stBadge = r.status === '运行中' ? 'green' : r.status === '报警' ? 'red' : r.status === '维护' ? 'amber' : 'gray';
      return '<div class="issue-row" data-robot="' + r.id + '" style="cursor:pointer"><span class="mono" style="color:var(--accent);flex:none">' + r.id + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.task) + ' · 负载 ' + Math.round(E.live.robotLoad[r.id] || r.load) + '%</div></div>' +
        '<span class="badge ' + stBadge + '"><i class="dot"></i>' + r.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-robot]').forEach(function (row) {
      row.addEventListener('click', function () { location.hash = '#/m03'; });
    });
  }

  /* ---------- 质检事件列表 ---------- */
  function renderQc(root) {
    var box = root.querySelector('#qc-list');
    if (!box) return;
    var evs = D.QC_EVENTS.slice(0, 6);
    box.innerHTML = evs.map(function (e) {
      return '<div class="issue-row" data-qc="' + e.id + '" style="cursor:pointer"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(e.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.item) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(e.stName) + ' · ' + UI.esc(e.detect) + '</div></div>' +
        '<span class="badge ' + (e.status === '已闭环' ? 'green' : 'amber') + '"><i class="dot"></i>' + e.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-qc]').forEach(function (row) {
      row.addEventListener('click', function () { location.hash = '#/m05'; });
    });
  }
})();
