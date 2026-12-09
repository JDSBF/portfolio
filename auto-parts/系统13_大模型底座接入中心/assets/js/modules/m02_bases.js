/* 成均AI · 大模型底座接入中心 — M02 底座管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;
  var E = window.LLM_ENGINE;

  var st = { filter: 'ALL', sort: 'latency' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">底座管理<span class="tag">MODELS</span></div>' +
      '<div class="page-desc">6 个底座接入 · 版本 / 状态 / 延迟 / 成本 / Token 趋势 / 主备标签</div></div>' +
      '<div class="page-actions">' +
      ['ALL', '在用', '灰度', '维护'].map(function (f) {
        return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</button>';
      }).join('') +
      '<select class="select" id="b-sort" style="width:130px">' +
      '<option value="latency"' + (st.sort === 'latency' ? ' selected' : '') + '>按 P95 延迟</option>' +
      '<option value="cost"' + (st.sort === 'cost' ? ' selected' : '') + '>按单位成本</option>' +
      '<option value="token"' + (st.sort === 'token' ? ' selected' : '') + '>按 Token 消耗</option></select></div></div>';

    html += '<div id="bases-grid" class="grid" style="grid-template-columns:repeat(3,1fr)"></div>';
    root.innerHTML = html;

    renderGrid(root);

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.filter = c.getAttribute('data-f');
        renderGrid(root);
      });
    });
    root.querySelector('#b-sort').addEventListener('change', function (e) {
      st.sort = e.target.value;
      renderGrid(root);
    });
    E.on('perf', function () { renderGrid(root); });
  });

  function list() {
    var arr = D.BASES.filter(function (b) { return st.filter === 'ALL' || b.status === st.filter; });
    arr = arr.slice().sort(function (a, b) {
      if (st.sort === 'cost') return a.cost1k - b.cost1k;
      if (st.sort === 'token') return b.tokens - a.tokens;
      return (a.latencyP95 || 9999) - (b.latencyP95 || 9999);
    });
    return arr;
  }

  function renderGrid(root) {
    var box = root.querySelector('#bases-grid');
    if (!box) return;
    box.innerHTML = list().map(function (b) {
      return '<div class="base-card" data-b="' + b.id + '" style="cursor:pointer">' +
        '<div class="bc-top"><div class="bc-ico">' + UI.icon('boxes', 16) + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:13.5px;font-weight:600">' + UI.esc(b.name) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(b.id) + ' · ' + UI.esc(b.model) + ' ' + UI.esc(b.ver) + '</div></div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:9px">' +
        UI.statusBadge(b.status) +
        (b.role !== '无' ? '<span class="badge ' + (b.role === '主' ? 'blue' : 'violet') + '">' + b.role + '基座</span>' : '<span class="badge gray">未设主备</span>') +
        '<span class="badge gray">' + UI.esc(b.region) + '</span></div>' +
        '<div class="bc-trend">' + UI.sparkline(b.trend, 100, 30, '#60a5fa') + '</div>' +
        '<div class="bc-meta">' +
        '<span class="mini-stat">P50<b>' + (b.status === '维护' ? '—' : b.latencyP50 + 'ms') + '</b></span>' +
        '<span class="mini-stat">P95<b>' + (b.status === '维护' ? '—' : b.latencyP95 + 'ms') + '</b></span>' +
        '<span class="mini-stat">成本<b>¥' + b.cost1k + '</b></span>' +
        '<span class="mini-stat">成功率<b>' + b.success + '%</b></span></div></div>';
    }).join('');
    box.querySelectorAll('[data-b]').forEach(function (el) {
      el.addEventListener('click', function () { openBase(el.getAttribute('data-b'), root); });
    });
  }

  function openBase(id, root) {
    var b = D.BASES.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var body = '<div class="kv"><div class="kk">底座编号</div><div class="kv-v mono">' + UI.esc(b.id) + '</div>' +
      '<div class="kk">模型 / 版本</div><div class="kv-v mono">' + UI.esc(b.model) + ' · ' + UI.esc(b.ver) + '</div>' +
      '<div class="kk">供应商</div><div class="kv-v">' + UI.esc(b.vendor) + '</div>' +
      '<div class="kk">部署节点</div><div class="kv-v">' + UI.esc(b.region) + '</div>' +
      '<div class="kk">主备角色</div><div class="kv-v">' + UI.esc(b.role) + '</div>' +
      '<div class="kk">当前状态</div><div class="kv-v">' + UI.esc(b.status) + '</div>' +
      '<div class="kk">接入时间</div><div class="kv-v">' + UI.relTime(b.since) + '</div></div>';
    body += '<div class="sec-title">近 12 时段 Token 趋势</div>';
    body += UI.sparkline(b.trend, 460, 100, '#60a5fa');
    body += '<div class="sec-title">运行指标</div>';
    body += '<div class="metric-row"><span class="mk">P50 延迟</span><span class="mbar"><i style="width:' + Math.min(100, b.latencyP50 / 5) + '%;background:#60a5fa"></i></span><span class="mv">' + (b.status === '维护' ? '—' : b.latencyP50 + 'ms') + '</span></div>';
    body += '<div class="metric-row"><span class="mk">P95 延迟</span><span class="mbar"><i style="width:' + Math.min(100, b.latencyP95 / 6) + '%;background:#7dd3fc"></i></span><span class="mv">' + (b.status === '维护' ? '—' : b.latencyP95 + 'ms') + '</span></div>';
    body += '<div class="metric-row"><span class="mk">调用成功率</span><span class="mbar"><i style="width:' + b.success + '%;background:#34d399"></i></span><span class="mv">' + b.success + '%</span></div>';
    var foot = '<button class="btn" data-a="role">' + UI.icon('refresh', 13) + ' 切换主备</button>' +
      '<button class="btn" data-a="status">' + (b.status === '维护' ? UI.icon('okc', 13) + ' 恢复在用' : UI.icon('warn', 13) + ' 设为维护') + '</button>' +
      '<button class="btn" data-a="c">关闭</button>';
    var d = UI.drawer(b.name + ' · 底座详情', body, foot, 560);
    d.querySelector('[data-a="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-a="role"]').addEventListener('click', function () {
      var old = b.role;
      b.role = old === '主' ? '备' : '主';
      D.NOTIFS.unshift({ t: '底座', msg: b.id + ' 已切换为' + b.role + '基座', time: Date.now() });
      window.LLM_LOG('底座管理', '切换底座主备角色', b.id);
      UI.toast(b.id + ' 主备角色已切换为 ' + b.role);
      UI.closeDrawer();
      renderGrid(root);
      window.LLM_REFRESH_BADGES();
    });
    d.querySelector('[data-a="status"]').addEventListener('click', function () {
      b.status = b.status === '维护' ? '在用' : '维护';
      if (b.status === '维护') { b.latencyP50 = 0; b.latencyP95 = 0; b.success = 0; }
      else { b.latencyP50 = 120; b.latencyP95 = 320; b.success = 99.2; }
      D.NOTIFS.unshift({ t: '底座', msg: b.id + ' 状态变更为' + b.status, time: Date.now() });
      window.LLM_LOG('底座管理', b.status === '维护' ? '设为维护' : '恢复在用', b.id);
      UI.toast(b.id + ' 状态已变更为 ' + b.status);
      UI.closeDrawer();
      renderGrid(root);
      window.LLM_REFRESH_BADGES();
    });
  }
})();
