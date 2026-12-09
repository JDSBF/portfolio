/* ============================================================
   成均AI · AI 工厂成熟度评估 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;
  var E = window.MAT_ENGINE;

  var NAV = [
    { id: 'm01', label: '评估总览', icon: 'dash' },
    { id: 'm02', label: '范式对标', icon: 'boxes' },
    { id: 'm03', label: '六维自评问卷', icon: 'edit' },
    { id: 'm04', label: '评估报告', icon: 'graph' },
    { id: 'm05', label: '路径建议', icon: 'send' },
    { id: 'm06', label: '建设方案库', icon: 'plus' },
    { id: 'm07', label: '行业基准', icon: 'globe' },
    { id: 'm08', label: '评估历史', icon: 'history' },
    { id: 'm09', label: '差距分析', icon: 'warn' },
    { id: 'm10', label: '行动计划', icon: 'check' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'eye' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.MAT_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
    if (D.AUDITS.length > 40) D.AUDITS.length = 40;
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nOver = D.ACTIONS.filter(function (a) { return a.status === '逾期'; }).length;
    var nPending = D.CURRENT ? 0 : 1;
    return { m10: nOver, m03: nPending };
  }
  window.MAT_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m10: b.m10, m03: b.m03 };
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
    var dot = document.getElementById('notice-dot');
    if (dot) dot.style.display = D.NOTIFS.length ? 'block' : 'none';
  };

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.MAT_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.MAT_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">AI 工厂成熟度评估</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm10' && b.m10) badge = '<span class="badge">' + b.m10 + '</span>';
      if (n.id === 'm03' && b.m03) badge = '<span class="badge">' + b.m03 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 实时数据引擎运行中</span><span class="mono">MAT-AS v2.0.0</span></div>';
    nav.innerHTML = html;
    nav.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-nav'); });
    });
  }

  /* ---------- 顶栏 ---------- */
  function initTop() {
    var search = document.getElementById('global-search');
    var drop = document.getElementById('search-drop');
    var timer = null;
    search.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var q = search.value.trim().toUpperCase();
        if (!q) { drop.style.display = 'none'; return; }
        var fs = D.FACTORIES.filter(function (f) { return (f.id + f.name + f.type).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var sl = D.SOLUTIONS.filter(function (s) { return (s.id + s.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var ac = D.ACTIONS.filter(function (a) { return (a.id + a.item).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (fs.length) {
          html += '<div class="sd-group">工厂</div>';
          fs.forEach(function (x) { html += '<div class="sd-item" data-go="m04" data-fid="' + x.id + '"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.name) + '</div><span class="sd-sub">' + x.level + '</span></div>'; });
        }
        if (sl.length) {
          html += '<div class="sd-group">方案</div>';
          sl.forEach(function (x) { html += '<div class="sd-item" data-go="m06"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.name) + '</div></div>'; });
        }
        if (ac.length) {
          html += '<div class="sd-group">行动项</div>';
          ac.forEach(function (x) { html += '<div class="sd-item" data-go="m10"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.item) + '</div></div>'; });
        }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关记录</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-go]').forEach(function (el) {
          el.addEventListener('click', function () {
            var fid = el.getAttribute('data-fid');
            if (fid) window.__MAT__._openFactory = fid;
            drop.style.display = 'none';
            search.value = '';
            location.hash = '#/' + el.getAttribute('data-go');
          });
        });
      }, 220);
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#search-area')) drop.style.display = 'none';
      document.getElementById('user-menu').style.display = 'none';
    });
    document.getElementById('btn-bell').addEventListener('click', openNotices);
    document.getElementById('user-chip').addEventListener('click', function (e) {
      var menu = document.getElementById('user-menu');
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
      e.stopPropagation();
    });
    document.getElementById('user-menu').addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]');
      if (go) { this.style.display = 'none'; location.hash = '#/' + go.getAttribute('data-go'); }
    });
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
      window.MAT_REFRESH_BADGES();
      UI.toast('全部消息已标记已读');
    });
  }

  initTop();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.MAT_REFRESH_BADGES();
})();
