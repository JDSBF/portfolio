/* 成均AI · AI 工厂成熟度评估 — M05 路径建议 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { factory: null, mode: 'eco' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  function curFactory() {
    if (!st.factory) st.factory = D.CURRENT ? D.CURRENT.factory : D.FACTORIES[0].id;
    return D.FACTORIES.filter(function (f) { return f.id === st.factory; })[0] || D.FACTORIES[0];
  }

  function pathFor(f, mode) {
    var dims = D.CURRENT && D.CURRENT.factory === f.id ? D.CURRENT.dims : f.dims;
    var sorted = D.DIMS.slice().sort(function (a, b) { return dims[a.key] - dims[b.key]; });
    var steps = [];
    if (mode === 'full') {
      steps = [
        { no: 1, name: '底座私有化评估', dim: 'agent', why: '全栈自建路径第一步', sol: D.SOLUTIONS.filter(function (s) { return s.id === 'SL-07'; })[0] },
        { no: 2, name: '全链路数据采集', dim: 'collect', why: '自建底座需完整数据基座', sol: D.SOLUTIONS.filter(function (s) { return s.id === 'SL-11'; })[0] },
        { no: 3, name: '数据治理体系', dim: 'govern', why: '自建模型依赖高质量数据', sol: D.SOLUTIONS.filter(function (s) { return s.id === 'SL-03'; })[0] },
        { no: 4, name: '多智能体编排', dim: 'agent', why: '构建自主编排能力', sol: D.SOLUTIONS.filter(function (s) { return s.id === 'SL-12'; })[0] }
      ];
    } else {
      sorted.slice(0, 4).forEach(function (d, i) {
        var sol = D.SOLUTIONS.filter(function (s) { return s.dim === d.key; })[0] || D.SOLUTIONS[0];
        steps.push({ no: i + 1, name: sol.name, dim: d.name, why: '当前 ' + d.name + ' 维度 ' + dims[d.key] + ' 分，为最薄弱环节', sol: sol });
      });
    }
    return { level: D.levelOf(dimsScore(dims)), dims: dims, steps: steps };
  }

  function dimsScore(dims) {
    var ks = Object.keys(dims);
    return Math.round(ks.reduce(function (a, k) { return a + dims[k]; }, 0) / ks.length);
  }

  page('m05', function (root) {
    var f = curFactory();
    var pf = pathFor(f, st.mode);
    var html = '<div class="page-head"><div><div class="page-title">路径建议<span class="tag">PATH</span></div>' +
      '<div class="page-desc">基于评级推荐建设路径 · 步骤卡（零部件企业优先「平台 + 生态」）</div></div>' +
      '<div class="page-actions"><select class="select" id="p-factory" style="width:230px">' +
      D.FACTORIES.map(function (x) { return '<option value="' + x.id + '"' + (st.factory === x.id ? ' selected' : '') + '>' + UI.esc(x.id + ' ' + x.name) + '</option>'; }).join('') + '</select>' +
      '<button class="filter-chip ' + (st.mode === 'eco' ? 'on' : '') + '" data-mode="eco">平台 + 生态（推荐）</button>' +
      '<button class="filter-chip ' + (st.mode === 'full' ? 'on' : '') + '" data-mode="full">垂直一体（全栈）</button></div></div>';

    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">' + UI.icon('send', 14) + ' 推荐路径 · ' + UI.esc(f.name) + '（评级 ' + pf.level + '）</div>' +
      '<div style="font-size:12.5px;color:var(--text2);line-height:1.8">' +
      (st.mode === 'eco'
        ? '作为零部件企业，推荐「平台 + 生态」路径：复用成熟大模型底座，把有限资源投向数据资产与场景深度，避免重复建设底座带来的高投入与长周期。'
        : '「垂直一体」路径适合头部规模企业：全栈自建底座，追求自主可控，但投入大、周期长、对人才要求高。') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">';
    pf.steps.forEach(function (s) {
      html += '<div class="paradigm-card" data-step="' + s.no + '" style="cursor:pointer">' +
        '<div class="pc-tag"><span class="badge blue">步骤 ' + s.no + '</span></div>' +
        '<div style="font-size:13px;font-weight:600;margin-bottom:4px">' + UI.esc(s.name) + '</div>' +
        '<div class="sub" style="margin-bottom:8px">' + UI.esc(s.why) + '</div>' +
        '<div class="pc-dim"><span>关联维度</span><b>' + UI.esc(s.dim) + '</b></div>' +
        '<div class="pc-dim"><span>预算 / 周期</span><b>¥' + s.sol.budget + ' 万 · ' + s.sol.cycle + ' 月</b></div></div>';
    }).join('') + '</div>';

    html += '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">' +
      '<button class="btn primary" id="p-adopt">' + UI.icon('check', 13) + ' 采纳该路径并生成行动计划</button></div>';

    root.innerHTML = html;

    root.querySelector('#p-factory').addEventListener('change', function (e) {
      st.factory = e.target.value;
      window.MAT_MODS.m05.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-mode]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.mode = c.getAttribute('data-mode');
        window.MAT_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-step]').forEach(function (el) {
      el.addEventListener('click', function () {
        var s = pf.steps.filter(function (x) { return x.no === +el.getAttribute('data-step'); })[0];
        stepDetail(s);
      });
    });
    root.querySelector('#p-adopt').addEventListener('click', function () {
      pf.steps.forEach(function (s, i) {
        D.ACTIONS.unshift({
          id: 'AC-' + (500 + D.ACTIONS.length + i), item: s.name, factory: f.id, dim: s.dim,
          owner: D.PEOPLE[(i + 1) % 8], due: Date.now() + (i + 2) * 20 * 24 * 3600e3,
          status: '待开始', priority: '高', progress: 0
        });
      });
      window.MAT_LOG('路径建议', '采纳建设路径', f.id);
      D.NOTIFS.unshift({ t: '路径', msg: f.id + ' 已采纳 ' + (st.mode === 'eco' ? '平台+生态' : '垂直一体') + ' 路径', time: Date.now() });
      UI.toast('已生成 ' + pf.steps.length + ' 条行动计划');
      location.hash = '#/m10';
    });
  });

  function stepDetail(s) {
    var body = '<div class="kv"><div class="kk">步骤</div><div class="kv-v">第 ' + s.no + ' 步 · ' + UI.esc(s.name) + '</div>' +
      '<div class="kk">关联维度</div><div class="kv-v">' + UI.esc(s.dim) + '</div>' +
      '<div class="kk">推荐理由</div><div class="kv-v">' + UI.esc(s.why) + '</div>' +
      '<div class="kk">对应方案</div><div class="kv-v">' + UI.esc(s.sol.id + ' ' + s.sol.name) + '</div>' +
      '<div class="kk">预算 / 周期</div><div class="kv-v num">¥' + s.sol.budget + ' 万 · ' + s.sol.cycle + ' 个月</div></div>';
    body += '<div class="sec-title">方案说明</div><div style="font-size:12.5px;color:var(--text2)">' + UI.esc(s.sol.desc) + '</div>';
    UI.drawer('路径步骤详情', body, '<button class="btn" data-f="c">关闭</button>', 480).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
