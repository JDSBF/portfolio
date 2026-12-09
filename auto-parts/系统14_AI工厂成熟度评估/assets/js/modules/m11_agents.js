/* 成均AI · AI 工厂成熟度评估 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;
  var E = window.MAT_ENGINE;

  var st = { factory: 'F-01', suggest: [] };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENTS</span></div>' +
      '<div class="page-desc">自动评分 · 报告生成 · 建议推荐</div></div>' +
      '<div class="page-actions"><select class="select" id="ag-factory" style="width:220px">' +
      D.FACTORIES.map(function (f) { return '<option value="' + f.id + '"' + (st.factory === f.id ? ' selected' : '') + '>' + UI.esc(f.id + ' ' + f.name) + '</option>'; }).join('') + '</select></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      D.AGENTS.map(function (ag) {
        return '<div class="agent-card"><div class="ac-head"><div class="bc-ico">' + UI.icon('bot', 16) + '</div>' +
          '<div style="flex:1"><div style="font-size:13px;font-weight:600">' + UI.esc(ag.name) + '</div>' +
          '<div class="sub">' + UI.esc(ag.scope) + '</div></div>' +
          '<span class="badge green"><i class="dot"></i>' + ag.status + '</span></div>' +
          '<div class="ac-stats"><div><div class="v">' + ag.today + '</div><div class="k">今日任务</div></div>' +
          '<div><div class="v">' + ag.conf + '%</div><div class="k">置信度</div></div>' +
          '<div><div class="v">' + UI.esc(ag.id) + '</div><div class="k">编号</div></div></div></div>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      '<button class="btn" id="ag-score">' + UI.icon('ai', 13) + ' 自动评分</button>' +
      '<button class="btn" id="ag-report">' + UI.icon('copy', 13) + ' 生成报告</button>' +
      '<button class="btn" id="ag-suggest">' + UI.icon('send', 13) + ' 建议推荐</button></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('ai', 14) + ' 建议推荐结果 <span class="sub" style="color:var(--text3);font-weight:400">（针对 ' + UI.esc(st.factory) + ' 的短板维度）</span></div><div id="ag-sug"></div></div>';
    root.innerHTML = html;
    renderSug(root);

    root.querySelector('#ag-factory').addEventListener('change', function (e) { st.factory = e.target.value; st.suggest = []; renderSug(root); });
    root.querySelector('#ag-score').addEventListener('click', function () {
      var f = D.FACTORIES.filter(function (x) { return x.id === st.factory; })[0];
      D.MAT_FEED.unshift({ time: Date.now(), factory: f.name, msg: '自动评分智能体完成评分', score: f.score, level: f.level, fresh: true });
      window.MAT_LOG('智能体', '自动评分', f.id);
      UI.toast(f.id + ' 自动评分完成：' + f.level + '（' + f.score + ' 分）');
    });
    root.querySelector('#ag-report').addEventListener('click', function () {
      window.MAT_LOG('智能体', '生成智能体报告', st.factory);
      D._openFactory = st.factory;
      UI.toast('报告已生成，跳转至评估报告');
      location.hash = '#/m04';
    });
    root.querySelector('#ag-suggest').addEventListener('click', function () {
      var f = D.FACTORIES.filter(function (x) { return x.id === st.factory; })[0];
      var dims = f.dims;
      var sorted = D.DIMS.slice().sort(function (a, b) { return dims[a.key] - dims[b.key]; });
      st.suggest = sorted.slice(0, 3).map(function (d) {
        return D.SOLUTIONS.filter(function (s) { return s.dim === d.key; })[0] || D.SOLUTIONS[0];
      });
      window.MAT_LOG('智能体', '建议推荐', st.factory);
      UI.toast('已生成 3 条方案建议');
      renderSug(root);
    });
  });

  function renderSug(root) {
    var box = root.querySelector('#ag-sug');
    if (!box) return;
    if (!st.suggest.length) { box.innerHTML = UI.empty('点击「建议推荐」生成方案建议'); return; }
    box.innerHTML = st.suggest.map(function (s) {
      return '<div class="sim-row" style="cursor:pointer" data-sol="' + s.id + '">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(s.id + ' ' + s.name) + '</div>' +
        '<div class="sub">' + UI.esc(s.desc) + '</div></div>' +
        '<span class="mono" style="font-size:11px;color:var(--text3)">¥' + s.budget + ' 万 · ' + s.cycle + ' 月</span></div>';
    }).join('');
    box.querySelectorAll('[data-sol]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-sol');
        D.ACTIONS.unshift({
          id: 'AC-' + (620 + D.ACTIONS.length), item: D.SOLUTIONS.filter(function (s) { return s.id === id; })[0].name,
          factory: st.factory, dim: '—', owner: D.PEOPLE[D.ACTIONS.length % 8],
          due: Date.now() + 30 * 24 * 3600e3, status: '待开始', priority: '高', progress: 0
        });
        window.MAT_LOG('智能体', '采纳建议生成行动项', id);
        UI.toast('建议已采纳并生成行动项');
        location.hash = '#/m10';
      });
    });
  }
})();
