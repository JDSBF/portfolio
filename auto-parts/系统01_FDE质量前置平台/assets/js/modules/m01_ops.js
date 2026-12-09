/* 成均AI · FDE 质量前置平台 — M01 实时作战台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { line: 'ALL', win: {}, sel: null, popTimer: null };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  function lines() {
    if (st.line === 'ALL') return ['A', 'B', 'C'];
    return [st.line];
  }
  function stations() {
    var ls = lines();
    return D.STATIONS.filter(function (s) { return ls.indexOf(s.line) >= 0; });
  }
  function stState(s) {
    var open = D.EVENTS.filter(function (e) { return e.st === s.id && e.status !== '已闭环'; });
    if (open.length) return 'err';
    if (s.lcl > 0) {
      var v = E.live.params[s.id];
      if (v === undefined) return 'run';
      var range = s.ucl - s.lcl;
      if (v > s.ucl || v < s.lcl) return 'warn';
      if (v > s.ucl - range * 0.2 || v < s.lcl + range * 0.2) return 'warn';
    }
    return 'run';
  }

  page('m01', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">实时作战台<span class="tag">LIVE OPS</span></div>' +
      '<div class="page-desc">全厂 30 工位实时监测 · 参数秒级刷新 · 缺陷自动弹窗 · FDE 现场响应</div></div>' +
      '<div class="page-actions">' +
      ['ALL', 'A', 'B', 'C'].map(function (l) {
        return '<button class="filter-chip ' + (st.line === l ? 'on' : '') + '" data-line="' + l + '">' + (l === 'ALL' ? '全厂' : l + ' 线') + '</button>';
      }).join('') +
      '<span class="badge green" style="margin-left:8px"><i class="dot"></i>实时引擎运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">0km 投诉率（近 12 月）</div><div class="v">0.6 <small>ppm</small></div><div class="d"><span class="up">▼ 0.2ppm</span> 目标 1.0</div></div>' +
      '<div class="kpi"><div class="k">市场投诉率</div><div class="v">2.1 <small>ppm</small></div><div class="d">目标 2.5</div></div>' +
      '<div class="kpi"><div class="k">今日缺陷拦截</div><div class="v" id="k-intercept">' + E.live.todayIntercept + '</div><div class="d">AI 视觉 + 防错装置</div></div>' +
      '<div class="kpi"><div class="k">视觉检出率</div><div class="v">99.2%</div><div class="d">改造前 85% · 今日检 ' + UI.fmtNum(E.live.visionCount) + ' 件</div></div></div>';

    html += '<div id="ops-grid">';
    /* 产线全景 */
    html += '<div class="line-panel"><div class="card-title">' + UI.icon('scan', 14) + ' 产线全景 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击工位下钻 · 数值实时刷新）</span></div>' +
      '<svg id="ops-svg" class="station-svg" viewBox="0 0 920 330"></svg></div>';

    /* 右侧：SLA 秒表 + 事件流 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 处置中事件（SLA 秒表）</div>' +
      '<div id="sla-list" style="max-height:190px;overflow-y:auto"></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('warn', 14) + ' 实时事件流</div>' +
      '<div id="live-stream" style="max-height:230px;overflow-y:auto"></div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    /* 工位参数本地窗口 */
    D.STATIONS.forEach(function (s) {
      if (s.lcl > 0) st.win[s.id] = [E.live.params[s.id]];
    });

    drawOps(root);
    renderSla(root);
    renderStream(root);

    root.querySelectorAll('[data-line]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.line = c.getAttribute('data-line');
        window.FDE_MODS.m01.render(document.getElementById('content'));
      });
    });

    /* 订阅：参数 → 更新 SVG 数值 + 状态 */
    E.on('param', function () {
      if (st.sel) { drawReplayCurve(root); return; }
      var svg = root.querySelector('#ops-svg');
      if (!svg) return;
      stations().forEach(function (s) {
        var vEl = svg.querySelector('.st-val[data-p="' + s.id + '"]');
        var box = svg.querySelector('.st-box[data-b="' + s.id + '"]');
        if (vEl && s.lcl > 0) {
          var v = E.live.params[s.id];
          vEl.textContent = v + ' ' + s.unit;
          var stt = stState(s);
          box.setAttribute('class', 'st-box' + (stt === 'err' ? ' err pulse-err' : stt === 'warn' ? ' warn pulse-warn' : ''));
        }
      });
    });
    E.on('counts', function () {
      var k = root.querySelector('#k-intercept');
      if (k) k.textContent = E.live.todayIntercept;
    });
    E.on('defect', function (ev) {
      popDefect(ev);
      renderStream(root);
      renderSla(root);
    });
    E.on('sec', function () { renderSla(root); });
    E.on('events', function () { renderStream(root); });
  });

  /* ---------- 产线 SVG ---------- */
  function drawOps(root) {
    var svg = root.querySelector('#ops-svg');
    var g = '';
    var yBase = 24;
    lines().forEach(function (ln, li) {
      var sts = stations().filter(function (s) { return s.line === ln; });
      var rowH = 92;
      var y = yBase + li * rowH;
      g += '<text x="14" y="' + (y + 30) + '" font-size="12" fill="#8fa0b0" font-weight="700">' + ln + ' 线 · ' + ['电子水泵总成', '制动片套装', '发电机再制造'][['A', 'B', 'C'].indexOf(ln)] + '</text>';
      sts.forEach(function (s, i) {
        var per = 12;
        var bw = Math.min(64, (900 - 30) / per - 8);
        var x = 26 + i * (bw + 9);
        var state = stState(s);
        var cls = state === 'err' ? ' err pulse-err' : state === 'warn' ? ' warn pulse-warn' : '';
        g += '<g class="st-g" data-st="' + s.id + '" transform="translate(' + x + ',' + (y + 36) + ')">' +
          '<rect class="st-box' + cls + '" data-b="' + s.id + '" x="0" y="0" width="' + bw + '" height="44"/>' +
          '<text x="4" y="12" font-size="9" fill="#8fa0b0" class="st-label">' + s.id + '</text>' +
          '<text x="4" y="25" font-size="9" fill="#d9e3ec" class="st-label">' + UI.esc(s.name.replace(/^ST-\d+ /, '').slice(0, 6)) + '</text>' +
          (s.lcl > 0
            ? '<text class="st-val" data-p="' + s.id + '" x="4" y="39" >' + (E.live.params[s.id] || '—') + '</text>'
            : '<text x="4" y="39" font-size="9" fill="#5f7284">' + UI.esc(s.takt) + '</text>') +
          (s.pk ? '<circle cx="' + (bw - 6) + '" cy="6" r="3" fill="#34d399"><title>防错生效</title></circle>' : '') +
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
    var evs = D.EVENTS.filter(function (e) { return e.st === s.id; }).slice(0, 6);
    var body = '<div class="kv"><div class="kk">工位</div><div class="kv-v">' + UI.esc(s.name) + ' · ' + UI.esc(s.detect) + '</div>' +
      '<div class="kk">节拍 / 当班</div><div class="kv-v num">' + UI.esc(s.takt) + ' · ' + (E.live.todayOutput ? UI.fmtNum(E.live.todayOutput) : '—') + ' 件</div>' +
      '<div class="kk">规格限</div><div class="kv-v mono">' + s.lcl + ' ~ ' + s.ucl + ' ' + s.unit + '</div>' +
      '<div class="kk">防错状态</div><div class="kv-v">' + (s.pk ? '<span class="badge green">防错生效</span>' : '<span class="badge gray">未配置防错</span>') + '</div></div>';
    body += '<div class="sec-title">' + UI.esc(s.param) + ' · 实时曲线（滑动窗口）</div>';
    body += '<div id="st-curve" style="background:#070b10;border:1px solid var(--line2);border-radius:9px;padding:8px"><svg id="st-curve-svg" width="100%" height="150" viewBox="0 0 460 150"></svg></div>';
    body += '<div class="sec-title">本工位缺陷历史（近 6 条）</div><div style="max-height:170px;overflow-y:auto">';
    if (!evs.length) body += UI.empty('本工位暂无缺陷记录');
    evs.forEach(function (e) {
      body += '<div class="issue-row" style="cursor:default"><span class="badge ' + (e.sev === '高' ? 'red' : e.sev === '中' ? 'amber' : 'blue') + '" style="flex:none">' + e.sev + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.type) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(e.id) + ' · ' + UI.esc(e.batch) + ' · ' + UI.relTime(e.time) + '</div></div>' +
        UI.statusBadge(e.status) + '</div>';
    });
    body += '</div>';
    var d = UI.drawer(s.name + ' · 工位实时下钻', body, '<button class="btn" data-f="c">关闭</button>', 560);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.addEventListener('click', function (e) {
      if (e.target.closest('.drawer-head .close-x')) return;
    });
    /* 关闭抽屉时恢复 */
    var onClose = function () { st.sel = null; };
    d.querySelector('.close-x').addEventListener('click', onClose);
    drawReplayCurve(root);
  }

  function drawReplayCurve(root) {
    var svg = document.querySelector('#st-curve-svg');
    if (!svg) return;
    var s = D.STATIONS.filter(function (x) { return x.id === st.sel; })[0];
    if (!s) return;
    var win = st.win[s.id] || [E.live.params[s.id]];
    var W = 460, H = 150, pad = 18;
    var range = s.ucl - s.lcl || 1;
    var min = s.lcl - range * 0.4, max = s.ucl + range * 0.4;
    function px(i) { return pad + (W - pad * 2) * i / (win.length - 1 || 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / (max - min); }
    var g = '';
    g += '<line x1="' + pad + '" y1="' + py(s.ucl) + '" x2="' + (W - pad) + '" y2="' + py(s.ucl) + '" stroke="#f87171" stroke-dasharray="5 4" opacity=".7"/>';
    g += '<line x1="' + pad + '" y1="' + py(s.lcl) + '" x2="' + (W - pad) + '" y2="' + py(s.lcl) + '" stroke="#f87171" stroke-dasharray="5 4" opacity=".7"/>';
    var pts = win.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#22d3ee" stroke-width="1.6"/>';
    var last = win[win.length - 1];
    g += '<circle cx="' + px(win.length - 1) + '" cy="' + py(last) + '" r="3" fill="#22d3ee"/>';
    svg.innerHTML = g;
  }

  /* ---------- SLA 秒表 ---------- */
  function renderSla(root) {
    var box = root.querySelector('#sla-list');
    if (!box) return;
    var open = D.EVENTS.filter(function (e) { return e.status !== '已闭环' && e.status !== '新发生'; }).slice(0, 6);
    if (!open.length) { box.innerHTML = UI.empty('当前无处置中事件'); return; }
    box.innerHTML = open.map(function (e) {
      var left = E.slaLeft(e);
      var cls = left === 0 ? 'sw-err' : left < 300 ? 'sw-warn' : 'sw-ok';
      var mm = Math.floor(left / 60), ss = left % 60;
      return '<div class="issue-row" data-ev="' + e.id + '" style="cursor:pointer">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.type) + ' <span class="sub">· ' + UI.esc(e.stName) + '</span></div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(e.id) + ' · ' + UI.esc(e.owner) + '</div></div>' +
        '<div style="flex:none;text-align:right"><div class="stopwatch ' + cls + '">' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0') + '</div>' +
        UI.statusBadge(e.status) + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-ev]').forEach(function (row) {
      row.addEventListener('click', function () { location.hash = '#/m04'; });
    });
  }

  /* ---------- 实时事件流 ---------- */
  function renderStream(root) {
    var box = root.querySelector('#live-stream');
    if (!box) return;
    var evs = D.EVENTS.slice(0, 10);
    box.innerHTML = evs.map(function (e, i) {
      var isNew = e.status === '新发生';
      return '<div class="issue-row' + (i === 0 ? '' : '') + '" style="cursor:pointer' + (isNew ? ';background:rgba(248,113,113,.06)' : '') + '" data-ev="' + e.id + '">' +
        '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(e.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.type) + (isNew ? ' <span class="badge red">NEW</span>' : '') + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(e.stName) + ' · ' + UI.esc(e.detect) + '</div></div>' +
        UI.statusBadge(e.status) + '</div>';
    }).join('');
    box.querySelectorAll('[data-ev]').forEach(function (row) {
      row.addEventListener('click', function () { location.hash = '#/m04'; });
    });
  }

  /* ---------- 缺陷弹窗 ---------- */
  function popDefect(ev) {
    var host = document.getElementById('def-pop-root');
    host.innerHTML = '';
    var pop = document.createElement('div');
    pop.id = 'def-pop';
    pop.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">' +
      '<span class="badge red" style="flex:none">' + ev.sev + '</span>' +
      '<b style="flex:1;font-size:13px">新缺陷 · ' + UI.esc(ev.type) + '</b>' +
      '<button class="close-x" id="dp-x">' + UI.icon('x', 15) + '</button></div>' +
      '<div class="dp-body">' +
      '<div style="font-size:12px;color:var(--text2)">' + UI.esc(ev.stName) + ' · 批次 ' + UI.esc(ev.batch) + ' · ' + UI.esc(ev.detect) + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
      '<button class="btn sm primary" id="dp-go">' + UI.icon('check', 12) + ' 开始响应</button>' +
      '<button class="btn sm" id="dp-later">稍后处理</button></div></div>' +
      '<div class="dp-mini"><span class="badge red">' + ev.sev + '</span> <b style="font-size:12px">' + UI.esc(ev.type) + '</b> · 点击展开</div>';
    host.appendChild(pop);
    var minified = false;
    var timer = setTimeout(function () {
      if (!minified) {
        pop.classList.add('mini');
        minified = true;
      }
    }, 8000);
    pop.querySelector('#dp-x').addEventListener('click', function () { host.innerHTML = ''; clearTimeout(timer); });
    pop.querySelector('#dp-later').addEventListener('click', function () { host.innerHTML = ''; clearTimeout(timer); });
    pop.querySelector('#dp-go').addEventListener('click', function () {
      clearTimeout(timer);
      ev.status = '响应中';
      ev.owner = D.PEOPLE[0];
      ev.timeline.push({ k: '响应', by: D.PEOPLE[0], at: Date.now() });
      window.FDE_LOG('事件台', '标记事件开始响应', ev.id);
      host.innerHTML = '';
      UI.toast(ev.id + ' 已响应，SLA 计时中');
      window.FDE_REFRESH_BADGES();
      var content = document.getElementById('content');
      var cur = location.hash.replace('#/', '');
      if (cur === 'm01') window.FDE_MODS.m01.render(content);
      if (cur === 'm04') window.FDE_MODS.m04.render(content);
    });
    pop.addEventListener('click', function () {
      if (pop.classList.contains('mini')) {
        pop.classList.remove('mini');
        minified = false;
        clearTimeout(timer);
      }
    });
  }
})();
