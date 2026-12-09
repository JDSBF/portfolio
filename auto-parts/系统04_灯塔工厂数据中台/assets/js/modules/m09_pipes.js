/* 成均AI · 灯塔工厂数据中台 — M09 数据管道监控 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var st = { status: '全部' };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var ok = D.PIPES.filter(function (p) { return p.status === '运行中'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">数据管道监控<span class="tag">PIPELINE</span></div>' +
      '<div class="page-desc">管道状态 / 吞吐 / 延迟 · 数据全链路可观测</div></div>' +
      '<div class="page-actions"><span class="badge ' + (ok === D.PIPES.length ? 'green' : 'amber') + '"><i class="dot"></i>' + ok + '/' + D.PIPES.length + ' 运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">管道总数</div><div class="v">' + D.PIPES.length + ' <small>条</small></div><div class="d">全链路</div></div>' +
      '<div class="kpi"><div class="k">总吞吐</div><div class="v">' + (D.PIPES.reduce(function (a, p) { return a + p.throughput; }, 0) / 1000).toFixed(1) + ' <small>k条/s</small></div><div class="d">实时汇聚</div></div>' +
      '<div class="kpi"><div class="k">平均延迟</div><div class="v">' + Math.round(D.PIPES.reduce(function (a, p) { return a + p.latency; }, 0) / D.PIPES.length) + ' <small>ms</small></div><div class="d">目标 &lt; 100ms</div></div>' +
      '<div class="kpi"><div class="k">异常管道</div><div class="v">' + D.PIPES.filter(function (p) { return p.status !== '运行中'; }).length + ' <small>条</small></div><div class="d">需处置</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="toolbar">' +
      ['全部', '运行中', '积压', '异常'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '</div><div id="pipe-list"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-s'); renderPipes(root); });
    });
    renderPipes(root);
  });

  function renderPipes(root) {
    var box = root.querySelector('#pipe-list');
    var list = D.PIPES.filter(function (p) { return st.status === '全部' || p.status === st.status; });
    box.innerHTML = list.map(function (p) {
      var color = p.status === '运行中' ? '#34d399' : p.status === '积压' ? '#f5b03c' : '#f87171';
      return '<div class="pipe-row" style="cursor:pointer" data-p="' + p.id + '">' +
        '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:12.5px;font-weight:600">' + UI.esc(p.name) + '</span>' +
        '<span class="badge ' + (p.status === '运行中' ? 'green' : p.status === '积压' ? 'amber' : 'red') + '"><i class="dot"></i>' + p.status + '</span></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(p.source) + ' → ' + UI.esc(p.sink) + ' · ' + UI.fmtNum(p.records) + ' 条</div></div>' +
        '<div style="flex:none;width:180px"><div class="metric-row" style="margin-bottom:3px"><span class="mk">吞吐</span><span class="mbar"><i style="width:' + Math.min(100, p.throughput / 260) + '%;background:' + color + '"></i></span><span class="mv">' + UI.fmtNum(p.throughput) + '</span></div>' +
        '<div class="metric-row" style="margin-bottom:0"><span class="mk">延迟</span><span class="mbar"><i style="width:' + Math.min(100, p.latency / 30) + '%;background:' + (p.latency > 1000 ? '#f87171' : '#38bdf8') + '"></i></span><span class="mv">' + p.latency + 'ms</span></div></div>' +
        '<span class="sub" style="flex:none;width:70px;text-align:right">丢包 ' + p.lost + '%</span>' +
        '<button class="btn sm" data-op="' + p.id + '">' + (p.status === '运行中' ? '暂停' : '重启') + '</button></div>';
    }).join('');
    box.querySelectorAll('[data-p]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openPipe(el.getAttribute('data-p')); });
    });
    box.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = D.PIPES.filter(function (x) { return x.id === b.getAttribute('data-op'); })[0];
        if (p.status === '运行中') { p.status = '已暂停'; window.LTH_LOG('管道', '暂停数据管道', p.id); }
        else { p.status = '运行中'; p.latency = Math.round(p.latency * 0.4); window.LTH_LOG('管道', '重启数据管道', p.id); }
        UI.toast(p.id + ' → ' + p.status);
        renderPipes(root);
      });
    });
  }

  function openPipe(id) {
    var p = D.PIPES.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var body = '<div class="kv"><div class="kk">管道</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">链路</div><div class="kv-v">' + UI.esc(p.source) + ' → ' + UI.esc(p.sink) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + p.status + '</div>' +
      '<div class="kk">吞吐 / 延迟</div><div class="kv-v num">' + UI.fmtNum(p.throughput) + ' 条/s · ' + p.latency + ' ms</div>' +
      '<div class="kk">丢包率 / 记录</div><div class="kv-v num">' + p.lost + '% · ' + UI.fmtNum(p.records) + ' 条</div></div>';
    body += '<div class="sec-title">近 12 期吞吐趋势</div>';
    var trend = [];
    for (var i = 0; i < 12; i++) trend.push(p.throughput + Math.round((Math.random() - 0.5) * p.throughput * 0.2));
    body += '<div style="background:#060d15;border:1px solid var(--line2);border-radius:9px;padding:10px">' + UI.sparkline(trend, 460, 70, '#38bdf8') + '</div>';
    UI.drawer(p.name + ' · 管道详情', body, '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
