/* ============================================================
   成均AI · 对话式配件查询 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;
  var E = window.CHAT_ENGINE;

  var NAV = [
    { id: 'm01', label: '对话总览', icon: 'dash' },
    { id: 'm02', label: '对话工作台', icon: 'send' },
    { id: 'm03', label: '适配搜索', icon: 'search' },
    { id: 'm04', label: '配件推荐管理', icon: 'boxes' },
    { id: 'm05', label: '会话记录', icon: 'history' },
    { id: 'm06', label: '意图与话术', icon: 'edit' },
    { id: 'm07', label: '知识库', icon: 'shield' },
    { id: 'm08', label: '转化分析', icon: 'graph' },
    { id: 'm09', label: '渠道管理', icon: 'globe' },
    { id: 'm10', label: '人工接管', icon: 'bot' },
    { id: 'm11', label: '智能体协同', icon: 'ai' },
    { id: 'm12', label: '数据与洞察', icon: 'eye' }
  ];

  var current = 'm01';

  window.CHAT_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  function badgeCounts() {
    var nHo = D.HANDOFF.filter(function (h) { return h.status === '排队中'; }).length;
    var nDown = D.PARTS.filter(function (p) { return p.status === '下架'; }).length;
    var nOff = D.CHANNELS.filter(function (c) { return !c.online; }).length;
    return { m10: nHo, m04: nDown, m09: nOff };
  }
  window.CHAT_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m10: b.m10, m04: b.m04, m09: b.m09 };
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
    if (!window.CHAT_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.CHAT_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">对话式配件查询</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm10' && b.m10) badge = '<span class="badge flash">' + b.m10 + '</span>';
      if (n.id === 'm04' && b.m04) badge = '<span class="badge">' + b.m04 + '</span>';
      if (n.id === 'm09' && b.m09) badge = '<span class="badge">' + b.m09 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 消息引擎运行中</span><span class="mono">PT-CHAT v2.0.0</span></div>';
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
        var ss = D.SESSIONS.filter(function (s) { return (s.id + s.customer + s.intent).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var ps = D.PARTS.filter(function (p) { return (p.id + p.name + p.oe + p.cat).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var its = D.INTENTS.filter(function (i) { return (i.id + i.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var fq = D.FAQ.filter(function (f) { return (f.id + f.q).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (ss.length) {
          html += '<div class="sd-group">会话</div>';
          ss.forEach(function (s) {
            html += '<div class="sd-item" data-go="m05"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.customer) + '</div><span class="sd-sub">' + s.status + '</span></div>';
          });
        }
        if (ps.length) {
          html += '<div class="sd-group">配件</div>';
          ps.forEach(function (p) {
            html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(p.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(p.name) + '</div><span class="sd-sub">' + p.status + '</span></div>';
          });
        }
        if (its.length) {
          html += '<div class="sd-group">意图</div>';
          its.forEach(function (i) {
            html += '<div class="sd-item" data-go="m06"><span class="mono">' + UI.esc(i.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(i.name) + '</div></div>';
          });
        }
        if (fq.length) {
          html += '<div class="sd-group">FAQ</div>';
          fq.forEach(function (f) {
            html += '<div class="sd-item" data-go="m07"><span class="mono">' + UI.esc(f.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(f.q) + '</div></div>';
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
    document.getElementById('btn-reset').addEventListener('click', function () {
      document.getElementById('user-menu').style.display = 'none';
      location.hash = '#/m01';
      UI.toast('本地会话已刷新，回到对话总览');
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
  window.CHAT_REFRESH_BADGES();
})();
