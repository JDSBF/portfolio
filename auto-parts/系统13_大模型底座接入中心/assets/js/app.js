/* ============================================================
   成均AI · 大模型底座接入中心 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;
  var E = window.LLM_ENGINE;

  var NAV = [
    { id: 'm01', label: '接入总览', icon: 'dash' },
    { id: 'm02', label: '底座管理', icon: 'boxes' },
    { id: 'm03', label: '场景覆盖矩阵', icon: 'scan' },
    { id: 'm04', label: '路由策略', icon: 'send' },
    { id: 'm05', label: '成本中心', icon: 'cal' },
    { id: 'm06', label: '性能监控', icon: 'graph' },
    { id: 'm07', label: '数据资产接入', icon: 'upload' },
    { id: 'm08', label: '安全与数据主权', icon: 'shield' },
    { id: 'm09', label: '配额管理', icon: 'filter' },
    { id: 'm10', label: '应用接入', icon: 'link' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.LLM_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
    if (D.AUDITS.length > 40) D.AUDITS.length = 40;
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nAlert = D.ALERTS.filter(function (a) { return a.status === '待处理'; }).length;
    var nSug = D.SUGGESTS.filter(function (s) { return s.status === '待采纳'; }).length;
    var nApp = D.APPS.filter(function (a) { return a.status === '待审核'; }).length;
    return { m06: nAlert, m11: nSug, m10: nApp };
  }
  window.LLM_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m06: b.m06, m11: b.m11, m10: b.m10 };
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
    if (!window.LLM_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.LLM_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">大模型底座接入</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge">' + b.m06 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      if (n.id === 'm10' && b.m10) badge = '<span class="badge">' + b.m10 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 实时数据引擎运行中</span><span class="mono">LLM-GW v3.1.0</span></div>';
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
        var bs = D.BASES.filter(function (b) { return (b.id + b.name + b.model).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var sc = D.SCENES.filter(function (s) { return (s.id + s.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var ap = D.APPS.filter(function (a) { return (a.id + a.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var rt = D.ROUTES.filter(function (r) { return (r.id + r.base + r.scene).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (bs.length) {
          html += '<div class="sd-group">底座</div>';
          bs.forEach(function (x) { html += '<div class="sd-item" data-go="m02"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.name) + '</div><span class="sd-sub">' + x.status + '</span></div>'; });
        }
        if (sc.length) {
          html += '<div class="sd-group">场景</div>';
          sc.forEach(function (x) { html += '<div class="sd-item" data-go="m03"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.name) + '</div></div>'; });
        }
        if (ap.length) {
          html += '<div class="sd-group">应用</div>';
          ap.forEach(function (x) { html += '<div class="sd-item" data-go="m10"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.name) + '</div></div>'; });
        }
        if (rt.length) {
          html += '<div class="sd-group">路由日志</div>';
          rt.forEach(function (x) { html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.base) + ' → ' + UI.esc(x.scene) + '</div></div>'; });
        }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关记录</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-go]').forEach(function (el) {
          el.addEventListener('click', function () {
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
      if (go) {
        this.style.display = 'none';
        location.hash = '#/' + go.getAttribute('data-go');
      }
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
      window.LLM_REFRESH_BADGES();
      UI.toast('全部消息已标记已读');
    });
  }

  initTop();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.LLM_REFRESH_BADGES();
})();
