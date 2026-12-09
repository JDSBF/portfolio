/* 成均AI · 质量体系全景平台 — M09 文件与记录中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var st = { level: '全部', status: '全部', q: '', page: 0, size: 10 };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function stBadge(s) {
    return s === '受控' ? 'green' : s === '待更新' ? 'amber' : 'gray';
  }

  page('m09', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">文件与记录中心<span class="tag">DOC CONTROL</span></div>' +
      '<div class="page-desc">体系文件 / 记录清单 / 受控状态 · 共 ' + D.FILES.length + ' 份受控文件</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-csv>' + UI.icon('upload', 12) + ' 导出文件清单</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">文件总数</div><div class="v">' + D.FILES.length + ' <small>份</small></div><div class="d">四阶层级结构</div></div>' +
      '<div class="kpi"><div class="k">受控中</div><div class="v">' + D.FILES.filter(function (f) { return f.status === '受控'; }).length + ' <small>份</small></div><div class="d">有效受控</div></div>' +
      '<div class="kpi"><div class="k">待更新</div><div class="v">' + D.FILES.filter(function (f) { return f.status === '待更新'; }).length + ' <small>份</small></div><div class="d">需评审升版</div></div>' +
      '<div class="kpi"><div class="k">作废</div><div class="v">' + D.FILES.filter(function (f) { return f.status === '作废'; }).length + ' <small>份</small></div><div class="d">已回收停用</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="toolbar">' +
      ['全部', '一阶', '二阶', '三阶', '四阶'].map(function (l) { return '<button class="filter-chip ' + (st.level === l ? 'on' : '') + '" data-l="' + l + '">' + l + '</button>'; }).join('') +
      '<span style="width:1px;height:20px;background:var(--line)"></span>' +
      ['全部状态', '受控', '待更新', '作废'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><input class="input" id="doc-q" placeholder="检索文件名称/编号" style="width:220px" value="' + UI.esc(st.q) + '"></div>' +
      '<div id="doc-table"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-l]').forEach(function (c) {
      c.addEventListener('click', function () { st.level = c.getAttribute('data-l'); st.page = 0; renderTable(root); });
    });
    root.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-s'); st.page = 0; renderTable(root); });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('文件清单.csv', ['编号', '名称', '层级', '类别', '版本', '状态', '责任人', '页数'],
        D.FILES.map(function (f) { return [f.id, f.name, f.level, f.cat, f.ver, f.status, f.owner, f.pages]; }));
      UI.toast('文件清单已导出');
    });
    var q = root.querySelector('#doc-q');
    q.addEventListener('input', function () { st.q = q.value.trim(); st.page = 0; renderTable(root); });
    renderTable(root);
  });

  function renderTable(root) {
    var box = root.querySelector('#doc-table');
    var list = D.FILES.filter(function (f) {
      var ok = true;
      if (st.level !== '全部') ok = ok && f.level === st.level;
      if (st.status !== '全部状态' && st.status !== '全部') ok = ok && f.status === st.status;
      if (st.q) ok = ok && (f.id + f.name).toUpperCase().indexOf(st.q.toUpperCase()) >= 0;
      return ok;
    });
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    box.innerHTML = '<table class="tbl"><thead><tr><th>编号</th><th>名称</th><th>层级</th><th>类别</th><th>版本</th><th>状态</th><th>责任人</th><th>更新</th><th>页数</th></tr></thead><tbody>' +
      slice.map(function (f) {
        return '<tr data-d="' + f.id + '"><td class="mono sub">' + UI.esc(f.id) + '</td><td>' + UI.esc(f.name) + '</td><td>' + UI.esc(f.level) + '</td><td class="sub">' + UI.esc(f.cat) + '</td>' +
          '<td class="mono sub">' + UI.esc(f.ver) + '</td><td><span class="badge ' + stBadge(f.status) + '">' + f.status + '</span></td>' +
          '<td>' + UI.esc(f.owner) + '</td><td class="sub num">' + UI.relTime(f.updated) + '</td><td class="num">' + f.pages + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>共 ' + list.length + ' 份</span><div class="btns">';
    for (var i = 0; i < pages; i++) box.innerHTML += '<span class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    box.innerHTML += '</div></div>';
    box.querySelectorAll('[data-d]').forEach(function (tr) {
      tr.addEventListener('click', function () { openDoc(tr.getAttribute('data-d'), root); });
    });
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderTable(root); });
    });
  }

  function openDoc(id, root) {
    var f = D.FILES.filter(function (x) { return x.id === id; })[0];
    if (!f) return;
    var body = '<div class="kv"><div class="kk">编号</div><div class="kv-v mono">' + UI.esc(f.id) + '</div>' +
      '<div class="kk">名称</div><div class="kv-v">' + UI.esc(f.name) + '</div>' +
      '<div class="kk">层级 / 类别</div><div class="kv-v">' + UI.esc(f.level) + ' · ' + UI.esc(f.cat) + '</div>' +
      '<div class="kk">当前版本</div><div class="kv-v mono">' + UI.esc(f.ver) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v"><span class="badge ' + stBadge(f.status) + '">' + f.status + '</span></div>' +
      '<div class="kk">责任人 / 页数</div><div class="kv-v num">' + UI.esc(f.owner) + ' · ' + f.pages + ' 页</div></div>';
    body += '<div class="sec-title">版本历史（受控记录）</div>';
    var hist = ['V1.0 首次发行', f.ver + ' 现行有效', 'V' + (Number(f.ver.charAt(1)) + 1) + '.0 待发布'];
    hist.forEach(function (h, i) {
      body += '<div class="issue-row" style="cursor:default"><span style="color:' + (i === 1 ? 'var(--gold)' : 'var(--text3)') + '">' + UI.icon(i === 1 ? 'okc' : 'history', 13) + '</span><div>' + UI.esc(h) + '</div></div>';
    });
    UI.drawer(f.name, body,
      (f.status !== '作废' ? '<button class="btn" data-f="st">变更状态</button>' : '') + '<button class="btn" data-f="c">关闭</button>', 540);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var stBtn = d.querySelector('[data-f="st"]');
    if (stBtn) stBtn.addEventListener('click', function () {
      var order = ['受控', '待更新', '作废'];
      var i = order.indexOf(f.status);
      f.status = order[(i + 1) % order.length];
      window.QMS_LOG('文件', '变更受控状态', f.id);
      UI.closeDrawer();
      UI.toast(f.id + ' 状态变更为 ' + f.status);
      renderTable(root);
    });
  }
})();
