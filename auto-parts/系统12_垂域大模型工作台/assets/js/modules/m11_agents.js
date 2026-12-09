/* 成均AI · 垂域大模型工作台 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT ORCHESTRATION</span></div>' +
      '<div class="page-desc">检索增强 → 生成 → 合规审查 任务流编排</div></div>' +
      '<div class="page-actions"><button class="btn sm primary" id="btn-run">' + UI.icon('bot', 13) + ' 触发编排</button></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 智能体编排流水线</div>' +
      '<div class="agent-pipe" id="agent-pipe">' +
      D.AGENTS.map(function (a, i) {
        return (i > 0 ? '<span class="ap-arrow">' + UI.icon('chev', 13) + '</span>' : '') +
          '<div class="ap-node" data-ag="' + a.id + '">' + UI.icon('ai', 14) + '<span>' + UI.esc(a.name) + '</span></div>';
      }).join('') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">' +
      D.AGENTS.map(function (a) {
        return '<div class="agent-card" data-ag="' + a.id + '" style="cursor:pointer">' +
          '<div class="ac-head"><div class="qi" style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:rgba(244,114,182,.12);color:var(--accent);border:1px solid rgba(244,114,182,.25)">' + UI.icon('ai', 16) + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(a.name) + '</div>' +
          '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.role) + '</div></div></div>' +
          '<div class="ac-stats"><div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日执行</div></div>' +
          '<div><div class="v" style="color:var(--green)">' + UI.icon('check', 14) + '</div><div class="k">' + a.status + '</div></div></div></div>';
      }).join('') + '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 任务流（实时新增）</div>' +
      '<div id="agent-flow" style="max-height:320px;overflow-y:auto"></div></div>';

    root.innerHTML = html;

    renderFlow(root);

    root.querySelectorAll('[data-ag]').forEach(function (el) {
      el.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === el.getAttribute('data-ag'); })[0];
        if (!a) return;
        UI.modal(a.name,
          '<div class="kv"><div class="kk">智能体</div><div class="kv-v">' + UI.esc(a.name) + '</div>' +
          '<div class="kk">职责</div><div class="kv-v">' + UI.esc(a.role) + '</div>' +
          '<div class="kk">今日执行</div><div class="kv-v">' + UI.fmtNum(a.today) + ' 次</div>' +
          '<div class="kk">状态</div><div class="kv-v"><span class="badge green"><i class="dot"></i>' + a.status + '</span></div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    root.querySelector('#btn-run').addEventListener('click', function () {
      D.AGENT_FLOW.unshift({ time: Date.now(), agent: D.AGENTS[0].name, task: '手动触发：编排流水线执行完成，3 智能体协同', need: 0 });
      window.VLW_LOG('智能体', '触发编排流水线', '3 智能体');
      UI.toast('编排流水线已执行');
      renderFlow(root);
    });
    E.on('agent', function () { renderFlow(root); });
  });

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    if (!box) return;
    box.innerHTML = D.AGENT_FLOW.slice(0, 16).map(function (f) {
      return '<div class="ar-item"><span class="ar-ic">' + UI.icon('ai', 14) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(f.agent) + (f.need ? ' <span class="badge amber">待复核</span>' : '') + '</div>' +
        '<div style="font-size:10.5px;color:var(--text2)">' + UI.esc(f.task) + '</div></div>' +
        '<span style="font-size:10px;color:var(--text3)">' + UI.relTime(f.time) + '</span></div>';
    }).join('');
  }
})();
