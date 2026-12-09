/* 成均AI · 零配件找件方案 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;
  var E = window.FIND_ENGINE;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT COLLABORATION</span></div>' +
      '<div class="page-desc">找件助手 · 适配校验 · 报告生成 · 任务流实时滚动 · 复核队列联动适配规则</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>3 个智能体运行中</span></div></div>';

    /* 智能体卡片 */
    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      html += '<div class="agent-card">' +
        '<div class="ac-head"><span style="width:36px;height:36px;border-radius:10px;background:rgba(56,189,248,.1);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(56,189,248,.25)">' + UI.icon(a.icon, 16) + '</span>' +
        '<div style="flex:1"><div style="font-weight:700;font-size:13px">' + UI.esc(a.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
        window.FIND_BADGE(a.status) + '</div>' +
        '<div class="ac-stats"><div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.acc + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + a.conf + '%</div><div class="k">复核阈值</div></div></div>' +
        '<div style="margin-top:10px;display:flex;gap:6px">' +
        '<button class="btn sm" data-agcfg="' + a.id + '">' + UI.icon('edit', 12) + ' 配置</button>' +
        '<button class="btn sm" data-agtoggle="' + a.id + '">' + UI.icon('refresh', 12) + (a.status === '运行中' ? ' 暂停' : ' 启动') + '</button></div></div>';
    });
    html += '</div>';

    /* 任务流 + 复核队列 */
    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能体任务流（实时滚动）</div>' +
      '<div id="ag-flow" style="max-height:340px;overflow-y:auto">';
    D.AGENT_FLOW.forEach(function (f) {
      html += '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">' + UI.relTime(f.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.agent) + '</div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(f.task) + '</div></div>' +
        (f.need ? '<span class="badge amber">待复核</span>' : '<span class="badge green">已归档</span>') + '</div>';
    });
    html += '</div></div>';

    html += '<div><div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 适配校验复核队列 <span class="badge amber">' + D.AGENT_REVIEW.length + '</span></div>' +
      '<div style="max-height:210px;overflow-y:auto">';
    D.AGENT_REVIEW.forEach(function (r) {
      html += '<div class="issue-row" data-rv="' + r.id + '">' +
        '<span class="conf-badge" style="flex:none;font-family:var(--mono);font-size:10px;padding:1px 7px;border-radius:6px;background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.2);color:var(--accent)">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.ruleName) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.ruleId) + ' · ' + UI.esc(r.cat) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        '<button class="btn sm primary" data-agok="' + r.id + '">采纳</button>' +
        '<button class="btn sm danger" data-agno="' + r.id + '">驳回</button></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 协同规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>适配校验置信度 ≥ 阈值直接生效，低于阈值进入人工复核</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>找件助手结果仅作参考，最终询价由运营确认</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>经营报告草稿须人工复核后发布</div></div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-agcfg]').forEach(function (b) {
      b.addEventListener('click', function () { cfgAgent(b.getAttribute('data-agcfg')); });
    });
    root.querySelectorAll('[data-agtoggle]').forEach(function (b) {
      b.addEventListener('click', function () { toggleAgent(b.getAttribute('data-agtoggle')); });
    });
    root.querySelectorAll('[data-agok]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        review(b.getAttribute('data-agok'), true);
      });
    });
    root.querySelectorAll('[data-agno]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        review(b.getAttribute('data-agno'), false);
      });
    });

    /* 任务流实时滚动：每秒偶发新增 */
    E.on('sec', function () {
      var box = root.querySelector('#ag-flow');
      if (!box) return;
      if (Math.random() < 0.25) {
        var names = ['找件助手', '适配校验', '报告生成'];
        var tasks = ['找件匹配完成，结果已写回找件工具', '适配校验完成，规则已更新', '报告草稿增量刷新'];
        D.AGENT_FLOW.unshift({ time: Date.now(), agent: names[Math.floor(Math.random() * 3)], task: tasks[Math.floor(Math.random() * 3)], need: 0 });
        box.insertAdjacentHTML('afterbegin', '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">刚刚</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(D.AGENT_FLOW[0].agent) + '</div>' +
          '<div style="font-size:11px;color:var(--text3)">' + UI.esc(D.AGENT_FLOW[0].task) + '</div></div>' +
          '<span class="badge green">已归档</span></div>');
        if (D.AGENT_FLOW.length > 40) D.AGENT_FLOW.length = 40;
      }
    });
  });

  function toggleAgent(id) {
    var a = D.AGENTS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    a.status = a.status === '运行中' ? '已暂停' : '运行中';
    window.FIND_LOG('智能体', '切换智能体状态', a.id + ' → ' + a.status);
    UI.toast(a.name + ' 已' + a.status);
    window.FIND_MODS.m11.render(document.getElementById('content'));
  }

  function cfgAgent(id) {
    var a = D.AGENTS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var md = UI.modal('智能体配置 · ' + a.name,
      '<div class="form-row"><div class="label">复核置信度阈值（%）</div><input class="input num" type="number" id="ag-th" value="' + a.conf + '"></div>' +
      '<div class="form-row"><div class="label">接管范围</div><input class="input" id="ag-scope" value="' + UI.esc(a.scope) + '"></div>' +
      '<div class="form-row" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="ag-on" checked style="accent-color:#38bdf8"><span style="font-size:12.5px">启用自动写回</span></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      a.conf = parseInt(document.getElementById('ag-th').value, 10) || 90;
      a.scope = document.getElementById('ag-scope').value || a.scope;
      window.FIND_LOG('智能体', '编辑智能体配置', a.id + ' 阈值 ' + a.conf + '%');
      UI.closeModal();
      UI.toast('配置已保存并热生效');
      window.FIND_MODS.m11.render(document.getElementById('content'));
    });
  }

  function review(id, ok) {
    var r = D.AGENT_REVIEW.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== id; });
    var rule = D.ADAPTER_RULES.filter(function (x) { return x.id === r.ruleId; })[0];
    if (rule) {
      if (ok) { rule.status = '生效'; rule.conflictNote = ''; }
      else { rule.status = '冲突'; rule.conflictNote = '适配校验复核驳回，待人工裁定'; }
    }
    window.FIND_LOG('智能体', ok ? '复核采纳适配校验' : '驳回适配校验', r.ruleId);
    UI.toast(ok ? '已采纳，规则 ' + r.ruleId + ' 生效' : '已驳回，规则 ' + r.ruleId + ' 标记为冲突', ok ? 'success' : 'warn');
    window.FIND_REFRESH_BADGES();
    window.FIND_MODS.m11.render(document.getElementById('content'));
  }
})();
