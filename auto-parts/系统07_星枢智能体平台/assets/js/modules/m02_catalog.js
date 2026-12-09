/* 成均AI · 星枢智能体平台 — M02 智能体目录 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { dom: '全部', status: '全部', sort: 'calls', desc: true, kw: '' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function filtered() {
    var arr = D.AGENTS.filter(function (a) {
      var okD = st.dom === '全部' || a.domain === st.dom;
      var okS = st.status === '全部' || a.status === st.status;
      var okK = !st.kw || (a.id + a.name + a.domain + a.owner).toUpperCase().indexOf(st.kw.toUpperCase()) >= 0;
      return okD && okS && okK;
    });
    arr.sort(function (a, b) {
      var r = st.sort === 'calls' ? (a.calls - b.calls) : (a.success - b.success);
      return st.desc ? -r : r;
    });
    return arr;
  }

  page('m02', function (root) {
    var arr = filtered();
    var html = '<div class="page-head"><div><div class="page-title">智能体目录<span class="tag">AGENT CATALOG</span></div>' +
      '<div class="page-desc">12 个自研智能体 · 覆盖研发/生产/供应链/售后 · 版本与运行状态全生命周期管理</div></div>' +
      '<div class="page-actions"><button class="btn" data-export>' + UI.icon('copy', 14) + ' 导出清单</button>' +
      '<button class="btn primary" data-new>' + UI.icon('plus', 14) + ' 注册智能体</button></div></div>';

    html += '<div class="toolbar"><input class="input" style="max-width:240px" placeholder="搜索智能体 / 负责人…" data-kw value="' + UI.esc(st.kw) + '">' +
      '<select class="select" style="max-width:140px" data-dom>' + ['全部'].concat(D.DOMAINS).map(function (d) { return '<option' + (st.dom === d ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select>' +
      '<select class="select" style="max-width:120px" data-status>' + ['全部', '运行中', '灰度发布', '停用'].map(function (s) { return '<option' + (st.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span><span class="badge gray">' + arr.length + ' 个结果</span></div>';

    html += '<table class="tbl"><thead><tr>' +
      '<th>智能体</th><th>能力域</th><th>版本</th><th class="sortable" data-sort="calls">调用量 ' + (st.sort === 'calls' ? (st.desc ? '▼' : '▲') : '') + '</th>' +
      '<th class="sortable" data-sort="success">成功率 ' + (st.sort === 'success' ? (st.desc ? '▼' : '▲') : '') + '</th>' +
      '<th>状态</th><th>负责人</th><th>操作</th></tr></thead><tbody>';
    arr.forEach(function (a) {
      html += '<tr data-ag="' + a.id + '">' +
        '<td><b>' + UI.esc(a.name) + '</b><div class="mono sub">' + UI.esc(a.id) + '</div></td>' +
        '<td>' + UI.esc(a.domain) + '</td><td class="mono">' + UI.esc(a.version) + '</td>' +
        '<td class="num">' + UI.fmtNum(a.calls) + '</td><td class="num">' + a.success + '%</td>' +
        '<td>' + UI.statusBadge(a.status) + '</td><td>' + UI.esc(a.owner) + '</td>' +
        '<td><button class="btn sm" data-tog="' + a.id + '">' + (a.status === '停用' ? '启用' : '停用') + '</button>' +
        '<button class="btn sm" data-edit="' + a.id + '" style="margin-left:4px">' + UI.icon('edit', 12) + '</button></td></tr>';
    });
    html += '</tbody></table>';

    root.innerHTML = html;

    root.querySelector('[data-kw]').addEventListener('input', function (e) { st.kw = e.target.value; renderSelf(); });
    root.querySelector('[data-dom]').addEventListener('change', function (e) { st.dom = e.target.value; renderSelf(); });
    root.querySelector('[data-status]').addEventListener('change', function (e) { st.status = e.target.value; renderSelf(); });
    root.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (st.sort === k) st.desc = !st.desc; else { st.sort = k; st.desc = true; }
        renderSelf();
      });
    });
    root.querySelectorAll('[data-ag]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openAgent(tr.getAttribute('data-ag'));
      });
    });
    root.querySelectorAll('[data-tog]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.AGENTS.filter(function (x) { return x.id === b.getAttribute('data-tog'); })[0];
        a.status = a.status === '停用' ? '运行中' : '停用';
        window.STAR_LOG('目录', '启停智能体', a.id + ' → ' + a.status);
        window.STAR_NOTIFY('目录', '智能体 ' + a.name + ' 已' + (a.status === '停用' ? '停用' : '启用'));
        UI.toast(a.name + ' 已' + a.status);
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });
    root.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        openAgent(b.getAttribute('data-edit'), true);
      });
    });
    root.querySelector('[data-new]').addEventListener('click', openRegister);
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('智能体目录.csv', ['ID', '名称', '能力域', '版本', '状态', '调用量', '成功率', '负责人'],
        D.AGENTS.map(function (a) { return [a.id, a.name, a.domain, a.version, a.status, a.calls, a.success + '%', a.owner]; }));
      window.STAR_LOG('目录', '导出智能体清单', '—');
      UI.toast('清单已导出');
    });

    function renderSelf() { window.STAR_MODS.m02.render(document.getElementById('content')); }
  });

  function openAgent(id, edit) {
    var a = D.AGENTS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var routes = D.ROUTES.filter(function (r) { return r.target === a.id; });
    var body = '<div class="kv"><div class="kk">智能体</div><div class="kv-v">' + UI.esc(a.name) + '</div>' +
      '<div class="kk">能力域</div><div class="kv-v">' + UI.esc(a.domain) + '</div>' +
      '<div class="kk">版本</div><div class="kv-v mono">' + UI.esc(a.version) + '</div>' +
      '<div class="kk">数据等级</div><div class="kv-v">' + UI.statusBadge(a.level) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(a.owner) + '</div>' +
      '<div class="kk">能力说明</div><div class="kv-v">' + UI.esc(a.desc) + '</div></div>' +
      '<div class="sec-title">绑定路由</div>';
    if (!routes.length) body += UI.empty('未绑定路由');
    routes.forEach(function (r) { body += '<div class="issue-row" style="cursor:default"><span class="mono" style="color:var(--accent)">' + UI.esc(r.id) + '</span><div style="flex:1">' + UI.esc(r.name) + '</div>' + UI.statusBadge(r.status) + '</div>'; });
    var foot = '<button class="btn" data-c>关闭</button>';
    if (edit) foot += '<button class="btn primary" data-save>保存修改</button>';
    var d = UI.drawer(a.name, body, foot, 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    if (edit) {
      d.querySelector('[data-save]').addEventListener('click', function () {
        window.STAR_LOG('目录', '编辑智能体信息', a.id);
        UI.toast('智能体信息已保存');
        UI.closeDrawer();
        window.STAR_MODS.m02.render(document.getElementById('content'));
      });
    }
  }

  function openRegister() {
    var md = UI.modal('注册新智能体',
      '<div class="form-row"><div class="label">智能体名称</div><input class="input" id="rg-name" placeholder="例如：排程优化智能体"></div>' +
      '<div class="form-row"><div class="label">能力域</div><select class="select" id="rg-dom">' + D.DOMAINS.map(function (d) { return '<option>' + d + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><div class="label">数据等级</div><select class="select" id="rg-level"><option>私有</option><option>共享</option><option>出境</option></select></div>' +
      '<div class="form-row"><div class="label">能力说明</div><textarea class="input" id="rg-desc" rows="3" placeholder="一句话描述该智能体的自动化能力"></textarea></div>',
      '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>' + UI.icon('check', 14) + ' 注册</button>');
    document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-ok]').addEventListener('click', function () {
      var name = document.getElementById('rg-name').value.trim() || '未命名智能体';
      var dom = document.getElementById('rg-dom').value;
      var level = document.getElementById('rg-level').value;
      var desc = document.getElementById('rg-desc').value.trim() || '—';
      var id = 'AG-' + (200 + D.AGENTS.length);
      D.AGENTS.push({ id: id, name: name, domain: dom, version: 'v1.0.0', status: '运行中', calls: 0, success: 100, owner: D.PEOPLE[0], desc: desc, level: level, tokens: 0 });
      window.STAR_LOG('目录', '注册新智能体', id);
      window.STAR_NOTIFY('目录', '新智能体 ' + name + ' 已注册并通过基线校验');
      UI.closeModal();
      UI.toast('智能体 ' + name + ' 已注册');
      window.STAR_REFRESH_BADGES();
      window.STAR_MODS.m02.render(document.getElementById('content'));
    });
  }
})();
