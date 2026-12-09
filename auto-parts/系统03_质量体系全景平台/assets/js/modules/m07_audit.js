/* 成均AI · 质量体系全景平台 — M07 审核与评审管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var st = { tab: 'audit', type: '全部', ncrStatus: '全部' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function typeBadge(t) {
    return t === '内审' ? 'blue' : t === '外审' ? 'violet' : t === '客户审核' ? 'amber' : t === '管理评审' ? 'green' : 'gray';
  }

  page('m07', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">审核与评审管理<span class="tag">AUDIT &amp; REVIEW</span></div>' +
      '<div class="page-desc">内审 / 外审 / 客户审核计划与不符合项闭环</div></div>' +
      '<div class="page-actions"><span class="badge amber"><i class="dot"></i>待审核 ' + D.AUDITS.filter(function (a) { return a.status === '待审核'; }).length + ' 场</span></div></div>';

    html += '<div class="tabs">' +
      '<div class="tab' + (st.tab === 'audit' ? ' on' : '') + '" data-tab="audit">审核计划</div>' +
      '<div class="tab' + (st.tab === 'ncr' ? ' on' : '') + '" data-tab="ncr">不符合项闭环</div></div>';
    html += '<div id="m07-body" style="margin-top:12px"></div>';
    root.innerHTML = html;
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); window.QMS_MODS.m07.render(document.getElementById('content')); });
    });
    if (st.tab === 'audit') renderAudit(root); else renderNcr(root);
  });

  function renderAudit(root) {
    var box = root.querySelector('#m07-body');
    var list = D.AUDITS.filter(function (a) { return st.type === '全部' || a.type === st.type; });
    box.innerHTML = '<div class="card"><div class="toolbar">' +
      ['全部', '内审', '外审', '客户审核', '过程审核', '管理评审'].map(function (t) { return '<button class="filter-chip ' + (st.type === t ? 'on' : '') + '" data-t="' + t + '">' + t + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm primary" data-new>' + UI.icon('plus', 12) + ' 新增审核计划</button></div>' +
      '<table class="tbl"><thead><tr><th>编号</th><th>类型</th><th>范围</th><th>审核员</th><th>日期</th><th>不符合项</th><th>状态</th></tr></thead><tbody>' +
      list.map(function (a) {
        return '<tr data-a="' + a.id + '"><td class="mono sub">' + UI.esc(a.id) + '</td><td><span class="badge ' + typeBadge(a.type) + '">' + a.type + '</span></td>' +
          '<td>' + UI.esc(a.scope) + '</td><td>' + UI.esc(a.auditor) + '</td><td class="num">' + (a.date > Date.now() ? E.daysLeft(a.date) + ' 天后' : UI.relTime(a.date)) + '</td>' +
          '<td class="num">' + (a.major > 0 ? '<span class="badge red">严重 ' + a.major + '</span> ' : '') + (a.minor > 0 ? '<span class="badge amber">一般 ' + a.minor + '</span>' : (a.findings === 0 && a.status !== '已关闭' ? '—' : '')) + '</td>' +
          '<td>' + UI.statusBadge(a.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    box.querySelectorAll('[data-t]').forEach(function (c) {
      c.addEventListener('click', function () { st.type = c.getAttribute('data-t'); renderAudit(root); });
    });
    box.querySelectorAll('[data-a]').forEach(function (tr) {
      tr.addEventListener('click', function () { openAudit(tr.getAttribute('data-a')); });
    });
    box.querySelector('[data-new]').addEventListener('click', function () {
      UI.modal('新增审核计划', '<div class="form-row"><label class="label">类型</label><select class="select" id="au-type"><option>内审</option><option>外审</option><option>客户审核</option><option>过程审核</option><option>管理评审</option></select></div>' +
        '<div class="form-row"><label class="label">范围</label><input class="input" id="au-scope" value="质量管理体系覆盖过程"></div>' +
        '<div class="form-row c2"><div><label class="label">审核员</label><select class="select" id="au-auditor">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="label">负责人</label><select class="select" id="au-owner">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">保存</button>');
      var m = document.querySelector('.modal');
      m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
      m.querySelector('[data-f="ok"]').addEventListener('click', function () {
        D.AUDITS.unshift({ id: 'AU-26' + (10 + D.AUDITS.length), type: m.querySelector('#au-type').value, scope: m.querySelector('#au-scope').value, auditor: m.querySelector('#au-auditor').value, date: Date.now() + 14 * 86400e3, status: '待审核', findings: 0, major: 0, minor: 0, owner: m.querySelector('#au-owner').value });
        window.QMS_LOG('审核', '新增审核计划', 'AU-26xx');
        UI.closeModal(); UI.toast('审核计划已新增');
        if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
        renderAudit(root);
      });
    });
  }

  function openAudit(id) {
    var a = D.AUDITS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var ncs = D.NCRS.filter(function (n) { return n.auditId === a.id; });
    var body = '<div class="kv"><div class="kk">编号 / 类型</div><div class="kv-v mono">' + UI.esc(a.id) + ' · ' + UI.esc(a.type) + '</div>' +
      '<div class="kk">范围</div><div class="kv-v">' + UI.esc(a.scope) + '</div>' +
      '<div class="kk">审核员</div><div class="kv-v">' + UI.esc(a.auditor) + '</div>' +
      '<div class="kk">不符合项</div><div class="kv-v num">严重 ' + a.major + ' · 一般 ' + a.minor + '</div></div>';
    body += '<div class="sec-title">不符合项清单</div>';
    if (!ncs.length) body += UI.empty('本场审核暂无不符合项');
    ncs.forEach(function (n) {
      body += '<div class="issue-row" style="cursor:pointer" data-ncr="' + n.id + '"><span class="badge ' + (n.grade === '严重' ? 'red' : 'amber') + '">' + n.grade + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(n.content) + '</div><div class="mono sub" style="font-size:10px">' + UI.esc(n.id) + ' · 条款 ' + UI.esc(n.clause) + '</div></div>' + UI.statusBadge(n.status) + '</div>';
    });
    UI.drawer(a.id + ' · 审核详情', body, '<button class="btn" data-f="c">关闭</button>', 560);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-ncr]').forEach(function (el) {
      el.addEventListener('click', function () { UI.closeDrawer(); openNcr(el.getAttribute('data-ncr')); });
    });
  }

  function renderNcr(root) {
    var box = root.querySelector('#m07-body');
    var list = D.NCRS.filter(function (n) { return st.ncrStatus === '全部' || n.status === st.ncrStatus; });
    box.innerHTML = '<div class="card"><div class="toolbar">' +
      ['全部', '待整改', '整改中', '待验证', '已关闭'].map(function (s) { return '<button class="filter-chip ' + (st.ncrStatus === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm primary" data-new>' + UI.icon('plus', 12) + ' 新增不符合项</button></div>' +
      '<table class="tbl"><thead><tr><th>编号</th><th>条款</th><th>不符合项内容</th><th>严重度</th><th>关联 CAPA</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      list.map(function (n) {
        return '<tr data-n="' + n.id + '"><td class="mono sub">' + UI.esc(n.id) + '</td><td class="mono sub">' + UI.esc(n.clause) + '</td><td>' + UI.esc(n.content) + '</td>' +
          '<td><span class="badge ' + (n.grade === '严重' ? 'red' : 'amber') + '">' + n.grade + '</span></td>' +
          '<td class="mono sub">' + (n.capaId || '—') + '</td><td>' + UI.statusBadge(n.status) + '</td>' +
          '<td><button class="btn sm" data-adv="' + n.id + '">' + (n.status === '已关闭' ? '查看' : '推进') + '</button></td></tr>';
      }).join('') + '</tbody></table></div>';
    box.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.ncrStatus = c.getAttribute('data-s'); renderNcr(root); });
    });
    box.querySelectorAll('[data-n]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openNcr(tr.getAttribute('data-n')); });
    });
    box.querySelectorAll('[data-adv]').forEach(function (b) {
      b.addEventListener('click', function () { advanceNcr(b.getAttribute('data-adv'), root); });
    });
    box.querySelector('[data-new]').addEventListener('click', function () {
      UI.modal('新增不符合项', '<div class="form-row"><label class="label">条款</label><input class="input" id="nc-clause" value="8.5.1"></div>' +
        '<div class="form-row"><label class="label">内容</label><textarea class="input" id="nc-content">生产过程监控记录不完整</textarea></div>' +
        '<div class="form-row"><label class="label">严重度</label><select class="select" id="nc-grade"><option>一般</option><option>严重</option></select></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">保存并生成 CAPA</button>');
      var m = document.querySelector('.modal');
      m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
      m.querySelector('[data-f="ok"]').addEventListener('click', function () {
        var id = 'NC-52' + (10 + D.NCRS.length);
        D.NCRS.push({ id: id, auditId: null, clause: m.querySelector('#nc-clause').value, content: m.querySelector('#nc-content').value, grade: m.querySelector('#nc-grade').value, status: '待整改', capaId: null, owner: D.PEOPLE[0], due: Date.now() + 7 * 86400e3 });
        var cid = 'CA-' + (1300 + D.CAPAS.length);
        D.CAPAS.push({ id: cid, src: id, srcType: '审核不符合', content: '针对不符合项整改：' + m.querySelector('#nc-content').value, step: 0, status: '待分析', owner: D.PEOPLE[0], due: Date.now() + 7 * 86400e3, why: '', verify: '' });
        window.QMS_LOG('审核', '新增不符合项并生成 CAPA', id);
        UI.closeModal(); UI.toast(id + ' 已保存，生成 CAPA ' + cid);
        if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
        renderNcr(root);
      });
    });
  }

  function advanceNcr(id, root) {
    var n = D.NCRS.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    var order = ['待整改', '整改中', '待验证', '已关闭'];
    var idx = order.indexOf(n.status);
    if (idx < order.length - 1) {
      n.status = order[idx + 1];
      window.QMS_LOG('审核', '推进不符合项闭环', n.id);
      UI.toast(n.id + ' → ' + n.status);
      if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      renderNcr(root);
    }
  }

  function openNcr(id) {
    var n = D.NCRS.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    UI.drawer(n.id + ' · 不符合项', '<div class="kv"><div class="kk">条款</div><div class="kv-v mono">' + UI.esc(n.clause) + '</div>' +
      '<div class="kk">内容</div><div class="kv-v">' + UI.esc(n.content) + '</div>' +
      '<div class="kk">严重度</div><div class="kv-v">' + n.grade + '</div>' +
      '<div class="kk">关联 CAPA</div><div class="kv-v mono">' + (n.capaId || '—') + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + n.status + '</div></div>',
      '<button class="btn" data-f="c">关闭</button>', 520);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
