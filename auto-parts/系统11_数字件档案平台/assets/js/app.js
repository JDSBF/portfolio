/* ============================================================
   成均AI · 数字件档案平台 — 应用壳：路由 / 导航 / 通知 / 审计
   直接渲染，无认证流程
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var NAV = [
    { id: 'm01', label: '档案总览', icon: 'dash' },
    { id: 'm02', label: '档案检索', icon: 'search' },
    { id: 'm03', label: '档案详情', icon: 'boxes' },
    { id: 'm04', label: '质量履历', icon: 'history' },
    { id: 'm05', label: '售后链路', icon: 'car' },
    { id: 'm06', label: '数字员工', icon: 'bot' },
    { id: 'm07', label: '工艺数据管控', icon: 'graph' },
    { id: 'm08', label: '数据上云管线', icon: 'upload' },
    { id: 'm09', label: '档案治理', icon: 'shield' },
    { id: 'm10', label: '关联图谱', icon: 'link' },
    { id: 'm11', label: '智能体协同', icon: 'ai' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';
  var selArchId = null; /* 全局选中档案，用于详情 / 履历 / 售后联动 */

  window.DPA_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  window.DPA_SEL = function (id) {
    if (id) selArchId = id;
    return selArchId;
  };
  window.DPA_OPEN_ARCH = function (id) {
    selArchId = id;
    location.hash = '#/m03';
  };

  function badgeCounts() {
    var nGov = D.GOV_ISSUES.filter(function (g) { return g.status !== '已处置'; }).length;
    var nStaff = D.DIGITAL_STAFF.filter(function (s) { return s.status === '执行中' || s.status === '排队中'; }).length;
    var nPipe = D.PIPELINE.filter(function (p) { return p.status === '失败' || p.status === '重试中'; }).length;
    return { m06: nStaff, m08: nPipe, m09: nGov };
  }
  window.DPA_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m06: b.m06, m08: b.m08, m09: b.nGov };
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

  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.DPA_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.DPA_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">数字件档案</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge">' + b.m06 + '</span>';
      if (n.id === 'm08' && b.m08) badge = '<span class="badge">' + b.m08 + '</span>';
      if (n.id === 'm09' && b.m09) badge = '<span class="badge">' + b.m09 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 上云管线实时运行</span><span class="mono">DPA-ARCH v3.1.0</span></div>';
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
        var rs = D.ARCHIVES.filter(function (a) {
          return (a.id + a.oe + a.name + a.batch).toUpperCase().indexOf(q) >= 0;
        }).slice(0, 8);
        var html = '';
        if (rs.length) {
          html += '<div class="sd-group">档案命中（' + rs.length + '）</div>';
          rs.forEach(function (a) {
            html += '<div class="sd-item" data-arch="' + a.id + '"><span class="mono" style="color:var(--cyan)">' + UI.esc(a.oe) + '</span>' +
              '<div class="sd-sub" style="flex:1">' + UI.esc(a.name) + '</div><span class="sd-sub">' + a.status + '</span></div>';
          });
        }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关档案</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-arch]').forEach(function (el) {
          el.addEventListener('click', function () {
            drop.style.display = 'none'; search.value = '';
            DPA_OPEN_ARCH(el.getAttribute('data-arch'));
          });
        });
      }, 200);
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#search-area')) drop.style.display = 'none';
    });
    document.getElementById('btn-bell').addEventListener('click', openNotices);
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
  window.DPA_REFRESH_BADGES();
})();
