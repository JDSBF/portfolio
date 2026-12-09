/* ============================================================
   成均AI · AI 车间监控 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;
  var E = window.AIWS_ENGINE;

  var NAV = [
    { id: 'm01', label: '车间总览', icon: 'dash' },
    { id: 'm02', label: '工位监控', icon: 'scan' },
    { id: 'm03', label: '机器人协同', icon: 'bot' },
    { id: 'm04', label: 'AI 视觉工位', icon: 'eye' },
    { id: 'm05', label: '质检闭环', icon: 'check' },
    { id: 'm06', label: '数据闭环看板', icon: 'link' },
    { id: 'm07', label: '路径对标', icon: 'graph' },
    { id: 'm08', label: '产线平衡', icon: 'boxes' },
    { id: 'm09', label: '能耗与安全', icon: 'shield' },
    { id: 'm10', label: '模型与调参', icon: 'ai' },
    { id: 'm11', label: '智能体协同', icon: 'refresh' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.AIWS_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nQc = D.QC_EVENTS.filter(function (e) { return e.status !== '已闭环'; }).length;
    var nRobot = D.ROBOTS.filter(function (r) { return r.status === '报警' || r.status === '维护'; }).length;
    var nSafe = D.SAFETY_EVENTS.filter(function (e) { return e.status === '待确认' || e.status === '处置中'; }).length;
    var nRev = D.AGENT_REVIEW.length;
    var nGray = D.MODELS.filter(function (m) { return m.status === '灰度' || m.status === '训练中'; }).length;
    return { m05: nQc, m03: nRobot, m09: nSafe, m11: nRev, m10: nGray };
  }
  window.AIWS_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m05: b.m05, m03: b.m03, m09: b.nSafe, m11: b.nRev, m10: b.nGray };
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
    if (!window.AIWS_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.AIWS_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">AI 车间监控</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm05' && b.m05) badge = '<span class="badge">' + b.m05 + '</span>';
      if (n.id === 'm03' && b.m03) badge = '<span class="badge flash">' + b.m03 + '</span>';
      if (n.id === 'm09' && b.nSafe) badge = '<span class="badge flash">' + b.nSafe + '</span>';
      if (n.id === 'm10' && b.nGray) badge = '<span class="badge">' + b.nGray + '</span>';
      if (n.id === 'm11' && b.nRev) badge = '<span class="badge">' + b.nRev + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 实时数据引擎运行中</span><span class="mono">WS-AI v1.3.0</span></div>';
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
        var sts = D.STATIONS.filter(function (s) { return (s.id + s.name + s.param).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var qcs = D.QC_EVENTS.filter(function (e) { return (e.id + e.item + e.stName).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var rbs = D.ROBOTS.filter(function (r) { return (r.id + r.name + r.task).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var mvs = D.MODELS.filter(function (m) { return (m.id + m.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (sts.length) {
          html += '<div class="sd-group">工位</div>';
          sts.forEach(function (s) {
            html += '<div class="sd-item" data-go="m02"><span class="mono">' + UI.esc(s.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.name) + '</div><span class="sd-sub">' + UI.esc(s.type) + '</span></div>';
          });
        }
        if (qcs.length) {
          html += '<div class="sd-group">质检事件</div>';
          qcs.forEach(function (e) {
            html += '<div class="sd-item" data-go="m05"><span class="mono">' + UI.esc(e.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(e.item) + '</div><span class="sd-sub">' + e.status + '</span></div>';
          });
        }
        if (rbs.length) {
          html += '<div class="sd-group">机器人</div>';
          rbs.forEach(function (r) {
            html += '<div class="sd-item" data-go="m03"><span class="mono">' + UI.esc(r.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(r.name) + '</div><span class="sd-sub">' + r.status + '</span></div>';
          });
        }
        if (mvs.length) {
          html += '<div class="sd-group">模型</div>';
          mvs.forEach(function (m) {
            html += '<div class="sd-item" data-go="m10"><span class="mono">' + UI.esc(m.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(m.name) + '</div><span class="sd-sub">' + m.status + '</span></div>';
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
      UI.toast('本地会话已刷新，回到车间总览');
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
  window.AIWS_REFRESH_BADGES();
})();
