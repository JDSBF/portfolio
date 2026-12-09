/* ============================================================
   成均AI · FDE 质量前置平台 — 应用壳：路由 / 导航 / 通知 / 审计
   平台统一认证 · 入口：平台首页
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var NAV = [
    { id: 'm01', label: '实时作战台', icon: 'dash' },
    { id: 'm02', label: 'SPC 过程控制', icon: 'graph' },
    { id: 'm03', label: 'AI 视觉检测', icon: 'eye' },
    { id: 'm04', label: '缺陷事件台', icon: 'warn' },
    { id: 'm05', label: '根因分析工作台', icon: 'edit' },
    { id: 'm06', label: '整改任务', icon: 'check' },
    { id: 'm07', label: '防错措施库', icon: 'shield' },
    { id: 'm08', label: '0km 与市场投诉', icon: 'car' },
    { id: 'm09', label: '缺陷知识库', icon: 'boxes' },
    { id: 'm10', label: '团队作战面板', icon: 'history' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.FDE_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nNew = D.EVENTS.filter(function (e) { return e.status === '新发生' || e.status === '响应中'; }).length;
    var nAna = D.EVENTS.filter(function (e) { return e.status === '分析中'; }).length;
    var nAppr = D.POKAYOKES.filter(function (p) { return p.status === '审批中'; }).length;
    var nOv = D.EVENTS.filter(function (e) { return E.slaLeft(e) === 0 && e.status !== '已闭环'; }).length;
    var nRv = D.AGENT_REVIEW.length;
    return { m04: nNew, m05: nAna, m07: nAppr, m04ov: nOv, m11: nRv };
  }
  window.FDE_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m04: b.m04, m05: b.nAna, m07: b.nAppr, m11: b.nRv };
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

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.FDE_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.FDE_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">FDE 质量前置</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm04' && b.m04) badge = '<span class="badge' + (b.m04ov ? ' flash' : '') + '">' + b.m04 + '</span>';
      if (n.id === 'm05' && b.nAna) badge = '<span class="badge">' + b.nAna + '</span>';
      if (n.id === 'm07' && b.nAppr) badge = '<span class="badge">' + b.nAppr + '</span>';
      if (n.id === 'm11' && b.nRv) badge = '<span class="badge">' + b.nRv + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 实时数据引擎运行中</span><span class="mono">QUA-LEAD v2.4.1</span></div>';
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
        var evs = D.EVENTS.filter(function (e) { return (e.id + e.type + e.batch).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var pks = D.POKAYOKES.filter(function (p) { return (p.id + p.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var ccs = D.COMPLAINTS.filter(function (c) { return (c.id + c.prod).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (evs.length) {
          html += '<div class="sd-group">缺陷事件</div>';
          evs.forEach(function (e) {
            html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(e.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(e.type) + '</div><span class="sd-sub">' + e.status + '</span></div>';
          });
        }
        if (pks.length) {
          html += '<div class="sd-group">防错措施</div>';
          pks.forEach(function (p) {
            html += '<div class="sd-item" data-go="m07"><span class="mono">' + UI.esc(p.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(p.name) + '</div></div>';
          });
        }
        if (ccs.length) {
          html += '<div class="sd-group">投诉</div>';
          ccs.forEach(function (c) {
            html += '<div class="sd-item" data-go="m08"><span class="mono">' + UI.esc(c.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(c.prod) + '</div></div>';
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
    document.getElementById('btn-logout').addEventListener('click', function () {
      location.href = '../首页_成均AI汽车和零配件行业智慧平台/index.html';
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
  window.FDE_REFRESH_BADGES();
})();
