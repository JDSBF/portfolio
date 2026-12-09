/* ============================================================
   成均AI · 匹配关系数据中心 — 应用壳：路由 / 导航 / 通知 / 审计
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var NAV = [
    { id: 'm01', label: '数据中心总览', icon: 'dash' },
    { id: 'm02', label: '关系图谱', icon: 'graph' },
    { id: 'm03', label: '关系条目管理', icon: 'boxes' },
    { id: 'm04', label: '关系导入', icon: 'upload' },
    { id: 'm05', label: '质量看板', icon: 'shield' },
    { id: 'm06', label: '类型分布', icon: 'filter' },
    { id: 'm07', label: '调用服务', icon: 'send' },
    { id: 'm08', label: '数据产品', icon: 'boxes' },
    { id: 'm09', label: '平台生态', icon: 'globe' },
    { id: 'm10', label: '治理与规则', icon: 'check' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'history' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  var logSeq = 1225;
  window.REL_LOG = function (mod, act, obj) {
    logSeq++;
    D.AUDITS.unshift({ id: 'LOG-' + logSeq, time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nCert = D.ENTRIES.filter(function (e) { return e.status === '待认证'; }).length;
    var nConf = D.IMPORTS.filter(function (b) { return b.conflict > 0 && (b.status === '待处理' || b.status === '校验中'); })
      .reduce(function (s, b) { return s + b.conflict; }, 0);
    var nFail = D.CALLS.filter(function (c) { return c.status === '失败' || c.status === '限流'; }).length;
    var nSub = D.PRODUCTS.filter(function (p) { return p.sub; }).length;
    var nSign = D.PARTNERS.filter(function (p) { return p.agreement === '未签署'; }).length;
    var nAg = D.AGENT_FLOW.filter(function (f) { return f.need; }).length;
    return { m03: nCert, m04: nConf, m07: nFail, m08: nSub, m09: nSign, m11: nAg };
  }
  window.REL_REFRESH_BADGES = function () {
    var b = badgeCounts();
    NAV.forEach(function (n) {
      var el = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"] .badge');
      var v = b[n.id];
      if (v) {
        if (el) el.textContent = v;
        else {
          var it = document.querySelector('#sidebar .nav-item[data-nav="' + n.id + '"]');
          if (it) it.insertAdjacentHTML('beforeend', '<span class="badge flash">' + v + '</span>');
        }
      } else if (el) el.remove();
    });
  };

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '#/m01').replace('#/', '');
    if (!window.REL_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.REL_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">匹配关系数据</div>';
    NAV.forEach(function (n) {
      var badge = b[n.id] ? '<span class="badge' + (n.id === 'm03' || n.id === 'm04' ? ' flash' : '') + '">' + b[n.id] + '</span>' : '';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 关系数据引擎运行中</span><span class="mono">REL-HUB v2.1.0</span></div>';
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
        var ents = D.ENTRIES.filter(function (e) { return (e.id + e.fromCode + e.toCode + e.type).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var prods = D.PRODUCTS.filter(function (p) { return (p.id + p.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var pts = D.PARTNERS.filter(function (p) { return (p.id + p.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (ents.length) {
          html += '<div class="sd-group">关系条目</div>';
          ents.forEach(function (e) {
            html += '<div class="sd-item" data-go="m03"><span class="mono">' + UI.esc(e.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(e.fromCode) + ' ↔ ' + UI.esc(e.toCode) + '</div><span class="sd-sub">' + e.type + '</span></div>';
          });
        }
        if (prods.length) {
          html += '<div class="sd-group">数据产品</div>';
          prods.forEach(function (p) {
            html += '<div class="sd-item" data-go="m08"><span class="mono">' + UI.esc(p.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(p.name) + '</div></div>';
          });
        }
        if (pts.length) {
          html += '<div class="sd-group">合作伙伴</div>';
          pts.forEach(function (p) {
            html += '<div class="sd-item" data-go="m09"><span class="mono">' + UI.esc(p.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(p.name) + '</div></div>';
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
    document.getElementById('btn-perm').addEventListener('click', function () { UI.toast('账号与权限由平台统一管控'); });
    document.getElementById('btn-audit').addEventListener('click', function () { location.hash = '#/m12'; });
    document.getElementById('btn-pref').addEventListener('click', function () { location.hash = '#/m12'; });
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
  window.REL_REFRESH_BADGES();
})();
