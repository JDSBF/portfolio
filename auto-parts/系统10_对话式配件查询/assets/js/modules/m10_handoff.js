/* 成均AI · 对话式配件查询 — M10 人工接管 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  function list() {
    if (st.filter === 'ALL') return D.HANDOFF;
    return D.HANDOFF.filter(function (h) { return h.status === st.filter || h.priority === st.filter; });
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">人工接管<span class="tag">HANDOFF</span></div>' +
      '<div class="page-desc">转人工队列 · 会话接管 · 点击行接管或查看详情</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">排队中</div><div class="v">' + D.HANDOFF.filter(function (h) { return h.status === '排队中'; }).length + '</div><div class="d">待接管</div></div>' +
      '<div class="kpi"><div class="k">已接管</div><div class="v">' + D.HANDOFF.filter(function (h) { return h.status === '已接管'; }).length + '</div><div class="d">处理中</div></div>' +
      '<div class="kpi"><div class="k">已解决</div><div class="v">' + D.HANDOFF.filter(function (h) { return h.status === '已解决'; }).length + '</div><div class="d">闭环</div></div>' +
      '<div class="kpi"><div class="k">平均响应</div><div class="v">48 <small>s</small></div><div class="d">目标 60s 内</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      ['ALL', '排队中', '已接管', '已解决', '高', '中'].map(function (f) { return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</button>'; }).join('') + '</div>';

    html += '<div class="card"><div id="handoff-list"></div></div>';
    root.innerHTML = html;
    renderList(root);

    root.querySelectorAll('[data-f]').forEach(function (c) { c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderList(root); }); });
  });

  function renderList(root) {
    var box = root.querySelector('#handoff-list');
    box.innerHTML = list().map(function (h) {
      var stBadge = h.status === '排队中' ? 'amber' : h.status === '已接管' ? 'blue' : 'green';
      return '<div class="issue-row" data-ho="' + h.id + '" style="cursor:pointer">' +
        '<span class="badge ' + (h.priority === '高' ? 'red' : 'amber') + '" style="flex:none">' + h.priority + '</span>' +
        '<span class="mono" style="color:var(--accent);flex:none">' + h.id + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(h.customer) + ' · ' + UI.esc(h.sessionId) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(h.channel) + ' · ' + UI.esc(h.reason) + ' · ' + UI.relTime(h.time) + '</div></div>' +
        '<span class="badge ' + stBadge + '"><i class="dot"></i>' + h.status + '</span>' +
        (h.status === '排队中' ? '<button class="btn sm primary" data-take="' + h.id + '">' + UI.icon('bot', 11) + ' 接管</button>' : '') +
        '</div>';
    }).join('');
    box.querySelectorAll('[data-take]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        takeOver(b.getAttribute('data-take'));
      });
    });
    box.querySelectorAll('[data-ho]').forEach(function (row) {
      row.addEventListener('click', function () { openHandoff(row.getAttribute('data-ho')); });
    });
  }

  function takeOver(id) {
    var h = D.HANDOFF.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    h.status = '已接管'; h.agent = D.PEOPLE[0];
    var s = D.SESSIONS.filter(function (x) { return x.id === h.sessionId; })[0];
    if (s) s.status = '已转人工';
    window.CHAT_LOG('人工接管', '接管转人工会话', h.id);
    UI.toast('已接管 ' + h.id + ' · ' + h.customer);
    window.CHAT_REFRESH_BADGES();
    window.CHAT_MODS.m10.render(document.getElementById('content'));
  }

  function openHandoff(id) {
    var h = D.HANDOFF.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var body = '<div class="kv"><div class="kk">队列</div><div class="kv-v">' + UI.esc(h.id) + ' · ' + UI.esc(h.sessionId) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(h.customer) + ' · ' + UI.esc(h.channel) + '</div>' +
      '<div class="kk">转人工原因</div><div class="kv-v">' + UI.esc(h.reason) + '</div>' +
      '<div class="kk">优先级 / 状态</div><div class="kv-v">' + h.priority + ' · ' + UI.statusBadge(h.status) + '</div>' +
      '<div class="kk">接管客服</div><div class="kv-v">' + UI.esc(h.agent || '待分配') + '</div></div>';
    var foot = '<button class="btn" data-c>关闭</button>';
    if (h.status === '排队中') foot = '<button class="btn primary" data-take2>' + UI.icon('bot', 12) + ' 接管会话</button>' + foot;
    else if (h.status === '已接管') foot = '<button class="btn primary" data-solve>' + UI.icon('check', 12) + ' 标记解决</button>' + foot;
    var d = UI.drawer(h.id + ' · 转人工详情', body, foot, 480);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    var t2 = d.querySelector('[data-take2]');
    if (t2) t2.addEventListener('click', function () { UI.closeDrawer(); takeOver(h.id); });
    var sv = d.querySelector('[data-solve]');
    if (sv) sv.addEventListener('click', function () {
      h.status = '已解决';
      window.CHAT_LOG('人工接管', '标记会话解决', h.id);
      UI.toast(h.id + ' 已解决');
      UI.closeDrawer();
      window.CHAT_REFRESH_BADGES();
      window.CHAT_MODS.m10.render(document.getElementById('content'));
    });
  }
})();
