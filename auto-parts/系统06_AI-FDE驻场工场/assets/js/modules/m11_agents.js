/* 成均AI · AI-FDE 驻场工场 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT</span></div>' +
      '<div class="page-desc">作业审查 · 风险提示 · 报告生成</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      html += '<div class="agent-card"><div class="ac-head">' + UI.icon('bot', 18) + '<div><div style="font-size:13px;font-weight:600">' + UI.esc(a.name) + '</div><div class="sub">' + UI.esc(a.scope) + '</div></div>' +
        '<span class="badge green" style="margin-left:auto"><i class="dot"></i>' + a.status + '</span></div>' +
        '<div class="ac-stats"><div><div class="v num">' + a.today + '</div><div class="k">今日任务</div></div>' +
        '<div><div class="v num">' + a.acc + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + UI.icon('okc', 16) + '</div><div class="k">健康</div></div></div>' +
        '<div style="margin-top:10px;display:flex;gap:6px">' +
        (a.id === 'AG-REVIEW' ? '<button class="btn sm primary" data-review="1" style="flex:1">' + UI.icon('check', 12) + ' 执行审查</button>' : '') +
        (a.id === 'AG-RISK' ? '<button class="btn sm primary" data-risk="1" style="flex:1">' + UI.icon('warn', 12) + ' 查看风险</button>' : '') +
        (a.id === 'AG-REPORT' ? '<button class="btn sm primary" data-report="1" style="flex:1">' + UI.icon('copy', 12) + ' 生成报告</button>' : '') +
        '</div></div>';
    });
    html += '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 智能体运行记录</div><div id="agent-flow" style="max-height:260px;overflow-y:auto"></div></div>';

    root.innerHTML = html;
    renderFlow(root);

    var bR = root.querySelector('[data-review]');
    if (bR) bR.addEventListener('click', function () {
      var d = D.DELIVERABLES.filter(function (x) { return x.status === '待验收'; })[0] || D.DELIVERABLES[0];
      D.AGENT_FLOW.unshift({ time: Date.now(), agent: '作业审查智能体', task: '审查交付物 ' + d.id + '（通过）', need: 0 });
      window.WKS_LOG('智能体协同', '作业审查', d.id);
      UI.toast('作业审查完成：' + d.id + ' 通过');
      window.WKS_MODS.m11.render(document.getElementById('content'));
      window.WKS_REFRESH_BADGES();
    });
    var bK = root.querySelector('[data-risk]');
    if (bK) bK.addEventListener('click', function () {
      var item = D.AGENT_FLOW.filter(function (f) { return f.need; })[0] || D.AGENT_FLOW[0];
      if (item) item.need = 0;
      D.NOTIFS.unshift({ t: '风险', msg: '风险提示智能体：已定位并处置 1 项里程碑风险', time: Date.now() });
      window.WKS_LOG('智能体协同', '风险处置', 'PJ-2406');
      UI.toast('风险已处置并生成预案');
      window.WKS_MODS.m11.render(document.getElementById('content'));
      window.WKS_REFRESH_BADGES();
    });
    var bG = root.querySelector('[data-report]');
    if (bG) bG.addEventListener('click', function () {
      var p = D.PROJECTS[0];
      D.DELIVERABLES.unshift({ id: 'DV-' + (530 + D.DELIVERABLES.length), project: p.id, name: p.name + ' · 效果评估报告', type: '报告', status: '待验收', owner: '报告生成智能体', time: Date.now(), method: '效果评估' });
      window.WKS_LOG('智能体协同', '生成报告', p.id);
      UI.toast('效果评估报告已生成并列入交付物');
      window.WKS_MODS.m11.render(document.getElementById('content'));
    });
  });

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    box.innerHTML = D.AGENT_FLOW.slice(0, 9).map(function (f) {
      return '<div class="act-item"><span class="tm">' + UI.relTime(f.time) + '</span><div style="flex:1"><div style="font-size:12px">' + UI.esc(f.agent) + '</div><div class="sub">' + UI.esc(f.task) + '</div></div>' +
        (f.need ? '<span class="badge amber">待处理</span>' : '') + '</div>';
    }).join('');
  }
})();
