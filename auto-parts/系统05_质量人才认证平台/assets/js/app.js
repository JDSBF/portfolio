/* ============================================================
   成均AI · 质量人才认证平台 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;
  var E = window.CERT_ENGINE;

  var NAV = [
    { id: 'm01', label: '认证中心总览', icon: 'dash' },
    { id: 'm02', label: '认证体系', icon: 'shield' },
    { id: 'm03', label: '课程中心', icon: 'boxes' },
    { id: 'm04', label: '学习与练习', icon: 'edit' },
    { id: 'm05', label: '考核中心', icon: 'check' },
    { id: 'm06', label: '认证档案', icon: 'cal' },
    { id: 'm07', label: '学员管理', icon: 'history' },
    { id: 'm08', label: '能力画像', icon: 'graph' },
    { id: 'm09', label: '现场实战案例', icon: 'car' },
    { id: 'm10', label: '培训计划与报名', icon: 'globe' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  window.CERT_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nExp = D.STUDENTS.filter(function (s) { return s.status === '待续证'; }).length;
    var nRev = D.AGENT_FLOW.filter(function (f) { return f.need; }).length;
    var nApply = D.TRAININGS.filter(function (t) { return t.status === '报名中' && t.enrolled >= t.quota - 2; }).length;
    return { m06: nExp, m11: nRev, m10: nApply };
  }
  window.CERT_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m06: b.m06, m11: b.nRev, m10: b.nApply };
    NAV.forEach(function (n) {
      var el = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"] .badge');
      if (map[n.id]) {
        if (el) el.textContent = map[n.id];
        else {
          var it = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"]');
          if (it) it.insertAdjacentHTML('beforeend', '<span class="badge flash">' + map[n.id] + '</span>');
        }
      } else if (el) el.remove();
    });
  };

  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.CERT_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.CERT_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">人才认证</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge flash">' + b.m06 + '</span>';
      if (n.id === 'm11' && b.nRev) badge = '<span class="badge">' + b.nRev + '</span>';
      if (n.id === 'm10' && b.nApply) badge = '<span class="badge">' + b.nApply + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 学习引擎运行中</span><span class="mono">CERT-ACADEMY v1.3.2</span></div>';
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
        var q = search.value.trim();
        if (!q) { drop.style.display = 'none'; return; }
        var sts = D.STUDENTS.filter(function (s) { return (s.name + s.id + s.certNo).indexOf(q) >= 0; }).slice(0, 4);
        var curs = D.COURSES.filter(function (c) { return c.name.indexOf(q) >= 0; }).slice(0, 4);
        var ccs = D.CASES.filter(function (c) { return (c.title + c.prod).indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (sts.length) {
          html += '<div class="sd-group">学员</div>';
          sts.forEach(function (s) {
            html += '<div class="sd-item" data-go="m07"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.name) + '</div><span class="sd-sub">' + s.level + '</span></div>';
          });
        }
        if (curs.length) {
          html += '<div class="sd-group">课程</div>';
          curs.forEach(function (c) {
            html += '<div class="sd-item" data-go="m03"><span class="mono">' + UI.esc(c.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(c.name) + '</div></div>';
          });
        }
        if (ccs.length) {
          html += '<div class="sd-group">案例</div>';
          ccs.forEach(function (c) {
            html += '<div class="sd-item" data-go="m09"><span class="mono">' + UI.esc(c.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(c.title) + '</div></div>';
          });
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
    document.querySelector('#user-menu [data-go]').addEventListener('click', function () {
      document.getElementById('user-menu').style.display = 'none';
      location.hash = '#/m12';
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
      UI.toast('全部消息已标记已读');
    });
  }

  initTop();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.CERT_REFRESH_BADGES();
})();
