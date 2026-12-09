/* 成均AI · 灯塔工厂数据中台 — M06 产效与能耗 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;
  var st = { metric: 'output' };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  function oeeRing(pct) {
    var size = 130, r = (size - 14) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<div class="ring-wrap" style="width:' + size + 'px;height:' + size + 'px"><svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#183048" stroke-width="11"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#38bdf8" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg><div class="ring-center"><div class="pv" style="color:#7dd3fc">' + pct + '%</div><div class="pk">OEE</div></div></div>';
  }

  page('m06', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">产效与能耗<span class="tag">OEE &amp; ENERGY</span></div>' +
      '<div class="page-desc">产量 / 能耗 / OEE 曲线切换 · 产线数据中台实时汇聚</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>实时刷新</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr 1fr 1.4fr">' +
      '<div class="kpi"><div class="k">今日产量</div><div class="v" id="k-output">' + E.live.todayOutput + ' <small>件</small></div><div class="d">实时累计</div></div>' +
      '<div class="kpi"><div class="k">综合 OEE</div><div class="v">' + D.OEE.oee + '<small>%</small></div><div class="d">目标 ' + D.OEE.target + '%</div></div>' +
      '<div class="kpi"><div class="k">单位能耗</div><div class="v">0.64 <small>kWh/件</small></div><div class="d"><span class="up">▼ 3.2%</span></div></div>' +
      '<div class="card" style="display:flex;justify-content:space-around;align-items:center">' + oeeRing(D.OEE.oee) +
      '<div><div class="metric-row"><span class="mk">可用率</span><span class="mbar"><i style="width:' + D.OEE.avail + '%;background:#34d399"></i></span><span class="mv">' + D.OEE.avail + '%</span></div>' +
      '<div class="metric-row"><span class="mk">表现性</span><span class="mbar"><i style="width:' + D.OEE.perf + '%;background:#38bdf8"></i></span><span class="mv">' + D.OEE.perf + '%</span></div>' +
      '<div class="metric-row"><span class="mk">质量</span><span class="mbar"><i style="width:' + D.OEE.quality + '%;background:#a78bfa"></i></span><span class="mv">' + D.OEE.quality + '%</span></div></div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 趋势曲线（近 12 月）' +
      '<span class="spacer" style="flex:1"></span>' +
      '<button class="filter-chip ' + (st.metric === 'output' ? 'on' : '') + '" data-m="output">产量</button>' +
      '<button class="filter-chip ' + (st.metric === 'energy' ? 'on' : '') + '" data-m="energy">能耗</button>' +
      '<button class="filter-chip ' + (st.metric === 'oee' ? 'on' : '') + '" data-m="oee">OEE</button>' +
      '<button class="btn sm" data-csv>导出</button></div><div id="oee-chart"></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 车间产效对比</div>' +
      '<div id="ws-compare" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-m]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-m'); drawChart(root); });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('产效能耗.csv', ['月份', '产量(件)', '能耗(万kWh)'],
        D.PROD.output.map(function (v, i) { return [D.PROD_HOURS[i], v, D.PROD.energy[i]]; }));
      UI.toast('产效能耗报表已导出');
    });
    drawChart(root);
    drawCompare(root);

    E.on('counts', function () {
      var k = root.querySelector('#k-output');
      if (k) k.innerHTML = E.live.todayOutput + ' <small>件</small>';
    });
  });

  function drawChart(root) {
    var box = root.querySelector('#oee-chart');
    var data = st.metric === 'output' ? D.PROD.output : st.metric === 'energy' ? D.PROD.energy : D.PROD.output.map(function (v, i) { return +(v / 16 + 6 + (i % 3)).toFixed(1); });
    var color = st.metric === 'output' ? '#38bdf8' : st.metric === 'energy' ? '#f5b03c' : '#34d399';
    var W = 800, H = 200, pad = 30;
    var min = Math.min.apply(null, data), max = Math.max.apply(null, data), range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / range; }
    var g = '';
    for (var i = 0; i < data.length; i++) {
      g += '<text x="' + px(i) + '" y="' + (H - 8) + '" font-size="9" fill="#5f7284" text-anchor="middle">' + D.PROD_HOURS[i].replace('月', '') + '</text>';
      g += '<circle cx="' + px(i) + '" cy="' + py(data[i]) + '" r="3" fill="' + color + '"><title>' + D.PROD_HOURS[i] + ' ' + data[i] + '</title></circle>';
    }
    g += '<polyline points="' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2"/>';
    g += '<polygon points="' + px(0) + ',' + H + ' ' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + ' ' + px(data.length - 1) + ',' + H + '" fill="' + color + '" opacity=".08"/>';
    box.innerHTML = '<svg width="100%" height="220" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
  }

  function drawCompare(root) {
    var box = root.querySelector('#ws-compare');
    box.innerHTML = D.WORKSHOPS.map(function (ws, i) {
      var devs = D.DEVICES.filter(function (d) { return d.ws === ws; });
      var online = devs.filter(function (d) { return d.online; }).length;
      var oee = +(D.OEE.oee - (i * 2) + Math.random()).toFixed(1);
      return '<div class="model-card" style="cursor:default"><div style="font-size:12px;font-weight:600">' + UI.esc(ws) + '</div>' +
        '<div class="mc-acc" style="margin-top:6px">' + oee + '%</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">OEE · 设备 ' + devs.length + ' 台 · 在线 ' + online + '</div>' +
        '<div class="metric-row" style="margin-top:8px"><span class="mk">产量</span><span class="mbar"><i style="width:' + (40 + i * 18) + '%;background:#38bdf8"></i></span><span class="mv">' + (380 + i * 120) + '</span></div></div>';
    }).join('');
  }
})();
