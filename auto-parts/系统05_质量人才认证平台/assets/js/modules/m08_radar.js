/* 成均AI · 质量人才认证平台 — M08 能力画像 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { sid: 0, cmp: null };
  var DIMS = ['现场分析', '缺陷处置', '数据应用', '智能体协同', '质量工具', '沟通管理'];

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  function vals(s) { return [s.radar.d1, s.radar.d2, s.radar.d3, s.radar.d4, s.radar.d5, s.radar.d6]; }

  page('m08', function (root) {
    var s = D.STUDENTS[st.sid];
    var html = '<div class="page-head"><div><div class="page-title">能力画像<span class="tag">RADAR</span></div>' +
      '<div class="page-desc">六维能力雷达 · 维度指标 · 学员对比</div></div>' +
      '<div class="page-actions"><select class="select" id="radar-sel" style="width:200px">' +
      D.STUDENTS.map(function (x, i) { return '<option value="' + i + '"' + (i === st.sid ? ' selected' : '') + '>' + x.name + ' · ' + x.id + '</option>'; }).join('') + '</select>' +
      (st.cmp !== null
        ? '<button class="btn" data-cmp-clear="1">' + UI.icon('x', 14) + ' 取消对比</button>'
        : '<button class="btn" data-cmp="1">' + UI.icon('graph', 14) + ' 对比学员</button>') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 六维能力雷达</div><div id="radar-box"></div>' +
      '<div class="radar-legend" style="margin-top:10px">' +
      '<span class="lg"><span class="sw" style="background:#c084fc"></span>' + UI.esc(s.name) + '</span>' +
      (st.cmp !== null ? '<span class="lg"><span class="sw" style="background:#38bdf8"></span>' + UI.esc(D.STUDENTS[st.cmp].name) + '</span>' : '') +
      '</div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 维度指标</div><div id="dim-list"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawRadar(root.querySelector('#radar-box'), s);
    renderDims(root.querySelector('#dim-list'), s);

    root.querySelector('#radar-sel').addEventListener('change', function () {
      st.sid = parseInt(this.value, 10);
      window.CERT_MODS.m08.render(document.getElementById('content'));
    });
    var bCmp = root.querySelector('[data-cmp]');
    if (bCmp) bCmp.addEventListener('click', function () {
      var md = UI.modal('选择对比学员', '<div class="form-row"><div class="label">对比学员</div><select class="select" id="cmp-sel">' +
        D.STUDENTS.filter(function (x, i) { return i !== st.sid; }).map(function (x, i) { return '<option value="' + D.STUDENTS.indexOf(x) + '">' + x.name + ' · ' + x.id + '</option>'; }).join('') + '</select></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 开始对比</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        st.cmp = parseInt(document.getElementById('cmp-sel').value, 10);
        UI.closeModal();
        window.CERT_MODS.m08.render(document.getElementById('content'));
      });
    });
    var bClear = root.querySelector('[data-cmp-clear]');
    if (bClear) bClear.addEventListener('click', function () { st.cmp = null; window.CERT_MODS.m08.render(document.getElementById('content')); });
  });

  function drawRadar(box, s) {
    var W = 340, H = 340, cx = W / 2, cy = H / 2, R = 120, n = 6;
    function pt(i, r) {
      var ang = -Math.PI / 2 + i * (2 * Math.PI / n);
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    }
    var rings = [0.25, 0.5, 0.75, 1];
    var g = '';
    rings.forEach(function (rr) {
      var pts = [];
      for (var i = 0; i < n; i++) { var p = pt(i, R * rr); pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); }
      g += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#263747" stroke-width="1"/>';
    });
    for (var i = 0; i < n; i++) {
      var p = pt(i, R);
      g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#263747" stroke-width="1"/>';
      var lp = pt(i, R + 22);
      g += '<text x="' + lp[0].toFixed(1) + '" y="' + lp[1].toFixed(1) + '" font-size="11" fill="#93a5b6" text-anchor="middle" dominant-baseline="middle">' + DIMS[i] + '</text>';
    }
    function poly(color, arr, op) {
      var pts = [];
      for (var i = 0; i < n; i++) { var p = pt(i, R * arr[i] / 100); pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); }
      return '<polygon points="' + pts.join(' ') + '" fill="' + color + '" fill-opacity="' + (op || 0.18) + '" stroke="' + color + '" stroke-width="2"/>';
    }
    g += poly('#c084fc', vals(s), 0.2);
    if (st.cmp !== null) g += poly('#38bdf8', vals(D.STUDENTS[st.cmp]), 0.08);
    box.innerHTML = '<svg id="radar-svg" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
  }

  function renderDims(box, s) {
    var arr = vals(s);
    box.innerHTML = DIMS.map(function (d, i) {
      return '<div class="metric-row"><div class="mk">' + d + '</div><div class="mbar"><i style="width:' + arr[i] + '%;background:linear-gradient(90deg,#a855f7,#c084fc)"></i></div><div class="mv">' + arr[i] + '</div></div>';
    }).join('') +
      '<div class="sec-title">综合画像</div>' +
      '<div class="kv"><div class="kk">平均能力</div><div class="kv-v num">' + Math.round(arr.reduce(function (a, b) { return a + b; }, 0) / 6) + ' / 100</div>' +
      '<div class="kk">优势维度</div><div class="kv-v">' + DIMS[arr.indexOf(Math.max.apply(null, arr))] + '</div>' +
      '<div class="kk">待提升</div><div class="kv-v">' + DIMS[arr.indexOf(Math.min.apply(null, arr))] + '</div></div>';
  }
})();
