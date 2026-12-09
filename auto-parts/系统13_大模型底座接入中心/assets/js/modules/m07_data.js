/* 成均AI · 大模型底座接入中心 — M07 数据资产接入 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;

  var st = { filter: 'ALL', sort: 'quality' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  function statusFlow(s) {
    return { '未接入': '待接入', '待接入': '接入中', '接入中': '已接入', '已接入': '已接入' }[s] || s;
  }

  page('m07', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据资产接入<span class="tag">DATA ASSETS</span></div>' +
      '<div class="page-desc">企业数据目录 · 接入状态流转 · 质量评分</div></div>' +
      '<div class="page-actions">' +
      ['ALL', '已接入', '接入中', '待接入', '未接入'].map(function (f) {
        return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</button>';
      }).join('') +
      '<select class="select" id="d-sort" style="width:130px"><option value="quality">按质量评分</option><option value="rows">按数据规模</option><option value="since">按接入时间</option></select></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">数据资产总数</div><div class="v">' + D.DATA_ASSETS.length + '</div><div class="d">企业数据目录</div></div>' +
      '<div class="kpi"><div class="k">已接入</div><div class="v">' + D.DATA_ASSETS.filter(function (a) { return a.status === '已接入'; }).length + '</div><div class="d">可被底座检索</div></div>' +
      '<div class="kpi"><div class="k">接入中 / 待接入</div><div class="v">' + D.DATA_ASSETS.filter(function (a) { return a.status === '接入中' || a.status === '待接入'; }).length + '</div><div class="d">进行中</div></div>' +
      '<div class="kpi"><div class="k">平均质量评分</div><div class="v">' + Math.round(D.DATA_ASSETS.filter(function (a) { return a.quality > 0; }).reduce(function (a, b) { return a + b.quality; }, 0) / Math.max(1, D.DATA_ASSETS.filter(function (a) { return a.quality > 0; }).length)) + '</div><div class="d">满分 100</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('upload', 14) + ' 企业数据目录</div><div id="da-table"></div></div>';
    root.innerHTML = html;

    renderTable(root);
    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderTable(root); });
    });
    root.querySelector('#d-sort').addEventListener('change', function (e) { st.sort = e.target.value; renderTable(root); });
  });

  function list() {
    var arr = D.DATA_ASSETS.filter(function (a) { return st.filter === 'ALL' || a.status === st.filter; });
    return arr.slice().sort(function (a, b) {
      if (st.sort === 'rows') return b.rows - a.rows;
      if (st.sort === 'since') return b.since - a.since;
      return b.quality - a.quality;
    });
  }

  function gradeTag(g) {
    var cls = g === 'L0' ? 'g0' : g === 'L1' ? 'g1' : g === 'L2' ? 'g2' : 'g3';
    return '<span class="grade-tag ' + cls + '">' + g + '</span>';
  }

  function renderTable(root) {
    var box = root.querySelector('#da-table');
    if (!box) return;
    var html = '<table class="tbl"><thead><tr><th>编号</th><th>资产名称</th><th>归属</th><th>数据分级</th><th>接入状态</th><th>质量评分</th><th>规模</th><th>接入时间</th></tr></thead><tbody>';
    list().forEach(function (a) {
      var qc = a.quality >= 90 ? '#34d399' : a.quality >= 80 ? '#60a5fa' : a.quality >= 70 ? '#f5b03c' : '#f87171';
      html += '<tr data-a="' + a.id + '" style="cursor:pointer"><td class="mono">' + UI.esc(a.id) + '</td><td>' + UI.esc(a.name) + '</td><td>' + UI.esc(a.owner) + '</td>' +
        '<td>' + gradeTag(a.grade) + '</td>' +
        '<td>' + (a.status === '已接入' ? '<span class="badge green">已接入</span>' : a.status === '接入中' ? '<span class="badge blue">接入中</span>' : a.status === '待接入' ? '<span class="badge amber">待接入</span>' : '<span class="badge gray">未接入</span>') + '</td>' +
        '<td><div class="conf-bar"><span class="bar"><i style="width:' + a.quality + '%;background:' + qc + '"></i></span><b class="mono">' + (a.quality || '—') + '</b></div></td>' +
        '<td class="num">' + UI.fmtNum(a.rows) + '</td><td class="sub">' + UI.relTime(a.since) + '</td></tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () { detail(el.getAttribute('data-a'), root); });
    });
  }

  function detail(id, root) {
    var a = D.DATA_ASSETS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var body = '<div class="kv"><div class="kk">资产编号</div><div class="kv-v mono">' + UI.esc(a.id) + '</div>' +
      '<div class="kk">资产名称</div><div class="kv-v">' + UI.esc(a.name) + '</div>' +
      '<div class="kk">归属</div><div class="kv-v">' + UI.esc(a.owner) + '</div>' +
      '<div class="kk">数据分级</div><div class="kv-v">' + gradeTag(a.grade) + '</div>' +
      '<div class="kk">数据规模</div><div class="kv-v num">' + UI.fmtNum(a.rows) + ' 条</div>' +
      '<div class="kk">接入状态</div><div class="kv-v">' + UI.esc(a.status) + '</div></div>';
    body += '<div class="sec-title">质量评分</div>';
    body += '<div class="metric-row"><span class="mk">综合评分</span><span class="mbar"><i style="width:' + a.quality + '%;background:' + (a.quality >= 80 ? '#34d399' : '#60a5fa') + '"></i></span><span class="mv">' + (a.quality || '—') + ' / 100</span></div>';
    var canFlow = a.status !== '已接入';
    var foot = (canFlow ? '<button class="btn primary" data-a="flow">' + UI.icon('upload', 13) + ' ' + (a.status === '未接入' ? '发起接入' : '推进：' + statusFlow(a.status)) + '</button>' : '') +
      '<button class="btn" data-a="c">关闭</button>';
    var d = UI.drawer(a.name + ' · 资产详情', body, foot, 500);
    d.querySelector('[data-a="c"]').addEventListener('click', UI.closeDrawer);
    if (canFlow) d.querySelector('[data-a="flow"]').addEventListener('click', function () {
      var old = a.status;
      a.status = statusFlow(a.status);
      if (a.status === '已接入') a.quality = 88;
      window.LLM_LOG('数据资产', '更新数据资产接入状态', a.id);
      D.NOTIFS.unshift({ t: '数据', msg: a.id + ' ' + a.name + ' 接入状态：' + old + ' → ' + a.status, time: Date.now() });
      UI.toast(a.id + ' 状态已流转至 ' + a.status);
      UI.closeDrawer();
      renderTable(root);
      window.LLM_REFRESH_BADGES();
    });
  }
})();
