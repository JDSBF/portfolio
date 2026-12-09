/* 成均AI · AI 车间监控 — M05 质检闭环 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;
  var E = window.AIWS_ENGINE;

  var st = { filter: '进行中' };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  function closureRate() {
    var total = D.QC_EVENTS.length;
    var closed = D.QC_EVENTS.filter(function (e) { return e.status === '已闭环'; }).length;
    return (closed / total * 100).toFixed(1);
  }

  function list() {
    if (st.filter === '进行中') return D.QC_EVENTS.filter(function (e) { return e.status !== '已闭环'; });
    if (st.filter === '已闭环') return D.QC_EVENTS.filter(function (e) { return e.status === '已闭环'; });
    return D.QC_EVENTS.filter(function (e) { return e.status === st.filter; });
  }

  page('m05', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">质检闭环<span class="tag">QC CLOSED-LOOP</span></div>' +
      '<div class="page-desc">拦截 → 返工 → 复检 事件流 · 闭环率实时统计</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-export>' + UI.icon('upload', 12) + ' 导出质检清单</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">质检事件</div><div class="v">' + D.QC_EVENTS.length + '</div><div class="d">今日累计</div></div>' +
      '<div class="kpi"><div class="k">闭环率</div><div class="v">' + closureRate() + '%</div><div class="d">目标 96%</div></div>' +
      '<div class="kpi"><div class="k">进行中</div><div class="v">' + D.QC_EVENTS.filter(function (e) { return e.status !== '已闭环'; }).length + '</div><div class="d">待返工 / 待复检</div></div>' +
      '<div class="kpi"><div class="k">平均闭环时长</div><div class="v">26 <small>min</small></div><div class="d">较上周 -4min</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      ['进行中', '已拦截', '返工中', '待复检', '复检中', '已闭环'].map(function (f) { return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + f + '</button>'; }).join('') + '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 质检事件流 <span class="sub" style="font-weight:400;color:var(--text3)">（' + list().length + ' 条）</span>' +
      '<span class="badge blue" style="margin-left:auto"><i class="dot"></i>实时更新</span></div><div id="qc-body"></div></div>';

    root.innerHTML = html;
    renderList(root);

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); window.AIWS_MODS.m05.render(document.getElementById('content')); });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      var rows = D.QC_EVENTS.map(function (e) { return [e.id, e.stName, e.item, e.detect, e.sev, e.status, e.owner]; });
      UI.exportCSV('质检事件清单.csv', ['事件号', '工位', '缺陷', '检测手段', '等级', '状态', '负责人'], rows);
      UI.toast('质检清单已导出');
    });

    E.on('qcflow', function () { renderList(root); });
  });

  function renderList(root) {
    var box = root.querySelector('#qc-body');
    box.innerHTML = list().map(function (e) {
      var stages = ['已拦截', '返工中', '待复检', '复检中', '已闭环'];
      var idx = stages.indexOf(e.status);
      var seg = '<div class="qc-stage">' + stages.map(function (s, i) {
        var cls = i < idx ? 'done' : (i === idx ? 'on' : '');
        var segs = i > 0 ? '<div class="seg' + (i <= idx ? ' done' : '') + '"></div>' : '';
        return segs + '<div class="node ' + cls + '" title="' + s + '">' + (i + 1) + '</div>';
      }).join('') + '</div>';
      return '<div class="issue-row" data-qc="' + e.id + '" style="cursor:pointer;align-items:flex-start">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(e.item) + ' <span class="badge ' + (e.sev === '高' ? 'red' : e.sev === '中' ? 'amber' : 'blue') + '" style="flex:none">' + e.sev + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(e.id) + ' · ' + UI.esc(e.stName) + ' · ' + UI.esc(e.detect) + ' · ' + UI.relTime(e.time) + '</div>' +
        '<div style="margin-top:6px">' + seg + '</div></div>' +
        '<div style="flex:none;text-align:right"><span class="badge ' + (e.status === '已闭环' ? 'green' : 'amber') + '"><i class="dot"></i>' + e.status + '</span>' +
        '<div class="sub" style="font-size:10px;margin-top:3px">' + UI.esc(e.owner) + '</div></div></div>';
    }).join('');
    box.querySelectorAll('[data-qc]').forEach(function (row) {
      row.addEventListener('click', function () { openQc(row.getAttribute('data-qc')); });
    });
  }

  function openQc(id) {
    var e = D.QC_EVENTS.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var stages = ['已拦截', '返工中', '待复检', '复检中', '已闭环'];
    var idx = stages.indexOf(e.status);
    var body = '<div class="kv"><div class="kk">事件</div><div class="kv-v">' + UI.esc(e.id) + ' · ' + UI.esc(e.item) + '</div>' +
      '<div class="kk">工位</div><div class="kv-v">' + UI.esc(e.stName) + ' · ' + UI.esc(e.detect) + '</div>' +
      '<div class="kk">批次 / 数量</div><div class="kv-v mono">' + UI.esc(e.batch) + ' · ' + e.qty + ' 件</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(e.owner) + '</div></div>';
    body += '<div class="sec-title">闭环流程</div>';
    body += '<div class="qc-stage" style="margin-bottom:14px">' + stages.map(function (s, i) {
      var cls = i < idx ? 'done' : (i === idx ? 'on' : '');
      return (i > 0 ? '<div class="seg' + (i <= idx ? ' done' : '') + '"></div>' : '') + '<div class="node ' + cls + '">' + (i + 1) + '</div>';
    }).join('') + '</div>';
    body += '<div class="sec-title">事件时间线</div>';
    e.timeline.forEach(function (t) {
      body += '<div class="act-item"><span class="tm">' + UI.relTime(t.at) + '</span><div style="flex:1"><span class="who">' + UI.esc(t.by) + '</span> · ' + UI.esc(t.k) + '</div></div>';
    });
    var next = e.status !== '已闭环' ? '<button class="btn primary" id="qc-next">' + UI.icon('chev', 12) + ' 推进至下一阶段</button>' : '';
    var d = UI.drawer(e.id + ' · 质检闭环详情', body, next + '<button class="btn" data-f="c">关闭</button>', 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var nb = d.querySelector('#qc-next');
    if (nb) nb.addEventListener('click', function () {
      var i = stages.indexOf(e.status);
      e.status = stages[Math.min(i + 1, stages.length - 1)];
      e.timeline.push({ k: e.status, by: D.PEOPLE[0], at: Date.now() });
      window.AIWS_LOG('质检闭环', '推进质检事件阶段', e.id + ' → ' + e.status);
      UI.toast(e.id + ' 已推进至「' + e.status + '」');
      window.AIWS_REFRESH_BADGES();
      UI.closeDrawer();
      window.AIWS_MODS.m05.render(document.getElementById('content'));
    });
  }
})();
