/* 成均AI · 灯塔工厂数据中台 — M07 数据质量看板 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var st = { metric: 'complete', sort: 'complete' };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m07', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据质量看板<span class="tag">DATA QUALITY</span></div>' +
      '<div class="page-desc">完整率 / 及时率 / 一致性 · 数据质量分级评估</div></div>' +
      '<div class="page-actions"><button class="btn sm primary" data-audit>' + UI.icon('scan', 12) + ' 发起数据稽核</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" style="cursor:pointer" data-q="完整率"><div class="k">数据完整率</div><div class="v">' + D.DQ.complete + ' <small>%</small></div><div class="d"><span class="up">▲ 4.5%</span> 近 12 月</div></div>' +
      '<div class="kpi" style="cursor:pointer" data-q="及时率"><div class="k">数据及时率</div><div class="v">' + D.DQ.timely + ' <small>%</small></div><div class="d">秒级延迟占比 96%</div></div>' +
      '<div class="kpi" style="cursor:pointer" data-q="一致性"><div class="k">数据一致性</div><div class="v">' + D.DQ.consistent + ' <small>%</small></div><div class="d">主数据一致</div></div>' +
      '<div class="kpi"><div class="k">质量评分</div><div class="v">' + +(D.DQ.complete * 0.4 + D.DQ.timely * 0.3 + D.DQ.consistent * 0.3).toFixed(1) + ' <small>分</small></div><div class="d">综合加权</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 数据完整率趋势（近 12 月）' +
      '<span class="spacer" style="flex:1"></span>' +
      ['完整率', '及时率', '一致性'].map(function (m) {
        return '<button class="filter-chip ' + (st.metric === m ? 'on' : '') + '" data-m="' + m + '">' + m + '</button>';
      }).join('') + '</div><div id="dq-chart"></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 分点位组数据质量</div>' +
      '<table class="tbl"><thead><tr><th>点位分组</th><th class="sortable num" data-s="complete">完整率</th><th class="sortable num" data-s="timely">及时率</th><th class="sortable num" data-s="consistent">一致性</th><th>评级</th></tr></thead><tbody>' +
      D.DQ.byGroup.slice().sort(function (a, b) { return b[st.sort] - a[st.sort]; }).map(function (g) {
        var avg = (g.complete + g.timely + g.consistent) / 3;
        var badge = avg >= 95 ? 'green' : avg >= 92 ? 'blue' : 'amber';
        return '<tr><td>' + UI.esc(g.g) + '</td><td class="num">' + g.complete + '%</td><td class="num">' + g.timely + '%</td><td class="num">' + g.consistent + '%</td>' +
          '<td><span class="badge ' + badge + '">' + (avg >= 95 ? 'A' : avg >= 92 ? 'B' : 'C') + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-m]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-m'); drawChart(root); });
    });
    root.querySelectorAll('th[data-s]').forEach(function (th) {
      th.addEventListener('click', function () { st.sort = th.getAttribute('data-s'); window.LTH_MODS.m07.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-q]').forEach(function (k) {
      k.addEventListener('click', function () {
        var n = k.getAttribute('data-q');
        var v = n === '完整率' ? D.DQ.complete : n === '及时率' ? D.DQ.timely : D.DQ.consistent;
        UI.toast(n + ' ' + v + '% · 点击趋势图切换查看');
        st.metric = n;
        drawChart(root);
      });
    });
    root.querySelector('[data-audit]').addEventListener('click', function () {
      window.LTH_LOG('数据质量', '发起数据质量稽核', 'DQ');
      UI.toast('数据质量稽核已发起，结果稍后写入审计日志');
    });
    drawChart(root);
  });

  function drawChart(root) {
    var box = root.querySelector('#dq-chart');
    var data = D.DQ.trend.map(function (v, i) {
      return st.metric === '完整率' ? v : st.metric === '及时率' ? +(v - 1.5).toFixed(1) : +(v - 2.3).toFixed(1);
    });
    var color = st.metric === '完整率' ? '#38bdf8' : st.metric === '及时率' ? '#34d399' : '#a78bfa';
    var W = 800, H = 180, pad = 30;
    var min = Math.min.apply(null, data), max = Math.max.apply(null, data), range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / range; }
    var g = '';
    for (var i = 0; i < data.length; i++) g += '<circle cx="' + px(i) + '" cy="' + py(data[i]) + '" r="3" fill="' + color + '"><title>' + st.metric + ' ' + data[i] + '%</title></circle>';
    g += '<polyline points="' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2"/>';
    g += '<polygon points="' + px(0) + ',' + H + ' ' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + ' ' + px(data.length - 1) + ',' + H + '" fill="' + color + '" opacity=".08"/>';
    box.innerHTML = '<svg width="100%" height="200" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
  }
})();
