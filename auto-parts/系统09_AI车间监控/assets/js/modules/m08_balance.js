/* 成均AI · AI 车间监控 — M08 产线平衡 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;

  var st = { line: 'ALL' };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">产线平衡<span class="tag">LINE BALANCE</span></div>' +
      '<div class="page-desc">节拍分析 · 瓶颈工位识别 · 平衡率 · 点击柱条下钻</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-export>' + UI.icon('upload', 12) + ' 导出平衡报告</button></div></div>';

    html += '<div class="toolbar">' +
      ['ALL', 'A', 'B', 'C'].map(function (l) { return '<button class="filter-chip ' + (st.line === l ? 'on' : '') + '" data-line="' + l + '">' + (l === 'ALL' ? '全部产线' : l + ' 线') + '</button>'; }).join('') + '</div>';

    html += '<div id="balance-box"></div>';
    root.innerHTML = html;
    renderAll(root);

    root.querySelectorAll('[data-line]').forEach(function (c) {
      c.addEventListener('click', function () { st.line = c.getAttribute('data-line'); window.AIWS_MODS.m08.render(document.getElementById('content')); });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      var rows = [];
      D.BALANCE.forEach(function (b) { rows.push([b.line + ' 线', b.bal + '%', b.bottleneck.id, b.bottleneck.takt, b.sum + 's']); });
      UI.exportCSV('产线平衡报告.csv', ['产线', '平衡率', '瓶颈工位', '瓶颈节拍', '合计节拍'], rows);
      UI.toast('产线平衡报告已导出');
    });
  });

  function renderAll(root) {
    var box = root.querySelector('#balance-box');
    var lines = st.line === 'ALL' ? D.BALANCE : D.BALANCE.filter(function (b) { return b.line === st.line; });
    var html = '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      lines.map(function (b) {
        return '<div class="kpi"><div class="k">' + b.line + ' 线平衡率</div><div class="v" style="color:' + (b.bal >= 90 ? '#34d399' : b.bal >= 85 ? '#f5b03c' : '#f87171') + '">' + b.bal + '%</div><div class="d">瓶颈 ' + b.bottleneck.id + ' · ' + b.bottleneck.takt + '</div></div>';
      }).join('') + '</div>';
    html += lines.map(function (b) {
      var lnName = ['电子水泵总成', '制动钳总成', '发电机再制造'][['A', 'B', 'C'].indexOf(b.line)];
      var bars = b.sts.map(function (s) {
        var t = parseInt(s.takt, 10) || 0;
        var isBottle = s.id === b.bottleneck.id;
        var pct = t / b.max * 100;
        return '<div class="balance-bar"><div class="bk mono">' + s.id + '</div>' +
          '<div class="bb' + (isBottle ? ' bottle' : '') + '" data-st="' + s.id + '" data-line="' + b.line + '"><i style="width:' + pct + '%"></i></div>' +
          '<div class="bv">' + UI.esc(s.name.replace(/^ST-\d+ /, '')) + ' · ' + s.takt + (isBottle ? ' ⚠瓶颈' : '') + '</div></div>';
      }).join('');
      return '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' ' + b.line + ' 线 · ' + lnName + ' <span class="sub" style="font-weight:400;color:var(--text3)">（合计节拍 ' + b.sum + 's · 瓶颈 ' + b.bottleneck.takt + ' · 平衡率 ' + b.bal + '%）</span></div>' + bars + '</div>';
    }).join('');
    box.innerHTML = html;
    box.querySelectorAll('[data-st]').forEach(function (bar) {
      bar.addEventListener('click', function () {
        var id = bar.getAttribute('data-st');
        var s = D.STATIONS.filter(function (x) { return x.id === id; })[0];
        UI.toast(s.name + ' · 节拍 ' + s.takt + ' · ' + s.type);
      });
    });
  }
})();
