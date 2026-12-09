/* 成均AI · 零配件找件方案 — M07 渠道订单 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { kw: '', fs: '全部', ch: '全部', sort: 'time', page: 1 };
  var PER = 10;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m07', function (root) {
    var list = D.ORDERS.filter(function (o) {
      if (st.fs !== '全部' && o.status !== st.fs) return false;
      if (st.ch !== '全部' && o.channel !== st.ch) return false;
      var q = st.kw.trim().toLowerCase();
      if (q && o.id.toLowerCase().indexOf(q) < 0 && o.part.toLowerCase().indexOf(q) < 0 && o.oe.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (st.sort === 'amtDesc') list.sort(function (a, b) { return b.amt - a.amt; });
    else if (st.sort === 'amtAsc') list.sort(function (a, b) { return a.amt - b.amt; });
    else list.sort(function (a, b) { return b.time - a.time; });
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">渠道订单<span class="tag">CHANNEL ORDERS</span></div>' +
      '<div class="page-desc">平台订单 30 条 · 筛选 / 排序 / 回款登记 / 对账 · 状态流转</div></div></div>';

    html += '<div class="toolbar">' +
      '<input class="input" id="od-kw" style="max-width:240px" placeholder="搜索订单号 / 配件 / OE 码" value="' + UI.esc(st.kw) + '">' +
      '<select class="select" id="od-ch" style="width:150px"><option value="全部">全部渠道</option>' +
      D.CHANNELS.map(function (c) { return '<option value="' + c + '"' + (st.ch === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      '<span class="label" style="margin:0">状态：</span>' +
      ['全部', '待付款', '待发货', '已发货', '待回款', '对账中', '已回款'].map(function (s) {
        return '<button class="filter-chip ' + (st.fs === s ? 'on' : '') + '" data-fs="' + s + '" style="height:26px;font-size:10.5px">' + s + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<select class="select" id="od-sort" style="width:130px">' +
      '<option value="time"' + (st.sort === 'time' ? ' selected' : '') + '>按时间</option>' +
      '<option value="amtDesc"' + (st.sort === 'amtDesc' ? ' selected' : '') + '>金额降序</option>' +
      '<option value="amtAsc"' + (st.sort === 'amtAsc' ? ' selected' : '') + '>金额升序</option>' +
      '</select></div>';

    html += '<div class="card"><table class="tbl"><thead><tr><th>订单号</th><th>渠道</th><th>客户</th><th>配件</th><th>金额</th><th>状态</th><th>对账</th><th></th></tr></thead><tbody>';
    rows.forEach(function (o) {
      html += '<tr data-od="' + o.id + '"><td class="mono" style="color:var(--accent)">' + UI.esc(o.id) + '</td>' +
        '<td>' + UI.esc(o.channel) + '</td>' +
        '<td><div style="font-size:12px">' + UI.esc(o.custName) + '</div><div class="mono sub">' + UI.esc(o.cust) + '</div></td>' +
        '<td>' + UI.esc(o.part) + '<div class="mono sub">' + UI.esc(o.oe) + '</div></td>' +
        '<td class="num">' + UI.fmtMoney(o.amt) + '</td>' +
        '<td>' + window.FIND_BADGE(o.status) + '</td>' +
        '<td>' + window.FIND_BADGE(o.reconcile === '待对账' ? '待回款' : o.reconcile) + '</td>' +
        '<td style="text-align:right;white-space:nowrap">' + actionBtn(o) + '</td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 单</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelector('#od-kw').addEventListener('input', function () {
      st.kw = this.value; st.page = 1;
      window.FIND_MODS.m07.render(document.getElementById('content'));
    });
    root.querySelector('#od-ch').addEventListener('change', function () {
      st.ch = this.value; st.page = 1;
      window.FIND_MODS.m07.render(document.getElementById('content'));
    });
    root.querySelector('#od-sort').addEventListener('change', function () {
      st.sort = this.value; st.page = 1;
      window.FIND_MODS.m07.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.fs = c.getAttribute('data-fs'); st.page = 1;
        window.FIND_MODS.m07.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page = parseInt(b.getAttribute('data-pg'), 10);
        window.FIND_MODS.m07.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-od]').forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openDetail(r.getAttribute('data-od'));
      });
    });
    root.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        act(b.getAttribute('data-act'));
      });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        openDetail(b.getAttribute('data-detail'));
      });
    });
  });

  function actionBtn(o) {
    var label = null;
    if (o.status === '待付款') label = '标记付款';
    else if (o.status === '待发货') label = '发货';
    else if (o.status === '已发货') label = '登记回款';
    else if (o.status === '待回款') label = '登记回款';
    else if (o.status === '对账中') label = '完成对账';
    else if (o.status === '已回款' && o.reconcile === '待对账') label = '完成对账';
    var primary = label ? '<button class="btn sm primary" data-act="' + o.id + '">' + label + '</button> ' : '';
    return primary + '<button class="btn sm" data-detail="' + o.id + '">详情</button>';
  }

  function getOrder(id) {
    return D.ORDERS.filter(function (o) { return o.id === id; })[0];
  }

  function act(id) {
    var o = getOrder(id);
    if (!o) return;
    if (o.status === '待付款') { o.status = '待发货'; window.FIND_LOG('渠道', '标记订单付款', o.id); }
    else if (o.status === '待发货') { o.status = '已发货'; window.FIND_LOG('渠道', '订单发货', o.id); }
    else if (o.status === '已发货') { o.status = '待回款'; window.FIND_LOG('渠道', '渠道订单回款登记', o.id); }
    else if (o.status === '待回款') { o.status = '已回款'; o.reconcile = '待对账'; window.FIND_LOG('渠道', '渠道订单回款登记', o.id); }
    else if (o.status === '对账中') { o.status = '已回款'; o.reconcile = '已对账'; window.FIND_LOG('渠道', '对账完成', o.id); }
    else if (o.status === '已回款' && o.reconcile === '待对账') { o.reconcile = '已对账'; window.FIND_LOG('渠道', '对账完成', o.id); }
    UI.toast(o.id + ' 状态更新为 ' + o.status + (o.reconcile ? ' · ' + o.reconcile : ''));
    window.FIND_REFRESH_BADGES();
    window.FIND_MODS.m07.render(document.getElementById('content'));
  }

  function openDetail(id) {
    var o = getOrder(id);
    if (!o) return;
    var body = '<div class="kv"><div class="kk">订单号</div><div class="kv-v mono" style="color:var(--accent)">' + UI.esc(o.id) + '</div>' +
      '<div class="kk">渠道</div><div class="kv-v">' + UI.esc(o.channel) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(o.custName) + ' · ' + UI.esc(o.cust) + '</div>' +
      '<div class="kk">配件</div><div class="kv-v">' + UI.esc(o.part) + ' × ' + o.qty + '</div>' +
      '<div class="kk">OE 码</div><div class="kv-v mono">' + UI.esc(o.oe) + '</div>' +
      '<div class="kk">金额</div><div class="kv-v num">' + UI.fmtMoney(o.amt) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + window.FIND_BADGE(o.status) + '</div>' +
      '<div class="kk">对账</div><div class="kv-v">' + window.FIND_BADGE(o.reconcile === '待对账' ? '待回款' : o.reconcile) + '</div>' +
      '<div class="kk">关联找件</div><div class="kv-v mono">' + UI.esc(o.findId || '—') + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(o.owner) + '</div>' +
      '<div class="kk">下单时间</div><div class="kv-v">' + UI.relTime(o.time) + '</div></div>';
    var d = UI.drawer(o.id + ' · 订单详情', body,
      '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn primary" data-f="a">' + UI.icon('refresh', 14) + ' 推进状态</button>', 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="a"]').addEventListener('click', function () {
      UI.closeDrawer();
      act(id);
    });
  }
})();
