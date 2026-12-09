/* 成均AI · 产线工业助手 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { reviews: [], reports: [] };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    if (!st.reviews.length) {
      st.reviews = D.CODE_ASSETS.filter(function (c) { return c.status === '草稿'; }).slice(0, 4).map(function (c) {
        return { id: 'RV-' + c.id, asset: c.id, name: c.name, issue: '发现 1 处阈值硬编码，建议参数化', conf: 88 + (D.CODE_ASSETS.indexOf(c) % 5) * 2, agent: '代码审查智能体' };
      });
    }
    if (!st.reports.length) {
      st.reports = [
        { id: 'RPT-88', name: 'ST-02 压铸压力异常诊断报告', agent: '故障诊断智能体', time: Date.now() - 40 * 60e3, status: '已生成' },
        { id: 'RPT-87', name: 'ST-06 扭矩补偿代码审查报告', agent: '代码审查智能体', time: Date.now() - 90 * 60e3, status: '已生成' }
      ];
    }
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT COLLABORATION</span></div>' +
      '<div class="page-desc">诊断 / 代码审查 / 报告智能体协同 · 低置信度人工复核</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>4 个智能体在线</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">';
    D.AGENTS.forEach(function (a) {
      html += '<div class="agent-card"><div class="ac-head"><span class="ac-ic" style="width:36px;height:36px;border-radius:10px;background:rgba(74,222,128,.12);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(74,222,128,.3)">' + UI.icon('bot', 16) + '</span>' +
        '<div style="flex:1;min-width:0"><div class="ac-name">' + UI.esc(a.name) + '</div><div class="ac-domain">' + UI.esc(a.scope) + '</div></div>' +
        UI.statusBadge(a.status) + '</div>' +
        '<div class="ac-stats"><div><div class="v">' + a.today + '</div><div class="k">今日</div></div></div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 代码审查队列 <span class="badge amber">' + st.reviews.length + '</span></div>';
    st.reviews.forEach(function (r) {
      html += '<div class="issue-row" data-rv="' + r.id + '"><span class="conf-badge" style="flex:none">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.name) + '</div><div class="sub">' + UI.esc(r.issue) + ' · ' + UI.esc(r.agent) + '</div></div>' +
        '<button class="btn sm primary" data-ok="' + r.id + '">采纳</button>' +
        '<button class="btn sm danger" data-no="' + r.id + '">驳回</button></div>';
    });
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 协同报告</div>' +
      '<div style="display:flex;flex-direction:column;gap:9px">';
    st.reports.forEach(function (rp) {
      html += '<div class="issue-row" data-rpt="' + rp.id + '" style="cursor:pointer"><span class="ac-ic" style="width:30px;height:30px;border-radius:8px;background:rgba(74,222,128,.12);color:var(--accent);display:flex;align-items:center;justify-content:center">' + UI.icon('edit', 14) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(rp.name) + '</div><div class="sub">' + UI.esc(rp.agent) + ' · ' + UI.relTime(rp.time) + '</div></div>' +
        UI.statusBadge(rp.status) + '</div>';
    });
    html += '</div><button class="btn primary" data-genrep style="margin-top:10px">' + UI.icon('send', 14) + ' 生成协同报告</button></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-rv]').forEach(function (row) {
      row.addEventListener('click', function (e) { if (e.target.closest('button')) return; location.hash = '#/m09'; });
    });
    root.querySelectorAll('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = st.reviews.filter(function (x) { return x.id === b.getAttribute('data-ok'); })[0];
        var c = D.CODE_ASSETS.filter(function (x) { return x.id === r.asset; })[0];
        if (c) c.status = '已采纳';
        st.reviews = st.reviews.filter(function (x) { return x.id !== r.id; });
        window.COP_LOG('协同', '采纳代码审查结果', r.asset);
        UI.toast('审查结果已采纳');
        window.COP_REFRESH_BADGES();
        renderSelf();
      });
    });
    root.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = st.reviews.filter(function (x) { return x.id === b.getAttribute('data-no'); })[0];
        st.reviews = st.reviews.filter(function (x) { return x.id !== r.id; });
        window.COP_LOG('协同', '驳回代码审查结果', r.asset);
        UI.toast('审查结果已驳回', 'warn');
        renderSelf();
      });
    });
    root.querySelectorAll('[data-rpt]').forEach(function (el) {
      el.addEventListener('click', function () { UI.toast('报告已生成，可导出查看', 'warn'); });
    });
    root.querySelector('[data-genrep]').addEventListener('click', function () {
      var id = 'RPT-' + (90 + st.reports.length);
      st.reports.unshift({ id: id, name: '产线工艺健康度周报', agent: '报告生成智能体', time: Date.now(), status: '已生成' });
      window.COP_LOG('协同', '生成协同报告', id);
      UI.toast('协同报告已生成');
      renderSelf();
    });

    function renderSelf() { window.COP_MODS.m11.render(document.getElementById('content')); }
  });
})();
