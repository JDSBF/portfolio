/* 成均AI · AI 工厂成熟度评估 — M09 差距分析 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { factory: 'F-01', target: 'L3' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  function gaps() {
    var f = D.FACTORIES.filter(function (x) { return x.id === st.factory; })[0];
    if (!f) return [];
    var dims = D.CURRENT && D.CURRENT.factory === f.id ? D.CURRENT.dims : f.dims;
    return D.DIMS.map(function (d) {
      var target = st.target === 'L3' ? 100 : (D.BENCHMARK[0].dims[d.key]);
      return { dim: d.name, key: d.key, cur: dims[d.key], target: target, gap: Math.max(0, target - dims[d.key]) };
    }).sort(function (a, b) { return b.gap - a.gap; });
  }

  page('m09', function (root) {
    var gs = gaps();
    var totalGap = gs.reduce(function (a, g) { return a + g.gap; }, 0);
    var html = '<div class="page-head"><div><div class="page-title">差距分析<span class="tag">GAP</span></div>' +
      '<div class="page-desc">当前 vs 目标 差距清单 · 生成整改行动</div></div>' +
      '<div class="page-actions"><select class="select" id="g-factory" style="width:220px">' +
      D.FACTORIES.map(function (f) { return '<option value="' + f.id + '"' + (st.factory === f.id ? ' selected' : '') + '>' + UI.esc(f.id + ' ' + f.name) + '</option>'; }).join('') + '</select>' +
      '<select class="select" id="g-target" style="width:180px"><option value="L3" selected>目标：L3（100 分）</option><option value="BM">目标：行业标杆值</option></select></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">差距维度</div><div class="v">' + gs.filter(function (g) { return g.gap > 0; }).length + '</div><div class="d">共 ' + gs.length + ' 维度</div></div>' +
      '<div class="kpi"><div class="k">最大差距</div><div class="v">' + (gs[0] ? gs[0].gap : 0) + '</div><div class="d">' + (gs[0] ? gs[0].dim : '—') + '</div></div>' +
      '<div class="kpi"><div class="k">累计差距</div><div class="v">' + totalGap + '</div><div class="d">需整改总量</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 差距清单（按差距排序）' +
      '<span class="more" id="g-gen">生成整改行动</span></div><div id="gap-list"></div></div>';

    root.innerHTML = html;
    renderList(root);

    root.querySelector('#g-factory').addEventListener('change', function (e) {
      st.factory = e.target.value;
      window.MAT_MODS.m09.render(document.getElementById('content'));
    });
    root.querySelector('#g-target').addEventListener('change', function (e) {
      st.target = e.target.value;
      window.MAT_MODS.m09.render(document.getElementById('content'));
    });
    root.querySelector('#g-gen').addEventListener('click', function () { genActions(); });
  });

  function renderList(root) {
    var box = root.querySelector('#gap-list');
    if (!box) return;
    box.innerHTML = gaps().map(function (g) {
      var color = g.gap >= 30 ? '#f87171' : g.gap >= 15 ? '#f5b03c' : '#34d399';
      return '<div class="dim-bar" style="cursor:pointer" data-gap="' + g.key + '">' +
        '<span class="dk">' + UI.esc(g.dim) + '</span>' +
        '<span class="db"><i style="width:' + g.cur + '%;background:#34d399"></i></span>' +
        '<span class="db" style="flex:.5"><i style="width:' + g.target + '%;background:#2b3d4f"></i></span>' +
        '<span class="dv" style="width:130px;color:' + color + '">当前 ' + g.cur + ' → ' + g.target + '（差 ' + g.gap + '）</span></div>';
    }).join('');
    box.querySelectorAll('[data-gap]').forEach(function (el) {
      el.addEventListener('click', function () {
        var key = el.getAttribute('data-gap');
        var g = gaps().filter(function (x) { return x.key === key; })[0];
        UI.toast(g.dim + '：当前 ' + g.cur + '，目标 ' + g.target + '，差距 ' + g.gap, 'info');
      });
    });
  }

  function genActions() {
    var gs = gaps().filter(function (g) { return g.gap >= 15; }).slice(0, 4);
    if (!gs.length) gs = gaps().slice(0, 2);
    gs.forEach(function (g, i) {
      var sol = D.SOLUTIONS.filter(function (s) { return s.dim === g.key; })[0];
      D.ACTIONS.unshift({
        id: 'AC-' + (540 + D.ACTIONS.length + i), item: '补齐' + g.dim + '差距' + (sol ? '：' + sol.name : ''),
        factory: st.factory, dim: g.dim, owner: D.PEOPLE[(i + 2) % 8],
        due: Date.now() + (i + 2) * 18 * 24 * 3600e3, status: '待开始', priority: '高', progress: 0
      });
    });
    window.MAT_LOG('差距分析', '发起差距分析', st.factory);
    D.NOTIFS.unshift({ t: '差距', msg: st.factory + ' 已生成 ' + gs.length + ' 条整改行动', time: Date.now() });
    UI.toast('已生成 ' + gs.length + ' 条整改行动');
    location.hash = '#/m10';
  }
})();
