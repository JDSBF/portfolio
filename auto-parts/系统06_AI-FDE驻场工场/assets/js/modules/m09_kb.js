/* 成均AI · AI-FDE 驻场工场 — M09 知识沉淀 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var st = { fs: '全部' };

  var ASSETS = [
    { id: 'AS-01', name: '四码盘点模板', type: '模板', reuse: 12 },
    { id: 'AS-02', name: '效果指标定义表', type: '模板', reuse: 9 },
    { id: 'AS-03', name: '缺陷初判智能体配置包', type: '模型', reuse: 6 },
    { id: 'AS-04', name: '编排画布基线', type: '资产', reuse: 8 },
    { id: 'AS-05', name: '驻场交接清单', type: '模板', reuse: 15 },
    { id: 'AS-06', name: '收益计算器', type: '工具', reuse: 10 }
  ];

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var cases = D.PROJECTS.filter(function (p) { return st.fs === '全部' || p.stage === st.fs; });
    var html = '<div class="page-head"><div><div class="page-title">知识沉淀<span class="tag">KNOWLEDGE</span></div>' +
      '<div class="page-desc">驻场案例库 · 可复用资产</div></div></div>';

    html += '<div class="toolbar">' +
      ['全部'].concat(D.STAGES).map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '">' + f + '</button>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    cases.forEach(function (p) {
      html += '<div class="method-card" data-case="' + p.id + '">' +
        '<div class="m-no">' + UI.esc(p.id) + '</div><div class="m-t">' + UI.esc(p.name) + '</div>' +
        '<div class="m-d">' + UI.esc(p.goal) + '</div>' +
        '<div class="m-tags"><span class="m-tag">' + UI.esc(p.stage) + '</span><span class="m-tag">评分 ' + p.score + '</span></div>' +
        '<div style="margin-top:10px;display:flex;gap:8px"><button class="btn sm primary" data-detail="' + p.id + '" style="flex:1">' + UI.icon('eye', 12) + ' 查看沉淀</button></div></div>';
    });
    html += '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 可复用资产</div>' +
      '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      ASSETS.map(function (a) {
        return '<div class="deliverable-row" data-as="' + a.id + '" style="margin:0"><span class="d-ic">' + UI.icon('boxes', 15) + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(a.name) + '</div><div class="sub">' + UI.esc(a.id) + ' · ' + UI.esc(a.type) + ' · 复用 ' + a.reuse + ' 次</div></div></div>';
      }).join('') + '</div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.WKS_MODS.m09.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function () { openCase(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-case]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openCase(el.getAttribute('data-case')); });
    });
    root.querySelectorAll('[data-as]').forEach(function (el) {
      el.addEventListener('click', function () {
        var a = ASSETS.filter(function (x) { return x.id === el.getAttribute('data-as'); })[0];
        window.WKS_LOG('知识沉淀', '复用资产', a.id);
        UI.toast('已复用资产「' + a.name + '」');
      });
    });
  });

  function openCase(id) {
    var p = D.PROJECTS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv"><div class="kk">项目</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">目标</div><div class="kv-v">' + UI.esc(p.goal) + '</div>' +
      '<div class="kk">阶段</div><div class="kv-v">' + UI.esc(p.stage) + '</div>' +
      '<div class="kk">收益/评分</div><div class="kv-v num">' + p.benefit + ' 万 · ' + p.score + ' 分</div></div>' +
      '<div class="sec-title">沉淀要点</div>' +
      ['效果目标拆解方法', '数据治理基线', '编排方案与回滚预案', '风险清单与预警规则'].map(function (t) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:5px"><span class="mono num" style="color:var(--text3)">·</span><span>' + t + '</span></div>';
      }).join('');
    UI.drawer(p.name + ' · 沉淀详情', body, '<button class="btn" data-c="1">关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
