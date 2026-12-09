/* 成均AI · FDE 质量前置平台 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT COLLABORATION</span></div>' +
      '<div class="page-desc">缺陷初判 · 根因检索 · 报告生成 · 低置信度人工复核 · 阈值可配</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>3 个智能体运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      var icon = a.id === 'AG-V' ? 'eye' : a.id === 'AG-R' ? 'search' : 'edit';
      html += '<div class="agent-card">' +
        '<div class="ac-head"><span class="ai" style="width:36px;height:36px;border-radius:10px;background:rgba(34,211,238,.1);color:var(--cyan);display:flex;align-items:center;justify-content:center;border:1px solid rgba(34,211,238,.25)">' + UI.icon(icon, 16) + '</span>' +
        '<div style="flex:1"><div style="font-weight:700;font-size:13px">' + UI.esc(a.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
        '<span class="badge green"><i class="dot"></i>' + a.status + '</span></div>' +
        '<div class="ac-stats">' +
        '<div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.acc + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + a.conf + '%</div><div class="k">复核阈值</div></div></div>' +
        '<div style="margin-top:10px;display:flex;gap:6px">' +
        '<button class="btn sm" data-ag-cfg="' + a.id + '">' + UI.icon('edit', 12) + ' 配置</button>' +
        '<button class="btn sm" data-ag-log="' + a.id + '">' + UI.icon('history', 12) + ' 运行记录</button></div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    /* 任务流 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能体任务流（实时）</div>' +
      '<div id="ag-flow" style="max-height:340px;overflow-y:auto">';
    D.AGENT_FLOW.forEach(function (f) {
      html += '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">' + UI.relTime(f.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.agent) + '</div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(f.task) + '</div></div>' +
        (f.need ? '<span class="badge amber">待复核</span>' : '<span class="badge green">已归档</span>') + '</div>';
    });
    html += '</div></div>';

    /* 复核队列 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 人工复核队列 <span class="badge amber">' + D.AGENT_REVIEW.length + '</span></div>' +
      '<div style="max-height:210px;overflow-y:auto">';
    D.AGENT_REVIEW.forEach(function (r) {
      html += '<div class="issue-row" data-rv="' + r.id + '">' +
        '<span class="conf-badge" style="flex:none">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.type) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.evId) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        '<button class="btn sm primary" data-agok="' + r.id + '">采纳</button>' +
        '<button class="btn sm danger" data-agno="' + r.id + '">驳回</button></div>';
    });
    html += '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 协同规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>初判置信度 ≥ 阈值直接写回事件，低于阈值进入人工复核</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>根因检索结果仅作参考，最终结论由 FDE 确认</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>周报草稿必须人工复核后发布</div></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-rv]').forEach(function (row) {
      row.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        location.hash = '#/m04';
      });
    });
    root.querySelectorAll('[data-agok]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-agok'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== r.id; });
        var ev = D.EVENTS.filter(function (x) { return x.id === r.evId; })[0];
        if (ev) { ev.status = '响应中'; ev.owner = D.PEOPLE[0]; }
        window.FDE_LOG('智能体', '复核采纳初判结果', r.evId);
        UI.toast('已采纳，事件进入响应');
        window.FDE_REFRESH_BADGES();
        window.FDE_MODS.m11.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-agno]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-agno'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== r.id; });
        window.FDE_LOG('智能体', '复核驳回初判结果', r.evId);
        UI.toast('已驳回，初判结果作废', 'warn');
        window.FDE_REFRESH_BADGES();
        window.FDE_MODS.m11.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-ag-cfg]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === b.getAttribute('data-ag-cfg'); })[0];
        var md = UI.modal('智能体配置 · ' + a.name,
          '<div class="form-row"><div class="label">复核置信度阈值（%）</div><input class="input num" type="number" id="ag-th" value="' + a.conf + '"></div>' +
          '<div class="form-row"><div class="label">接管范围</div><input class="input" id="ag-scope" value="' + UI.esc(a.scope) + '"></div>' +
          '<div class="form-row" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="ag-on" checked style="accent-color:#0ea5e9"><span style="font-size:12.5px">启用自动写回</span></div>',
          '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
          a.conf = parseInt(document.getElementById('ag-th').value, 10) || 90;
          a.scope = document.getElementById('ag-scope').value || a.scope;
          window.FDE_LOG('智能体', '编辑智能体配置', a.id + ' 阈值 ' + a.conf + '%');
          UI.closeModal();
          UI.toast('配置已保存并热生效');
          window.FDE_MODS.m11.render(document.getElementById('content'));
        });
      });
    });
    root.querySelectorAll('[data-ag-log]').forEach(function (b) {
      b.addEventListener('click', function () {
        UI.toast('运行记录已按时间倒序展示（见左侧任务流）');
      });
    });

    E.on('vision', function () {
      /* 智能体任务流随检出滚动 */
      var box = root.querySelector('#ag-flow');
      if (box) {
        var first = box.querySelector('.issue-row');
        if (first && Math.random() < 0.3) {
          D.AGENT_FLOW.unshift({ time: Date.now(), agent: '缺陷初判智能体', task: '视觉工位初判完成，结果已写回事件台', need: 0 });
          box.insertAdjacentHTML('afterbegin', '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">刚刚</span>' +
            '<div style="flex:1;min-width:0"><div style="font-size:12.5px">缺陷初判智能体</div>' +
            '<div style="font-size:11px;color:var(--text3)">视觉工位初判完成，结果已写回事件台</div></div>' +
            '<span class="badge green">已归档</span></div>');
        }
      }
    });
  });
})();
