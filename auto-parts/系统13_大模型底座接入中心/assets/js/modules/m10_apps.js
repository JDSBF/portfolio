/* 成均AI · 大模型底座接入中心 — M10 应用接入 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">应用接入<span class="tag">APPS</span></div>' +
      '<div class="page-desc">12 个内部应用 · 接入密钥 · 调用统计</div></div>' +
      '<div class="page-actions">' +
      ['ALL', '在用', '待审核', '停用'].map(function (f) {
        return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</button>';
      }).join('') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">接入应用</div><div class="v">' + D.APPS.length + '</div><div class="d">内部应用总数</div></div>' +
      '<div class="kpi"><div class="k">在用</div><div class="v">' + D.APPS.filter(function (a) { return a.status === '在用'; }).length + '</div><div class="d">正常调用中</div></div>' +
      '<div class="kpi"><div class="k">待审核</div><div class="v">' + D.APPS.filter(function (a) { return a.status === '待审核'; }).length + '</div><div class="d">接入申请</div></div>' +
      '<div class="kpi"><div class="k">累计调用</div><div class="v">' + UI.fmtNum(D.APPS.reduce(function (a, b) { return a + b.calls; }, 0)) + '</div><div class="d">全部应用</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 内部应用列表</div><div id="apps-table"></div></div>';
    root.innerHTML = html;
    renderTable(root);
    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderTable(root); });
    });
  });

  function renderTable(root) {
    var box = root.querySelector('#apps-table');
    if (!box) return;
    var arr = D.APPS.filter(function (a) { return st.filter === 'ALL' || a.status === st.filter; });
    var html = '<table class="tbl"><thead><tr><th>编号</th><th>应用名称</th><th>所属部门</th><th>主底座</th><th>接入密钥</th><th>状态</th><th>调用</th><th>Token</th><th>接入时间</th></tr></thead><tbody>';
    arr.forEach(function (a) {
      html += '<tr data-app="' + a.id + '" style="cursor:pointer"><td class="mono">' + UI.esc(a.id) + '</td><td>' + UI.esc(a.name) + '</td><td>' + UI.esc(a.dept) + '</td>' +
        '<td class="mono">' + UI.esc(a.base) + '</td><td class="mono" style="font-size:10.5px">' + UI.esc(a.key.slice(0, 16) + '…') + '</td>' +
        '<td>' + (a.status === '在用' ? '<span class="badge green">在用</span>' : a.status === '待审核' ? '<span class="badge amber">待审核</span>' : '<span class="badge gray">停用</span>') + '</td>' +
        '<td class="num">' + UI.fmtNum(a.calls) + '</td><td class="num">' + UI.fmtNum(a.tokens) + '</td><td class="sub">' + UI.relTime(a.since) + '</td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-app]').forEach(function (el) {
      el.addEventListener('click', function () { detail(el.getAttribute('data-app'), root); });
    });
  }

  function detail(id, root) {
    var a = D.APPS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var body = '<div class="kv"><div class="kk">应用编号</div><div class="kv-v mono">' + UI.esc(a.id) + '</div>' +
      '<div class="kk">应用名称</div><div class="kv-v">' + UI.esc(a.name) + '</div>' +
      '<div class="kk">所属部门</div><div class="kv-v">' + UI.esc(a.dept) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(a.owner) + '</div>' +
      '<div class="kk">主底座</div><div class="kv-v mono">' + UI.esc(a.base) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.esc(a.status) + '</div>' +
      '<div class="kk">累计调用</div><div class="kv-v num">' + UI.fmtNum(a.calls) + '</div>' +
      '<div class="kk">累计 Token</div><div class="kv-v num">' + UI.fmtNum(a.tokens) + '</div>' +
      '<div class="kk">接入时间</div><div class="kv-v">' + UI.relTime(a.since) + '</div></div>';
    body += '<div class="sec-title">接入密钥</div>';
    body += '<div class="mono" id="key-box" style="background:var(--panel2);border:1px solid var(--line2);border-radius:8px;padding:10px 12px;font-size:11px;cursor:pointer">' + UI.esc(a.key.slice(0, 18)) + '•••••••• <span class="sub" style="color:var(--accent)">点击显示完整密钥</span></div>';

    var foot = '<button class="btn" data-a="key">' + UI.icon('refresh', 13) + ' 重置密钥</button>' +
      '<button class="btn" data-a="toggle">' + (a.status === '停用' ? UI.icon('okc', 13) + ' 启用' : UI.icon('warn', 13) + ' 停用') + '</button>' +
      (a.status === '待审核' ? '<button class="btn primary" data-a="pass">通过</button><button class="btn danger" data-a="reject">驳回</button>' : '') +
      '<button class="btn" data-a="c">关闭</button>';
    var d = UI.drawer(a.name + ' · 应用详情', body, foot, 520);
    d.querySelector('[data-a="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('#key-box').addEventListener('click', function () {
      this.innerHTML = UI.esc(a.key) + ' <span class="sub" style="color:var(--text3)">（已显示）</span>';
    });
    d.querySelector('[data-a="key"]').addEventListener('click', function () {
      a.key = 'lm_' + 'xxxxxxxxxxxxxxxx'.replace(/x/g, function () { return 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]; }) + '·00';
      window.LLM_LOG('应用接入', '重置应用接入密钥', a.id);
      UI.toast(a.id + ' 密钥已重置');
      UI.closeDrawer();
      renderTable(root);
    });
    d.querySelector('[data-a="toggle"]').addEventListener('click', function () {
      a.status = a.status === '停用' ? '在用' : '停用';
      window.LLM_LOG('应用接入', a.status === '停用' ? '停用应用' : '启用应用', a.id);
      UI.toast(a.id + ' 已' + (a.status === '停用' ? '停用' : '启用'));
      UI.closeDrawer();
      renderTable(root);
    });
    var pass = d.querySelector('[data-a="pass"]');
    var reject = d.querySelector('[data-a="reject"]');
    if (pass) pass.addEventListener('click', function () {
      a.status = '在用';
      a.calls = 120;
      a.tokens = 2600;
      window.LLM_LOG('应用接入', '审核通过应用接入', a.id);
      D.NOTIFS.unshift({ t: '应用', msg: a.id + ' ' + a.name + ' 接入申请已通过', time: Date.now() });
      UI.toast(a.id + ' 接入申请已通过');
      UI.closeDrawer();
      renderTable(root);
      window.LLM_REFRESH_BADGES();
    });
    if (reject) reject.addEventListener('click', function () {
      a.status = '停用';
      window.LLM_LOG('应用接入', '驳回应用接入', a.id);
      UI.toast(a.id + ' 接入申请已驳回');
      UI.closeDrawer();
      renderTable(root);
      window.LLM_REFRESH_BADGES();
    });
  }
})();
