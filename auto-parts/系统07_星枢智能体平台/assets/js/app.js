/* ============================================================
   成均AI · 星枢智能体平台 — 应用壳：路由 / 导航 / 通知 / 审计 / 角标
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var NAV = [
    { id: 'm01', label: '智能体总览', icon: 'dash' },
    { id: 'm02', label: '智能体目录', icon: 'bot' },
    { id: 'm03', label: '编排画布', icon: 'graph' },
    { id: 'm04', label: '任务路由', icon: 'send' },
    { id: 'm05', label: '数据中台连接', icon: 'link' },
    { id: 'm06', label: '提示词与知识', icon: 'edit' },
    { id: 'm07', label: '数据主权中心', icon: 'shield' },
    { id: 'm08', label: '调用与成地', icon: 'graph' },
    { id: 'm09', label: '安全与合规', icon: 'warn' },
    { id: 'm10', label: '评测中心', icon: 'check' },
    { id: 'm11', label: '发布管理', icon: 'upload' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];
  var current = 'm01';

  /* ---------- 审计 / 通知写入 ---------- */
  window.STAR_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };
  window.STAR_NOTIFY = function (t, msg) {
    D.NOTIFS.unshift({ t: t, msg: msg, time: Date.now() });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nStop = D.AGENTS.filter(function (a) { return a.status === '停用'; }).length;
    var nGray = D.AGENTS.filter(function (a) { return a.status === '灰度发布'; }).length;
    var nAlert = D.DATA_SOURCES.filter(function (s) { return s.status !== '已连接'; }).length;
    var nInter = D.INTERCEPTS.filter(function (s) { return s.status === '待复核'; }).length;
    var nRel = D.RELEASES.filter(function (r) { return r.status === '进行中'; }).length;
    return { m02: nStop + nGray, m05: nAlert, m09: nInter, m11: nRel };
  }
  window.STAR_REFRESH_BADGES = function () {
    var b = badgeCounts();
    NAV.forEach(function (n) {
      var el = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"] .badge');
      var v = (n.id === 'm02' && b.m02) || (n.id === 'm05' && b.m05) || (n.id === 'm09' && b.m09) || (n.id === 'm11' && b.m11) || 0;
      if (v) {
        if (el) el.textContent = v;
        else {
          var it = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"]');
          if (it) it.insertAdjacentHTML('beforeend', '<span class="badge flash">' + v + '</span>');
        }
      } else if (el) el.remove();
    });
    var dot = document.getElementById('notice-dot');
    if (dot) dot.style.display = D.NOTIFS.length ? 'block' : 'none';
  };

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.STAR_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.STAR_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">智能体平台</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm02' && b.m02) badge = '<span class="badge">' + b.m02 + '</span>';
      if (n.id === 'm05' && b.m05) badge = '<span class="badge flash">' + b.m05 + '</span>';
      if (n.id === 'm09' && b.m09) badge = '<span class="badge flash">' + b.m09 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 编排引擎运行中</span><span class="mono">STAR-OS v3.2.0</span></div>';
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
        var ags = D.AGENTS.filter(function (a) { return (a.id + a.name + a.domain).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var rts = D.ROUTES.filter(function (r) { return (r.id + r.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var dss = D.DATA_SOURCES.filter(function (s) { return (s.id + s.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (ags.length) {
          html += '<div class="sd-group">智能体</div>';
          ags.forEach(function (a) {
            html += '<div class="sd-item" data-go="m02"><span class="mono">' + UI.esc(a.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(a.name) + '</div><span class="sd-sub">' + a.status + '</span></div>';
          });
        }
        if (rts.length) {
          html += '<div class="sd-group">路由规则</div>';
          rts.forEach(function (r) {
            html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(r.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(r.name) + '</div></div>';
          });
        }
        if (dss.length) {
          html += '<div class="sd-group">数据源</div>';
          dss.forEach(function (s) {
            html += '<div class="sd-item" data-go="m05"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.name) + '</div></div>';
          });
        }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关记录</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-go]').forEach(function (el) {
          el.addEventListener('click', function () {
            drop.style.display = 'none'; search.value = '';
            location.hash = '#/' + el.getAttribute('data-go');
          });
        });
      }, 200);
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
    document.getElementById('user-menu').querySelectorAll('[data-goto]').forEach(function (el) {
      el.addEventListener('click', function () {
        document.getElementById('user-menu').style.display = 'none';
        location.hash = '#/' + el.getAttribute('data-goto');
      });
    });
    document.getElementById('btn-logout').addEventListener('click', function () {
      document.getElementById('user-menu').style.display = 'none';
      UI.toast('工作会话已结束，可从平台统一入口重新进入', 'warn');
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
      window.STAR_REFRESH_BADGES();
      UI.toast('全部消息已标记已读');
    });
  }

  initTop();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.STAR_REFRESH_BADGES();
})();
