/* 成均AI · 后市场 AI 交易助手 — M04 报价单 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { filter: '全部', kw: '', page: 1, sortKey: 'time', sortDesc: true };
  var PER = 8;
  var FILTERS = ['全部', '待确认', '已发出', '成交', '关闭'];

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function qBadge(s) {
    var map = { '待确认': 'amber', '已发出': 'blue', '成交': 'green', '关闭': 'gray' };
    return '<span class="badge ' + (map[s] || 'gray') + '"><i class="dot"></i>' + s + '</span>';
  }

  function filtered() {
    var list = D.QUOTES.filter(function (q) {
      if (st.filter !== '全部' && q.status !== st.filter) return false;
      if (st.kw) {
        var hay = (q.id + q.part + q.supplier + q.cust + q.sku).toUpperCase();
        if (hay.indexOf(st.kw.toUpperCase()) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      var va = a[st.sortKey], vb = b[st.sortKey];
      if (va === vb) return 0;
      return (va < vb ? -1 : 1) * (st.sortDesc ? 1 : -1);
    });
    return list;
  }

  page('m04', function (root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">报价单<span class="tag">QUOTATION</span></div>' +
      '<div class="page-desc">报价单状态流转 · 确认成交自动生成订单 · 详情抽屉 · 导出对账</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-export="1">' + UI.icon('down', 14) + ' 导出 CSV</button></div></div>';

    html += '<div class="toolbar">' +
      FILTERS.map(function (f) {
        return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + f + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<input class="input" id="q-search" placeholder="搜索报价单号 / 配件 / 供应站…" value="' + UI.esc(st.kw) + '" style="width:240px"></div>';

    html += '<div class="card"><table class="tbl"><thead><tr>' +
      '<th>报价单号</th><th>配件</th><th>客户</th><th class="sortable" data-sort="supplier">供应站</th>' +
      '<th class="sortable" data-sort="total">金额</th><th>状态</th><th>时间</th><th>操作</th></tr></thead><tbody>';
    if (!rows.length) html += '<tr><td colspan="8">' + UI.empty('无匹配报价单') + '</td></tr>';
    rows.forEach(function (q) {
      html += '<tr data-q="' + q.id + '"><td class="mono">' + UI.esc(q.id) + '</td>' +
        '<td>' + UI.esc(q.part) + '<div class="sub">' + UI.esc(q.sku) + ' × ' + q.qty + '</div></td>' +
        '<td>' + UI.esc(q.cust) + '</td><td>' + UI.esc(q.supplier) + '</td>' +
        '<td><span class="amt">' + UI.fmtMoney(q.total) + '</span><div class="sub">¥' + UI.fmtNum(q.price) + '/件</div></td>' +
        '<td>' + qBadge(q.status) + '</td><td class="sub">' + UI.relTime(q.time) + '</td>' +
        '<td>' + flowBtns(q) + '</td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 张</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); st.page = 1; window.TX_MODS.m04.render(document.getElementById('content')); });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('报价单_' + Date.now() + '.csv', ['报价单号', '配件', 'SKU', '数量', '供应站', '单价', '金额', '状态'],
        list.map(function (q) { return [q.id, q.part, q.sku, q.qty, q.supplier, q.price, q.total, q.status]; }));
      window.TX_LOG('报价', '导出报价 CSV', list.length + ' 张');
      UI.toast('已导出 ' + list.length + ' 张报价单');
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.TX_MODS.m04.render(document.getElementById('content')); });
    });
    root.querySelector('#q-search').addEventListener('input', function () { st.kw = this.value; st.page = 1; });
    root.querySelector('#q-search').addEventListener('keydown', function (e) { if (e.key === 'Enter') window.TX_MODS.m04.render(document.getElementById('content')); });
    root.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (st.sortKey === k) st.sortDesc = !st.sortDesc; else { st.sortKey = k; st.sortDesc = true; }
        window.TX_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-q]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (e.target.closest('button')) return; openDetail(tr.getAttribute('data-q')); });
    });
    root.querySelectorAll('[data-flow]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        doFlow(b.getAttribute('data-q'), b.getAttribute('data-flow'));
      });
    });
  });

  function flowBtns(q) {
    if (q.status === '待确认') return '<button class="btn sm primary" data-q="' + q.id + '" data-flow="send">发出报价</button>';
    if (q.status === '已发出') return '<button class="btn sm primary" data-q="' + q.id + '" data-flow="deal">确认成交</button> <button class="btn sm danger" data-q="' + q.id + '" data-flow="close">关闭</button>';
    return '<span class="sub" style="color:var(--text3)">—</span>';
  }

  function doFlow(id, act) {
    var q = D.QUOTES.filter(function (x) { return x.id === id; })[0];
    if (!q) return;
    if (act === 'send') {
      q.status = '已发出';
      window.TX_LOG('报价', '发出报价单', q.id);
      UI.toast(q.id + ' 已发出');
    } else if (act === 'deal') {
      q.status = '成交';
      var od = {
        id: 'OD-' + (9300 + Math.floor(Math.random() * 90)), quote: q.id,
        cust: q.cust, custId: D.CUSTOMERS[0].id, part: q.part, sku: q.sku, qty: q.qty,
        amt: q.total, price: q.price, status: '待付款', time: Date.now(), owner: D.PEOPLE[0],
        logistics: [{ k: '下单', at: Date.now(), by: D.PEOPLE[0] }], aftersale: null
      };
      D.ORDERS.unshift(od);
      q.orderId = od.id;
      window.TX_LOG('报价', '报价单成交生成订单', q.id + ' → ' + od.id);
      UI.toast('已成交，订单 ' + od.id + ' 已生成');
    } else if (act === 'close') {
      q.status = '关闭';
      window.TX_LOG('报价', '关闭报价单', q.id);
      UI.toast(q.id + ' 已关闭', 'warn');
    }
    window.TX_REFRESH_BADGES();
    window.TX_MODS.m04.render(document.getElementById('content'));
  }

  function openDetail(id) {
    var q = D.QUOTES.filter(function (x) { return x.id === id; })[0];
    if (!q) return;
    var body = '<div class="sec-title" style="margin-top:0">报价单信息</div>' +
      '<div class="kv"><div class="kk">报价单号</div><div class="kv-v mono">' + UI.esc(q.id) + '</div>' +
      '<div class="kk">关联询价</div><div class="kv-v mono">' + UI.esc(q.inquiry) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(q.cust) + '</div>' +
      '<div class="kk">配件 / SKU</div><div class="kv-v">' + UI.esc(q.part) + ' · ' + UI.esc(q.sku) + '</div>' +
      '<div class="kk">供应站</div><div class="kv-v">' + UI.esc(q.supplier) + '</div>' +
      '<div class="kk">数量 / 单价</div><div class="kv-v num">' + q.qty + ' 件 × ' + UI.fmtMoney(q.price) + '</div>' +
      '<div class="kk">报价金额</div><div class="kv-v"><span class="amt big">' + UI.fmtMoney(q.total) + '</span></div>' +
      '<div class="kk">状态</div><div class="kv-v">' + qBadge(q.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(q.owner) + ' · ' + UI.relTime(q.time) + '</div></div>';
    if (q.orderId) {
      body += '<div class="sec-title">关联订单</div><div class="kv"><div class="kk">订单号</div><div class="kv-v mono" style="color:var(--accent)">' + UI.esc(q.orderId) + '</div></div>';
    }
    var foot = '<button class="btn" data-f="c">关闭</button>';
    if (q.status === '待确认') foot = '<button class="btn primary" data-f="send">发出报价</button>' + foot;
    if (q.status === '已发出') foot = '<button class="btn primary" data-f="deal">确认成交</button><button class="btn danger" data-f="close">关闭</button>' + foot;
    UI.drawer('报价单详情 · ' + q.id, body, foot, 520);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="send"]') && d.querySelector('[data-f="send"]').addEventListener('click', function () { UI.closeDrawer(); doFlow(q.id, 'send'); });
    d.querySelector('[data-f="deal"]') && d.querySelector('[data-f="deal"]').addEventListener('click', function () { UI.closeDrawer(); doFlow(q.id, 'deal'); });
    d.querySelector('[data-f="close"]') && d.querySelector('[data-f="close"]').addEventListener('click', function () { UI.closeDrawer(); doFlow(q.id, 'close'); });
  }
})();
