/* ============================================================
   成均AI · 灯塔工厂数据中台 — 应用壳：路由 / 导航 / 通知 / 审计 / 全局检索
   工作台入口：平台统一认证后直接渲染
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;

  var NAV = [
    { id: 'm01', label: '数据中台总览', icon: 'dash' },
    { id: 'm02', label: '设备全连接', icon: 'boxes' },
    { id: 'm03', label: '数采点位流', icon: 'graph' },
    { id: 'm04', label: 'AI 视觉工位', icon: 'eye' },
    { id: 'm05', label: '分钟级告警中心', icon: 'bell' },
    { id: 'm06', label: '产效与能耗', icon: 'car' },
    { id: 'm07', label: '数据质量看板', icon: 'shield' },
    { id: 'm08', label: '模型与算法管理', icon: 'scan' },
    { id: 'm09', label: '数据管道监控', icon: 'link' },
    { id: 'm10', label: '数据服务目录', icon: 'globe' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'history' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.LTH_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nAlarm = D.ALARMS.filter(function (a) { return a.status !== '已闭环'; }).length;
    var nPm = D.PREDICT_MAINT.filter(function (p) { return p.status === '待确认'; }).length;
    return { m05: nAlarm, m11: nPm };
  }
  window.LTH_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m05: b.m05, m11: b.m11 };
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
    if (!window.LTH_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.LTH_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">灯塔工厂数据中台</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm05' && b.m05) badge = '<span class="badge">' + b.m05 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 数据引擎运行中</span><span class="mono">LTH v4.2.0</span></div>';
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
        var devs = D.DEVICES.filter(function (d) { return (d.id + d.name + d.ws).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var pts = D.POINTS.filter(function (p) { return (p.id + p.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var als = D.ALARMS.filter(function (a) { return (a.id + a.devName + a.ptName).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var mods = D.MODELS.filter(function (m) { return (m.id + m.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        function row(go, mono, main, sub) {
          return '<div class="sd-item" data-go="' + go + '"><span class="mono">' + UI.esc(mono) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(main) + '</div><span class="sd-sub">' + UI.esc(sub || '') + '</span></div>';
        }
        var html = '';
        if (devs.length) { html += '<div class="sd-group">设备</div>' + devs.map(function (d) { return row('m02', d.id, d.name, d.online ? '在线' : '离线'); }).join(''); }
        if (pts.length) { html += '<div class="sd-group">点位</div>' + pts.map(function (p) { return row('m03', p.id, p.name, p.group); }).join(''); }
        if (als.length) { html += '<div class="sd-group">告警</div>' + als.map(function (a) { return row('m05', a.id, a.devName, a.status); }).join(''); }
        if (mods.length) { html += '<div class="sd-group">模型</div>' + mods.map(function (m) { return row('m08', m.id, m.name, m.status); }).join(''); }
        if (!html) html = '<div class="sd-item" style="cursor:default;color:var(--text3)">未检索到相关记录</div>';
        drop.innerHTML = html;
        drop.style.display = 'block';
        drop.querySelectorAll('[data-go]').forEach(function (el) {
          el.addEventListener('click', function () {
            drop.style.display = 'none'; search.value = '';
            location.hash = '#/' + el.getAttribute('data-go');
          });
        });
      }, 220);
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); search.focus(); }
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
    document.getElementById('btn-audit').addEventListener('click', function () {
      document.getElementById('user-menu').style.display = 'none';
      location.hash = '#/m12';
    });
    document.getElementById('btn-about').addEventListener('click', function () {
      document.getElementById('user-menu').style.display = 'none';
      UI.modal('关于本系统', '<div class="kv"><div class="kk">系统</div><div class="kv-v">成均AI · 灯塔工厂数据中台</div>' +
        '<div class="kk">版本</div><div class="kv-v mono">LTH v4.2.0</div>' +
        '<div class="kk">模式</div><div class="kv-v">平台统一认证 · 企业内网直连</div>' +
        '<div class="kk">能力</div><div class="kv-v">物联网全连接 / AI 视觉检测 / 产线数据中台 · 质量异常发现从天级到分钟级</div></div>', '<button class="btn" data-f="c">关闭</button>');
      var m = document.querySelector('.modal');
      if (m) m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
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
  window.LTH_REFRESH_BADGES();
})();
