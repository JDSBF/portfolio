/* ============================================================
   成均AI · 产线作业助手 — 应用壳：路由 / 导航 / 通知 / 审计 / 角标
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var NAV = [
    { id: 'm01', label: '助手作作台', icon: 'dash' },
    { id: 'm02', label: '代码生成', icon: 'edit' },
    { id: 'm03', label: '代码修改与对比', icon: 'graph' },
    { id: 'm04', label: '设备故障诊断', icon: 'warn' },
    { id: 'm05', label: '作艺知识问答', icon: 'ai' },
    { id: 'm06', label: '知识库管理', icon: 'boxes' },
    { id: 'm07', label: '会话记录', icon: 'history' },
    { id: 'm08', label: '提示词模板', icon: 'copy' },
    { id: 'm09', label: '代码仓库', icon: 'bot' },
    { id: 'm10', label: '权限与安全', icon: 'shield' },
    { id: 'm11', label: '智能体协同', icon: 'send' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];
  var current = 'm01';

  window.COP_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };
  window.COP_NOTIFY = function (t, msg) {
    D.NOTIFS.unshift({ t: t, msg: msg, time: Date.now() });
  };

  function badgeCounts() {
    var nDiag = D.FAULTS.filter(function (f) { return f.status === '处理中'; }).length;
    var nDraft = D.CODE_ASSETS.filter(function (c) { return c.status === '草稿'; }).length;
    var nVec = D.KNOWLEDGE.filter(function (k) { return k.status === '向量化中'; }).length;
    return { m04: nDiag, m09: nDraft, m06: nVec };
  }
  window.COP_REFRESH_BADGES = function () {
    var b = badgeCounts();
    NAV.forEach(function (n) {
      var el = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"] .badge');
      var v = (n.id === 'm04' && b.m04) || (n.id === 'm09' && b.m09) || (n.id === 'm06' && b.m06) || 0;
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

  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.COP_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.COP_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">产线作业助手</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm04' && b.m04) badge = '<span class="badge flash">' + b.m04 + '</span>';
      if (n.id === 'm09' && b.m09) badge = '<span class="badge">' + b.m09 + '</span>';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge">' + b.m06 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> RAG 引擎运行中</span><span class="mono">COP-RUN v1.8.2</span></div>';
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
        var ss = D.SESSIONS.filter(function (s) { return (s.id + s.title + s.type).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var ca = D.CODE_ASSETS.filter(function (c) { return (c.id + c.name + c.lang).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var kd = D.KNOWLEDGE.filter(function (k) { return (k.id + k.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (ss.length) {
          html += '<div class="sd-group">会话</div>';
          ss.forEach(function (s) { html += '<div class="sd-item" data-go="m07"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.title) + '</div></div>'; });
        }
        if (ca.length) {
          html += '<div class="sd-group">代码资产</div>';
          ca.forEach(function (c) { html += '<div class="sd-item" data-go="m09"><span class="mono">' + UI.esc(c.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(c.name) + '</div></div>'; });
        }
        if (kd.length) {
          html += '<div class="sd-group">知识文档</div>';
          kd.forEach(function (k) { html += '<div class="sd-item" data-go="m06"><span class="mono">' + UI.esc(k.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(k.name) + '</div></div>'; });
        }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关记录</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-go]').forEach(function (el) {
          el.addEventListener('click', function () { drop.style.display = 'none'; search.value = ''; location.hash = '#/' + el.getAttribute('data-go'); });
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
      el.addEventListener('click', function () { document.getElementById('user-menu').style.display = 'none'; location.hash = '#/' + el.getAttribute('data-goto'); });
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
      window.COP_REFRESH_BADGES();
      UI.toast('全部消息已标记已读');
    });
  }

  initTop();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.COP_REFRESH_BADGES();
})();
