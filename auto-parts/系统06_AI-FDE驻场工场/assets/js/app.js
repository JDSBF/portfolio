/* ============================================================
   成均AI · AI-FDE 驻场工场 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;
  var E = window.WKS_ENGINE;

  var NAV = [
    { id: 'm01', label: '工场总览', icon: 'dash' },
    { id: 'm02', label: '驻场项目', icon: 'boxes' },
    { id: 'm03', label: '九式作业法', icon: 'edit' },
    { id: 'm04', label: '驻场作业台', icon: 'check' },
    { id: 'm05', label: '数据治理驻场', icon: 'scan' },
    { id: 'm06', label: '智能体编排驻场', icon: 'bot' },
    { id: 'm07', label: '效果评估', icon: 'graph' },
    { id: 'm08', label: '驻场工程师', icon: 'history' },
    { id: 'm09', label: '知识沉淀', icon: 'boxes' },
    { id: 'm10', label: '客户与合同', icon: 'car' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  window.WKS_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  function badgeCounts() {
    var nRisk = D.AGENT_FLOW.filter(function (f) { return f.need; }).length;
    var nDv = D.DELIVERABLES.filter(function (d) { return d.status === '待验收'; }).length;
    return { m11: nRisk, m04: nDv };
  }
  window.WKS_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m11: b.m11, m04: b.nDv };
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
    if (!window.WKS_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.WKS_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">AI-FDE 工场</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge flash">' + b.m11 + '</span>';
      if (n.id === 'm04' && b.nDv) badge = '<span class="badge">' + b.nDv + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 驻场引擎运行中</span><span class="mono">WKS-FIELD v3.1.0</span></div>';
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
        var pjs = D.PROJECTS.filter(function (p) { return (p.id + p.name + p.customer).indexOf(q) >= 0; }).slice(0, 4);
        var dvs = D.DELIVERABLES.filter(function (d) { return (d.id + d.name).indexOf(q) >= 0; }).slice(0, 3);
        var cts = D.CONTRACTS.filter(function (c) { return (c.id + c.customer).indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (pjs.length) {
          html += '<div class="sd-group">驻场项目</div>';
          pjs.forEach(function (p) {
            html += '<div class="sd-item" data-go="m02"><span class="mono">' + UI.esc(p.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(p.name) + '</div><span class="sd-sub">' + p.stage + '</span></div>';
          });
        }
        if (dvs.length) {
          html += '<div class="sd-group">交付物</div>';
          dvs.forEach(function (d) {
            html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(d.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(d.name) + '</div></div>';
          });
        }
        if (cts.length) {
          html += '<div class="sd-group">合同</div>';
          cts.forEach(function (c) {
            html += '<div class="sd-item" data-go="m10"><span class="mono">' + UI.esc(c.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(c.customer) + '</div></div>';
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
  window.WKS_REFRESH_BADGES();
})();
