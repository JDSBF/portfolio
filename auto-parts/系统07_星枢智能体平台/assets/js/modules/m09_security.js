/* 成均AI · 星枢智能体平台 — M09 安全与合规 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { status: '全部' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  var ROLES = [
    { role: '平台主管', n: 2, perms: ['全部', '策略锁定', '发布审批', '审计导出'] },
    { role: '域管理员', n: 6, perms: ['本域', '分级切换', '灰度审批', '评测执行'] },
    { role: '开发工程师', n: 14, perms: ['本域', '提示词', '画布编辑', '版本发布'] },
    { role: '运营分析', n: 9, perms: ['只读', '调用查询', '成本查看', '导出'] }
  ];

  page('m09', function (root) {
    var arr = D.INTERCEPTS.filter(function (x) { return st.status === '全部' || x.status === st.status; });
    var html = '<div class="page-head"><div><div class="page-title">安全与合规<span class="tag">SECURITY &amp; COMPLIANCE</span></div>' +
      '<div class="page-desc">权限治理 · 敏感数据拦截 · 全量审计 · 18 条拦截记录可处置</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-audit>' + UI.icon('eye', 14) + ' 查看审计日志</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr;gap:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 角色权限矩阵</div>' +
      '<table class="tbl"><thead><tr><th>角色</th><th>人数</th><th>作用域</th><th>关键权限</th></tr></thead><tbody>' +
      ROLES.map(function (r) {
        return '<tr data-role="' + r.role + '"><td><b>' + r.role + '</b></td><td class="num">' + r.n + '</td><td>' + r.perms[0] + '</td><td>' + r.perms.slice(1).join(' · ') + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 敏感数据拦截记录 <span class="badge amber">' + D.INTERCEPTS.filter(function (x) { return x.status === '待复核'; }).length + ' 待复核</span></div>' +
      '<div class="toolbar">' + ['全部', '已拦截', '已放行', '待复核'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') + '</div>' +
      '<div style="max-height:300px;overflow-y:auto">';
    arr.forEach(function (ic) {
      html += '<div class="issue-row" data-ic="' + ic.id + '">' +
        '<span class="badge ' + (ic.status === '待复核' ? 'amber' : ic.status === '已拦截' ? 'red' : 'green') + '" style="flex:none">' + ic.status + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(ic.rule) + ' · ' + UI.esc(ic.field) + '</div>' +
        '<div class="sub">' + UI.esc(ic.agent) + ' · ' + UI.esc(ic.user) + ' · ' + UI.relTime(ic.time) + '</div></div>' +
        (ic.status === '待复核' ? '<button class="btn sm primary" data-pass="' + ic.id + '">放行</button><button class="btn sm danger" data-block="' + ic.id + '">拦截</button>' : '') +
        '</div>';
    });
    html += '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); renderSelf(); }); });
    root.querySelectorAll('[data-role]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var r = ROLES.filter(function (x) { return x.role === tr.getAttribute('data-role'); })[0];
        UI.toast('角色「' + r.role + '」' + r.n + ' 人 · ' + r.perms.join(' / '), 'warn');
      });
    });
    root.querySelectorAll('[data-ic]').forEach(function (row) {
      row.addEventListener('click', function (e) { if (!e.target.closest('button')) openIntercept(row.getAttribute('data-ic')); });
    });
    root.querySelectorAll('[data-pass]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var ic = D.INTERCEPTS.filter(function (x) { return x.id === b.getAttribute('data-pass'); })[0];
        ic.status = '已放行';
        window.STAR_LOG('安全', '放行敏感拦截', ic.id);
        UI.toast(ic.id + ' 已放行');
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });
    root.querySelectorAll('[data-block]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var ic = D.INTERCEPTS.filter(function (x) { return x.id === b.getAttribute('data-block'); })[0];
        ic.status = '已拦截';
        window.STAR_LOG('安全', '确认拦截敏感数据', ic.id);
        UI.toast(ic.id + ' 已确认拦截');
        window.STAR_REFRESH_BADGES();
        renderSelf();
      });
    });
    root.querySelector('[data-audit]').addEventListener('click', function () { location.hash = '#/m12'; });

    function renderSelf() { window.STAR_MODS.m09.render(document.getElementById('content')); }
  });

  function openIntercept(id) {
    var ic = D.INTERCEPTS.filter(function (x) { return x.id === id; })[0];
    if (!ic) return;
    UI.drawer('拦截详情 · ' + ic.id,
      '<div class="kv"><div class="kk">规则</div><div class="kv-v">' + UI.esc(ic.rule) + '</div>' +
      '<div class="kk">字段</div><div class="kv-v mono">' + UI.esc(ic.field) + '</div>' +
      '<div class="kk">智能体</div><div class="kv-v">' + UI.esc(ic.agent) + '</div>' +
      '<div class="kk">数据等级</div><div class="kv-v">' + UI.statusBadge(ic.level) + '</div>' +
      '<div class="kk">发起人</div><div class="kv-v">' + UI.esc(ic.user) + '</div></div>' +
      '<div class="sec-title">处置建议</div><div style="font-size:12px;color:var(--text2)">出境字段需逐条审批；共享字段应完成脱敏后放行。</div>',
      '<button class="btn" data-c>关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
