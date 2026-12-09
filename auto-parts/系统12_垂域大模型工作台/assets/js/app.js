/* ============================================================
   成均AI · 垂域大模型工作台 — 应用壳：路由 / 导航 / 通知 / 审计
   直接渲染，无认证流程
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var NAV = [
    { id: 'm01', label: '工作台总览', icon: 'dash' },
    { id: 'm02', label: '场景矩阵', icon: 'edit' },
    { id: 'm03', label: '提示词工作区', icon: 'send' },
    { id: 'm04', label: '知识库管理', icon: 'boxes' },
    { id: 'm05', label: '模型管理', icon: 'graph' },
    { id: 'm06', label: '生成资产', icon: 'history' },
    { id: 'm07', label: '评测与校准', icon: 'check' },
    { id: 'm08', label: '权限与安全', icon: 'shield' },
    { id: 'm09', label: '成本与用量', icon: 'globe' },
    { id: 'm10', label: '提示词模板库', icon: 'copy' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'scan' }
  ];

  var current = 'm01';

  window.VLW_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  function badgeCounts() {
    var nAsset = D.ASSETS.filter(function (a) { return a.status === '待审核'; }).length;
    var nEval = D.EVAL_SETS.filter(function (e) { return e.regress === '回归中'; }).length;
    var nReview = D.AGENT_FLOW.filter(function (f) { return f.need; }).length;
    return { m06: nAsset, m07: nEval, m11: nReview };
  }
  window.VLW_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m06: b.m06, m07: b.m07, m11: b.m11 };
    NAV.forEach(function (n) {
      var el = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"] .badge');
      if (map[n.id]) {
        if (el) el.textContent = map[n.id];
        else {
          var it = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"]');
          if (it) it.insertAdjacentHTML('beforeend', '<span class="badge">' + map[n.id] + '</span>');
        }
      } else if (el) el.remove();
    });
  };

  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.VLW_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.VLW_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">垂域大模型</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge">' + b.m06 + '</span>';
      if (n.id === 'm07' && b.m07) badge = '<span class="badge">' + b.m07 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 模型推理实时运行</span><span class="mono">VLW v2.6.0</span></div>';
    nav.innerHTML = html;
    nav.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-nav'); });
    });
  }

  function initTop() {
    var search = document.getElementById('global-search');
    var drop = document.getElementById('search-drop');
    var timer = null;
    search.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var q = search.value.trim().toUpperCase();
        if (!q) { drop.style.display = 'none'; return; }
        var html = '';
        var scs = D.SCENARIOS.filter(function (s) { return (s.id + s.name).toUpperCase().indexOf(q) >= 0; });
        var mds = D.MODELS.filter(function (m) { return (m.id + m.name).toUpperCase().indexOf(q) >= 0; });
        var kbs = D.KB.filter(function (k) { return (k.id + k.name).toUpperCase().indexOf(q) >= 0; });
        var gs = D.ASSETS.filter(function (a) { return (a.id + a.title).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        if (scs.length) { html += '<div class="sd-group">场景</div>'; scs.forEach(function (s) { html += '<div class="sd-item" data-go="m02"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.name) + '</div></div>'; }); }
        if (mds.length) { html += '<div class="sd-group">模型</div>'; mds.forEach(function (m) { html += '<div class="sd-item" data-go="m05"><span class="mono">' + UI.esc(m.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(m.name) + '</div></div>'; }); }
        if (kbs.length) { html += '<div class="sd-group">知识库</div>'; kbs.forEach(function (k) { html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(k.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(k.name) + '</div></div>'; }); }
        if (gs.length) { html += '<div class="sd-group">生成资产</div>'; gs.forEach(function (a) { html += '<div class="sd-item" data-go="m06"><span class="mono">' + UI.esc(a.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(a.title) + '</div></div>'; }); }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关内容</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-go]').forEach(function (el) {
          el.addEventListener('click', function () { drop.style.display = 'none'; search.value = ''; location.hash = '#/' + el.getAttribute('data-go'); });
        });
      }, 200);
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#search-area')) drop.style.display = 'none';
    });
    document.getElementById('btn-bell').addEventListener('click', openNotices);
  }

  function openNotices() {
    var drop = document.getElementById('notice-drop');
    if (drop.style.display === 'block') { drop.style.display = 'none'; return; }
    var html = '<div class="sd-head">消息通知 <span class="more" id="notice-all">全部已读</span></div>';
    D.NOTIFS.forEach(function (n) {
      html += '<div class="sd-item" style="align-items:flex-start"><span style="color:var(--amber);margin-top:2px">' + UI.icon('info', 14) + '</span>' +
        '<div style="flex:1"><div>' + UI.esc(n.msg) + '</div><div class="sd-sub">' + UI.esc(n.t) + ' · ' + UI.relTime(n.time) + '</div></div></div>';
    });
    drop.innerHTML = html;
    drop.style.display = 'block';
    drop.querySelector('#notice-all').addEventListener('click', function () {
      D.NOTIFS.length = 0;
      drop.style.display = 'none';
      UI.toast('全部消息已标记已读');
    });
  }

  initTop();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.VLW_REFRESH_BADGES();
})();
