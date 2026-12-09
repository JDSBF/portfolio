/* 成均AI · 数字件档案平台 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { sel: 0 };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT COLLAB</span></div>' +
      '<div class="page-desc">档案审查 · 履历生成 · 报告 · 多智能体协同</div></div>' +
      '<div class="page-actions"><button class="btn sm primary" id="btn-run">' + UI.icon('bot', 13) + ' 触发协同</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' + D.AGENTS.map(function (a, i) {
      return '<div class="agent-card" data-ag="' + i + '" style="cursor:pointer;' + (st.sel === i ? 'border-color:rgba(148,163,184,.5)' : '') + '">' +
        '<div class="ac-head"><div class="qi" style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:rgba(148,163,184,.1);color:var(--accent);border:1px solid rgba(148,163,184,.2)">' + UI.icon('ai', 16) + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(a.name) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div></div>' +
        '<div class="ac-stats"><div><div class="v">' + a.today + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.rate + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v" style="color:var(--green)">' + UI.icon('check', 14) + '</div><div class="k">' + a.status + '</div></div></div></div>';
    }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 协同任务编排</div>' +
      '<div class="tl"><div class="tl-node act"><div class="dot"></div><div class="tt">档案审查智能体 <span class="badge blue">步骤 1</span></div><div class="td">扫描完整度 / 字段合规，输出审查结论</div></div>' +
      '<div class="tl-node"><div class="dot"></div><div class="tt">履历生成智能体 <span class="badge blue">步骤 2</span></div><div class="td">基于审查结论生成质量履历草稿</div></div>' +
      '<div class="tl-node"><div class="dot"></div><div class="tt">报告智能体 <span class="badge blue">步骤 3</span></div><div class="td">汇总生成档案健康周报草稿</div></div></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 执行记录（实时新增）</div>' +
      '<div id="agent-run" class="agent-run"></div></div>';
    html += '</div>';

    root.innerHTML = html;

    renderRun(root);

    root.querySelectorAll('[data-ag]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.sel = +el.getAttribute('data-ag');
        var a = D.AGENTS[st.sel];
        UI.modal(a.name,
          '<div class="kv"><div class="kk">智能体</div><div class="kv-v">' + UI.esc(a.name) + '</div>' +
          '<div class="kk">职责范围</div><div class="kv-v">' + UI.esc(a.scope) + '</div>' +
          '<div class="kk">今日处理</div><div class="kv-v">' + a.today + ' 次</div>' +
          '<div class="kk">准确率</div><div class="kv-v">' + a.rate + '%</div>' +
          '<div class="kk">状态</div><div class="kv-v"><span class="badge green"><i class="dot"></i>' + a.status + '</span></div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    root.querySelector('#btn-run').addEventListener('click', function () {
      var a = D.AGENTS[st.sel];
      D.AGENT_RUN.unshift({ time: Date.now(), agent: a.name, task: '手动触发：' + a.scope + ' 任务完成', need: 0 });
      window.DPA_LOG('智能体', '触发协同任务', a.name);
      UI.toast(a.name + ' 已执行协同任务');
      renderRun(root);
    });
    E.on('agent', function () { renderRun(root); });
  });

  function renderRun(root) {
    var box = root.querySelector('#agent-run');
    if (!box) return;
    box.innerHTML = D.AGENT_RUN.slice(0, 14).map(function (r) {
      return '<div class="ar-item"><span class="ar-ic">' + UI.icon('ai', 14) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(r.agent) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text2)">' + UI.esc(r.task) + '</div></div>' +
        '<span style="font-size:10px;color:var(--text3)">' + UI.relTime(r.time) + '</span></div>';
    }).join('');
  }
})();
