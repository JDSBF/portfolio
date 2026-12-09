/* 成均AI · 大模型底座接入中心 — M08 安全与数据主权 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;

  var GRADES = [
    { g: 'L0', name: '公开数据', desc: '可对外共享，出境不设限', color: '#34d399', cnt: 2 },
    { g: 'L1', name: '内部数据', desc: '限内部使用，出境需登记', color: '#60a5fa', cnt: 3 },
    { g: 'L2', name: '敏感数据', desc: '限授权场景，禁止默认出境', color: '#f5b03c', cnt: 5 },
    { g: 'L3', name: '核心机密', desc: '仅私有云，禁止任何出境', color: '#f87171', cnt: 2 }
  ];
  var EXPORT_POLICY = [
    { id: 'EP-01', scene: '智能座舱', policy: '脱敏后出境', on: true },
    { id: 'EP-02', scene: '智能研发', policy: '禁止出境', on: true },
    { id: 'EP-03', scene: '供应链协同', policy: '禁止出境', on: true },
    { id: 'EP-04', scene: '智能营销', policy: '脱敏后出境', on: true },
    { id: 'EP-05', scene: '智能客服', policy: '允许登记出境', on: false },
    { id: 'EP-06', scene: '财务分析', policy: '禁止出境', on: true }
  ];

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">安全与数据主权<span class="tag">SOVEREIGNTY</span></div>' +
      '<div class="page-desc">数据分级 · 出境策略 · 敏感拦截记录</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>主权策略生效中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">' +
      GRADES.map(function (g) {
        return '<div class="base-card" style="cursor:pointer" data-g="' + g.g + '">' +
          '<div class="bc-top"><span class="grade-tag ' + (g.g === 'L0' ? 'g0' : g.g === 'L1' ? 'g1' : g.g === 'L2' ? 'g2' : 'g3') + '">' + g.g + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(g.name) + '</div><div class="sub">' + g.cnt + ' 项数据资产</div></div></div>' +
          '<div style="font-size:11.5px;color:var(--text2)">' + UI.esc(g.desc) + '</div></div>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr">';
    html += '<div class="card"><div class="card-title">' + UI.icon('globe', 14) + ' 数据出境策略</div><div id="ep-list"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 敏感拦截记录（' + D.SEC_BLOCKS.length + ' 条）' +
      ['ALL', '阻断', '脱敏', '放行记录'].map(function (f) {
        return '<span class="filter-chip ' + (st.filter === f ? 'on' : '') + '" style="margin-left:5px" data-sf="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</span>';
      }).join('') + '</div><div id="sb-table"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderPolicy(root);
    renderBlocks(root);

    root.querySelectorAll('[data-g]').forEach(function (el) {
      el.addEventListener('click', function () { gradeDetail(el.getAttribute('data-g')); });
    });
    root.querySelectorAll('[data-sf]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-sf'); renderBlocks(root); });
    });
  });

  function renderPolicy(root) {
    var box = root.querySelector('#ep-list');
    if (!box) return;
    box.innerHTML = EXPORT_POLICY.map(function (p) {
      return '<div class="issue-row" style="cursor:pointer" data-ep="' + p.id + '">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(p.scene) + '</div>' +
        '<div class="sub">' + UI.esc(p.policy) + '</div></div>' +
        '<span class="badge ' + (p.on ? 'green' : 'gray') + '">' + (p.on ? '生效' : '停用') + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-ep]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = EXPORT_POLICY.filter(function (x) { return x.id === el.getAttribute('data-ep'); })[0];
        p.on = !p.on;
        window.LLM_LOG('数据主权', (p.on ? '启用' : '停用') + '数据出境策略', p.scene);
        UI.toast(p.scene + ' 出境策略' + (p.on ? ' 已生效' : ' 已停用'));
        renderPolicy(root);
      });
    });
  }

  function gradeDetail(g) {
    var x = GRADES.filter(function (y) { return y.g === g; })[0];
    var assets = D.DATA_ASSETS.filter(function (a) { return a.grade === g; });
    var body = '<div class="kv"><div class="kk">分级</div><div class="kv-v">' + UI.esc(x.g) + ' · ' + UI.esc(x.name) + '</div>' +
      '<div class="kk">说明</div><div class="kv-v">' + UI.esc(x.desc) + '</div></div>';
    body += '<div class="sec-title">该分级数据资产（' + assets.length + '）</div>';
    assets.forEach(function (a) {
      body += '<div class="issue-row" style="cursor:default"><span class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(a.id) + '</span>' +
        '<span style="flex:1">' + UI.esc(a.name) + '</span>' + (a.status === '已接入' ? '<span class="badge green">已接入</span>' : '<span class="badge gray">' + a.status + '</span>') + '</div>';
    });
    UI.drawer(x.g + ' ' + x.name + ' · 分级详情', body, '<button class="btn" data-f="c">关闭</button>', 480).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function renderBlocks(root) {
    var box = root.querySelector('#sb-table');
    if (!box) return;
    var arr = D.SEC_BLOCKS.filter(function (s) { return st.filter === 'ALL' || s.action === st.filter; });
    var html = '<table class="tbl"><thead><tr><th>记录号</th><th>应用 / 场景</th><th>风险类型</th><th>数据分级</th><th>处置动作</th><th>时间</th><th>复核</th></tr></thead><tbody>';
    arr.forEach(function (s) {
      html += '<tr><td class="mono">' + UI.esc(s.id) + '</td><td>' + UI.esc(s.app) + ' · ' + UI.esc(s.scene) + '</td>' +
        '<td>' + UI.esc(s.reason) + '</td><td>' + UI.esc(s.grade) + '</td>' +
        '<td>' + (s.action === '阻断' ? '<span class="badge red">阻断</span>' : s.action === '脱敏' ? '<span class="badge amber">脱敏</span>' : '<span class="badge blue">放行记录</span>') + '</td>' +
        '<td class="sub">' + UI.relTime(s.time) + '</td>' +
        '<td><button class="btn sm" data-sb="' + s.id + '">' + UI.icon('check', 12) + ' 已复核</button></td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-sb]').forEach(function (el) {
      el.addEventListener('click', function () {
        var s = D.SEC_BLOCKS.filter(function (x) { return x.id === el.getAttribute('data-sb'); })[0];
        s.reviewed = true;
        window.LLM_LOG('数据主权', '处理敏感拦截记录', s.id);
        UI.toast(s.id + ' 已标记复核');
        renderBlocks(root);
      });
    });
    if (!arr.length) box.innerHTML = UI.empty('无匹配拦截记录');
  }
})();
