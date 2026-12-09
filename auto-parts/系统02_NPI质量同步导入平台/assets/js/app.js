/* ============================================================
   成均AI · NPI 质量同步导入平台 — 应用壳
   平台统一认证 · 项目上下文切换 · 路由 · 角标 · 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;
  var E = window.NPI_ENGINE;

  var NAV = [
    { id: 'm01', label: '导入指挥台', icon: 'dash' },
    { id: 'm02', label: 'NPI 项目中心', icon: 'boxes' },
    { id: 'm03', label: '质量同步设计器', icon: 'edit' },
    { id: 'm04', label: '阶段门评审', icon: 'shield' },
    { id: 'm05', label: '验证与试产', icon: 'check' },
    { id: 'm06', label: '过程能力验证', icon: 'graph' },
    { id: 'm07', label: '供应商 PPAP 协同', icon: 'link' },
    { id: 'm08', label: '同步任务板', icon: 'cal' },
    { id: 'm09', label: '多基地复制', icon: 'globe' },
    { id: 'm10', label: '风险与问题中心', icon: 'warn' },
    { id: 'm11', label: '智能审查中心', icon: 'bot' },
    { id: 'm12', label: '组合洞察与设置', icon: 'history' }
  ];

  var ctx = 'NPI-2609'; /* 当前项目上下文 */
  var current = 'm01';

  window.NPI_CTX = function () { return ctx; };
  window.NPI_SETCTX = function (id) {
    ctx = id;
    renderProjSwitch();
    var h = location.hash.replace('#/', '');
    if (window.NPI_MODS[h]) window.NPI_MODS[h].render(document.getElementById('content'));
  };
  window.NPI_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var p = D.PROJECTS.filter(function (x) { return x.id === ctx; })[0];
    var gateKey = p ? p.gm.split(' ')[0] : 'G1';
    var gateItems = D.GATE_ITEMS[gateKey] || [];
    var gateChecked = gateItems.filter(function (_, i) { return i < (p ? p.progress % 12 : 0); }).length;
    var nGate = Math.max(0, gateItems.length - gateChecked);
    var nTask = D.TASKS.filter(function (t) { return t.col < 3 && t.proj === ctx; }).length;
    var nRv = D.AGENT_REVIEW.filter(function (r) { return r.proj === ctx; }).length;
    var nIss = D.ISSUES.filter(function (i) { return i.status !== '关闭' && i.proj === ctx; }).length;
    return { m04: nGate, m08: nTask, m11: nRv, m10: nIss };
  }
  window.NPI_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m04: b.m04, m08: b.nTask, m11: b.nRv, m10: b.nIss };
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

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.NPI_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.NPI_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">NPI 质量同步导入</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm04' && b.m04) badge = '<span class="badge">' + b.m04 + '</span>';
      if (n.id === 'm08' && b.nTask) badge = '<span class="badge">' + b.nTask + '</span>';
      if (n.id === 'm10' && b.nIss) badge = '<span class="badge">' + b.nIss + '</span>';
      if (n.id === 'm11' && b.nRv) badge = '<span class="badge">' + b.nRv + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 项目上下文：' + ctx + '</span><span class="mono">NPI-GATE v1.8.3</span></div>';
    nav.innerHTML = html;
    nav.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-nav'); });
    });
  }

  /* ---------- 项目上下文切换器 ---------- */
  function renderProjSwitch() {
    var sw = document.getElementById('proj-switch');
    if (!sw) return;
    var p = D.PROJECTS.filter(function (x) { return x.id === ctx; })[0];
    if (!p) return;
    sw.innerHTML = '<span class="ps-no">' + p.id + '</span>' +
      '<span>' + UI.esc(p.name) + '</span>' +
      '<span class="badge ' + (p.risk === '高' ? 'red' : p.risk === '中' ? 'amber' : 'green') + '" style="margin-left:4px">' + p.gm + '</span>' +
      UI.icon('down', 12);
  }
  function openProjDrop() {
    var drop = document.getElementById('proj-switch-drop');
    if (drop.style.display === 'block') { drop.style.display = 'none'; return; }
    var html = '<div class="sd-head">切换项目上下文</div>';
    D.PROJECTS.forEach(function (p) {
      html += '<div class="sd-item' + (p.id === ctx ? ' on' : '') + '" data-pj="' + p.id + '">' +
        '<span class="ps-no">' + UI.esc(p.id) + '</span>' +
        '<div style="flex:1"><div>' + UI.esc(p.name) + '</div><div class="sd-sub">' + UI.esc(p.site) + ' · ' + UI.esc(p.gm) + ' · ' + UI.esc(p.status) + '</div></div>' +
        (p.id === ctx ? '<span style="color:#a5b4fc">✓</span>' : '') + '</div>';
    });
    drop.innerHTML = html;
    drop.style.display = 'block';
    drop.querySelectorAll('[data-pj]').forEach(function (el) {
      el.addEventListener('click', function () {
        drop.style.display = 'none';
        window.NPI_SETCTX(el.getAttribute('data-pj'));
        window.NPI_REFRESH_BADGES();
      });
    });
  }

  /* ---------- 顶栏 ---------- */
  function initTop() {
    document.getElementById('proj-switch').addEventListener('click', function (e) {
      e.stopPropagation();
      openProjDrop();
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#proj-switch-area')) document.getElementById('proj-switch-drop').style.display = 'none';
      document.getElementById('user-menu').style.display = 'none';
    });
    var search = document.getElementById('global-search');
    var drop = document.getElementById('search-drop');
    var timer = null;
    search.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var q = search.value.trim().toUpperCase();
        if (!q) { drop.style.display = 'none'; return; }
        var ps = D.PROJECTS.filter(function (p) { return (p.id + p.name + p.line).toUpperCase().indexOf(q) >= 0; }).slice(0, 5);
        var its = D.SYNC_ITEMS.filter(function (s) { return (s.id + s.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var iss = D.ISSUES.filter(function (i) { return (i.id + i.title).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (ps.length) {
          html += '<div class="sd-group">项目</div>';
          ps.forEach(function (p) {
            html += '<div class="sd-item" data-pj="' + p.id + '" data-close="1"><span class="ps-no">' + UI.esc(p.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(p.name) + '</div><span class="sd-sub">' + p.gm + '</span></div>';
          });
        }
        if (its.length) {
          html += '<div class="sd-group">检测方案项</div>';
          its.forEach(function (s) {
            html += '<div class="sd-item" data-go="m03" data-close="1"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.name) + '</div></div>';
          });
        }
        if (iss.length) {
          html += '<div class="sd-group">问题</div>';
          iss.forEach(function (i) {
            html += '<div class="sd-item" data-go="m10" data-close="1"><span class="mono">' + UI.esc(i.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(i.title) + '</div></div>';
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
        drop.querySelectorAll('[data-pj]').forEach(function (el) {
          el.addEventListener('click', function () {
            drop.style.display = 'none';
            search.value = '';
            window.NPI_SETCTX(el.getAttribute('data-pj'));
          });
        });
      }, 220);
    });
    document.getElementById('btn-bell').addEventListener('click', openNotices);
    document.getElementById('user-chip').addEventListener('click', function (e) {
      var menu = document.getElementById('user-menu');
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
      e.stopPropagation();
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
  renderProjSwitch();
  window.addEventListener('hashchange', route);
  E.start();
  route();
  window.NPI_REFRESH_BADGES();
})();
