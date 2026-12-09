/* 成均AI · 星枢智能体平台 — M10 评测中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { status: '全部' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var arr = D.EVAL_SETS.filter(function (e) { return st.status === '全部' || e.status === st.status; });
    var avg = D.EVAL_SETS.reduce(function (s, e) { return s + e.pass; }, 0) / D.EVAL_SETS.length;
    var html = '<div class="page-head"><div><div class="page-title">评测中心<span class="tag">EVALUATION</span></div>' +
      '<div class="page-desc">8 套场景评测集 · 多维评分 · 回归报告 · 通过即作为发布门禁</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-runall>' + UI.icon('refresh', 14) + ' 执行全部回归</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">评测集总数</div><div class="v">8</div><div class="d">覆盖 8 个能力域</div></div>' +
      '<div class="kpi"><div class="k">平均通过率</div><div class="v">' + avg.toFixed(1) + '%</div><div class="d">门禁线 90%</div></div>' +
      '<div class="kpi"><div class="k">累计用例</div><div class="v num">' + D.EVAL_SETS.reduce(function (s, e) { return s + e.cases; }, 0) + '</div><div class="d">标准场景集</div></div>' +
      '<div class="kpi"><div class="k">进行中回归</div><div class="v">' + D.EVAL_SETS.filter(function (e) { return e.status === '回归中'; }).length + '</div><div class="d">实时任务</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' + ['全部', '已通过', '未通过', '回归中', '排队中'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:6px">';
    arr.forEach(function (e) {
      var ok = e.pass >= 90;
      html += '<div class="agent-card" data-ev="' + e.id + '">' +
        '<div class="ac-head"><span class="ac-ic" style="color:' + (ok ? 'var(--green)' : 'var(--amber)') + '">' + UI.icon('check', 16) + '</span>' +
        '<div style="flex:1;min-width:0"><div class="ac-name">' + UI.esc(e.name) + '</div><div class="ac-domain">' + UI.esc(e.scenario) + ' · ' + UI.esc(e.agent) + '</div></div>' +
        UI.statusBadge(e.status) + '</div>' +
        '<div class="ac-stats"><div><div class="v">' + UI.fmtNum(e.cases) + '</div><div class="k">用例数</div></div>' +
        '<div><div class="v" style="color:' + (ok ? 'var(--green)' : 'var(--amber)') + '">' + e.pass + '%</div><div class="k">通过率</div></div>' +
        '<div><div class="v num">' + e.gates.length + '</div><div class="k">门禁项</div></div></div>' +
        '<div class="ac-ver"><span>' + UI.relTime(e.lastRun) + '</span><span>' + UI.icon('chev', 11) + '</span></div></div>';
    });
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); renderSelf(); }); });
    root.querySelectorAll('[data-ev]').forEach(function (el) {
      el.addEventListener('click', function () { openEval(el.getAttribute('data-ev')); });
    });
    root.querySelector('[data-runall]').addEventListener('click', function () {
      D.EVAL_SETS.forEach(function (e) { if (e.status === '已通过' || e.status === '未通过') e.status = '回归中'; });
      window.STAR_LOG('评测', '执行全部回归', '—');
      window.STAR_NOTIFY('评测', '已触发 8 套评测集全量回归');
      UI.toast('全量回归已触发，评测任务排队中');
      renderSelf();
    });

    function renderSelf() { window.STAR_MODS.m10.render(document.getElementById('content')); }
  });

  function openEval(id) {
    var e = D.EVAL_SETS.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var body = '<div class="kv"><div class="kk">评测集</div><div class="kv-v">' + UI.esc(e.name) + '</div>' +
      '<div class="kk">场景</div><div class="kv-v">' + UI.esc(e.scenario) + '</div>' +
      '<div class="kk">目标智能体</div><div class="kv-v">' + UI.esc(e.agent) + ' · ' + UI.esc(D.agentName(e.agent)) + '</div>' +
      '<div class="kk">用例数 / 通过率</div><div class="kv-v num">' + UI.fmtNum(e.cases) + ' · ' + e.pass + '%</div></div>';
    body += '<div class="sec-title">发布门禁</div>';
    e.gates.forEach(function (g) {
      body += '<div class="gate-row"><span class="gk">' + UI.esc(g.k) + '</span>' +
        '<div style="flex:1;font-size:12px;color:var(--text2)">' + g.v + '</div>' +
        (g.ok ? '<span class="badge green">通过</span>' : '<span class="badge red">未通过</span>') + '</div>';
    });
    body += '<div class="sec-title">回归报告</div>' +
      '<div class="code-box"><span class="cm"># 回归报告摘要</span>\n· 准确率 ' + e.pass + '%（门禁 90%）\n· 延迟 P99 ' + e.gates[1].v + 'ms（门禁 800ms）\n· 数据主权合规 100%\n· 结论：' + (e.pass >= 90 && e.gates[1].ok ? '建议放行至发布门禁' : '存在未通过项，暂缓发布') + '</div>';
    var d = UI.drawer('评测详情 · ' + e.id, body,
      '<button class="btn" data-c>关闭</button><button class="btn primary" data-run>重新执行</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-run]').addEventListener('click', function () {
      e.status = '回归中';
      window.STAR_LOG('评测', '重新执行场景评测', e.id);
      UI.closeDrawer();
      UI.toast('评测任务已重新触发');
      window.STAR_MODS.m10.render(document.getElementById('content'));
    });
  }
})();
