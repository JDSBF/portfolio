/* 成均AI · 灯塔工厂数据中台 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AI CO-WORK</span></div>' +
      '<div class="page-desc">异常归因智能体 / 预测性维护提示 · 数据中台 AI 协同</div></div>' +
      '<div class="page-actions"><span class="badge violet"><i class="dot"></i>3 个智能体在线</span></div></div>';

    html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">' +
      D.AGENTS.map(function (a) {
        return '<div class="agent-card"><div class="ac-head"><div style="width:34px;height:34px;border-radius:9px;background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.25);display:flex;align-items:center;justify-content:center;color:var(--lt)">' + UI.icon('bot', 18) + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(a.name) + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
          '<span class="badge green"><i class="dot"></i>' + a.status + '</span></div>' +
          '<div class="ac-stats"><div><div class="v">' + a.today + '</div><div class="k">今日任务</div></div>' +
          '<div><div class="v">' + a.conf + '%</div><div class="k">置信度</div></div></div>' +
          '<div style="margin-top:10px"><button class="btn sm" data-agent="' + a.id + '">' + (a.status === '运行中' ? '暂停' : '启动') + '</button></div></div>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">' +
      '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能体任务流 <span class="badge green"><i class="dot"></i>实时</span></div>' +
      '<div id="agent-flow" style="max-height:340px;overflow-y:auto"></div></div>' +
      '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 预测性维护提示 <span class="badge amber" id="pm-count">' + D.PREDICT_MAINT.filter(function (p) { return p.status === '待确认'; }).length + '</span></div>' +
      '<div id="pm-list"></div></div></div>';

    root.innerHTML = html;
    renderFlow(root);
    renderPm(root);

    root.querySelectorAll('[data-agent]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === b.getAttribute('data-agent'); })[0];
        a.status = a.status === '运行中' ? '已暂停' : '运行中';
        window.LTH_LOG('智能体', (a.status === '运行中' ? '启动' : '暂停') + '智能体', a.id);
        UI.toast(a.name + (a.status === '运行中' ? ' 已启动' : ' 已暂停'));
        window.LTH_MODS.m11.render(document.getElementById('content'));
      });
    });
    E.on('flow', function () { renderFlow(root); });
  });

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    if (!box) return;
    box.innerHTML = D.AGENT_FLOW.slice(0, 12).map(function (f, i) {
      return '<div class="issue-row" style="cursor:default' + (f.need ? ';background:rgba(56,189,248,.05)' : '') + '">' +
        '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(f.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(f.task) + '</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">' + UI.esc(f.agent) + '</div></div>' +
        (f.need ? '<span class="badge amber">待复核</span>' : '<span class="badge green">通过</span>') + '</div>';
    }).join('');
  }

  function renderPm(root) {
    var box = root.querySelector('#pm-list');
    if (!box) return;
    var cnt = root.querySelector('#pm-count');
    if (cnt) cnt.textContent = D.PREDICT_MAINT.filter(function (p) { return p.status === '待确认'; }).length;
    box.innerHTML = D.PREDICT_MAINT.map(function (p) {
      return '<div class="issue-row"><span class="badge ' + (p.level === '高' ? 'red' : p.level === '中' ? 'amber' : 'blue') + '">' + p.level + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(p.devName) + ' · ' + UI.esc(p.risk) + '</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">预计 ' + p.lead + ' · ' + UI.esc(p.action) + '</div></div>' +
        (p.status === '待确认'
          ? '<button class="btn sm primary" data-pm="' + p.id + '">转工单</button><button class="btn sm" data-no="' + p.id + '">忽略</button>'
          : '<span class="badge green">' + p.status + '</span>') + '</div>';
    }).join('');
    box.querySelectorAll('[data-pm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = D.PREDICT_MAINT.filter(function (x) { return x.id === b.getAttribute('data-pm'); })[0];
        p.status = '已转工单';
        /* 联动：告警中心生成工单 */
        E.spawnAlarm();
        window.LTH_LOG('智能体', '预测性维护转工单', p.id);
        UI.toast(p.id + ' 已转工单，告警中心生成处置工单');
        renderPm(root);
        if (window.LTH_REFRESH_BADGES) window.LTH_REFRESH_BADGES();
      });
    });
    box.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = D.PREDICT_MAINT.filter(function (x) { return x.id === b.getAttribute('data-no'); })[0];
        p.status = '已忽略';
        window.LTH_LOG('智能体', '忽略预测性维护提示', p.id);
        UI.toast(p.id + ' 已忽略');
        renderPm(root);
        if (window.LTH_REFRESH_BADGES) window.LTH_REFRESH_BADGES();
      });
    });
  }
})();
