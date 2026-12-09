/* 成均AI · AI 车间监控 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT ORCHESTRA</span></div>' +
      '<div class="page-desc">异常初判 · 归因 · 报告生成 三智能体协同，低置信度进入人工复核</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-attrib>' + UI.icon('scan', 12) + ' 触发一次归因</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      D.AGENTS.map(function (a) {
        return '<div class="agent-card" data-agent="' + a.id + '" style="cursor:pointer"><div class="ac-head">' + UI.icon('bot', 16) + '<b style="font-size:13px">' + UI.esc(a.name) + '</b><span class="badge green" style="margin-left:auto"><i class="dot"></i>' + a.status + '</span></div>' +
          '<div class="sub" style="font-size:11px;color:var(--text3);margin-bottom:9px">' + UI.esc(a.scope) + '</div>' +
          '<div class="ac-stats"><div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日处理</div></div>' +
          '<div><div class="v">' + a.acc.toFixed(1) + '%</div><div class="k">准确率</div></div>' +
          '<div><div class="v">' + (a.id === 'AG-W' ? '—' : '实时') + '</div><div class="k">模式</div></div></div></div>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('refresh', 14) + ' 智能体实时流</div><div id="agent-flow" style="max-height:420px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 人工复核队列 <span class="badge amber" style="margin-left:auto">' + D.AGENT_REVIEW.length + '</span></div>' +
      '<div id="review-list"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderFlow(root);
    renderReview(root);

    root.querySelectorAll('[data-agent]').forEach(function (c) {
      c.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === c.getAttribute('data-agent'); })[0];
        UI.modal(a.name, '<div class="kv"><div class="kk">职责范围</div><div class="kv-v">' + UI.esc(a.scope) + '</div>' +
          '<div class="kk">今日处理</div><div class="kv-v num">' + UI.fmtNum(a.today) + '</div>' +
          '<div class="kk">准确率</div><div class="kv-v num">' + a.acc.toFixed(1) + '%</div>' +
          '<div class="kk">运行状态</div><div class="kv-v"><span class="badge green"><i class="dot"></i>' + a.status + '</span></div></div>',
          '<button class="btn primary" data-c>关闭</button>');
        document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      });
    });
    root.querySelector('[data-attrib]').addEventListener('click', function () {
      D.AGENT_FLOW.unshift({ time: Date.now(), agent: '归因智能体', task: '完成 1 次相似缺陷归因（命中 6 例）', need: 0 });
      window.AIWS_LOG('智能体协同', '触发一次归因', '归因智能体');
      UI.toast('已触发归因智能体执行 1 次归因');
      renderFlow(root);
    });
  });

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    box.innerHTML = D.AGENT_FLOW.map(function (f) {
      return '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(f.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.agent) + (f.need ? ' <span class="badge amber">待复核</span>' : '') + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(f.task) + '</div></div></div>';
    }).join('');
  }

  function renderReview(root) {
    var box = root.querySelector('#review-list');
    if (!D.AGENT_REVIEW.length) { box.innerHTML = UI.empty('暂无待复核任务'); return; }
    box.innerHTML = D.AGENT_REVIEW.map(function (r) {
      return '<div class="issue-row" data-rv="' + r.id + '" style="cursor:default;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:100%"><div style="font-size:12.5px">' + UI.esc(r.item) + ' <span class="mono sub" style="font-size:10px">' + UI.esc(r.qcId) + '</span></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.agent) + ' · 置信度 ' + r.conf + '% · ' + UI.relTime(r.time) + '</div></div>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><button class="btn sm primary" data-ok="' + r.id + '">' + UI.icon('check', 11) + ' 采纳</button>' +
        '<button class="btn sm danger" data-no="' + r.id + '">' + UI.icon('x', 11) + ' 驳回</button></div></div>';
    }).join('');
    box.querySelectorAll('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-ok');
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === id; })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== id; });
        window.AIWS_LOG('智能体协同', '采纳初判结果', r ? r.qcId : id);
        UI.toast('已采纳 ' + (r ? r.qcId : id) + ' 初判结果');
        window.AIWS_REFRESH_BADGES();
        renderReview(root);
      });
    });
    box.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-no');
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === id; })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x.id !== id; });
        window.AIWS_LOG('智能体协同', '驳回初判结果', r ? r.qcId : id);
        UI.toast('已驳回 ' + (r ? r.qcId : id) + ' 初判结果', 'warn');
        window.AIWS_REFRESH_BADGES();
        renderReview(root);
      });
    });
  }
})();
