/* 成均AI · 质量体系全景平台 — M04 供应商质量前置 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;
  var st = { grade: '全部', sort: 'score' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function gradeBadge(g) {
    return g === 'A' ? 'green' : g === 'B' ? 'blue' : 'red';
  }

  page('m04', function (root) {
    var resident = D.SUPPLIERS.filter(function (s) { return s.resident; }).length;
    var html = '<div class="page-head"><div><div class="page-title">供应商质量前置<span class="tag">SQE FORWARD</span></div>' +
      '<div class="page-desc">供方评分 / 驻场 SQE / 来料批次 / 整改要求 · 质量前置到供方现场</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>驻场 SQE ' + resident + ' 家</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">供应商总数</div><div class="v">' + D.SUPPLIERS.length + ' <small>家</small></div><div class="d">A 级 ' + D.SUPPLIERS.filter(function (s) { return s.grade === 'A'; }).length + ' 家</div></div>' +
      '<div class="kpi"><div class="k">来料批次合格率</div><div class="v">98.6 <small>%</small></div><div class="d">本月 ' + D.LIFE_CHAIN[1].records + ' 批</div></div>' +
      '<div class="kpi"><div class="k">驻场 SQE</div><div class="v">' + resident + ' <small>家</small></div><div class="d">覆盖关键供方</div></div>' +
      '<div class="kpi"><div class="k">待整改供方</div><div class="v" id="k-rect">' + D.SUPPLIERS.filter(function (s) { return s.rect > 0; }).length + ' <small>家</small></div><div class="d">整改项 ' + D.SUPPLIERS.reduce(function (a, s) { return a + s.rect; }, 0) + ' 条</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 供方评分与整改</div>' +
      '<div class="toolbar">' +
      ['全部', 'A', 'B', 'C'].map(function (g) { return '<button class="filter-chip ' + (st.grade === g ? 'on' : '') + '" data-g="' + g + '">' + (g === '全部' ? '全部等级' : g + ' 级') + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm" data-csv>导出供方评分</button></div>' +
      '<div id="sup-table"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-g]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.grade = c.getAttribute('data-g');
        window.QMS_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('供方评分.csv', ['编号', '供应商', '类别', '综合评分', '等级', '驻场SQE', '来料合格率', '整改项'],
        D.SUPPLIERS.map(function (s) { return [s.id, s.name, s.cat, s.score, s.grade, s.resident ? '是' : '否', s.batchOk, s.rect]; }));
      UI.toast('供方评分已导出');
    });
    renderTable(root);
  });

  function renderTable(root) {
    var list = D.SUPPLIERS.filter(function (s) { return st.grade === '全部' || s.grade === st.grade; });
    if (st.sort === 'score') list.sort(function (a, b) { return b.score - a.score; });
    else if (st.sort === 'batchOk') list.sort(function (a, b) { return b.batchOk - a.batchOk; });
    else list.sort(function (a, b) { return b.rect - a.rect; });
    var box = root.querySelector('#sup-table');
    box.innerHTML = '<table class="tbl"><thead><tr>' +
      '<th class="sortable" data-s="score">供应商 ▾</th><th>类别</th><th class="sortable num" data-s="score">综合评分</th>' +
      '<th class="sortable num" data-s="batchOk">来料批次合格率</th><th class="sortable num" data-s="rect">整改项</th>' +
      '<th>驻场 SQE</th><th>等级</th><th>操作</th></tr></thead><tbody>' +
      list.map(function (s) {
        return '<tr data-sup="' + s.id + '"><td>' + UI.esc(s.name) + '</td><td class="sub">' + UI.esc(s.cat) + '</td>' +
          '<td class="num"><div style="display:flex;align-items:center;gap:8px"><span style="width:60px">' + s.score + '</span><div class="score-bar" style="flex:1"><i style="width:' + s.score + '%"></i></div></div></td>' +
          '<td class="num ' + (s.batchOk < 96 ? 'count-err' : s.batchOk < 98 ? 'count-warn' : 'count-ok') + '">' + s.batchOk + '%</td>' +
          '<td class="num">' + (s.rect > 0 ? '<span class="badge red">' + s.rect + '</span>' : '<span class="badge green">0</span>') + '</td>' +
          '<td>' + (s.resident ? '<span class="badge green">' + UI.esc(s.sqe) + '</span>' : '<span class="badge gray">未驻场</span>') + '</td>' +
          '<td><span class="badge ' + gradeBadge(s.grade) + '">' + s.grade + '</span></td>' +
          '<td><button class="btn sm" data-detail="' + s.id + '">详情</button> <button class="btn sm" data-toggle="' + s.id + '">' + (s.resident ? '取消驻场' : '派驻 SQE') + '</button></td></tr>';
      }).join('') + '</tbody></table>';
    box.querySelectorAll('th[data-s]').forEach(function (th) {
      th.addEventListener('click', function () {
        st.sort = th.getAttribute('data-s');
        renderTable(root);
      });
    });
    box.querySelectorAll('[data-sup]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openSupplier(tr.getAttribute('data-sup'));
      });
    });
    box.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function () { openSupplier(b.getAttribute('data-detail')); });
    });
    box.querySelectorAll('[data-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = D.SUPPLIERS.filter(function (x) { return x.id === b.getAttribute('data-toggle'); })[0];
        s.resident = !s.resident;
        if (s.resident) s.sqe = D.PEOPLE[Math.floor(Math.random() * D.PEOPLE.length)];
        window.QMS_LOG('供应商', s.resident ? '派驻驻场 SQE' : '撤回驻场 SQE', s.id);
        UI.toast(s.name + (s.resident ? ' 已派驻 SQE ' + s.sqe : ' 已撤回驻场'));
        window.QMS_MODS.m04.render(document.getElementById('content'));
      });
    });
  }

  function openSupplier(id) {
    var s = D.SUPPLIERS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var body = '<div class="kv"><div class="kk">供应商</div><div class="kv-v">' + UI.esc(s.name) + ' · ' + UI.esc(s.cat) + '</div>' +
      '<div class="kk">综合评分 / 等级</div><div class="kv-v"><span class="count-chip count-ok">' + s.score + '</span> · <span class="badge ' + gradeBadge(s.grade) + '">' + s.grade + '</span></div>' +
      '<div class="kk">来料批次</div><div class="kv-v mono">' + UI.esc(s.batch) + ' · 合格率 ' + s.batchOk + '%</div>' +
      '<div class="kk">驻场 SQE</div><div class="kv-v">' + (s.resident ? UI.esc(s.sqe) : '未驻场') + '</div>' +
      '<div class="kk">风险</div><div class="kv-v">' + UI.esc(s.risk) + ' · 整改项 ' + s.rect + ' 条</div></div>';
    body += '<div class="sec-title">六维评分（质量/交付/成本/技术/响应/体系）</div>';
    D.SUP_DIM.forEach(function (d, i) {
      body += '<div class="metric-row"><span class="mk">' + d + '</span><span class="mbar"><i style="width:' + s.dims[i] + '%;background:' + (s.dims[i] >= 88 ? '#34d399' : s.dims[i] >= 78 ? '#f5b03c' : '#f87171') + '"></i></span><span class="mv">' + s.dims[i] + '</span></div>';
    });
    body += '<div class="sec-title">整改要求（闭环后联动来料合格率）</div>';
    if (s.rect > 0) {
      body += '<div class="issue-row" style="cursor:default"><span class="badge red">' + s.rect + '</span><div>存在 ' + s.rect + ' 条整改要求，需驻场 SQE 辅导闭环</div></div>';
    } else {
      body += '<div class="issue-row" style="cursor:default"><span class="badge green">0</span><div>当前无未闭环整改要求</div></div>';
    }
    UI.drawer(s.name + ' · 供应商质量前置', body,
      (s.rect > 0 ? '<button class="btn primary" data-f="fix">整改闭环</button>' : '') + '<button class="btn" data-f="c">关闭</button>', 560);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var fix = d.querySelector('[data-f="fix"]');
    if (fix) fix.addEventListener('click', function () {
      s.rect = 0;
      s.batchOk = +Math.min(99.9, s.batchOk + 0.4).toFixed(1);
      D.LIFE_CHAIN[1].val = +Math.max(D.LIFE_CHAIN[1].val, s.batchOk).toFixed(1);
      window.QMS_LOG('供应商', '整改要求闭环', s.id);
      UI.closeDrawer();
      UI.toast(s.name + ' 整改已闭环，来料合格率升至 ' + s.batchOk + '%');
      if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      window.QMS_MODS.m04.render(document.getElementById('content'));
    });
  }
})();
