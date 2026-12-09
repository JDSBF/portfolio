/* 成均AI · AI 工厂成熟度评估 — M04 评估报告 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { factory: null };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  function levelBadge(l) {
    return '<span class="level-badge ' + l.toLowerCase() + '"><span class="dot"></span>' + l + '</span>';
  }

  function reportData() {
    if (D._openFactory) { st.factory = D._openFactory; D._openFactory = null; }
    if (!st.factory) st.factory = D.CURRENT ? D.CURRENT.factory : D.FACTORIES[0].id;
    var f = D.FACTORIES.filter(function (x) { return x.id === st.factory; })[0];
    if (!f) { st.factory = D.FACTORIES[0].id; f = D.FACTORIES[0]; }
    if (D.CURRENT && D.CURRENT.factory === f.id) {
      return { factory: f.id, name: f.name, dims: D.CURRENT.dims, score: D.CURRENT.score, level: D.CURRENT.level, fresh: true };
    }
    return { factory: f.id, name: f.name, dims: f.dims, score: f.score, level: f.level, fresh: false };
  }

  page('m04', function (root) {
    var rd = reportData();
    var html = '<div class="page-head"><div><div class="page-title">评估报告<span class="tag">REPORT</span></div>' +
      '<div class="page-desc">雷达图 · 评级 L0-L3 · 分维度得分' + (rd.fresh ? '（含本次自评结果）' : '') + '</div></div>' +
      '<div class="page-actions"><select class="select" id="r-factory" style="width:230px">' +
      D.FACTORIES.map(function (f) {
        return '<option value="' + f.id + '"' + (st.factory === f.id ? ' selected' : '') + '>' + UI.esc(f.id + ' ' + f.name) + '</option>';
      }).join('') + '</select>' +
      '<button class="btn" id="r-export">' + UI.icon('copy', 13) + ' 导出报告</button>' +
      '<button class="btn primary" id="r-actions">' + UI.icon('check', 13) + ' 生成行动计划</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-bottom:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 六维能力雷达</div>' +
      '<div class="radar-wrap">' + radarSVG(rd.dims) + '<div class="radar-legend">' +
      D.DIMS.map(function (d, i) { return '<span class="lg"><i style="width:10px;height:10px;border-radius:3px;background:#34d399"></i>' + UI.esc(d.name) + '</span>'; }).join('') +
      '</div></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('info', 14) + ' 评级与分维度得分</div>' +
      '<div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">' + levelBadge(rd.level) +
      '<div><div style="font-size:30px;font-weight:700;font-family:var(--mono)">' + rd.score + '</div><div class="sub">成熟度总分 / 100</div></div></div>' +
      '<div id="dim-scores"></div></div>';
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('ai', 14) + ' 结论摘要</div>' +
      '<div style="font-size:12.5px;color:var(--text2);line-height:1.8">' + summary(rd) + '</div></div>';

    root.innerHTML = html;
    renderDims(root, rd);

    root.querySelector('#r-factory').addEventListener('change', function (e) {
      st.factory = e.target.value;
      window.MAT_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelector('#r-export').addEventListener('click', function () {
      var head = ['维度', '得分'];
      var rows = D.DIMS.map(function (d) { return [d.name, rd.dims[d.key]]; });
      UI.exportCSV(rd.factory + '_评估报告.csv', head, rows);
      window.MAT_LOG('报告', '导出评估报告', rd.factory);
      UI.toast('评估报告已导出');
    });
    root.querySelector('#r-actions').addEventListener('click', function () { genActions(rd); });
  });

  function renderDims(root, rd) {
    var box = root.querySelector('#dim-scores');
    if (!box) return;
    box.innerHTML = D.DIMS.map(function (d) {
      var v = rd.dims[d.key];
      var color = v >= 80 ? '#34d399' : v >= 60 ? '#f5b03c' : '#f87171';
      return '<div class="dim-bar"><span class="dk">' + UI.esc(d.name) + '</span>' +
        '<span class="db"><i style="width:' + v + '%;background:' + color + '"></i></span>' +
        '<span class="dv">' + v + '</span></div>';
    }).join('');
  }

  function summary(rd) {
    var low = D.DIMS.filter(function (d) { return rd.dims[d.key] < 60; });
    var high = D.DIMS.filter(function (d) { return rd.dims[d.key] >= 80; });
    var s = '工厂 ' + rd.factory + ' 当前成熟度评级为 ' + rd.level + '（' + rd.score + ' 分）。';
    if (high.length) s += '优势维度：' + high.map(function (d) { return d.name; }).join('、') + '。';
    if (low.length) s += '短板维度：' + low.map(function (d) { return d.name; }).join('、') + '，建议优先投入建设。';
    s += '依据平台输出型路径，资源应向数据资产与场景深度倾斜，而非重复建设底座。';
    return s;
  }

  function genActions(rd) {
    var lowDims = D.DIMS.filter(function (d) { return rd.dims[d.key] < 80; }).slice(0, 3);
    if (!lowDims.length) lowDims = [D.DIMS[2], D.DIMS[3]];
    lowDims.forEach(function (d, i) {
      var sol = D.SOLUTIONS.filter(function (s) { return s.dim === d.key; })[0] || D.SOLUTIONS[0];
      D.ACTIONS.unshift({
        id: 'AC-' + (400 + D.ACTIONS.length), item: '提升' + d.name + '：' + (sol ? sol.name : '专项整改'),
        factory: rd.factory, dim: d.name, owner: D.PEOPLE[(i + 1) % 8], due: Date.now() + (i + 2) * 14 * 24 * 3600e3,
        status: '待开始', priority: '高', progress: 0
      });
    });
    window.MAT_LOG('报告', '生成行动计划', rd.factory);
    D.NOTIFS.unshift({ t: '行动', msg: rd.factory + ' 已自动生成 ' + lowDims.length + ' 条行动计划', time: Date.now() });
    UI.toast('已生成 ' + lowDims.length + ' 条行动计划，跳转至行动计划');
    location.hash = '#/m10';
  }

  function radarSVG(dims) {
    var cx = 150, cy = 150, R = 118;
    var n = D.DIMS.length;
    function angle(i) { return -Math.PI / 2 + (2 * Math.PI) * i / n; }
    function pt(i, v) {
      var r = R * (v / 100);
      return { x: cx + r * Math.cos(angle(i)), y: cy + r * Math.sin(angle(i)) };
    }
    var g = '';
    for (var ring = 1; ring <= 5; ring++) {
      var ringPts = [];
      for (var i = 0; i < n; i++) { var rp = pt(i, ring * 20); ringPts.push(rp.x + ',' + rp.y); }
      g += '<polygon points="' + ringPts.join(' ') + '" fill="none" stroke="#123526" stroke-width="1"/>';
    }
    for (var j = 0; j < n; j++) {
      var op = pt(j, 100); var lp = pt(j, 120);
      g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + op.x + '" y2="' + op.y + '" stroke="#123526" stroke-width="1"/>';
      g += '<text x="' + lp.x + '" y="' + (lp.y + 3) + '" font-size="11" fill="#93a5b6" text-anchor="middle">' + UI.esc(D.DIMS[j].name) + '</text>';
    }
    var poly = [];
    for (var m = 0; m < n; m++) { var pv = pt(m, dims[D.DIMS[m].key]); poly.push(pv.x + ',' + pv.y); }
    g += '<polygon points="' + poly.join(' ') + '" fill="rgba(52,211,153,.18)" stroke="#34d399" stroke-width="2"/>';
    for (var q = 0; q < n; q++) {
      var dp = pt(q, dims[D.DIMS[q].key]);
      g += '<circle cx="' + dp.x + '" cy="' + dp.y + '" r="3.4" fill="#05110b" stroke="#34d399" stroke-width="1.8"/>';
    }
    return '<svg id="radar-svg" width="300" height="300" viewBox="0 0 300 300">' + g + '</svg>';
  }
})();
