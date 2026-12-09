/* 成均AI · 后市场 AI 交易助手 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;
  var E = window.TX_ENGINE;

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  var AG_ICON = { 'AG-ID': 'scan', 'AG-IQ': 'send', 'AG-QA': 'bot' };

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT COLLAB</span></div>' +
      '<div class="page-desc">识别 · 询价 · 问答智能体 · 复核队列 · 任务流 · 阈值可配</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + D.AGENTS.filter(function (a) { return a.on; }).length + ' 个智能体运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      html += '<div class="agent-card' + (a.on ? '' : ' off') + '">' +
        '<div class="ac-head"><span style="width:36px;height:36px;border-radius:10px;background:rgba(251,191,36,.1);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(251,191,36,.25)">' + UI.icon(AG_ICON[a.id] || 'bot', 16) + '</span>' +
        '<div style="flex:1"><div style="font-weight:700;font-size:13px">' + UI.esc(a.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
        '<span class="toggle ' + (a.on ? 'on' : '') + '" data-on="' + a.id + '"></span></div>' +
        '<div class="ac-stats">' +
        '<div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.acc + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + a.conf + '%</div><div class="k">复核阈值</div></div></div>' +
        '<div style="margin-top:10px;display:flex;gap:6px">' +
        '<button class="btn sm" data-cfg="' + a.id + '">' + UI.icon('edit', 12) + ' 阈值</button>' +
        '<span class="badge ' + (a.on ? 'green' : 'gray') + '" style="margin-left:auto"><i class="dot"></i>' + (a.on ? a.status : '已停用') + '</span></div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    /* 任务流 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能体任务流（实时滚动）</div>' +
      '<div id="ag-flow" style="max-height:330px;overflow-y:auto">';
    D.AGENT_FLOW.forEach(function (f) {
      html += '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:50px">' + UI.relTime(f.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.agent) + '</div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(f.task) + '</div></div>' +
        (f.need ? '<span class="badge amber">待复核</span>' : '<span class="badge green">已归档</span>') + '</div>';
    });
    html += '</div></div>';

    /* 复核队列 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 人工复核队列 <span class="badge amber">' + D.AGENT_REVIEW.length + '</span></div>' +
      '<div style="max-height:210px;overflow-y:auto">';
    if (!D.AGENT_REVIEW.length) html += UI.empty('复核队列已清空');
    D.AGENT_REVIEW.forEach(function (r) {
      html += '<div class="issue-row">' +
        '<span class="conf-badge" style="flex:none;background:rgba(251,191,36,.08);border-color:rgba(251,191,36,.2);color:var(--accent)">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.part) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.oe) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        '<button class="btn sm primary" data-ok="' + r.id + '">通过</button>' +
        '<button class="btn sm danger" data-no="' + r.id + '">驳回</button></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 协同规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>识别置信度 ≥ 阈值直接写回，低于阈值进入人工复核</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>询价比价结果仅作推荐，最终报价由人工确认</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>问答结论需人工复核后归档</div></div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    /* 开关 */
    root.querySelectorAll('[data-on]').forEach(function (t) {
      t.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === t.getAttribute('data-on'); })[0];
        a.on = !a.on; a.status = a.on ? '运行中' : '已停用';
        window.TX_LOG('智能体', (a.on ? '启用' : '停用') + '智能体', a.id);
        UI.toast(a.name + ' 已' + (a.on ? '启用' : '停用'));
        window.TX_MODS.m11.render(document.getElementById('content'));
      });
    });
    /* 阈值 */
    root.querySelectorAll('[data-cfg]').forEach(function (b) {
      b.addEventListener('click', function () { editThresh(b.getAttribute('data-cfg')); });
    });
    /* 复核 */
    root.querySelectorAll('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () { reviewAgent(b.getAttribute('data-ok'), true); });
    });
    root.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function () { reviewAgent(b.getAttribute('data-no'), false); });
    });

    /* 任务流实时滚动 */
    E.on('inquiry', function () {
      var box = root.querySelector('#ag-flow');
      if (!box) return;
      var flows = ['识别智能体处理新询价配件', '询价智能体拉取供应站报价', '问答智能体检索知识库'];
      var f = { time: Date.now(), agent: ['配件识别智能体', '智能询价智能体', '知识问答智能体'][Math.floor(Math.random() * 3)], task: flows[Math.floor(Math.random() * 3)], need: 0 };
      D.AGENT_FLOW.unshift(f);
      box.insertAdjacentHTML('afterbegin', '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:50px">刚刚</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.agent) + '</div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(f.task) + '</div></div><span class="badge green">已归档</span></div>');
      if (D.AGENT_FLOW.length > 60) D.AGENT_FLOW.length = 60;
    });
  });

  function editThresh(id) {
    var a = D.AGENTS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    UI.modal('编辑智能体阈值 · ' + a.name,
      '<div class="form-row"><div class="label">复核置信度阈值（%）</div><input class="input num" id="ag-th" type="number" value="' + a.conf + '"></div>' +
      '<div class="form-row"><div class="label">接管范围</div><input class="input" id="ag-scope" value="' + UI.esc(a.scope) + '"></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      a.conf = parseInt(document.getElementById('ag-th').value, 10) || 90;
      a.scope = document.getElementById('ag-scope').value || a.scope;
      window.TX_LOG('智能体', '编辑智能体阈值', a.id + ' 阈值 ' + a.conf + '%');
      UI.closeModal();
      UI.toast('阈值已保存并热生效');
      window.TX_MODS.m11.render(document.getElementById('content'));
    });
  }

  function reviewAgent(id, pass) {
    var idx = -1;
    D.AGENT_REVIEW.forEach(function (r, i) { if (r.id === id) idx = i; });
    if (idx < 0) return;
    var r = D.AGENT_REVIEW[idx];
    D.AGENT_REVIEW.splice(idx, 1);
    if (pass) {
      /* 联动：通过后识别结果生成询价（m11 → m03） */
      var sku = D.SKUS.filter(function (x) { return x.id === r.sku; })[0];
      var cust = D.CUSTOMERS[0];
      D.INQUIRIES.unshift({
        id: 'RT-' + (6500 + Math.floor(Math.random() * 90)), custId: cust.id, cust: cust.name,
        part: r.part, sku: r.sku, oe: r.oe, qty: 1, target: Math.round((sku ? sku.price : 100) * 0.94), budget: Math.round((sku ? sku.price : 100) * 0.94),
        status: '待处理', priority: '中', time: Date.now(), owner: D.PEOPLE[0], note: '智能体复核通过', quoteId: null, orderId: null
      });
    }
    window.TX_LOG('智能体', pass ? '复核通过识别结果' : '复核驳回识别结果', r.id + ' ' + r.oe);
    window.TX_REFRESH_BADGES();
    UI.toast('复核' + (pass ? '通过' : '驳回') + ' · ' + r.part, pass ? 'success' : 'warn');
    window.TX_MODS.m11.render(document.getElementById('content'));
  }
})();
