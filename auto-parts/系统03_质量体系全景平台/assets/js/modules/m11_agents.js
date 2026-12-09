/* 成均AI · 质量体系全景平台 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AI CO-WORK</span></div>' +
      '<div class="page-desc">体系审查智能体 / 文件比对 / 报告生成 · 质量体系 AI 协同</div></div>' +
      '<div class="page-actions"><span class="badge violet"><i class="dot"></i>3 个智能体在线</span></div></div>';

    html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">' +
      D.AGENTS.map(function (a) {
        return '<div class="agent-card"><div class="ac-head"><div style="width:34px;height:34px;border-radius:9px;background:rgba(245,176,60,.12);border:1px solid rgba(245,176,60,.25);display:flex;align-items:center;justify-content:center;color:var(--gold)">' + UI.icon('bot', 18) + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(a.name) + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
          '<span class="badge ' + (a.status === '运行中' ? 'green' : 'gray') + '"><i class="dot"></i>' + a.status + '</span></div>' +
          '<div class="ac-stats"><div><div class="v">' + a.today + '</div><div class="k">今日任务</div></div>' +
          '<div><div class="v">' + a.conf + '%</div><div class="k">置信度</div></div>' +
          '<div><div class="v">' + a.id.split('-')[1] + '</div><div class="k">编号</div></div></div>' +
          '<div style="margin-top:10px"><button class="btn sm ' + (a.status === '运行中' ? '' : 'primary') + '" data-agent="' + a.id + '">' + (a.status === '运行中' ? '暂停' : '启动') + '</button></div></div>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 体系审查智能体 · 审查流 <span class="badge green" style="margin-left:4px"><i class="dot"></i>实时</span></div>' +
      '<div id="agent-flow" style="max-height:320px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('eye', 14) + ' 人工复核队列 <span class="badge amber" style="margin-left:4px" id="rv-count">' + D.AGENT_REVIEW.length + '</span></div>' +
      '<div id="agent-review"></div>' +
      '<div class="sec-title">文件比对</div>' +
      '<div style="display:flex;gap:6px;margin-bottom:6px"><select class="select" id="df-a">' + D.FILES.slice(0, 24).map(function (f) { return '<option value="' + f.id + '">' + UI.esc(f.id + ' ' + f.name) + '</option>'; }).join('') + '</select></div>' +
      '<div style="display:flex;gap:6px;margin-bottom:8px"><select class="select" id="df-b">' + D.FILES.slice(10, 34).map(function (f) { return '<option value="' + f.id + '">' + UI.esc(f.id + ' ' + f.name) + '</option>'; }).join('') + '</select></div>' +
      '<button class="btn primary sm" id="btn-diff">' + UI.icon('scan', 12) + ' 开始比对</button>' +
      '<div class="sec-title">报告生成</div>' +
      '<button class="btn primary sm" id="btn-report">' + UI.icon('ai', 12) + ' 生成管理评审报告草稿</button></div>';
    html += '</div>';

    root.innerHTML = html;
    renderFlow(root);
    renderReview(root);

    root.querySelectorAll('[data-agent]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === b.getAttribute('data-agent'); })[0];
        a.status = a.status === '运行中' ? '已暂停' : '运行中';
        window.QMS_LOG('智能体', (a.status === '运行中' ? '启动' : '暂停') + '智能体', a.id);
        UI.toast(a.name + (a.status === '运行中' ? ' 已启动' : ' 已暂停'));
        window.QMS_MODS.m11.render(document.getElementById('content'));
      });
    });
    document.getElementById('btn-diff').addEventListener('click', function () {
      var fa = document.getElementById('df-a').value, fb = document.getElementById('df-b').value;
      var docA = D.FILES.filter(function (f) { return f.id === fa; })[0];
      var docB = D.FILES.filter(function (f) { return f.id === fb; })[0];
      var diff = Math.abs(docA.pages - docB.pages) + (docA.ver === docB.ver ? 0 : 1);
      UI.modal('文件比对结果', '<div class="kv"><div class="kk">比对文件</div><div class="kv-v">' + UI.esc(docA.name) + ' ↔ ' + UI.esc(docB.name) + '</div>' +
        '<div class="kk">版本</div><div class="kv-v mono">' + UI.esc(docA.ver) + ' vs ' + UI.esc(docB.ver) + '</div>' +
        '<div class="kk">相似度</div><div class="kv-v"><span class="count-chip count-ok">' + (98 - diff) + '%</span></div>' +
        '<div class="kk">差异</div><div class="kv-v">' + (diff === 0 ? '未发现实质性差异' : '发现 ' + diff + ' 处差异，建议复核版本有效性') + '</div></div>',
        '<button class="btn" data-f="c">关闭</button>');
      var m = document.querySelector('.modal');
      m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
      window.QMS_LOG('智能体', '执行文件比对', fa + '/' + fb);
    });
    document.getElementById('btn-report').addEventListener('click', function () {
      var id = 'MR-' + (2602 + D.MGMT_REVIEWS.length);
      D.MGMT_REVIEWS.unshift({ id: id, title: '体系健康与管理评审报告草稿', date: Date.now(), owner: D.PEOPLE[0], status: '草稿', conclusions: 5 });
      window.QMS_LOG('智能体', '生成管理评审报告', id);
      UI.toast(id + ' 报告草稿已生成，见「数据与洞察」');
    });

    E.on('flow', function () { renderFlow(root); });
  });

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    if (!box) return;
    box.innerHTML = D.AGENT_FLOW.slice(0, 12).map(function (f, i) {
      return '<div class="issue-row' + (i === 0 ? '' : '') + '" style="cursor:default' + (f.need ? ';background:rgba(245,176,60,.05)' : '') + '">' +
        '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(f.time) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(f.task) + '</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">' + UI.esc(f.agent) + '</div></div>' +
        (f.need ? '<span class="badge amber">待复核</span>' : '<span class="badge green">通过</span>') + '</div>';
    }).join('');
  }

  function renderReview(root) {
    var box = root.querySelector('#agent-review');
    if (!box) return;
    var cnt = root.querySelector('#rv-count');
    if (cnt) cnt.textContent = D.AGENT_REVIEW.length;
    if (!D.AGENT_REVIEW.length) { box.innerHTML = UI.empty('无待复核项'); return; }
    box.innerHTML = D.AGENT_REVIEW.map(function (r) {
      return '<div class="issue-row"><div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(r.item) + '</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">置信度 ' + r.conf + '% · ' + UI.relTime(r.time) + '</div></div>' +
        '<button class="btn sm primary" data-ok="' + r.id + '">确认</button><button class="btn sm" data-no="' + r.id + '">驳回</button></div>';
    }).join('');
    box.querySelectorAll('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-ok'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x !== r; });
        window.QMS_LOG('智能体', '确认复核项', r.id);
        UI.toast(r.id + ' 已确认');
        renderReview(root);
        if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      });
    });
    box.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.AGENT_REVIEW.filter(function (x) { return x.id === b.getAttribute('data-no'); })[0];
        D.AGENT_REVIEW = D.AGENT_REVIEW.filter(function (x) { return x !== r; });
        window.QMS_LOG('智能体', '驳回复核项', r.id);
        UI.toast(r.id + ' 已驳回', 'warn');
        renderReview(root);
        if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      });
    });
  }
})();
