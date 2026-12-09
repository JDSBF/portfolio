/* 成均AI · AI-FDE 驻场工场 — M05 数据治理驻场 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var CODES = ['物料码', '工位码', '参数码', '缺陷码'];
  var st = { anomalies: [
    { id: 'AN-01', item: '工位码 ST-14 混料', issue: '参数码映射缺失', sev: '高', status: '待处理' },
    { id: 'AN-02', item: '缺陷码 DC-08', issue: '缺陷分类口径不一致', sev: '中', status: '处理中' },
    { id: 'AN-03', item: '物料码 M-2201', issue: '新旧料号未映射', sev: '高', status: '待处理' },
    { id: 'AN-04', item: '参数码 P-B03', issue: '单位与源系统不一致', sev: '中', status: '待处理' }
  ] };

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m05', function (root) {
    var cover = [92, 88, 95, 86];
    var avg = Math.round(cover.reduce(function (a, b) { return a + b; }, 0) / 4);
    var html = '<div class="page-head"><div><div class="page-title">数据治理驻场<span class="tag">DATA GOV</span></div>' +
      '<div class="page-desc">四码盘点 · 映射覆盖率 · 异常单处理</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">';
    CODES.forEach(function (c, i) {
      html += '<div class="kpi" data-code="' + i + '" style="cursor:pointer"><div class="k">' + UI.icon('scan', 13) + ' ' + c + '盘点</div><div class="v">' + cover[i] + '%</div><div class="d">映射覆盖率</div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.3fr;margin-top:12px">';
    /* 覆盖率环 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 整体映射覆盖率</div>' +
      '<div style="display:flex;align-items:center;gap:18px;justify-content:center;padding:10px 0"><div class="ring-wrap">' + UI.ring(avg, 132, '#fb923c') + '<div class="ring-center"><div class="pv">' + avg + '%</div><div class="pk">综合覆盖</div></div></div>' +
      '<div style="flex:1">' + CODES.map(function (c, i) {
        return '<div class="metric-row"><div class="mk">' + c + '</div><div class="mbar"><i style="width:' + cover[i] + '%;background:linear-gradient(90deg,#ea580c,#fb923c)"></i></div><div class="mv">' + cover[i] + '%</div></div>';
      }).join('') + '</div></div></div>';

    /* 异常单 */
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 数据异常单（' + st.anomalies.length + '）</div>' +
      st.anomalies.map(function (a) {
        return '<div class="issue-row" data-an="' + a.id + '" style="cursor:pointer"><span class="badge ' + (a.sev === '高' ? 'red' : 'amber') + '" style="flex:none">' + a.sev + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(a.item) + '</div><div class="sub">' + UI.esc(a.issue) + '</div></div>' +
          '<span class="badge ' + (a.status === '处理中' ? 'blue' : 'amber') + '">' + a.status + '</span></div>';
      }).join('') + '</div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-code]').forEach(function (el) {
      el.addEventListener('click', function () { codeDetail(parseInt(el.getAttribute('data-code'), 10)); });
    });
    root.querySelectorAll('[data-an]').forEach(function (el) {
      el.addEventListener('click', function () { fixAnomaly(el.getAttribute('data-an')); });
    });
  });

  function codeDetail(i) {
    var c = CODES[i];
    var body = '<div class="sec-title">' + c + '盘点明细</div>' +
      ['盘点条目 120 项', '已映射 112 项', '未映射 8 项', '映射规则 14 条'].map(function (t) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:6px"><span class="mono num" style="color:var(--text3)">·</span><span>' + t + '</span></div>';
      }).join('') +
      '<div class="sec-title">未映射样例</div>' +
      ['M-2201 旧料号', 'ST-14 参数码', 'DC-08 缺陷码'].map(function (t) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:6px"><span style="color:var(--amber)">' + UI.icon('warn', 13) + '</span><span>' + t + '</span></div>';
      }).join('');
    UI.drawer(c + ' · 盘点详情', body, '<button class="btn" data-c="1">关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }

  function fixAnomaly(id) {
    var a = st.anomalies.filter(function (x) { return x.id === id; })[0];
    if (a.status === '待处理') {
      a.status = '处理中';
      window.WKS_LOG('数据治理', '处理数据异常', a.id);
      UI.toast(a.id + ' 已开始处理');
      window.WKS_MODS.m05.render(document.getElementById('content'));
    } else {
      UI.toast(a.id + ' 处理中：' + a.issue, 'warn');
    }
  }
})();
