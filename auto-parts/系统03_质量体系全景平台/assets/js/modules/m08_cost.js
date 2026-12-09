/* 成均AI · 质量体系全景平台 — M08 质量成本 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var st = { page: 0, size: 8, view: 'quad' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function detailItems() {
    var list = [];
    Object.keys(D.COST).forEach(function (k) {
      var c = D.COST[k];
      c.items.forEach(function (it, i) {
        var parts = it.split(' ');
        list.push({ cat: c.name, name: parts[0], val: +parts[1], kind: k });
      });
    });
    return list;
  }

  page('m08', function (root) {
    var total = D.COST.prevent.val + D.COST.appraise.val + D.COST.inner.val + D.COST.external.val;
    var html = '<div class="page-head"><div><div class="page-title">质量成本<span class="tag">COST OF QUALITY</span></div>' +
      '<div class="page-desc">预防 / 鉴定 / 内部损失 / 外部损失 四象限 · 质量成本结构优化</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-csv>导出成本报表</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">质量总成本（万元/年）</div><div class="v">' + total.toFixed(1) + '</div><div class="d"><span class="up">▼ 8.4%</span> 同比</div></div>' +
      '<div class="kpi"><div class="k">外部损失占比</div><div class="v">' + D.COST.external.ratio + '<small>%</small></div><div class="d">目标 &lt; 40%</div></div>' +
      '<div class="kpi"><div class="k">预防成本占比</div><div class="v">' + D.COST.prevent.ratio + '<small>%</small></div><div class="d">持续加大投入</div></div>' +
      '<div class="kpi"><div class="k">质量成本占营收</div><div class="v">3.2<small>%</small></div><div class="d">行业对标 3.5%</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('cal', 14) + ' 四象限成本结构 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击象限查看构成）</span></div>' +
      '<div class="cost-quad">' +
      '<div class="cost-cell c-prevent" data-c="prevent"><div class="sub" style="font-size:10.5px;color:var(--text3)">预防成本</div><div class="cc-v" style="color:#34d399">' + D.COST.prevent.val + ' <small style="font-size:11px">万元</small></div><div class="sub" style="font-size:10.5px;color:var(--text3)">占比 ' + D.COST.prevent.ratio + '%</div></div>' +
      '<div class="cost-cell c-appraise" data-c="appraise"><div class="sub" style="font-size:10.5px;color:var(--text3)">鉴定成本</div><div class="cc-v" style="color:#60a5fa">' + D.COST.appraise.val + ' <small style="font-size:11px">万元</small></div><div class="sub" style="font-size:10.5px;color:var(--text3)">占比 ' + D.COST.appraise.ratio + '%</div></div>' +
      '<div class="cost-cell c-inner" data-c="inner"><div class="sub" style="font-size:10.5px;color:var(--text3)">内部损失</div><div class="cc-v" style="color:#f5b03c">' + D.COST.inner.val + ' <small style="font-size:11px">万元</small></div><div class="sub" style="font-size:10.5px;color:var(--text3)">占比 ' + D.COST.inner.ratio + '%</div></div>' +
      '<div class="cost-cell c-external" data-c="external"><div class="sub" style="font-size:10.5px;color:var(--text3)">外部损失</div><div class="cc-v" style="color:#f87171">' + D.COST.external.val + ' <small style="font-size:11px">万元</small></div><div class="sub" style="font-size:10.5px;color:var(--text3)">占比 ' + D.COST.external.ratio + '%</div></div>' +
      '</div></div>';

    html += '<div class="grid" style="grid-template-columns:1.3fr 1fr;margin-top:12px">' +
      '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 近 12 月质量成本趋势 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（万元）</span></div>' +
      '<div id="cost-trend"></div></div>' +
      '<div class="card"><div class="card-title">' + UI.icon('copy', 14) + ' 成本明细 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（分页）</span></div>' +
      '<div id="cost-detail"></div></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-c]').forEach(function (c) {
      c.addEventListener('click', function () { openQuad(c.getAttribute('data-c')); });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('质量成本报表.csv', ['类别', '项目', '金额(万元)'],
        detailItems().map(function (d) { return [d.cat, d.name, d.val]; }));
      UI.toast('质量成本报表已导出');
    });
    drawTrend(root);
    renderDetail(root);
  });

  function drawTrend(root) {
    var box = root.querySelector('#cost-trend');
    var data = D.COST_TREND;
    var W = 520, H = 180, pad = 26;
    var min = Math.min.apply(null, data), max = Math.max.apply(null, data), range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / range; }
    var g = '';
    for (var i = 0; i < data.length; i++) {
      g += '<text x="' + px(i) + '" y="' + (H - 6) + '" font-size="9" fill="#5f7284" text-anchor="middle">' + (i % 2 === 0 ? D.COST_MONTHS[i].replace('月', '') : '') + '</text>';
      g += '<circle cx="' + px(i) + '" cy="' + py(data[i]) + '" r="3" fill="#f5b03c"><title>' + D.COST_MONTHS[i] + ' ' + data[i] + ' 万元</title></circle>';
    }
    g += '<polyline points="' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="#f5b03c" stroke-width="2"/>';
    g += '<polygon points="' + px(0) + ',' + H + ' ' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + ' ' + px(data.length - 1) + ',' + H + '" fill="rgba(245,176,60,.08)"/>';
    box.innerHTML = '<svg width="100%" height="200" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
  }

  function renderDetail(root) {
    var box = root.querySelector('#cost-detail');
    var list = detailItems();
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    var html = '<table class="tbl"><thead><tr><th>类别</th><th>项目</th><th class="num">金额(万元)</th></tr></thead><tbody>' +
      slice.map(function (d) {
        return '<tr><td><span class="badge ' + (d.kind === 'prevent' ? 'green' : d.kind === 'appraise' ? 'blue' : d.kind === 'inner' ? 'amber' : 'red') + '">' + d.cat.replace('成本', '').replace('损失', '') + '</span></td><td>' + UI.esc(d.name) + '</td><td class="num">' + d.val + '</td></tr>';
      }).join('') + '</tbody></table>';
    html += '<div class="pager"><span>共 ' + list.length + ' 条</span><div class="btns">';
    for (var i = 0; i < pages; i++) html += '<span class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    html += '</div></div>';
    box.innerHTML = html;
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderDetail(root); });
    });
  }

  function openQuad(kind) {
    var c = D.COST[kind];
    var color = kind === 'prevent' ? '#34d399' : kind === 'appraise' ? '#60a5fa' : kind === 'inner' ? '#f5b03c' : '#f87171';
    var body = '<div class="kv"><div class="kk">象限</div><div class="kv-v">' + UI.esc(c.name) + '</div>' +
      '<div class="kk">年度金额</div><div class="kv-v"><span class="count-chip count-ok">' + c.val + ' 万元</span></div>' +
      '<div class="kk">结构占比</div><div class="kv-v num">' + c.ratio + '%</div></div>';
    body += '<div class="sec-title">构成项目</div>';
    c.items.forEach(function (it) {
      var p = it.split(' ');
      body += '<div class="metric-row"><span class="mk">' + UI.esc(p[0]) + '</span><span class="mbar"><i style="width:' + (Number(p[1]) / c.val * 100) + '%;background:' + color + '"></i></span><span class="mv">' + p[1] + ' 万元</span></div>';
    });
    body += '<div class="sec-title">近 6 期趋势</div><div style="background:#0b0906;border:1px solid var(--line2);border-radius:9px;padding:10px">' + UI.sparkline(c.trend, 460, 60, color) + '</div>';
    UI.drawer(c.name + ' · 构成', body, '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
