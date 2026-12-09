/* ============================================================
   成均AI · 汽配智链平台 — 应用壳：路由 / 导航 / 通知 / 全局检索
   平台统一认证 · 入口：平台首页
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var NAV = [
    { id: 'dashboard', label: '工作台', icon: 'dash' },
    { id: 'master', label: '产品主数据', icon: 'boxes' },
    { id: 'graph', label: '内部关系图谱', icon: 'graph' },
    { id: 'fitment', label: '车型适配', icon: 'car' },
    { id: 'agent', label: 'AI 工作台', icon: 'bot' },
    { id: 'publish', label: '目录发布', icon: 'upload' },
    { id: 'govern', label: '数据治理', icon: 'shield' }
  ];

  var current = 'dashboard';

  function init() {
    renderSidebar();
    route();
    window.addEventListener('hashchange', route);
    bindTopbar();
  }

  function route() {
    var h = (location.hash || '#/dashboard').replace('#/', '');
    if (!window.PAGES[h]) h = 'dashboard';
    current = h;
    renderSidebar();
    var content = document.getElementById('content');
    window.PAGES[h].render(content);
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var govOpen = D.ISSUES.filter(function (i) { return i.status === '待处理' || i.status === '处理中'; }).length;
    var pubWait = D.PUBLISH.filter(function (p) { return p.status === '待审核'; }).length;
    var html = '<div class="nav-group-title">数据与智能</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'govern' && govOpen) badge = '<span class="badge">' + govOpen + '</span>';
      if (n.id === 'publish' && pubWait) badge = '<span class="badge">' + pubWait + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="nav-group-title">运营</div>' +
      '<div class="nav-item" data-nav="fitment"><span style="display:inline-flex">' + UI.icon('cal', 16) + '</span><span>报价单</span></div>' +
      '<div class="nav-item" id="nav-notice">' + UI.icon('bell', 16) + '<span>消息通知</span>' +
      '<span class="badge" id="notice-badge" ' + (D.NOTIFS.length ? '' : 'style="display:none"') + '>' + D.NOTIFS.length + '</span></div>';
    nav.innerHTML = html +
      '<div class="side-foot"><span><i class="led"></i> 数据管道运行中</span><span class="mono">v3.2.1</span></div>';

    nav.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-nav'); });
    });
    nav.querySelector('#nav-notice').addEventListener('click', openNotices);
  }

  window.CJ = window.CJ || {};
  window.CJ.refreshBadges = renderSidebar;

  /* ---------- 顶栏 ---------- */
  function bindTopbar() {
    var searchInput = document.getElementById('global-search');
    var searchDrop = document.getElementById('search-drop');

    searchInput.addEventListener('input', function () {
      var q = this.value.trim();
      if (q.length < 1) { searchDrop.style.display = 'none'; return; }
      var qu = q.toUpperCase();
      var hits = D.MASTER.filter(function (m) {
        return (m.pn + ' ' + m.name + ' ' + m.sku).toUpperCase().indexOf(qu) >= 0 ||
          m.oems.some(function (o) { return o.code.toUpperCase().replace(/\s/g, '').indexOf(qu.replace(/\s/g, '')) >= 0; });
      }).slice(0, 5);
      var tasks = D.PUBLISH.filter(function (p) { return (p.id + p.channel).toUpperCase().indexOf(qu) >= 0; }).slice(0, 3);
      var issues = D.ISSUES.filter(function (i) { return (i.id + i.type + i.item).toUpperCase().indexOf(qu) >= 0; }).slice(0, 3);
      var html = '';
      if (hits.length) {
        html += '<div class="sd-group">产品主数据</div>';
        hits.forEach(function (m) {
          html += '<div class="sd-item" data-go="master" data-q="' + UI.esc(m.pn) + '"><span class="mono">' + UI.esc(m.pn) + '</span><span class="sd-sub">' + UI.esc(m.name) + '</span></div>';
        });
      }
      if (tasks.length) {
        html += '<div class="sd-group">发布任务</div>';
        tasks.forEach(function (p) {
          html += '<div class="sd-item" data-go="publish"><span class="mono">' + UI.esc(p.id) + '</span><span class="sd-sub">' + UI.esc(p.channel) + '</span></div>';
        });
      }
      if (issues.length) {
        html += '<div class="sd-group">异常单</div>';
        issues.forEach(function (i) {
          html += '<div class="sd-item" data-go="govern"><span class="mono">' + UI.esc(i.id) + '</span><span class="sd-sub">' + UI.esc(i.type) + '</span></div>';
        });
      }
      if (!html) html = '<div class="sd-item" style="color:var(--text3);cursor:default">未检索到与“' + UI.esc(q) + '”相关的内容</div>';
      searchDrop.innerHTML = html;
      searchDrop.style.display = 'block';
      searchDrop.querySelectorAll('[data-go]').forEach(function (el) {
        el.addEventListener('click', function () {
          searchDrop.style.display = 'none';
          searchInput.value = '';
          location.hash = '#/' + el.getAttribute('data-go');
        });
      });
    });
    searchInput.addEventListener('keydown', function (e) { if (e.key === 'Escape') { searchDrop.style.display = 'none'; searchInput.value = ''; } });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#search-area')) searchDrop.style.display = 'none';
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });

    document.getElementById('btn-bell').addEventListener('click', openNotices);
    document.getElementById('user-chip').addEventListener('click', function (e) {
      var menu = document.getElementById('user-menu');
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
      e.stopPropagation();
    });
    document.addEventListener('click', function () { document.getElementById('user-menu').style.display = 'none'; });
    document.getElementById('btn-logout').addEventListener('click', function () {
      location.href = '../首页_成均AI汽车和零配件行业智慧平台/index.html';
    });
  }

  function openNotices() {
    var drop = document.getElementById('notice-drop');
    if (drop.style.display === 'block') { drop.style.display = 'none'; return; }
    var html = '<div class="sd-head">消息通知 <span class="more" id="notice-all">全部标记已读</span></div>';
    D.NOTIFS.forEach(function (n) {
      var ic = n.type === 'warn' ? 'warn' : n.type === 'ok' ? 'okc' : 'info';
      var col = n.type === 'warn' ? 'var(--amber)' : n.type === 'ok' ? 'var(--green)' : 'var(--accent)';
      html += '<div class="sd-item" style="align-items:flex-start"><span style="color:' + col + ';margin-top:2px">' + UI.icon(ic, 14) + '</span>' +
        '<div style="flex:1"><div>' + UI.esc(n.text) + '</div><div class="sd-sub">' + UI.relTime(n.time) + '</div></div></div>';
    });
    drop.innerHTML = html;
    drop.style.display = 'block';
    drop.querySelector('#notice-all').addEventListener('click', function () {
      D.NOTIFS.length = 0;
      document.getElementById('notice-badge').style.display = 'none';
      document.getElementById('notice-dot').style.display = 'none';
      drop.style.display = 'none';
      UI.toast('全部消息已标记为已读');
    });
  }

  init();
})();
