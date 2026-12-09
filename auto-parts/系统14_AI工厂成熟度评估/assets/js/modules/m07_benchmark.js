/* 成均AI · AI 工厂成熟度评估 — M07 行业基准 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { bm: 'BM-01', factory: 'F-01' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m07', function (root) {
    var bm = D.BENCHMARK.filter(function (b) { return b.id === st.bm; })[0];
    var html = '<div class="page-head"><div><div class="page-title">行业基准<span class="tag">BENCHMARK</span></div>' +
      '<div class="page-desc">8 组同业分布 · 标杆值对比 · 差距定位</div></div>' +
      '<div class="page-actions"><button class="btn" data-go="m09">' + UI.icon('warn', 13) + ' 差距分析</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr;margin-bottom:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('globe', 14) + ' 同业细分（8 组）</div><div id="bm-list"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 等级分布 · ' + UI.esc(bm.name) + '</div><div id="bm-dist"></div></div>';
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('ai', 14) + ' 标杆值对比（' + UI.esc(bm.name) + '）' +
      '<select class="select" id="bm-factory" style="width:220px;margin-left:auto">' +
      D.FACTORIES.map(function (f) { return '<option value="' + f.id + '"' + (st.factory === f.id ? ' selected' : '') + '>' + UI.esc(f.id + ' ' + f.name) + '</option>'; }).join('') + '</select></div>' +
      '<div id="bm-compare"></div></div>';

    root.innerHTML = html;
    renderList(root);
    renderDist(root, bm);
    renderCompare(root, bm);

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelector('#bm-factory').addEventListener('change', function (e) {
      st.factory = e.target.value;
      renderCompare(root, bm);
    });
  });

  function renderList(root) {
    var box = root.querySelector('#bm-list');
    if (!box) return;
    box.innerHTML = D.BENCHMARK.map(function (b) {
      return '<div class="issue-row' + (st.bm === b.id ? '' : '') + '" style="cursor:pointer;' + (st.bm === b.id ? 'border-left:2px solid #34d399;background:rgba(16,185,129,.06)' : '') + '" data-bm="' + b.id + '">' +
        '<span class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(b.id) + '</span>' +
        '<div style="flex:1"><div style="font-size:12.5px">' + UI.esc(b.name) + '</div><div class="sub">平均 ' + b.avg + ' 分 · 标杆 ' + b.top + ' 分</div></div>' +
        '<span class="mono" style="font-size:10px;color:var(--text3)">L3 ' + b.dist.l3 + '%</span></div>';
    }).join('');
    box.querySelectorAll('[data-bm]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.bm = el.getAttribute('data-bm');
        window.MAT_MODS.m07.render(document.getElementById('content'));
      });
    });
  }

  function renderDist(root, bm) {
    var box = root.querySelector('#bm-dist');
    if (!box) return;
    var colors = { l0: '#94a3b8', l1: '#60a5fa', l2: '#f5b03c', l3: '#34d399' };
    box.innerHTML = Object.keys(colors).map(function (k) {
      return '<div class="rank-bar"><span class="rk">' + k.toUpperCase() + '</span>' +
        '<span class="rb"><i style="width:' + bm.dist[k] + '%;background:' + colors[k] + '"></i></span>' +
        '<span class="rv">' + bm.dist[k] + '%</span></div>';
    }).join('');
    box.innerHTML += '<div style="margin-top:10px;font-size:11px;color:var(--text3)">同业平均 ' + bm.avg + ' 分 · 标杆值 ' + bm.top + ' 分</div>';
  }

  function renderCompare(root, bm) {
    var box = root.querySelector('#bm-compare');
    if (!box) return;
    var f = D.FACTORIES.filter(function (x) { return x.id === st.factory; })[0];
    if (!f) return;
    box.innerHTML = D.DIMS.map(function (d) {
      var bv = bm.dims[d.key]; var fv = f.dims[d.key];
      return '<div class="metric-row"><span class="mk" style="width:130px">' + UI.esc(d.name) + '</span>' +
        '<span class="mbar"><i style="width:' + bv + '%;background:#34d399"></i></span>' +
        '<span class="mbar" style="flex:.7"><i style="width:' + fv + '%;background:' + (fv >= bv ? '#10b981' : '#f87171') + '"></i></span>' +
        '<span class="mv" style="width:90px">标杆 ' + bv + ' / 本厂 ' + fv + '</span></div>';
    }).join('');
    box.innerHTML += '<div class="sec-title">对比说明</div><div style="font-size:11.5px;color:var(--text3)">绿色为行业标杆值，第二段为本厂当前值；红色表示低于标杆。</div>';
  }
})();
