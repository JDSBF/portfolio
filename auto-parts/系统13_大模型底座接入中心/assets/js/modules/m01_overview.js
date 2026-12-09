/* 成均AI · 大模型底座接入中心 — M01 接入总览 */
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

  page('m01', function (root) {
    var active = D.BASES.filter(function (b) { return b.status !== '维护'; }).length;
    var cover = D.MATRIX.filter(function (c) { return c.on; }).length;
    var html = '<div class="page-head"><div><div class="page-title">接入总览<span class="tag">GATEWAY</span></div>' +
      '<div class="page-desc">底座接入 · 场景覆盖 · 月度消耗 · 预算 · 实时流量</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>实时引擎运行中</span>' +
      '<button class="btn" data-go="m05">' + UI.icon('cal', 13) + ' 成本详情</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">已接入底座</div><div class="v">' + active + ' <small>/ ' + D.BASES.length + '</small></div><div class="d">在线 ' + active + ' · 维护 ' + (D.BASES.length - active) + '</div></div>' +
      '<div class="kpi"><div class="k">场景覆盖（矩阵启用）</div><div class="v">' + cover + ' <small>/ ' + D.MATRIX.length + '</small></div><div class="d">10 类场景 × 6 底座</div></div>' +
      '<div class="kpi"><div class="k">累计 Token 消耗</div><div class="v live-num" id="k-tokens">' + UI.fmtNum(E.live.totalTokens) + '</div><div class="d">今日调用 <span id="k-calls">' + UI.fmtNum(E.live.todayCalls) + '</span> 次</div></div>' +
      '<div class="kpi"><div class="k">年度预算进度</div><div class="v">' + D.BUDGET.progress + '%</div><div class="d">已用 ' + D.BUDGET.used + ' / ' + D.BUDGET.year + ' 万元</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 底座健康一览' +
      ['ALL', '在用', '灰度', '维护'].map(function (f) {
        return '<span class="filter-chip ' + (st.filter === f ? 'on' : '') + '" style="margin-left:6px" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</span>';
      }).join('') + '</div>';
    html += '<div id="overview-bases" class="grid" style="grid-template-columns:repeat(2,1fr)"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 路由日志流 <span class="more" data-go="m04">查看全部</span></div>' +
      '<div id="ov-stream" style="max-height:320px;overflow-y:auto"></div></div>';
    html += '</div>';
    root.innerHTML = html;

    renderBases(root);
    renderStream(root);

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.filter = c.getAttribute('data-f');
        renderBases(root);
      });
    });

    /* 实时订阅 */
    E.on('consume', function () {
      var tk = root.querySelector('#k-tokens');
      var cl = root.querySelector('#k-calls');
      if (tk) { tk.textContent = UI.fmtNum(E.live.totalTokens); tk.classList.remove('tick'); void tk.offsetWidth; tk.classList.add('tick'); }
      if (cl) cl.textContent = UI.fmtNum(E.live.todayCalls);
    });
    E.on('route', function () { renderStream(root); });
    E.on('perf', function () { renderBases(root); });
  });

  function renderBases(root) {
    var box = root.querySelector('#overview-bases');
    if (!box) return;
    var list = D.BASES.filter(function (b) { return st.filter === 'ALL' || b.status === st.filter; });
    box.innerHTML = list.map(function (b) {
      var pct = b.status === '维护' ? 0 : Math.min(100, Math.round(b.latencyP95 / 6));
      return '<div class="base-card" data-b="' + b.id + '" style="cursor:pointer">' +
        '<div class="bc-top"><div class="bc-ico">' + UI.icon('boxes', 16) + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(b.name) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(b.model) + ' · ' + UI.esc(b.ver) + '</div></div>' +
        UI.statusBadge(b.status) + (b.role !== '无' ? '<span class="badge ' + (b.role === '主' ? 'blue' : 'violet') + '">' + b.role + '</span>' : '') + '</div>' +
        '<div class="gauge-strip"><span class="gk">P95 延迟</span><span class="gbar"><i style="width:' + pct + '%"></i></span><span class="gv">' + (b.status === '维护' ? '—' : b.latencyP95 + 'ms') + '</span></div>' +
        '<div class="bc-meta">' +
        '<span class="mini-stat">P50<b>' + (b.status === '维护' ? '—' : b.latencyP50 + 'ms') + '</b></span>' +
        '<span class="mini-stat">成功率<b>' + b.success + '%</b></span>' +
        '<span class="mini-stat">成本<b>¥' + b.cost1k + '/1k</b></span>' +
        '<span class="mini-stat">日 Token<b>' + (b.tokens ? UI.fmtNum(b.tokens) : '—') + '</b></span></div></div>';
    }).join('');
    box.querySelectorAll('[data-b]').forEach(function (el) {
      el.addEventListener('click', function () { openBase(el.getAttribute('data-b')); });
    });
  }

  function openBase(id) {
    var b = D.BASES.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var body = '<div class="kv"><div class="kk">底座</div><div class="kv-v">' + UI.esc(b.name) + '（' + UI.esc(b.id) + '）</div>' +
      '<div class="kk">模型 / 版本</div><div class="kv-v mono">' + UI.esc(b.model) + ' · ' + UI.esc(b.ver) + '</div>' +
      '<div class="kk">供应商 / 节点</div><div class="kv-v">' + UI.esc(b.vendor) + ' · ' + UI.esc(b.region) + '</div>' +
      '<div class="kk">主备角色</div><div class="kv-v">' + UI.esc(b.role) + '</div>' +
      '<div class="kk">上线时间</div><div class="kv-v">' + UI.relTime(b.since) + '</div></div>';
    body += '<div class="sec-title">近 12 时段 Token 趋势</div>';
    body += UI.sparkline(b.trend, 460, 90, '#60a5fa');
    body += '<div class="sec-title">运行指标</div>';
    body += '<div class="metric-row"><span class="mk">P50 延迟</span><span class="mbar"><i style="width:' + Math.min(100, b.latencyP50 / 5) + '%;background:#60a5fa"></i></span><span class="mv">' + (b.status === '维护' ? '—' : b.latencyP50 + 'ms') + '</span></div>';
    body += '<div class="metric-row"><span class="mk">P95 延迟</span><span class="mbar"><i style="width:' + Math.min(100, b.latencyP95 / 6) + '%;background:#7dd3fc"></i></span><span class="mv">' + (b.status === '维护' ? '—' : b.latencyP95 + 'ms') + '</span></div>';
    body += '<div class="metric-row"><span class="mk">成功率</span><span class="mbar"><i style="width:' + b.success + '%;background:#34d399"></i></span><span class="mv">' + b.success + '%</span></div>';
    UI.drawer(b.name + ' · 底座详情', body, '<button class="btn" data-f="c">关闭</button>', 540).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function renderStream(root) {
    var box = root.querySelector('#ov-stream');
    if (!box) return;
    var list = D.ROUTES.slice(0, 12);
    box.innerHTML = list.map(function (r, i) {
      return '<div class="route-row' + (r.fresh ? ' new' : '') + '" data-go="m04" style="cursor:pointer">' +
        '<span class="r-id">' + UI.esc(r.id) + '</span>' +
        '<span class="r-flow">' + UI.esc(r.from) + ' <span class="arr">→</span> ' + UI.esc(r.to) + '</span>' +
        '<span class="r-why">' + UI.esc(r.reason) + ' · ' + UI.esc(r.sceneName) + '</span>' +
        '<span class="mono" style="font-size:10px;color:var(--text3)">' + UI.relTime(r.time) + '</span>' +
        (r.status === '成功' ? '<span class="badge green">成功</span>' : r.status === '降级' ? '<span class="badge amber">降级</span>' : '<span class="badge red">失败</span>') + '</div>';
    }).join('');
    box.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
  }
})();
