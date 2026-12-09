/* 成均AI · NPI 质量同步导入平台 — M11 智能审查中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;
  var E = window.NPI_ENGINE;

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }
  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m11', function (root) {
    var p = curProj();
    var reviews = D.AGENT_REVIEW.filter(function (r) { return r.proj === p.id; });
    var html = '<div class="page-head"><div><div class="page-title">智能审查中心<span class="tag">AI REVIEW</span></div>' +
      '<div class="page-desc">检查表自动审查 · 风险提示 · 报告草稿 · 低置信度人工复核</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>3 个审查智能体运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      var icon = a.id === 'AG-G' ? 'check' : a.id === 'AG-R' ? 'warn' : 'edit';
      html += '<div class="agent-card">' +
        '<div class="ac-head"><span class="ai" style="width:36px;height:36px;border-radius:10px;background:rgba(129,140,248,.1);color:#a5b4fc;display:flex;align-items:center;justify-content:center;border:1px solid rgba(129,140,248,.25)">' + UI.icon(icon, 16) + '</span>' +
        '<div style="flex:1"><div style="font-weight:700;font-size:13px">' + UI.esc(a.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
        '<span class="badge green"><i class="dot"></i>运行中</span></div>' +
        '<div class="ac-stats">' +
        '<div><div class="v">' + a.today + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.acc + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + (a.id === 'AG-G' ? '12' : a.id === 'AG-R' ? '8' : '3') + '</div><div class="k">本周标记</div></div></div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    /* 审查流 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能审查流（实时）</div>' +
      '<div id="rev-stream" style="max-height:380px;overflow-y:auto"></div></div>';

    /* 复核队列 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 人工复核队列 <span class="badge amber">' + reviews.length + '</span></div>' +
      '<div style="max-height:240px;overflow-y:auto">';
    reviews.forEach(function (r) {
      html += '<div class="issue-row" data-rv="' + r.id + '">' +
        '<span class="conf-badge" style="flex:none">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.text) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.id) + ' · ' + UI.esc(r.proj) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        '<button class="btn sm primary" data-ok="' + r.id + '">采纳</button>' +
        '<button class="btn sm danger" data-no="' + r.id + '">驳回</button></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 审查规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>阶段门清单证据自动核验（佐证文件 / 记录完整性）</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>FMEA 与问题表扫描，RPN 超限与逾期自动提示</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>报告草稿必须人工复核后发布</div></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderStream(root);
    root.querySelectorAll('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-ok'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== r.id; });
        D.ISSUES.unshift({
          id: 'ISS-' + (180 + D.ISSUES.length), proj: r.proj, title: r.text, src: '智能体审查',
          status: '打开', sev: '中', owner: D.PEOPLE[0], due: Date.now() + 2 * 86400e3, time: Date.now()
        });
        window.NPI_LOG('智能审查', '复核采纳审查标记', r.id);
        UI.toast('已采纳并写入问题跟踪表');
        window.NPI_REFRESH_BADGES();
        window.NPI_MODS.m11.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-no'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== r.id; });
        window.NPI_LOG('智能审查', '复核驳回审查标记', r.id);
        UI.toast('已驳回，标记作废', 'warn');
        window.NPI_REFRESH_BADGES();
        window.NPI_MODS.m11.render(document.getElementById('content'));
      });
    });

    E.on('review', function () { renderStream(root); });
  });

  function renderStream(root) {
    var box = root.querySelector('#rev-stream');
    if (!box) return;
    var items = E.live.reviews.slice(0, 12);
    if (!items.length) { box.innerHTML = UI.empty('审查事件将在此滚动'); return; }
    box.innerHTML = items.map(function (r) {
      return '<div class="review-row"><span class="rt">' + UI.relTime(r.time) + '</span>' +
        '<div class="ra"><b>' + UI.esc(r.agent) + '</b> · ' + UI.esc(r.task) +
        (r.need ? ' <span class="badge amber">待复核</span>' : '') + '</div></div>';
    }).join('');
  }
})();
