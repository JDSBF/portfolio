/* 成均AI · FDE 质量前置平台 — M02 SPC 过程控制 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { key: 'P-A03', range: 60, sort: 'desc' };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  function param() {
    return D.SPC_PARAMS.filter(function (p) { return p.key === st.key; })[0];
  }

  page('m02', function (root) {
    var p = param();
    var html = '<div class="page-head"><div><div class="page-title">SPC 过程控制<span class="tag">STATISTICAL PROCESS CONTROL</span></div>' +
      '<div class="page-desc">12 组关键参数 · 控制图实时落点 · 西电规则自动报警 · 异常点直接处置</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>采样间隔 2s</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">监控参数</div><div class="v">' + D.SPC_PARAMS.length + '</div><div class="d">覆盖 10 个关键工位</div></div>' +
      '<div class="kpi"><div class="k">CPK ≥ 1.67</div><div class="v">' + D.SPC_PARAMS.filter(function (x) { return x.cpk >= 1.67; }).length + '<small> 组</small></div><div class="d">能力充分</div></div>' +
      '<div class="kpi"><div class="k">1.33 ≤ CPK &lt; 1.67</div><div class="v">' + D.SPC_PARAMS.filter(function (x) { return x.cpk >= 1.33 && x.cpk < 1.67; }).length + '<small> 组</small></div><div class="d">能力尚可 · 关注</div></div>' +
      '<div class="kpi"><div class="k">CPK &lt; 1.33</div><div class="v" style="color:var(--red)">' + D.SPC_PARAMS.filter(function (x) { return x.cpk < 1.33; }).length + '<small> 组</small></div><div class="d">能力不足 · 需整改</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.8fr;margin-top:12px">';
    /* 参数矩阵 */
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 参数矩阵（点击切换控制图）' +
      '<span class="more" data-sort="1">' + (st.sort === 'desc' ? 'CPK 降序' : '按工位') + '</span></div>' +
      '<div class="cpk-grid">';
    var params = D.SPC_PARAMS.slice().sort(function (a, b) {
      return st.sort === 'desc' ? a.cpk - b.cpk : a.key.localeCompare(b.key);
    });
    params.forEach(function (x) {
      var col = x.cpk >= 1.67 ? '#34d399' : x.cpk >= 1.33 ? '#f5b03c' : '#f87171';
      html += '<div class="cpk-cell' + (x.key === st.key ? ' on' : '') + '" data-key="' + x.key + '">' +
        '<div style="font-size:11px;color:var(--text2)">' + UI.esc(x.st) + ' · ' + UI.esc(x.name) + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">' +
        '<span class="num" style="font-weight:700;color:' + col + '">' + x.cpk.toFixed(2) + '</span>' +
        '<span class="badge" style="background:' + col + '22;color:' + col + '">' + (x.cpk >= 1.67 ? '充分' : x.cpk >= 1.33 ? '尚可' : '不足') + '</span></div></div>';
    });
    html += '</div><div style="margin-top:10px;font-size:10.5px;color:var(--text3);line-height:1.7">判定标准：CPK ≥ 1.67 过程能力充分；1.33 ~ 1.67 尚可但需关注；&lt; 1.33 能力不足，触发过程改进。</div></div>';

    /* 控制图 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 控制图 · ' + UI.esc(p.st) + ' ' + UI.esc(p.name) +
      '<span class="badge blue" style="margin-left:8px">' + p.unit + '</span>' +
      '<div class="toolbar" style="margin:0 0 0 12px;flex:1;justify-content:flex-end">' +
      [['30', '近 30 点'], ['60', '近 60 点'], ['120', '近 120 点']].map(function (r) {
        return '<button class="filter-chip ' + (st.range === parseInt(r[0], 10) ? 'on' : '') + '" data-r="' + r[0] + '" style="height:24px;font-size:10.5px">' + r[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div id="spc-chart" style="border:1px solid var(--line2);border-radius:10px;padding:10px"><svg id="spc-svg" width="100%" height="260" viewBox="0 0 760 260"></svg></div>' +
      '<div class="spc-legend" style="margin-top:8px">' +
      '<span class="l"><i style="background:#f87171"></i>UCL 上限 ' + p.ucl + '</span>' +
      '<span class="l"><i style="background:#8fa5b8"></i>CL 中心线 ' + p.cl + '</span>' +
      '<span class="l"><i style="background:#f87171"></i>LCL 下限 ' + p.lcl + '</span>' +
      '<span class="l"><i style="background:#22d3ee"></i>均值点</span>' +
      '<span class="l"><i style="background:#f87171;border-radius:50%;width:8px;height:8px"></i>规则报警</span>' +
      '<span style="margin-left:auto">悬停点可读数</span></div>' +
      '<div class="sec-title">异常点清单（西电规则）</div><div id="spc-anoms" style="max-height:150px;overflow-y:auto">' + anomsHtml(p) + '</div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawChart(root, p);

    root.querySelectorAll('[data-key]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.key = c.getAttribute('data-key');
        window.FDE_MODS.m02.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-r]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.range = parseInt(c.getAttribute('data-r'), 10);
        window.FDE_MODS.m02.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-sort]').addEventListener('click', function () {
      st.sort = st.sort === 'desc' ? 'st' : 'desc';
      window.FDE_MODS.m02.render(document.getElementById('content'));
    });

    E.on('spc', function () { drawChart(root, param()); });
  });

  /* ---------- 西电规则检测 ---------- */
  function anomalies(p) {
    var pts = p.pts;
    var list = [];
    for (var i = 7; i < pts.length; i++) {
      var v = pts[i];
      if (v > p.ucl || v < p.lcl) { list.push({ i: i, rule: '单点越界', v: v }); continue; }
      var sameSide = true, rising = true, falling = true;
      for (var j = 0; j < 7; j++) {
        if (!((pts[i - j] - p.cl) * (v - p.cl) > 0)) sameSide = false;
        if (pts[i - j] <= pts[i - j - 1]) rising = false;
        if (pts[i - j] >= pts[i - j - 1]) falling = false;
      }
      if (sameSide) { list.push({ i: i, rule: '连续 7 点同侧', v: v }); continue; }
      if (rising) { list.push({ i: i, rule: '连续 7 点上升', v: v }); continue; }
      if (falling) { list.push({ i: i, rule: '连续 7 点下降', v: v }); }
    }
    return list;
  }

  function drawChart(root, p) {
    var svg = root.querySelector('#spc-svg');
    if (!svg) return;
    var pts = p.pts.slice(-st.range);
    var anoms = anomalies(p).filter(function (a) { return a.i >= p.pts.length - st.range; });
    var W = 760, H = 260, pad = 26;
    var range = p.ucl - p.lcl;
    var min = p.lcl - range * 0.5, max = p.ucl + range * 0.5;
    function px(i) { return pad + (W - pad * 2) * i / (pts.length - 1 || 1); }
    function py(v) { return H - 22 - (H - 44) * (v - min) / (max - min); }
    var g = '';
    /* 网格与控制限 */
    [p.ucl, p.cl, p.lcl].forEach(function (l) {
      var col = l === p.cl ? '#3b4c5e' : '#f87171';
      var dash = l === p.cl ? '' : ' stroke-dasharray="6 5"';
      g += '<line x1="' + pad + '" y1="' + py(l) + '" x2="' + (W - pad) + '" y2="' + py(l) + '" stroke="' + col + '" stroke-width="1.1"' + dash + ' opacity=".8"/>';
      g += '<text x="' + (W - pad + 5) + '" y="' + (py(l) + 3) + '" font-size="9.5" fill="' + col + '">' + l + '</text>';
    });
    /* 折线 */
    var linePts = pts.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="#22d3ee" stroke-width="1.5"/>';
    /* 点（含异常） */
    var anomIdx = {};
    anoms.forEach(function (a) { anomIdx[a.i] = a; });
    pts.forEach(function (v, i) {
      var gi = p.pts.length - st.range + i;
      var isA = anomIdx[gi];
      g += '<circle class="spc-point" data-i="' + i + '" cx="' + px(i) + '" cy="' + py(v) + '" r="' + (isA ? 4 : 2.4) + '" fill="' + (isA ? '#f87171' : '#22d3ee') + '" stroke="' + (isA ? '#f87171' : '#22d3ee') + '" stroke-width="' + (isA ? 1.6 : 1) + '">' +
        '<title>第 ' + gi + ' 点 · ' + v + ' ' + p.unit + (isA ? ' · 规则：' + isA.rule : '') + '</title></circle>';
    });
    svg.innerHTML = g;
  }

  function anomsHtml(p) {
    var list = anomalies(p).slice(-6).reverse();
    if (!list.length) return '<div style="font-size:11.5px;color:var(--text3);padding:6px 2px">当前窗口内未触发西电规则</div>';
    return list.map(function (a) {
      return '<div class="issue-row" data-anom="' + a.i + '">' +
        '<span class="badge red" style="flex:none">报警</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(a.rule) + ' · 第 ' + a.i + ' 点</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(p.st) + ' ' + UI.esc(p.name) + ' · 当前值 <b class="num" style="color:var(--red)">' + a.v + '</b> ' + p.unit + '</div></div>' +
        '<button class="btn sm primary" data-confirm="' + a.i + '">确认缺陷</button>' +
        '<button class="btn sm" data-false="' + a.i + '">虚警</button></div>';
    }).join('');
  }

  /* 绑定异常点处置（在渲染后调用） */
  page('m02', window.FDE_MODS.m02.render);
  var _orig = window.FDE_MODS.m02.render;
  window.FDE_MODS.m02.render = function (root) {
    _orig(root);
    root.querySelectorAll('[data-confirm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = param();
        var i = parseInt(b.getAttribute('data-confirm'), 10);
        var v = p.pts[i];
        var stn = D.STATIONS.filter(function (s) { return s.id === p.st; })[0];
        D.EVENTS.unshift({
          id: 'DE-' + (2700 + D.EVENTS.length), time: Date.now(), st: p.st, stName: stn.name, type: p.name + ' 规则报警', sev: '中',
          batch: 'SPC-' + p.st, qty: 1, detect: 'SPC 规则引擎', status: '新发生', owner: '待响应', sla: 15,
          measure: { val: v, spec: p.lcl + ' ~ ' + p.ucl, unit: p.unit }, timeline: [{ k: '发现', by: 'SPC 规则引擎', at: Date.now() }]
        });
        window.FDE_LOG('SPC', '生成缺陷事件（SPC 规则）', p.key);
        UI.toast('已生成缺陷事件，进入事件台');
        window.FDE_REFRESH_BADGES();
        location.hash = '#/m04';
      });
    });
    root.querySelectorAll('[data-false]').forEach(function (b) {
      b.addEventListener('click', function () {
        UI.toast('已标记虚警，计入规则误报统计');
        window.FDE_LOG('SPC', '异常点标记虚警', param().key);
      });
    });
  };
})();
