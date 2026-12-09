/* 成均AI · NPI 质量同步导入平台 — M06 过程能力验证 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var st = { sel: null };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }
  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m06', function (root) {
    var p = curProj();
    var ppks = D.PPKS.filter(function (x) { return x.proj === p.id; });
    var msas = D.MSAS.filter(function (x) { return x.proj === p.id; });
    var passN = ppks.filter(function (x) { return x.ppk >= x.target; }).length;
    var msaPass = msas.filter(function (x) { return x.pass; }).length;

    var html = '<div class="page-head"><div><div class="page-title">过程能力验证<span class="tag">CAPABILITY</span></div>' +
      '<div class="page-desc">初始过程能力 Ppk（目标 ≥ 1.67）· 量具 MSA（GR&R ≤ 10%）· 达标方可支撑 G3 评审证据</div></div>' +
      '<div class="page-actions">' + (passN === ppks.length && msaPass === msas.length
        ? '<span class="badge green"><i class="dot"></i>能力验证全部达标</span>'
        : '<span class="badge amber"><i class="dot"></i>存在未达标项，需整改复测</span>') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">Ppk 达标</div><div class="v">' + passN + ' / ' + ppks.length + '</div><div class="d">目标 ≥ 1.67</div></div>' +
      '<div class="kpi"><div class="k">MSA 合格</div><div class="v">' + msaPass + ' / ' + msas.length + '</div><div class="d">GR&R ≤ 10%</div></div>' +
      '<div class="kpi"><div class="k">未达标项</div><div class="v" style="color:' + ((ppks.length - passN) ? 'var(--amber)' : 'var(--green)') + '">' + (ppks.length - passN) + '</div><div class="d">整改后需复测</div></div>' +
      '<div class="kpi"><div class="k">能力证据状态</div><div class="v" style="font-size:14px">' + (passN === ppks.length && msaPass === msas.length ? '可回填 G3 门' : '证据不足') + '</div><div class="d">联动阶段门清单</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr;margin-top:12px">';
    /* Ppk */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 初始过程能力（Ppk）<span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击查看能力曲线）</span></div>' +
      '<table class="tbl"><thead><tr><th>特性</th><th>规格</th><th>Ppk</th><th>判定</th><th>状态</th></tr></thead><tbody>';
    ppks.forEach(function (x) {
      var col = x.ppk >= 1.67 ? '#34d399' : x.ppk >= 1.33 ? '#fbbf24' : '#f87171';
      var verdict = x.ppk >= 1.67 ? '充分' : x.ppk >= 1.33 ? '尚可' : '不足';
      html += '<tr data-ppk="' + x.id + '"><td>' + UI.esc(x.name) + '</td><td class="mono" style="font-size:11px">' + UI.esc(x.spec) + '</td>' +
        '<td class="num" style="color:' + col + ';font-weight:700">' + x.ppk.toFixed(2) + '</td>' +
        '<td><span class="badge" style="background:' + col + '22;color:' + col + '">' + verdict + '</span></td>' +
        '<td>' + (x.ppk >= 1.67 ? '<span class="badge green">已达标</span>' : '<button class="btn sm" data-retest="' + x.id + '">复测</button>') + '</td></tr>';
    });
    html += '</tbody></table>' +
      '<div id="ppk-chart" style="background:#070b10;border:1px solid var(--line2);border-radius:10px;padding:10px;margin-top:10px"><svg id="ppk-svg" width="100%" height="170" viewBox="0 0 560 170"></svg></div></div>';

    /* MSA */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 量具 MSA（GR&R）</div>' +
      '<table class="tbl"><thead><tr><th>量具</th><th>GR&R</th><th>判定</th><th>负责人</th><th>操作</th></tr></thead><tbody>';
    msas.forEach(function (m) {
      var col = m.pass ? '#34d399' : '#f87171';
      html += '<tr><td class="mono" style="color:#a5b4fc">' + UI.esc(m.id) + '</td><td>' + UI.esc(m.name) + '</td>' +
        '<td class="num" style="color:' + col + ';font-weight:700">' + m.grr + '%</td>' +
        '<td>' + (m.pass ? '<span class="badge green">合格</span>' : '<span class="badge red">不合格</span>') + '</td>' +
        '<td class="sub">' + UI.esc(m.owner) + '</td>' +
        '<td>' + (m.pass ? '<span class="sub">—</span>' : '<button class="btn sm" data-msa="' + m.id + '">整改复测</button>') + '</td></tr>';
    });
    html += '</tbody></table>' +
      '<div style="margin-top:10px;font-size:11px;color:var(--text3);line-height:1.7">判定规则：GR&R ≤ 10% 合格；10% ~ 30% 视重要性附条件接受；&gt; 30% 不合格，量具不可用于放行检测。</div></div>';
    html += '</div>';

    root.innerHTML = html;
    if (st.sel) drawPpk(root, D.PPKS.filter(function (x) { return x.id === st.sel; })[0]);
    root.querySelectorAll('[data-ppk]').forEach(function (tr) {
      tr.addEventListener('click', function () {
        st.sel = tr.getAttribute('data-ppk');
        var x = D.PPKS.filter(function (q) { return q.id === st.sel; })[0];
        drawPpk(root, x);
        UI.toast(x.name + ' · Ppk ' + x.ppk.toFixed(2));
      });
    });
    root.querySelectorAll('[data-retest]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var x = D.PPKS.filter(function (q) { return q.id === b.getAttribute('data-retest'); })[0];
        x.ppk = +(x.ppk + 0.18 + Math.random() * 0.1).toFixed(2);
        window.NPI_LOG('能力', 'Ppk 复测完成', x.id + ' → ' + x.ppk.toFixed(2));
        UI.toast(x.id + ' 复测 Ppk = ' + x.ppk.toFixed(2) + (x.ppk >= 1.67 ? '，已达标' : ''));
        window.NPI_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-msa]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = D.MSAS.filter(function (x) { return x.id === b.getAttribute('data-msa'); })[0];
        m.grr = +(m.grr * 0.45).toFixed(1);
        m.pass = m.grr <= 10;
        m.status = m.pass ? '合格' : '不合格';
        window.NPI_LOG('能力', 'MSA 整改复测', m.id + ' → ' + m.grr + '%');
        UI.toast(m.id + ' 复测 GR&R = ' + m.grr + '%' + (m.pass ? '，合格' : ''));
        window.NPI_MODS.m06.render(document.getElementById('content'));
      });
    });
  });

  function drawPpk(root, x) {
    var svg = root.querySelector('#ppk-svg');
    if (!svg || !x) return;
    var pts = x.pts;
    var W = 560, H = 170, pad = 24;
    var min = Math.min.apply(null, pts) * 0.98, max = Math.max.apply(null, pts) * 1.02;
    var range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (pts.length - 1); }
    function py(v) { return H - 20 - (H - 40) * (v - min) / range; }
    var g = '<text x="10" y="14" font-size="10" fill="#5f7284">' + UI.esc(x.name) + ' · 50 组样本 · Ppk ' + x.ppk.toFixed(2) + '</text>';
    g += '<polyline points="' + pts.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="#818cf8" stroke-width="1.6"/>';
    pts.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="2" fill="#818cf8"><title>样本 ' + (i + 1) + ' · ' + v + '</title></circle>';
    });
    svg.innerHTML = g;
  }
})();
