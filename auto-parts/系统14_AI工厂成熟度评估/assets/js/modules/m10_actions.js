/* 成均AI · AI 工厂成熟度评估 — M10 行动计划 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { filter: 'ALL', page: 1, per: 10 };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  function nextStatus(s) {
    return { '待开始': '进行中', '进行中': '已完成', '已完成': '已完成', '逾期': '进行中' }[s] || s;
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">行动计划<span class="tag">ACTIONS</span></div>' +
      '<div class="page-desc">20 条行动项 · 负责人 / 时限 / 状态流转</div></div>' +
      '<div class="page-actions"><button class="btn primary" id="a-add">' + UI.icon('plus', 13) + ' 新增行动项</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">行动项总数</div><div class="v">' + D.ACTIONS.length + '</div><div class="d">累计生成</div></div>' +
      '<div class="kpi"><div class="k">进行中</div><div class="v">' + D.ACTIONS.filter(function (a) { return a.status === '进行中'; }).length + '</div><div class="d">推进中</div></div>' +
      '<div class="kpi"><div class="k">已完成</div><div class="v">' + D.ACTIONS.filter(function (a) { return a.status === '已完成'; }).length + '</div><div class="d">闭环</div></div>' +
      '<div class="kpi"><div class="k">逾期</div><div class="v">' + D.ACTIONS.filter(function (a) { return a.status === '逾期'; }).length + '</div><div class="d">需关注</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 行动项列表' +
      ['ALL', '待开始', '进行中', '已完成', '逾期'].map(function (f) {
        return '<span class="filter-chip ' + (st.filter === f ? 'on' : '') + '" style="margin-left:5px" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</span>';
      }).join('') + '</div><div id="act-table"></div><div id="act-pager"></div></div>';

    root.innerHTML = html;
    renderTable(root);

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); st.page = 1; renderTable(root); });
    });
    root.querySelector('#a-add').addEventListener('click', function () { addAction(root); });
  });

  function filtered() {
    return D.ACTIONS.filter(function (a) { return st.filter === 'ALL' || a.status === st.filter; });
  }

  function renderTable(root) {
    var box = root.querySelector('#act-table');
    if (!box) return;
    var arr = filtered();
    var pages = Math.max(1, Math.ceil(arr.length / st.per));
    if (st.page > pages) st.page = pages;
    var rows = arr.slice((st.page - 1) * st.per, st.page * st.per);
    var html = '<table class="tbl"><thead><tr><th>编号</th><th>行动项</th><th>维度</th><th>负责人</th><th>优先级</th><th>进度</th><th>状态</th><th>时限</th></tr></thead><tbody>';
    rows.forEach(function (a) {
      html += '<tr data-a="' + a.id + '" style="cursor:pointer"><td class="mono">' + UI.esc(a.id) + '</td><td>' + UI.esc(a.item) + '</td>' +
        '<td>' + UI.esc(a.dim) + '</td><td>' + UI.esc(a.owner) + '</td>' +
        '<td>' + (a.priority === '高' ? '<span class="badge red">高</span>' : a.priority === '中' ? '<span class="badge amber">中</span>' : '<span class="badge gray">低</span>') + '</td>' +
        '<td><div class="conf-bar"><span class="bar"><i style="width:' + a.progress + '%;background:#34d399"></i></span><b class="mono">' + a.progress + '%</b></div></td>' +
        '<td>' + (a.status === '待开始' ? '<span class="badge gray">待开始</span>' : a.status === '进行中' ? '<span class="badge blue">进行中</span>' : a.status === '已完成' ? '<span class="badge green">已完成</span>' : '<span class="badge red">逾期</span>') + '</td>' +
        '<td class="sub">' + UI.relTime(a.due) + '</td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () { detail(el.getAttribute('data-a'), root); });
    });
    var pager = root.querySelector('#act-pager');
    var pg = '<span>共 ' + arr.length + ' 条</span><span class="btns">';
    for (var i = 1; i <= pages; i++) pg += '<span class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</span>';
    pg += '</span>';
    pager.innerHTML = '<div class="pager">' + pg + '</div>';
    pager.querySelectorAll('[data-pg]').forEach(function (el) {
      el.addEventListener('click', function () { st.page = +el.getAttribute('data-pg'); renderTable(root); });
    });
  }

  function detail(id, root) {
    var a = D.ACTIONS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var f = D.FACTORIES.filter(function (x) { return x.id === a.factory; })[0];
    var body = '<div class="kv"><div class="kk">行动项</div><div class="kv-v">' + UI.esc(a.item) + '</div>' +
      '<div class="kk">所属工厂</div><div class="kv-v">' + UI.esc(f ? f.name : a.factory) + '</div>' +
      '<div class="kk">关联维度</div><div class="kv-v">' + UI.esc(a.dim) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(a.owner) + '</div>' +
      '<div class="kk">优先级</div><div class="kv-v">' + UI.esc(a.priority) + '</div>' +
      '<div class="kk">时限</div><div class="kv-v">' + UI.fmtDT(a.due) + '</div>' +
      '<div class="kk">当前状态</div><div class="kv-v">' + UI.esc(a.status) + '</div></div>';
    body += '<div class="sec-title">进度</div><div class="progress" style="height:10px"><i style="width:' + a.progress + '%"></i></div>' +
      '<div style="margin-top:6px;font-size:11px;color:var(--text3)">' + a.progress + '%</div>';
    body += '<div class="sec-title">状态流转</div><div class="step-flow">' +
      flowNode('待开始', a, 0) + '<div class="flow-line' + (['进行中', '已完成'].indexOf(a.status) >= 0 ? ' done' : '') + '"></div>' +
      flowNode('进行中', a, 1) + '<div class="flow-line' + (a.status === '已完成' ? ' done' : '') + '"></div>' +
      flowNode('已完成', a, 2) + '</div>';
    var canFlow = a.status !== '已完成';
    var foot = (canFlow ? '<button class="btn primary" data-a="flow">' + UI.icon('chev', 13) + ' 推进：' + nextStatus(a.status) + '</button>' : '') +
      '<button class="btn" data-a="c">关闭</button>';
    var d = UI.drawer(a.id + ' · 行动项详情', body, foot, 500);
    d.querySelector('[data-a="c"]').addEventListener('click', UI.closeDrawer);
    if (canFlow) d.querySelector('[data-a="flow"]').addEventListener('click', function () {
      a.status = nextStatus(a.status);
      a.progress = a.status === '已完成' ? 100 : a.status === '进行中' ? Math.max(a.progress, 30) : a.progress;
      window.MAT_LOG('行动计划', '更新行动计划状态', a.id);
      if (a.status === '已完成') D.NOTIFS.unshift({ t: '行动', msg: a.id + ' ' + a.item + ' 已完成闭环', time: Date.now() });
      UI.toast(a.id + ' 状态已推进至 ' + a.status);
      UI.closeDrawer();
      renderTable(root);
      window.MAT_REFRESH_BADGES();
    });
  }

  function flowNode(label, a, idx) {
    var order = ['待开始', '进行中', '已完成'];
    var state = 'todo';
    if (a.status === label) state = 'cur';
    if (order.indexOf(a.status) > idx) state = 'done';
    return '<div class="flow-node ' + state + '"><div class="fn-dot">' + (state === 'done' ? UI.icon('check', 10) : idx + 1) + '</div><div class="fn-label">' + label + '</div></div>';
  }

  function addAction(root) {
    var body = '<div class="form-row"><label class="label">行动项名称</label><input class="input" id="n-item"></div>' +
      '<div class="form-row"><label class="label">关联维度</label><select class="select" id="n-dim">' +
      D.DIMS.map(function (d) { return '<option value="' + d.name + '">' + UI.esc(d.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><label class="label">优先级</label><select class="select" id="n-pri"><option>高</option><option>中</option><option>低</option></select></div>';
    var m = UI.modal('新增行动项', body, '<button class="btn" data-a="c">取消</button><button class="btn primary" data-a="s">保存</button>', 440);
    m.querySelector('[data-a="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-a="s"]').addEventListener('click', function () {
      D.ACTIONS.unshift({
        id: 'AC-' + (600 + D.ACTIONS.length), item: m.querySelector('#n-item').value.trim() || '未命名行动项',
        factory: 'F-01', dim: m.querySelector('#n-dim').value, owner: D.PEOPLE[D.ACTIONS.length % 8],
        due: Date.now() + 30 * 24 * 3600e3, status: '待开始', priority: m.querySelector('#n-pri').value, progress: 0
      });
      window.MAT_LOG('行动计划', '新增行动项', '—');
      UI.toast('行动项已新增');
      UI.closeModal();
      renderTable(root);
    });
  }
})();
