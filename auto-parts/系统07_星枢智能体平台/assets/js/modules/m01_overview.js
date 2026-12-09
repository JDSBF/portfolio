/* 成均AI · 星枢智能体平台 — M01 智能体总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { dom: '全部', tab: 'overview' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function agents() {
    return st.dom === '全部' ? D.AGENTS : D.AGENTS.filter(function (a) { return a.domain === st.dom; });
  }

  function sovRing() {
    var lv = ['私有', '共享', '出境'];
    var counts = lv.map(function (l) { return D.AGENTS.filter(function (a) { return a.level === l; }).length; });
    return counts;
  }

  page('m01', function (root) {
    var online = D.AGENTS.filter(function (a) { return a.status !== '停用'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">智能体总览<span class="tag">PLATFORM OVERVIEW</span></div>' +
      '<div class="page-desc">多智能体编排 · 企业数据中台 · 自研数据主权 · 全链路调用态势实时刷新</div></div>' +
      '<div class="page-actions"><button class="btn" data-refresh>' + UI.icon('refresh', 14) + ' 刷新态势</button>' +
      '<span class="badge green" style="margin-left:6px"><i class="dot"></i>编排引擎运行中</span></div></div>';

    html += '<div class="tabs"><div class="tab' + (st.tab === 'overview' ? ' on' : '') + '" data-tab="overview">运行态势</div>' +
      '<div class="tab' + (st.tab === 'sov' ? ' on' : '') + '" data-tab="sov">数据主权态势</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">' +
      '<div class="kpi"><div class="k">' + UI.icon('bot', 13) + ' 在线智能体</div><div class="v" id="k-online">' + online + ' <small>/ ' + D.AGENTS.length + '</small></div><div class="d">灰度 ' + D.AGENTS.filter(function (a) { return a.status === '灰度发布'; }).length + ' · 停用 ' + D.AGENTS.filter(function (a) { return a.status === '停用'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('send', 13) + ' 今日调用</div><div class="v num" id="k-calls">' + UI.fmtNum(E.live.todayCalls) + '</div><div class="d">实时跳动 · 昨日同期 49,700</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('check', 13) + ' 综合成功率</div><div class="v" id="k-success">' + E.live.success + '%</div><div class="d"><span class="up">▲ 0.3%</span> 目标 ≥ 97%</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('shield', 13) + ' 数据主权</div><div class="v">' + D.DATA_SOURCES.filter(function (s) { return s.level === '私有'; }).length + ' <small>私有源</small></div><div class="d">出境 ' + D.DATA_SOURCES.filter(function (s) { return s.level === '出境'; }).length + ' · 已锁定策略</div></div></div>';

    if (st.tab === 'overview') {
      html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('filter', 14) + ' 按能力域筛选</div>' +
        '<div class="toolbar">' +
        ['全部'].concat(D.DOMAINS).map(function (d) {
          return '<button class="filter-chip ' + (st.dom === d ? 'on' : '') + '" data-dom="' + d + '">' + d + '</button>';
        }).join('') + '</div></div>';

      html += '<div class="agent-grid" style="margin-top:12px">';
      agents().forEach(function (a) {
        var gray = a.status === '停用' || a.status === '灰度发布';
        html += '<div class="agent-card' + (gray ? ' gray' : '') + '" data-ag="' + a.id + '">' +
          '<div class="ac-head"><span class="ac-ic">' + UI.icon(a.domain === '研发设计' ? 'edit' : a.domain === '质量检测' ? 'eye' : 'bot', 16) + '</span>' +
          '<div style="flex:1;min-width:0"><div class="ac-name">' + UI.esc(a.name) + '</div><div class="ac-domain">' + UI.esc(a.domain) + '</div></div>' +
          UI.statusBadge(a.status) + '</div>' +
          '<div class="ac-stats">' +
          '<div><div class="v">' + UI.fmtNum(a.calls) + '</div><div class="k">调用量</div></div>' +
          '<div><div class="v">' + a.success + '%</div><div class="k">成功率</div></div>' +
          '<div><div class="v">' + a.level + '</div><div class="k">数据等级</div></div></div>' +
          '<div class="ac-ver"><span>' + UI.esc(a.version) + '</span><span>' + UI.esc(a.owner) + ' 负责</span></div></div>';
      });
      html += '</div>';

      html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
      html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 平台实时活动（路由命中）</div>' +
        '<div id="ov-stream" style="max-height:300px;overflow-y:auto">' + D.ROUTE_STREAM.slice(0, 12).map(function (r) {
          return '<div class="route-line" data-go4="1"><span class="rt-t">' + UI.relTime(r.time) + '</span><span class="rt-a">' + UI.esc(r.route) + '</span>' +
            '<span class="rt-m">' + UI.esc(r.msg) + '</span>' + '<span class="rt-s badge ' + (r.status === '成功' ? 'green' : r.status === '降级' ? 'amber' : 'red') + '">' + r.status + '</span></div>';
        }).join('') + '</div></div>';
      html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 数据主权分布</div>' +
        '<div style="display:flex;gap:14px;align-items:center">' +
        '<div class="ring-wrap">' + UI.ring(68, 132, '#e879f9') + '<div class="ring-center"><div class="pv">' + D.AGENTS.filter(function (a) { return a.level === '私有'; }).length + '/' + D.AGENTS.length + '</div><div class="pk">私有占比</div></div></div>' +
        '<div style="flex:1;display:flex;flex-direction:column;gap:9px">' +
        [['私有', '#60a5fa'], ['共享', '#4ade80'], ['出境', '#f5b03c']].map(function (p) {
          var c = D.AGENTS.filter(function (a) { return a.level === p[0]; }).length;
          return '<div class="metric-row"><div class="mk">' + p[0] + '</div><div class="mbar"><i style="width:' + (c / D.AGENTS.length * 100) + '%;background:' + p[1] + '"></i></div><div class="mv">' + c + ' 个</div></div>';
        }).join('') + '</div></div>' +
        '<div class="sec-title">主权策略</div>' +
        '<div style="font-size:12px;color:var(--text2);line-height:1.8">私有数据不出域 · 共享数据脱敏后开放 · 出境字段逐条审批 · 策略一经锁定不可越权修改</div></div>';
      html += '</div>';
    } else {
      html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
      html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 智能体 × 数据等级</div>' +
        '<table class="tbl"><thead><tr><th>智能体</th><th>数据等级</th><th>可访问源</th></tr></thead><tbody>' +
        D.AGENTS.map(function (a) {
          return '<tr><td>' + UI.esc(a.name) + '</td><td>' + UI.statusBadge(a.level) + '</td><td class="num">' + (a.level === '私有' ? '仅私有源' : a.level === '共享' ? '私有+共享' : '含出境源') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 数据源主权概览</div>' +
        '<table class="tbl"><thead><tr><th>数据源</th><th>等级</th><th>状态</th></tr></thead><tbody>' +
        D.DATA_SOURCES.map(function (s) {
          return '<tr><td>' + UI.esc(s.name) + '</td><td>' + UI.statusBadge(s.level) + '</td><td>' + UI.statusBadge(s.status) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      html += '</div>';
    }

    root.innerHTML = html;

    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); renderSelf(); });
    });
    root.querySelectorAll('[data-dom]').forEach(function (c) {
      c.addEventListener('click', function () { st.dom = c.getAttribute('data-dom'); renderSelf(); });
    });
    root.querySelectorAll('[data-ag]').forEach(function (el) {
      el.addEventListener('click', function () { openAgent(el.getAttribute('data-ag')); });
    });
    root.querySelectorAll('[data-go4]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m04'; });
    });
    root.querySelector('[data-refresh]').addEventListener('click', function () {
      window.STAR_LOG('总览', '刷新平台态势', '—');
      UI.toast('平台态势已刷新');
      renderSelf();
    });

    E.on('counts', function () {
      var kc = root.querySelector('#k-calls');
      var ks = root.querySelector('#k-success');
      if (kc) kc.textContent = UI.fmtNum(E.live.todayCalls);
      if (ks) ks.textContent = E.live.success + '%';
    });
    E.on('route', function () {
      var box = root.querySelector('#ov-stream');
      if (box && st.tab === 'overview') {
        var r = D.ROUTE_STREAM[0];
        box.insertAdjacentHTML('afterbegin', '<div class="route-line flash" data-go4="1"><span class="rt-t">刚刚</span><span class="rt-a">' + UI.esc(r.route) + '</span>' +
          '<span class="rt-m">' + UI.esc(r.msg) + '</span><span class="rt-s badge ' + (r.status === '成功' ? 'green' : r.status === '降级' ? 'amber' : 'red') + '">' + r.status + '</span></div>');
        while (box.children.length > 14) box.removeChild(box.lastChild);
      }
    });

    function renderSelf() { window.STAR_MODS.m01.render(document.getElementById('content')); }
  });

  function openAgent(id) {
    var a = D.AGENTS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var routes = D.ROUTES.filter(function (r) { return r.target === a.id; });
    var body = '<div class="kv"><div class="kk">智能体</div><div class="kv-v">' + UI.esc(a.name) + ' · ' + UI.esc(a.domain) + '</div>' +
      '<div class="kk">版本</div><div class="kv-v mono">' + UI.esc(a.version) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(a.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(a.owner) + '</div>' +
      '<div class="kk">数据等级</div><div class="kv-v">' + UI.statusBadge(a.level) + '</div>' +
      '<div class="kk">能力说明</div><div class="kv-v">' + UI.esc(a.desc) + '</div></div>';
    body += '<div class="sec-title">命中路由规则</div>';
    if (!routes.length) body += UI.empty('暂无路由规则绑定');
    routes.forEach(function (r) {
      body += '<div class="issue-row" style="cursor:default"><span class="mono" style="font-size:11px;color:var(--accent)">' + UI.esc(r.id) + '</span>' +
        '<div style="flex:1">' + UI.esc(r.name) + '</div>' + UI.statusBadge(r.status) + '</div>';
    });
    var d = UI.drawer(a.name, body, '<button class="btn" data-c>关闭</button><button class="btn primary" data-go>管理路由</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-go]').addEventListener('click', function () { location.hash = '#/m04'; });
  }
})();
