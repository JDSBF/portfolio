/* 成均AI · FDE 质量前置平台 — M05 根因分析工作台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { sel: null, replay: { playing: false, idx: 0, timer: null }, sim: null };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  function task() {
    return D.ROOTS.filter(function (r) { return r.id === st.sel; })[0];
  }

  page('m05', function (root) {
    var queue = D.ROOTS.filter(function (r) { return r.steps.some(function (s) { return !s.done; }); });
    var t = task();

    var html = '<div class="page-head"><div><div class="page-title">根因分析工作台<span class="tag">ROOT CAUSE</span></div>' +
      '<div class="page-desc">四步法 · 5Why · 鱼骨图 · 事发参数回放 · 相似缺陷检索 · 联动整改与防错</div></div>' +
      '<div class="page-actions"><span class="badge amber"><i class="dot"></i>' + queue.length + ' 个任务待推进</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:300px 1fr">';
    /* 队列 */
    html += '<div class="session-list" style="height:calc(100vh - 190px)"><div style="padding:11px 13px;border-bottom:1px solid var(--line);font-size:11px;color:var(--text3);letter-spacing:1px">待分析队列（' + queue.length + '）</div>' +
      '<div style="flex:1;overflow-y:auto">';
    D.ROOTS.forEach(function (r) {
      var done = r.steps.filter(function (s) { return s.done; }).length;
      var isOpen = D.EVENTS.filter(function (e) { return e.id === r.evId; })[0];
      html += '<div class="session-item' + (st.sel === r.id ? ' on' : '') + '" data-tk="' + r.id + '">' +
        '<div class="t">' + UI.esc(r.evType) + '</div>' +
        '<div class="s">' + UI.esc(r.id) + ' · ' + (isOpen ? UI.esc(isOpen.stName) : r.st) + ' · 第 ' + Math.min(4, done + 1) + ' 步</div>' +
        '<div style="margin-top:6px"><div class="progress" style="height:4px"><i style="width:' + done * 25 + '%;background:#22d3ee"></i></div></div></div>';
    });
    if (!D.ROOTS.length) html += UI.empty('暂无根因任务');
    html += '</div></div>';

    /* 画布 */
    html += '<div>' + (t ? canvasHtml(t) : '<div class="card" style="height:calc(100vh - 190px);display:flex;align-items:center;justify-content:center">' + UI.empty('从左侧队列选择任务开始分析') + '</div>') + '</div>';
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-tk]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.sel = el.getAttribute('data-tk');
        st.replay.playing = false;
        window.FDE_MODS.m05.render(document.getElementById('content'));
      });
    });
    if (t) bindCanvas(root, t);
  });

  function canvasHtml(t) {
    var done = t.steps.filter(function (s) { return s.done; }).length;
    var ev = D.EVENTS.filter(function (e) { return e.id === t.evId; })[0];
    var replayKey = ev ? Object.keys(D.REPLAYS).filter(function (k) { return ev.st === k; })[0] : null;

    var html = '<div class="card" style="margin-bottom:12px"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
      '<span class="mono" style="color:#9fd8f5;font-weight:700">' + UI.esc(t.id) + '</span>' +
      '<span class="badge violet">' + UI.esc(t.evType) + '</span>' +
      (ev ? '<span class="badge blue">来源事件 ' + UI.esc(ev.id) + '</span>' : '') +
      '<span class="badge gray">时限 ' + UI.fmtDT(t.due) + '</span>' +
      '<span style="margin-left:auto;font-size:11px;color:var(--text3)">负责人 ' + UI.esc(t.owner) + ' · 指派 ' + UI.esc(t.assign) + '</span></div></div>';

    /* 四步法 */
    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 四步法分析</div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">';
    t.steps.forEach(function (s, i) {
      var cls = s.done ? 'done' : (i === done ? 'on' : 'todo');
      html += '<div class="d8-step ' + cls + '"><div class="dn">' + (i + 1) + '</div><div class="dt">' + UI.esc(s.name) + '</div></div>';
    });
    html += '</div>';
    var cur = t.steps[done];
    if (cur) {
      html += '<div class="label">第 ' + (done + 1) + ' 步 · ' + UI.esc(cur.name) + '（分析结论）</div>' +
        '<textarea class="input" id="step-text" rows="3" placeholder="记录本步分析结论…">' + UI.esc(cur.text) + '</textarea>' +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="btn primary" data-confirmstep="1">' + UI.icon('check', 13) + ' 确认本步</button>' +
        '<button class="btn" data-quotestep="1">' + UI.icon('link', 13) + ' 引用相似案例结论</button></div>';
    } else {
      html += '<div style="text-align:center;padding:14px"><span class="badge green">四步法已完成</span>' +
        '<div style="margin-top:10px"><button class="btn primary" data-prop="1">' + UI.icon('shield', 13) + ' 生成防错措施提案</button></div></div>';
    }
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr">';
    /* 5Why */
    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 5Why 记录器 <span class="more" data-addwhy="1">+ 添加一层</span></div><div id="why-list">';
    t.why.forEach(function (w, i) {
      html += '<div style="margin-bottom:9px"><div style="font-size:11.5px;color:var(--amber);margin-bottom:4px">第 ' + (i + 1) + ' 层 · ' + UI.esc(w.q) + '</div>' +
        '<div style="display:flex;gap:6px"><textarea class="input" rows="2" data-why="' + i + '">' + UI.esc(w.a) + '</textarea>' +
        '<button class="btn sm danger" data-delwhy="' + i + '" style="flex:none">删</button></div></div>';
    });
    html += '</div></div>';

    /* 鱼骨图 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 鱼骨图（点击分支编辑要因）</div>' +
      '<svg id="fish-svg" viewBox="0 0 560 300" width="100%"></svg>' +
      '<div id="fish-detail" style="font-size:11px;color:var(--text3);margin-top:6px">分支要因：点击分支查看与编辑</div></div>';
    html += '</div>';

    /* 回放器 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 事发参数回放' +
      (replayKey ? '<span class="badge blue" style="margin-left:8px">' + UI.esc(D.REPLAYS[replayKey].name) + ' · ' + UI.esc(replayKey) + '</span>' : '') + '</div>';
    if (replayKey) {
      html += '<div id="replay-box"><svg id="replay-svg" viewBox="0 0 680 180" width="100%" height="180"></svg>' +
        '<div class="replay-ctl">' +
        '<button class="btn sm" data-rplay="1">' + UI.icon('chev', 12) + ' 播放</button>' +
        '<button class="btn sm" data-rstop="1">' + UI.icon('x', 12) + ' 复位</button>' +
        '<div class="replay-bar" id="replay-bar"><i id="replay-fill" style="width:0%"></i></div>' +
        '<span class="num" id="replay-t" style="font-size:11px;color:var(--text3)">T-10min</span></div></div>';
    } else {
      html += '<div style="font-size:12px;color:var(--text3);padding:10px">该事件工位暂无回放数据（回放覆盖 A03 / A06 / B03 / C07 四个关键工位）</div>';
    }
    html += '</div>';

    /* 相似检索 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 相似缺陷检索' +
      '<span class="more" data-dosim="1">发起检索</span></div><div id="sim-box">';
    if (st.sim) {
      st.sim.forEach(function (s) {
        html += '<div class="sim-row" data-quote="' + s.id + '"><span class="sim-pct">' + s.pct + '%</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(s.type) + ' · ' + UI.esc(s.st) + '</div>' +
          '<div style="font-size:11px;color:var(--text3);margin-top:2px">根因：' + UI.esc(s.root) + ' · 处置：' + UI.esc(s.fix) + '</div></div>' +
          '<button class="btn sm" data-quote="' + s.id + '">引用</button></div>';
      });
    } else {
      html += '<div style="font-size:12px;color:var(--text3)">点击右上角"发起检索"，AI 将基于缺陷描述检索历史案例库并按相似度排序。</div>';
    }
    html += '</div></div>';

    return html;
  }

  function bindCanvas(root, t) {
    /* 四步法 */
    var cs = root.querySelector('[data-confirmstep]');
    if (cs) cs.addEventListener('click', function () {
      var done = t.steps.filter(function (s) { return s.done; }).length;
      t.steps[done].done = 1;
      t.steps[done].text = root.querySelector('#step-text').value.trim() || '已确认（详见记录）';
      window.FDE_LOG('根因', '确认四步法第 ' + (done + 1) + ' 步', t.id);
      UI.toast('第 ' + (done + 1) + ' 步已确认' + (done === 3 ? '，四步法完成' : ''));
      window.FDE_MODS.m05.render(document.getElementById('content'));
    });
    var qs = root.querySelector('[data-quotestep]');
    if (qs) qs.addEventListener('click', function () {
      var sim = D.KB.slice(0, 1)[0];
      var done = t.steps.filter(function (s) { return s.done; }).length;
      t.steps[done].text = '引用历史案例 ' + sim.id + '：' + sim.root + '（相似度 89%）';
      root.querySelector('#step-text').value = t.steps[done].text;
      UI.toast('已引用历史案例结论，可修改后确认');
    });
    var prop = root.querySelector('[data-prop]');
    if (prop) prop.addEventListener('click', function () {
      D.POKAYOKES.unshift({
        id: 'PK-' + (230 + D.POKAYOKES.length), name: '「' + t.evType + '」防再发措施（提案）',
        st: t.st, type: '程序互锁', status: '提案', intercept: 0, owner: t.owner, since: Date.now(), trial: null
      });
      window.FDE_LOG('防错', '生成防错措施提案', 'PK-' + (229 + D.POKAYOKES.length));
      UI.toast('防错措施提案已推送至措施库，等待审批');
      window.FDE_REFRESH_BADGES();
    });

    /* 5Why */
    root.querySelectorAll('[data-why]').forEach(function (ta) {
      ta.addEventListener('input', function () {
        t.why[parseInt(ta.getAttribute('data-why'), 10)].a = ta.value;
      });
    });
    root.querySelectorAll('[data-delwhy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-delwhy'), 10);
        if (t.why.length <= 1) { UI.toast('至少保留一层', 'warn'); return; }
        t.why.splice(i, 1);
        window.FDE_MODS.m05.render(document.getElementById('content'));
      });
    });
    var aw = root.querySelector('[data-addwhy]');
    if (aw) aw.addEventListener('click', function () {
      t.why.push({ q: '为什么第 ' + (t.why.length + 1) + ' 层原因未被管控？', a: '' });
      window.FDE_MODS.m05.render(document.getElementById('content'));
    });

    /* 鱼骨图 */
    drawFish(root, t);
    root.querySelectorAll('[data-branch]').forEach(function (g) {
      g.addEventListener('click', function () {
        var br = g.getAttribute('data-branch');
        var detail = root.querySelector('#fish-detail');
        detail.innerHTML = '<div class="label">' + UI.esc(br) + ' 分支要因（逗号分隔，可编辑）</div>' +
          '<textarea class="input" rows="2" data-branch-text="' + UI.esc(br) + '">' + UI.esc((t.fish || {})[br] || '') + '</textarea>' +
          '<button class="btn sm" style="margin-top:6px" data-branch-save="' + UI.esc(br) + '">' + UI.icon('check', 12) + ' 保存</button>';
        detail.querySelector('[data-branch-save]').addEventListener('click', function () {
          t.fish = t.fish || {};
          t.fish[br] = detail.querySelector('[data-branch-text]').value;
          window.FDE_LOG('根因', '编辑鱼骨图分支', t.id + ' · ' + br);
          UI.toast('分支要因已保存');
          window.FDE_MODS.m05.render(document.getElementById('content'));
        });
      });
    });

    /* 回放器 */
    var ev = D.EVENTS.filter(function (e) { return e.id === t.evId; })[0];
    var replayKey = ev ? Object.keys(D.REPLAYS).filter(function (k) { return ev.st === k; })[0] : null;
    if (replayKey) {
      var R = D.REPLAYS[replayKey];
      st.replay.idx = st.replay.idx || 0;
      drawReplay(root, R);
      var pb = root.querySelector('[data-rplay]');
      var ps = root.querySelector('[data-rstop]');
      if (pb) pb.addEventListener('click', function () {
        if (st.replay.playing) return;
        st.replay.playing = true;
        pb.textContent = '播放中';
        st.replay.timer = setInterval(function () {
          st.replay.idx = Math.min(R.pts.length - 1, st.replay.idx + 3);
          drawReplay(root, R);
          if (st.replay.idx >= R.pts.length - 1) {
            clearInterval(st.replay.timer);
            st.replay.playing = false;
            pb.textContent = '播放';
          }
        }, 90);
      });
      if (ps) ps.addEventListener('click', function () {
        clearInterval(st.replay.timer);
        st.replay.playing = false;
        st.replay.idx = 0;
        pb.textContent = '播放';
        drawReplay(root, R);
      });
      var bar = root.querySelector('#replay-bar');
      if (bar) bar.addEventListener('click', function (e) {
        var rect = bar.getBoundingClientRect();
        st.replay.idx = Math.round((e.clientX - rect.left) / rect.width * (R.pts.length - 1));
        drawReplay(root, R);
      });
    }

    /* 相似检索 */
    var dosim = root.querySelector('[data-dosim]');
    if (dosim) dosim.addEventListener('click', function () {
      st.sim = D.KB.slice(0, 4).map(function (k, i) {
        return { id: k.id, type: k.type, st: k.st, root: k.root, fix: k.fix, pct: 96 - i * 5 };
      });
      window.FDE_LOG('根因', '发起相似缺陷检索', t.id);
      UI.toast('检索完成，返回 4 例相似案例');
      window.FDE_MODS.m05.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-quote]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = D.KB.filter(function (x) { return x.id === b.getAttribute('data-quote'); })[0];
        var done = t.steps.filter(function (s) { return s.done; }).length;
        if (done < 4) {
          t.steps[done].text = '引用历史案例 ' + k.id + '：' + k.root + '；处置建议：' + k.fix;
          UI.toast('已引用到第 ' + (done + 1) + ' 步');
          window.FDE_MODS.m05.render(document.getElementById('content'));
        } else {
          UI.toast('四步法已完成，可直接生成防错措施提案', 'warn');
        }
      });
    });
  }

  /* ---------- 鱼骨图 ---------- */
  function drawFish(root, t) {
    var svg = root.querySelector('#fish-svg');
    if (!svg) return;
    var branches = ['人员', '机器', '材料', '方法', '环境', '测量'];
    var g = '';
    g += '<line x1="40" y1="150" x2="520" y2="150" stroke="#8fa5b8" stroke-width="3"/>';
    g += '<polygon points="520,150 536,142 536,158" fill="#f5b03c"/>';
    g += '<text x="500" y="136" font-size="11" fill="#f5b03c" font-weight="700">缺陷</text>';
    var xs = [90, 170, 250, 330, 410, 490];
    branches.forEach(function (b, i) {
      var up = i % 2 === 0;
      var x = xs[i];
      var y1 = up ? 150 : 150;
      var y2 = up ? 60 : 240;
      g += '<line x1="' + x + '" y1="150" x2="' + (x + 30) + '" y2="' + y2 + '" stroke="#3b4c5e" stroke-width="1.6"/>';
      var has = (t.fish || {})[b];
      g += '<g class="fish-branch" data-branch="' + UI.esc(b) + '" transform="translate(' + (x + 28) + ',' + (up ? y2 - 8 : y2 + 8) + ')">' +
        '<rect x="-6" y="-12" width="' + (b.length * 14 + 12) + '" height="24" rx="6" fill="' + (has ? 'rgba(34,211,238,.12)' : 'rgba(255,255,255,.03)') + '" stroke="' + (has ? '#22d3ee' : '#263747') + '" stroke-width="1.2"/>' +
        '<text y="4" text-anchor="middle">' + b + (has ? ' ✓' : '') + '</text></g>';
    });
    svg.innerHTML = g;
  }

  /* ---------- 回放 ---------- */
  function drawReplay(root, R) {
    var svg = root.querySelector('#replay-svg');
    if (!svg) return;
    var idx = st.replay.idx;
    var pts = R.pts.slice(0, idx + 1);
    var W = 680, H = 180, pad = 22;
    var range = R.ucl - R.lcl;
    var min = R.lcl - range * 0.5, max = R.ucl + range * 0.5;
    function px(i) { return pad + (W - pad * 2) * i / (R.pts.length - 1); }
    function py(v) { return H - 20 - (H - 40) * (v - min) / (max - min); }
    var g = '';
    [R.ucl, R.lcl].forEach(function (l) {
      g += '<line x1="' + pad + '" y1="' + py(l) + '" x2="' + (W - pad) + '" y2="' + py(l) + '" stroke="#f87171" stroke-dasharray="6 5" opacity=".65"/>';
    });
    if (idx >= R.eventAt) {
      g += '<line x1="' + px(R.eventAt) + '" y1="12" x2="' + px(R.eventAt) + '" y2="' + (H - 14) + '" stroke="#f87171" stroke-width="1.4" stroke-dasharray="3 3"/>';
      g += '<text x="' + (px(R.eventAt) + 5) + '" y="16" font-size="10" fill="#f87171">事发点</text>';
    }
    var linePts = pts.map(function (v, i) { return px(i) + ',' + py(v); });
    if (linePts.length > 1) g += '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="#22d3ee" stroke-width="1.5"/>';
    if (pts.length) g += '<circle cx="' + px(pts.length - 1) + '" cy="' + py(pts[pts.length - 1]) + '" r="3.4" fill="#22d3ee"/>';
    svg.innerHTML = g;
    var fill = root.querySelector('#replay-fill');
    if (fill) fill.style.width = Math.round(idx / (R.pts.length - 1) * 100) + '%';
    var tl = root.querySelector('#replay-t');
    if (tl) {
      var minOff = Math.round((idx - R.pts.length / 2) / 12);
      tl.textContent = 'T' + (minOff >= 0 ? '+' : '') + minOff + 'min';
    }
  }
})();
