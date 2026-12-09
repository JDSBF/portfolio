/* ============================================================
   成均AI · 质量体系全景平台 — 应用壳：路由 / 导航 / 通知 / 审计 / 全局检索
   工作台入口：平台统一认证后直接渲染
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;

  var NAV = [
    { id: 'm01', label: '体系全景台', icon: 'dash' },
    { id: 'm02', label: '质量荣誉与认证', icon: 'shield' },
    { id: 'm03', label: '全生命周期数据链', icon: 'link' },
    { id: 'm04', label: '供应商质量前置', icon: 'boxes' },
    { id: 'm05', label: '0km 与市场投诉', icon: 'car' },
    { id: 'm06', label: '过程质量监控', icon: 'graph' },
    { id: 'm07', label: '审核与评审管理', icon: 'check' },
    { id: 'm08', label: '质量成本', icon: 'cal' },
    { id: 'm09', label: '文件与记录中心', icon: 'copy' },
    { id: 'm10', label: '纠正预防措施', icon: 'edit' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.QMS_LOG = function (mod, act, obj) {
    D.AUDIT_LOGS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nComp = D.COMPLAINTS.filter(function (c) { return c.status === '处理中'; }).length;
    var nNcr = D.NCRS.filter(function (n) { return n.status === '待整改' || n.status === '整改中'; }).length;
    var nAud = D.AUDITS.filter(function (a) { return a.status === '待审核'; }).length;
    var nCapa = D.CAPAS.filter(function (c) { return c.status !== '已关闭'; }).length;
    var nRv = D.AGENT_REVIEW.length;
    return { m05: nComp, m07: nNcr + nAud, m10: nCapa, m11: nRv };
  }
  window.QMS_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m05: b.m05, m07: b.m07, m10: b.m10, m11: b.m11 };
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
    if (!window.QMS_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.QMS_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">质量体系全景</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm05' && b.m05) badge = '<span class="badge">' + b.m05 + '</span>';
      if (n.id === 'm07' && b.m07) badge = '<span class="badge">' + b.m07 + '</span>';
      if (n.id === 'm10' && b.m10) badge = '<span class="badge">' + b.m10 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 体系引擎运行中</span><span class="mono">QMS v3.1.0</span></div>';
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
        var ccs = D.COMPLAINTS.filter(function (c) { return (c.id + c.prod + c.batch).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var cas = D.CAPAS.filter(function (c) { return (c.id + c.content).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var sus = D.SUPPLIERS.filter(function (s) { return (s.id + s.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var fds = D.FILES.filter(function (f) { return (f.id + f.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        function row(go, mono, main, sub) {
          return '<div class="sd-item" data-go="' + go + '"><span class="mono">' + UI.esc(mono) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(main) + '</div><span class="sd-sub">' + UI.esc(sub || '') + '</span></div>';
        }
        if (ccs.length) { html += '<div class="sd-group">投诉</div>' + ccs.map(function (c) { return row('m05', c.id, c.prod, c.status); }).join(''); }
        if (cas.length) { html += '<div class="sd-group">CAPA</div>' + cas.map(function (c) { return row('m10', c.id, c.content, c.status); }).join(''); }
        if (sus.length) { html += '<div class="sd-group">供应商</div>' + sus.map(function (s) { return row('m04', s.id, s.name, s.grade + ' 级'); }).join(''); }
        if (fds.length) { html += '<div class="sd-group">文件</div>' + fds.map(function (f) { return row('m09', f.id, f.name, f.status); }).join(''); }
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
      UI.modal('关于本系统', '<div class="kv"><div class="kk">系统</div><div class="kv-v">成均AI · 质量体系全景平台</div>' +
        '<div class="kk">版本</div><div class="kv-v mono">QMS v3.1.0</div>' +
        '<div class="kk">模式</div><div class="kv-v">平台统一认证 · 企业内网直连</div>' +
        '<div class="kk">范围</div><div class="kv-v">全生命周期质量数据链 / 供应商质量前置 / 0km 与市场投诉考核</div></div>', '<button class="btn" data-f="c">关闭</button>');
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
  window.QMS_REFRESH_BADGES();
})();
