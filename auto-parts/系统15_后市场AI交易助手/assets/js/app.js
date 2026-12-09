/* ============================================================
   成均AI · 后市场 AI 交易助手 — 应用壳：路由 / 导航 / 通知 / 审计 / 角标
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;
  var E = window.TX_ENGINE;

  var NAV = [
    { id: 'm01', label: '交易总览', icon: 'dash' },
    { id: 'm02', label: '配件识别', icon: 'scan' },
    { id: 'm03', label: '智能询价', icon: 'send' },
    { id: 'm04', label: '报价单', icon: 'edit' },
    { id: 'm05', label: '知识问答', icon: 'bot' },
    { id: 'm06', label: '订单管理', icon: 'check' },
    { id: 'm07', label: '客户管理', icon: 'car' },
    { id: 'm08', label: '库存联动', icon: 'boxes' },
    { id: 'm09', label: '价格策略', icon: 'graph' },
    { id: 'm10', label: '风险控制', icon: 'shield' },
    { id: 'm11', label: '智能体协同', icon: 'ai' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';

  /* ---------- 审计写入 ---------- */
  window.TX_LOG = function (mod, act, obj) {
    D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var nInq = D.INQUIRIES.filter(function (i) { return i.status === '待处理'; }).length;
    var nQuote = D.QUOTES.filter(function (q) { return q.status === '待确认'; }).length;
    var nOrder = D.ORDERS.filter(function (o) { return o.status === '运输中'; }).length;
    var nStock = D.SKUS.filter(function (s) { return s.stock < s.min; }).length;
    var nReview = D.REVIEWS.length;
    var nAgent = D.AGENT_REVIEW.length;
    return { m03: nInq, m04: nQuote, m06: nOrder, m08: nStock, m10: nReview, m11: nAgent };
  }
  window.TX_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m03: b.m03, m04: b.m04, m06: b.m06, m08: b.m08, m10: b.m10, m11: b.m11 };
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
    if (!window.TX_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.TX_MODS[h].render(document.getElementById('content'));
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">后市场交易</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm03' && b.m03) badge = '<span class="badge">' + b.m03 + '</span>';
      if (n.id === 'm04' && b.m04) badge = '<span class="badge">' + b.m04 + '</span>';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge">' + b.m06 + '</span>';
      if (n.id === 'm08' && b.m08) badge = '<span class="badge">' + b.m08 + '</span>';
      if (n.id === 'm10' && b.m10) badge = '<span class="badge">' + b.m10 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 实时数据引擎运行中</span><span class="mono">AM-TRADE v1.3.0</span></div>';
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
        var iqs = D.INQUIRIES.filter(function (i) { return (i.id + i.part + i.oe + i.cust).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var qts = D.QUOTES.filter(function (x) { return (x.id + x.part + x.supplier).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var ods = D.ORDERS.filter(function (o) { return (o.id + o.part + o.cust).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var sks = D.SKUS.filter(function (s) { return (s.id + s.name + s.oe).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (iqs.length) {
          html += '<div class="sd-group">询价</div>';
          iqs.forEach(function (e) {
            html += '<div class="sd-item" data-go="m03"><span class="mono">' + UI.esc(e.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(e.part) + '</div><span class="sd-sub">' + e.status + '</span></div>';
          });
        }
        if (qts.length) {
          html += '<div class="sd-group">报价单</div>';
          qts.forEach(function (x) {
            html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(x.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(x.part) + '</div></div>';
          });
        }
        if (ods.length) {
          html += '<div class="sd-group">订单</div>';
          ods.forEach(function (o) {
            html += '<div class="sd-item" data-go="m06"><span class="mono">' + UI.esc(o.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(o.part) + '</div></div>';
          });
        }
        if (sks.length) {
          html += '<div class="sd-group">SKU</div>';
          sks.forEach(function (s) {
            html += '<div class="sd-item" data-go="m08"><span class="mono">' + UI.esc(s.oe) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(s.name) + '</div></div>';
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
    document.getElementById('btn-audit').addEventListener('click', function () {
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
  window.TX_REFRESH_BADGES();
})();
