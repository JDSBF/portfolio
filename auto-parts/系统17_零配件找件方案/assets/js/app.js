/* ============================================================
   成均AI · 零配件找件方案 — 应用壳：路由 / 导航 / 通知 / 审计
   （平台统一认证）
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;
  var E = window.FIND_ENGINE;

  var NAV = [
    { id: 'm01', label: '方案总览', icon: 'dash' },
    { id: 'm02', label: '找件工具', icon: 'search' },
    { id: 'm03', label: 'VIN 解析', icon: 'scan' },
    { id: 'm04', label: 'OE 库', icon: 'boxes' },
    { id: 'm05', label: '适配数据', icon: 'edit' },
    { id: 'm06', label: '客户运营', icon: 'car' },
    { id: 'm07', label: '渠道订单', icon: 'graph' },
    { id: 'm08', label: '数据服务', icon: 'link' },
    { id: 'm09', label: '培训与支持', icon: 'info' },
    { id: 'm10', label: '营销工具', icon: 'filter' },
    { id: 'm11', label: '智能体协同', icon: 'bot' },
    { id: 'm12', label: '数据与洞察', icon: 'globe' }
  ];

  var current = 'm01';
  var logSeq = 1000;

  /* ---------- 状态徽标 ---------- */
  window.FIND_BADGE = function (s) {
    var map = {
      '在服': 'green', '试用': 'blue', '到期': 'amber', '停用': 'gray',
      '待付款': 'amber', '待发货': 'blue', '已发货': 'blue', '待回款': 'amber', '对账中': 'violet', '已回款': 'green',
      '待处理': 'amber', '处理中': 'blue', '已解决': 'green', '已关闭': 'gray',
      '生效': 'green', '校验中': 'blue', '冲突': 'red',
      '开启': 'green', '关闭': 'gray', '已发布': 'green', '草稿': 'amber', '启用': 'green',
      '运行中': 'green', '已暂停': 'amber', '已对账': 'green',
      '待询价': 'gray', '询价中': 'blue', '已报价': 'amber', '已下单': 'violet', '已完成': 'green',
      '适配': 'green', '待校验': 'amber', '不适用': 'gray'
    };
    var c = map[s] || 'gray';
    return '<span class="badge ' + c + '"><i class="dot"></i>' + UI.esc(s) + '</span>';
  };

  /* ---------- 车型查找 ---------- */
  window.FIND_VEH = function (code) {
    for (var i = 0; i < D.VEHICLES.length; i++) if (D.VEHICLES[i].code === code) return D.VEHICLES[i];
    return null;
  };

  /* ---------- 询价联动无m02/m01 → 生成渠道订单 m07） ---------- */
  window.FIND_QUOTE = function (oe) {
    var cust = D.CUSTOMERS[0];
    var o = {
      id: 'OD-' + String(81000 + D.ORDERS.length + 1), channel: 'CP 商城',
      cust: cust.id, custName: cust.name, part: oe.name, oe: oe.oe, cat: oe.cat,
      qty: 1, amt: oe.price, status: '待付款', findId: null,
      time: Date.now(), owner: D.PEOPLE[0], reconcile: '待对账'
    };
    D.ORDERS.unshift(o);
    window.FIND_LOG('找件', '创建询价订单', o.id);
    window.FIND_REFRESH_BADGES();
    return o;
  };

  /* ---------- 审计写入 ---------- */
  window.FIND_LOG = function (mod, act, obj) {
    logSeq++;
    D.AUDITS.unshift({ id: 'LOG-' + logSeq, time: Date.now(), who: D.PEOPLE[0], mod: mod, act: act, obj: obj });
  };

  /* ---------- 角标 ---------- */
  function badgeCounts() {
    var now = Date.now();
    var cM05 = D.ADAPTER_RULES.filter(function (r) { return r.status === '冲突'; }).length;
    var cM06 = D.CUSTOMERS.filter(function (c) { return c.sub === '到期' || (c.sub === '试用' && c.exp - now < 15 * 86400e3); }).length;
    var cM07 = D.ORDERS.filter(function (o) { return o.status === '待回款' || o.status === '对账中'; }).length;
    var cM09 = D.TICKETS.filter(function (t) { return t.status === '待处理'; }).length;
    var cM11 = D.AGENT_REVIEW.length;
    return { m05: cM05, m06: cM06, m07: cM07, m09: cM09, m11: cM11 };
  }
  window.FIND_REFRESH_BADGES = function () {
    var b = badgeCounts();
    var map = { m05: b.m05, m06: b.m06, m07: b.m07, m09: b.m09, m11: b.m11 };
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
    if (!window.FIND_MODS[h]) h = 'm01';
    current = h;
    E.clear();
    renderSidebar();
    window.FIND_MODS[h].render(document.getElementById('content'));
    window.FIND_REFRESH_BADGES();
  }

  function renderSidebar() {
    var nav = document.getElementById('sidebar');
    var b = badgeCounts();
    var html = '<div class="nav-group-title">零配件找件方案</div>';
    NAV.forEach(function (n) {
      var badge = '';
      if (n.id === 'm05' && b.m05) badge = '<span class="badge">' + b.m05 + '</span>';
      if (n.id === 'm06' && b.m06) badge = '<span class="badge">' + b.m06 + '</span>';
      if (n.id === 'm07' && b.m07) badge = '<span class="badge">' + b.m07 + '</span>';
      if (n.id === 'm09' && b.m09) badge = '<span class="badge">' + b.m09 + '</span>';
      if (n.id === 'm11' && b.m11) badge = '<span class="badge">' + b.m11 + '</span>';
      html += '<div class="nav-item' + (current === n.id ? ' active' : '') + '" data-nav="' + n.id + '">' +
        UI.icon(n.icon, 16) + '<span>' + n.label + '</span>' + badge + '</div>';
    });
    html += '<div class="side-foot"><span><i class="led"></i> 找件引擎运行中</span><span class="mono">FIND-SaaS v3.0.2</span></div>';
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
        var fjs = D.FIND_RECORDS.filter(function (f) { return (f.id + f.part + f.oe).toUpperCase().indexOf(q) >= 0; }).slice(0, 4);
        var oes = D.OE_LIBRARY.filter(function (o) { return (o.oe + o.name).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var ods = D.ORDERS.filter(function (o) { return (o.id + o.part).toUpperCase().indexOf(q) >= 0; }).slice(0, 3);
        var html = '';
        if (fjs.length) {
          html += '<div class="sd-group">找件记录</div>';
          fjs.forEach(function (f) {
            html += '<div class="sd-item" data-go="m02"><span class="mono">' + UI.esc(f.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(f.part) + '</div><span class="sd-sub">' + f.status + '</span></div>';
          });
        }
        if (oes.length) {
          html += '<div class="sd-group">OE 码</div>';
          oes.forEach(function (o) {
            html += '<div class="sd-item" data-go="m04"><span class="mono">' + UI.esc(o.oe) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(o.name) + '</div></div>';
          });
        }
        if (ods.length) {
          html += '<div class="sd-group">渠道订单</div>';
          ods.forEach(function (o) {
            html += '<div class="sd-item" data-go="m07"><span class="mono">' + UI.esc(o.id) + '</span><div class="sd-sub" style="flex:1">' + UI.esc(o.part) + '</div><span class="sd-sub">' + o.status + '</span></div>';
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
    document.querySelectorAll('#user-menu [data-um]').forEach(function (el) {
      el.addEventListener('click', function () {
        var k = el.getAttribute('data-um');
        document.getElementById('user-menu').style.display = 'none';
        if (k === 'audit') location.hash = '#/m12';
        else if (k === 'perm') UI.toast('账号与权限：当前账号为运营主管，拥有全部业务权限');
        else UI.toast('系统偏好：主题已锁定为现代蓝 SaaS 风格');
      });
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
})();
