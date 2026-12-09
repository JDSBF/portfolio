/* 成均AI · AI 车间监控 — M02 工位监控 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;
  var E = window.AIWS_ENGINE;

  var st = { line: 'ALL', type: 'ALL', sort: 'id', asc: true, sel: null, win: {} };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  function list() {
    var arr = D.STATIONS.filter(function (s) {
      return (st.line === 'ALL' || s.line === st.line) && (st.type === 'ALL' || s.type === st.type);
    });
    arr.sort(function (a, b) {
      var r = 0;
      if (st.sort === 'takt') r = (parseInt(a.takt, 10) || 0) - (parseInt(b.takt, 10) || 0);
      else if (st.sort === 'def') r = (a.def || 0) - (b.def || 0);
      else if (st.sort === 'val') r = (E.live.params[a.id] || 0) - (E.live.params[b.id] || 0);
      else r = a.id < b.id ? -1 : 1;
      return st.asc ? r : -r;
    });
    return arr;
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">工位监控<span class="tag">STATION MONITOR</span></div>' +
      '<div class="page-desc">30 工位参数实时曲线 · 节拍 · 缺陷数 · 点击行下钻</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-export>' + UI.icon('upload', 12) + ' 导出工位清单</button></div></div>';

    html += '<div class="toolbar">' +
      ['ALL', 'A', 'B', 'C'].map(function (l) { return '<button class="filter-chip ' + (st.line === l ? 'on' : '') + '" data-line="' + l + '">' + (l === 'ALL' ? '全车间' : l + ' 线') + '</button>'; }).join('') +
      '<span style="width:1px;height:20px;background:var(--line);margin:0 4px"></span>' +
      ['ALL', '普通工位', 'AI视觉工位', '机器人协同', '检测工位'].map(function (t) { return '<button class="filter-chip ' + (st.type === t ? 'on' : '') + '" data-type="' + t + '">' + (t === 'ALL' ? '全部类型' : t) + '</button>'; }).join('') +
      '<span class="spacer"></span><span class="badge blue" style="flex:none"><i class="dot"></i>参数秒级刷新</span></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('scan', 14) + ' 工位实时清单 <span class="sub" style="font-weight:400;color:var(--text3)">（' + list().length + ' 个工位）</span></div>' +
      '<table class="tbl"><thead><tr>' +
      '<th class="sortable" data-sort="id">工位</th><th>名称</th><th>类型</th><th>参数</th>' +
      '<th class="sortable" data-sort="val">实时值</th><th>规格限</th>' +
      '<th class="sortable" data-sort="takt">节拍</th><th class="sortable" data-sort="def">缺陷</th><th>状态</th></tr></thead>' +
      '<tbody id="st-body"></tbody></table></div>';

    root.innerHTML = html;
    renderTable(root);

    root.querySelectorAll('[data-line]').forEach(function (c) {
      c.addEventListener('click', function () { st.line = c.getAttribute('data-line'); window.AIWS_MODS.m02.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-type]').forEach(function (c) {
      c.addEventListener('click', function () { st.type = c.getAttribute('data-type'); window.AIWS_MODS.m02.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (st.sort === k) st.asc = !st.asc; else { st.sort = k; st.asc = true; }
        renderTable(root);
      });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      var rows = list().map(function (s) { return [s.id, s.name, s.type, s.param, E.live.params[s.id] || '', s.takt, s.def || 0, E.stState(s) === 'run' ? '正常' : '预警/异常']; });
      UI.exportCSV('工位清单.csv', ['工位', '名称', '类型', '参数', '实时值', '节拍', '缺陷', '状态'], rows);
      UI.toast('工位清单已导出');
    });

    E.on('param', function () { refreshVals(root); });
  });

  function renderTable(root) {
    var body = root.querySelector('#st-body');
    body.innerHTML = list().map(function (s) {
      var state = E.stState(s);
      var cls = state === 'err' ? 'red' : state === 'warn' ? 'amber' : 'green';
      var val = s.lcl > 0 ? (E.live.params[s.id] !== undefined ? E.live.params[s.id] + ' ' + s.unit : '—') : '—';
      return '<tr data-st="' + s.id + '"><td class="mono" style="color:var(--accent)">' + s.id + '</td>' +
        '<td>' + UI.esc(s.name) + '</td><td>' + UI.esc(s.type) + '</td><td class="sub">' + UI.esc(s.param) + '</td>' +
        '<td class="mono num" style="color:#dbeafe">' + val + '</td><td class="mono sub">' + (s.lcl > 0 ? s.lcl + '~' + s.ucl : '—') + '</td>' +
        '<td class="num">' + UI.esc(s.takt) + '</td><td class="num">' + (s.def || 0) + '</td>' +
        '<td><span class="badge ' + cls + '"><i class="dot"></i>' + (state === 'run' ? '正常' : state === 'warn' ? '预警' : '异常') + '</span></td></tr>';
    }).join('');
    body.querySelectorAll('[data-st]').forEach(function (row) {
      row.addEventListener('click', function () { openStation(row.getAttribute('data-st'), root); });
    });
  }

  function refreshVals(root) {
    var body = root.querySelector('#st-body');
    if (!body) return;
    D.STATIONS.forEach(function (s) {
      if (s.lcl <= 0) return;
      var cell = body.querySelector('tr[data-st="' + s.id + '"] td:nth-child(5)');
      if (cell) cell.textContent = E.live.params[s.id] + ' ' + s.unit;
      var stCell = body.querySelector('tr[data-st="' + s.id + '"] td:last-child .badge');
      var state = E.stState(s);
      if (stCell) stCell.setAttribute('class', 'badge ' + (state === 'run' ? 'green' : state === 'warn' ? 'amber' : 'red'));
      if (stCell) stCell.innerHTML = '<i class="dot"></i>' + (state === 'run' ? '正常' : state === 'warn' ? '预警' : '异常');
    });
  }

  function openStation(id, root) {
    var s = D.STATIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    st.sel = s.id;
    st.win[s.id] = [E.live.params[s.id] || ((s.lcl + s.ucl) / 2)];
    var evs = D.QC_EVENTS.filter(function (e) { return e.st === s.id; }).slice(0, 5);
    var body = '<div class="kv"><div class="kk">工位</div><div class="kv-v">' + UI.esc(s.name) + ' · ' + UI.esc(s.type) + '</div>' +
      '<div class="kk">检测手段</div><div class="kv-v">' + (s.vision ? 'AI 视觉全检' : s.robot ? '机器人 + 防错互锁' : '在线检测') + '</div>' +
      '<div class="kk">节拍 / 当班</div><div class="kv-v num">' + UI.esc(s.takt) + ' · ' + UI.fmtNum(E.live.todayOutput) + ' 件</div>' +
      '<div class="kk">规格限</div><div class="kv-v mono">' + (s.lcl > 0 ? s.lcl + ' ~ ' + s.ucl + ' ' + s.unit : '—') + '</div></div>';
    body += '<div class="sec-title">' + UI.esc(s.param) + ' · 实时曲线（滑动窗口）</div>';
    body += '<div style="background:#070b10;border:1px solid var(--line2);border-radius:9px;padding:8px"><svg id="st2-curve-svg" width="100%" height="150" viewBox="0 0 460 150"></svg></div>';
    body += '<div class="sec-title">本工位质检历史（近 5 条）</div>';
    if (!evs.length) body += UI.empty('本工位暂无质检记录');
    evs.forEach(function (e) {
      body += '<div class="issue-row" style="cursor:default"><span class="badge ' + (e.sev === '高' ? 'red' : e.sev === '中' ? 'amber' : 'blue') + '" style="flex:none">' + e.sev + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.item) + '</div><div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(e.id) + ' · ' + UI.relTime(e.time) + '</div></div>' +
        UI.statusBadge(e.status) + '</div>';
    });
    body += '</div>';
    var d = UI.drawer(s.name + ' · 工位实时下钻', body, '<button class="btn" data-f="c">关闭</button>', 560);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('.close-x').addEventListener('click', function () { st.sel = null; });
    drawCurve();
  }

  function drawCurve() {
    var svg = document.querySelector('#st2-curve-svg');
    if (!svg) return;
    var s = D.STATIONS.filter(function (x) { return x.id === st.sel; })[0];
    if (!s) return;
    var win = st.win[s.id];
    var W = 460, H = 150, pad = 16;
    var range = s.ucl - s.lcl || 1;
    var min = s.lcl - range * 0.4, max = s.ucl + range * 0.4;
    function px(i) { return pad + (W - pad * 2) * i / (win.length - 1 || 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / (max - min); }
    var g = '';
    g += '<line x1="' + pad + '" y1="' + py(s.ucl) + '" x2="' + (W - pad) + '" y2="' + py(s.ucl) + '" stroke="#f87171" stroke-dasharray="5 4" opacity=".7"/>';
    g += '<line x1="' + pad + '" y1="' + py(s.lcl) + '" x2="' + (W - pad) + '" y2="' + py(s.lcl) + '" stroke="#f87171" stroke-dasharray="5 4" opacity=".7"/>';
    g += '<polyline points="' + win.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="#93c5fd" stroke-width="1.6"/>';
    g += '<circle cx="' + px(win.length - 1) + '" cy="' + py(win[win.length - 1]) + '" r="3" fill="#93c5fd"/>';
    svg.innerHTML = g;
  }
})();
