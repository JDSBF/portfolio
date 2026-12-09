/* 成均AI · 匹配关系数据中心 — M01 数据中心总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { range: 'today' };

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  function rangeMeta() {
    if (st.range === 'today') return { label: '今日', days: 1, add: 26, call: 3560 };
    if (st.range === '7d') return { label: '近 7 日', days: 7, add: 168, call: 2210 };
    if (st.range === '30d') return { label: '近 30 日', days: 30, add: 642, call: 8600 };
    return { label: '近 12 月', days: 365, add: 772, call: 35600 };
  }

  page('m01', function (root) {
    var cert = D.ENTRIES.filter(function (e) { return e.status === '认证通过'; }).length;
    var certRate = Math.round(cert / D.ENTRIES.length * 1000) / 10;
    var total = D.TRENDS.growth[11];
    var rm = rangeMeta();

    var html = '<div class="page-head"><div><div class="page-title">数据中心总览<span class="tag">OVERVIEW</span></div>' +
      '<div class="page-desc">关系资产总览 · 今日新增与调用实时刷新 · 快捷入口 · 时间范围切换</div></div>' +
      '<div class="page-actions">' +
      ['today', '7d', '30d', '12m'].map(function (r) {
        var lb = { today: '今日', '7d': '近 7 日', '30d': '近 30 日', '12m': '近 12 月' }[r];
        return '<button class="filter-chip ' + (st.range === r ? 'on' : '') + '" data-range="' + r + '">' + lb + '</button>';
      }).join('') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" data-go="m03" style="cursor:pointer"><div class="k">关系总量（累计资产）</div><div class="v"><span class="hero-num" id="k-total">' + UI.fmtNum(total) + '</span></div><div class="d">当前管理条目 ' + D.ENTRIES.length + ' 条 · 点击进入条目</div></div>' +
      '<div class="kpi"><div class="k">今日新增</div><div class="v"><span class="hero-num" id="k-new">' + E.live.todayNew + '</span></div><div class="d">' + rm.label + ' 新增 <span class="num">' + rm.add + '</span> 条</div></div>' +
      '<div class="kpi" data-go="m05" style="cursor:pointer"><div class="k">认证率</div><div class="v">' + certRate + '%</div><div class="d">认证通过 ' + cert + ' / ' + D.ENTRIES.length + ' · 点击查看质量</div></div>' +
      '<div class="kpi" data-go="m07" style="cursor:pointer"><div class="k">今日调用量</div><div class="v"><span class="hero-num" id="k-call">' + UI.fmtNum(E.live.todayCalls) + '</span></div><div class="d">' + rm.label + '累计 ' + UI.fmtNum(rm.call) + ' 次</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">';
    var quicks = [
      { id: 'm02', icon: 'graph', n: '关系图谱', d: '中心件关系网 · 五色边可视化' },
      { id: 'm03', icon: 'boxes', n: '关系条目管理', d: '80 条条目 · 认证流转' },
      { id: 'm04', icon: 'upload', n: '关系导入', d: '15 批次 · 冲突处置' },
      { id: 'm07', icon: 'send', n: '调用服务', d: 'API 调用日志 · 配额' }
    ];
    quicks.forEach(function (q) {
      html += '<div class="quick-card" data-q="' + q.id + '"><div class="qi">' + UI.icon(q.icon, 16) + '</div>' +
        '<div class="qn">' + q.n + '</div><div class="qd">' + q.d + '</div>' +
        '<span class="arr">' + UI.icon('chev', 14) + '</span></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 调用日志（实时滚动）' +
      '<span class="more" data-go="m07">查看全部</span></div><div class="call-stream" id="call-stream">';
    D.CALLS.slice(0, 12).forEach(function (c) { html += callRow(c); });
    html += '</div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 近期动态</div><div style="max-height:320px;overflow-y:auto">';
    D.AUDITS.slice(0, 8).forEach(function (a) {
      html += '<div class="act-item"><span class="tm">' + UI.relTime(a.time) + '</span>' +
        '<div style="flex:1"><span class="who">' + UI.esc(a.who) + '</span> · ' + UI.esc(a.act) +
        ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span></div></div>';
    });
    html += '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-range]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.range = c.getAttribute('data-range');
        window.REL_MODS.m01.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelectorAll('[data-q]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-q'); });
    });

    /* 订阅：今日新增 / 调用量跳动 */
    E.on('tick', function () {
      var kn = root.querySelector('#k-new');
      if (kn) { kn.textContent = E.live.todayNew; kn.classList.remove('pulse'); void kn.offsetWidth; kn.classList.add('pulse'); }
      var kc = root.querySelector('#k-call');
      if (kc) kc.textContent = UI.fmtNum(E.live.todayCalls);
    });
    /* 订阅：调用日志滚动 */
    E.on('calls', function (call) {
      var box = root.querySelector('#call-stream');
      if (!box) return;
      var div = document.createElement('div');
      div.innerHTML = callRow(call);
      box.insertBefore(div.firstChild, box.firstChild);
      while (box.children.length > 14) box.removeChild(box.lastChild);
    });
  });

  function callRow(c) {
    var stCls = c.status === '成功' ? 'green' : c.status === '限流' ? 'amber' : 'red';
    return '<div class="call-row' + (c.status === '失败' ? ' fail' : '') + '"><span class="mono" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(c.time) + '</span>' +
      '<span class="badge ' + stCls + '" style="flex:none">' + c.status + '</span>' +
      '<div style="flex:1;min-width:0"><div style="font-size:12px"><span class="mono">' + UI.esc(c.app) + '</span> · ' + UI.esc(c.api) + '</div>' +
      '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(c.method) + ' · ' + UI.esc(c.param) + '</div></div>' +
      '<span class="lat">' + (c.status === '失败' ? '—' : c.latency + 'ms') + '</span></div>';
  }
})();
