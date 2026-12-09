/* 成均AI · 对话式配件查询 — M05 会话记录 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { filter: 'ALL', sort: 'time', asc: false, page: 1, size: 12 };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  function list() {
    var arr = D.SESSIONS.filter(function (s) {
      return st.filter === 'ALL' || s.status === st.filter || s.channel === st.filter;
    });
    arr.sort(function (a, b) {
      if (st.sort === 'time') return a.time - b.time;
      if (st.sort === 'msg') return a.msgCount - b.msgCount;
      return a.id < b.id ? -1 : 1;
    });
    return st.asc ? arr : arr.reverse();
  }

  page('m05', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">会话记录<span class="tag">SESSIONS</span></div>' +
      '<div class="page-desc">40 条历史会话 · 标签管理 · 导出 · 点击行查看详情</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-export>' + UI.icon('upload', 12) + ' 导出会话</button></div></div>';

    html += '<div class="toolbar">' +
      ['ALL', '已成交', '询价中', '已转人工', '已结束'].map(function (f) { return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部状态' : f) + '</button>'; }).join('') + '</div>';

    html += '<div class="card"><table class="tbl"><thead><tr>' +
      '<th>会话号</th><th>客户</th><th>渠道</th><th>意图</th><th>推荐配件</th><th>标签</th>' +
      '<th class="sortable" data-sort="msg">消息数</th><th>状态</th><th class="sortable" data-sort="time">时间</th><th>客服</th></tr></thead>' +
      '<tbody id="sess-body"></tbody></table><div class="pager" id="sess-pager"></div></div>';

    root.innerHTML = html;
    renderTable(root);

    root.querySelectorAll('[data-f]').forEach(function (c) { c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); st.page = 1; renderTable(root); }); });
    root.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (st.sort === k) st.asc = !st.asc; else { st.sort = k; st.asc = false; }
        renderTable(root);
      });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('会话记录.csv', ['会话号', '客户', '渠道', '意图', '配件', '状态', '消息数', '客服'], D.SESSIONS.map(function (s) { return [s.id, s.customer, s.channel, s.intent, s.partName, s.status, s.msgCount, s.agent]; }));
      UI.toast('会话记录已导出');
    });
  });

  function renderTable(root) {
    var arr = list();
    var total = Math.max(1, Math.ceil(arr.length / st.size));
    if (st.page > total) st.page = total;
    var pageItems = arr.slice((st.page - 1) * st.size, st.page * st.size);
    var body = root.querySelector('#sess-body');
    body.innerHTML = pageItems.map(function (s) {
      var stBadge = s.status === '已成交' ? 'green' : s.status === '已转人工' ? 'amber' : s.status === '询价中' ? 'blue' : 'gray';
      var tags = (s.tags || []).map(function (t) { return '<span class="badge violet" style="margin-right:3px">' + t + '</span>'; }).join('');
      return '<tr data-sess="' + s.id + '"><td class="mono" style="color:var(--accent)">' + s.id + '</td>' +
        '<td>' + UI.esc(s.customer) + '</td><td>' + UI.esc(s.channel) + '</td><td class="sub">' + UI.esc(s.intent) + '</td>' +
        '<td class="sub">' + UI.esc(s.partName || '—') + '</td><td>' + (tags || '<span class="sub">—</span>') + '</td>' +
        '<td class="num">' + s.msgCount + '</td><td><span class="badge ' + stBadge + '"><i class="dot"></i>' + s.status + '</span></td>' +
        '<td class="sub">' + UI.relTime(s.time) + '</td><td class="sub">' + UI.esc(s.agent) + '</td></tr>';
    }).join('');
    body.querySelectorAll('[data-sess]').forEach(function (row) {
      row.addEventListener('click', function () { openSession(row.getAttribute('data-sess')); });
    });
    var pg = root.querySelector('#sess-pager');
    var h = '<span>第 ' + st.page + ' / ' + total + ' 页 · 共 ' + arr.length + ' 条</span><div class="btns">';
    for (var i = 1; i <= total; i++) h += '<button class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    h += '</div>';
    pg.innerHTML = h;
    pg.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = +b.getAttribute('data-pg'); renderTable(root); });
    });
  }

  function openSession(id) {
    var s = D.SESSIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var body = '<div class="kv"><div class="kk">会话</div><div class="kv-v">' + UI.esc(s.id) + ' · ' + UI.esc(s.customer) + '</div>' +
      '<div class="kk">渠道 / 意图</div><div class="kv-v">' + UI.esc(s.channel) + ' · ' + UI.esc(s.intent) + '</div>' +
      '<div class="kk">推荐配件</div><div class="kv-v">' + UI.esc(s.partName || '未推荐') + '</div>' +
      '<div class="kk">车辆平台</div><div class="kv-v mono">' + UI.esc(s.vehicle) + '</div>' +
      '<div class="kk">状态 / 客服</div><div class="kv-v">' + UI.statusBadge(s.status) + ' · ' + UI.esc(s.agent) + '</div>' +
      '<div class="kk">消息数 / 时间</div><div class="kv-v num">' + s.msgCount + ' · ' + UI.relTime(s.time) + '</div></div>';
    body += '<div class="sec-title">标签管理</div>';
    body += '<div class="toolbar" style="margin-bottom:6px">' +
      ['高意向', '询价', '复购', '投诉'].map(function (t) { return '<button class="filter-chip" data-tag="' + t + '">+' + t + '</button>'; }).join('') + '</div>';
    body += '<div class="oem-tags" id="tag-box">' + (s.tags || []).map(function (t) { return '<span class="oem-tag">' + t + '</span>'; }).join('') + '</div>';
    var d = UI.drawer(s.id + ' · 会话详情', body, '<button class="btn" data-c>关闭</button>', 500);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-tag]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-tag');
        s.tags = s.tags || [];
        if (s.tags.indexOf(t) < 0) s.tags.push(t);
        window.CHAT_LOG('会话记录', '添加会话标签', s.id + ' · ' + t);
        d.querySelector('#tag-box').innerHTML = s.tags.map(function (x) { return '<span class="oem-tag">' + x + '</span>'; }).join('');
        UI.toast('已添加标签：' + t);
      });
    });
  }
})();
