/* 成均AI · 后市场 AI 交易助手 — M06 订单管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { filter: '全部', kw: '', page: 1, sortKey: 'time', sortDesc: true };
  var PER = 8;
  var FILTERS = ['全部', '待付款', '备货中', '待发货', '运输中', '已签收', '售后中', '已完成'];

  var ORD_SEQ = ['待付款', '备货中', '待发货', '运输中', '已签收', '已完成'];
  var NEXT_ACT = { '待付款': ['付款', '备货中', '出库'], '备货中': ['出库', '待发货', '发运'], '待发货': ['发运', '运输中', '签收'], '运输中': ['签收', '已签收', '完成'], '已签收': ['完成', '已完成', '关闭'] };

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function oBadge(s) {
    var map = { '待付款': 'amber', '备货中': 'blue', '待发货': 'violet', '运输中': 'blue', '已签收': 'green', '售后中': 'amber', '已完成': 'green', '已关闭': 'gray' };
    return '<span class="badge ' + (map[s] || 'gray') + '"><i class="dot"></i>' + s + '</span>';
  }

  function filtered() {
    var list = D.ORDERS.filter(function (o) {
      if (st.filter !== '全部' && o.status !== st.filter) return false;
      if (st.kw) {
        if ((o.id + o.part + o.cust + o.sku).toUpperCase().indexOf(st.kw.toUpperCase()) < 0) return false;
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

  page('m06', function (root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">订单管理<span class="tag">ORDER</span></div>' +
      '<div class="page-desc">订单状态流转 · 物流推进 · 售后申请 · 详情抽屉</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + D.ORDERS.filter(function (o) { return o.status === '运输中'; }).length + ' 单在途</span></div></div>';

    html += '<div class="toolbar">' +
      FILTERS.map(function (f) {
        return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '" style="height:26px;font-size:10.5px">' + f + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<input class="input" id="o-search" placeholder="搜索订单号 / 配件 / 客户…" value="' + UI.esc(st.kw) + '" style="width:230px"></div>';

    html += '<div class="card"><table class="tbl"><thead><tr>' +
      '<th>订单号</th><th>配件</th><th>客户</th><th class="sortable" data-sort="amt">金额</th>' +
      '<th>状态</th><th class="sortable" data-sort="time">时间</th><th>操作</th></tr></thead><tbody>';
    if (!rows.length) html += '<tr><td colspan="7">' + UI.empty('无匹配订单') + '</td></tr>';
    rows.forEach(function (o) {
      html += '<tr data-o="' + o.id + '"><td class="mono">' + UI.esc(o.id) + '</td>' +
        '<td>' + UI.esc(o.part) + '<div class="sub">' + UI.esc(o.sku) + ' × ' + o.qty + '</div></td>' +
        '<td>' + UI.esc(o.cust) + '</td>' +
        '<td><span class="amt">' + UI.fmtMoney(o.amt) + '</span></td>' +
        '<td>' + oBadge(o.status) + '</td><td class="sub">' + UI.relTime(o.time) + '</td>' +
        '<td><button class="btn sm" data-detail="' + o.id + '">详情</button></td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 单</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); st.page = 1; window.TX_MODS.m06.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (st.sortKey === k) st.sortDesc = !st.sortDesc; else { st.sortKey = k; st.sortDesc = true; }
        window.TX_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelector('#o-search').addEventListener('input', function () { st.kw = this.value; st.page = 1; });
    root.querySelector('#o-search').addEventListener('keydown', function (e) { if (e.key === 'Enter') window.TX_MODS.m06.render(document.getElementById('content')); });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.TX_MODS.m06.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-o]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (e.target.closest('button')) return; openDetail(tr.getAttribute('data-o')); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-detail')); });
    });
  });

  function openDetail(id) {
    var o = D.ORDERS.filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    var body = '<div class="sec-title" style="margin-top:0">订单信息</div>' +
      '<div class="kv"><div class="kk">订单号</div><div class="kv-v mono">' + UI.esc(o.id) + '</div>' +
      '<div class="kk">关联报价</div><div class="kv-v mono">' + UI.esc(o.quote) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(o.cust) + '</div>' +
      '<div class="kk">配件 / SKU</div><div class="kv-v">' + UI.esc(o.part) + ' · ' + UI.esc(o.sku) + '</div>' +
      '<div class="kk">数量 / 单价</div><div class="kv-v num">' + o.qty + ' 件 × ' + UI.fmtMoney(o.price) + '</div>' +
      '<div class="kk">订单金额</div><div class="kv-v"><span class="amt big">' + UI.fmtMoney(o.amt) + '</span></div>' +
      '<div class="kk">状态</div><div class="kv-v">' + oBadge(o.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(o.owner) + '</div></div>';

    body += '<div class="sec-title">物流轨迹</div>';
    o.logistics.forEach(function (l) {
      body += '<div class="act-item"><span class="tm">' + UI.relTime(l.at) + '</span><span class="who">' + UI.esc(l.by) + '</span><span>' + UI.esc(l.k) + '</span></div>';
    });

    if (o.aftersale) {
      body += '<div class="sec-title">售后记录</div><div class="kv"><div class="kk">原因</div><div class="kv-v">' + UI.esc(o.aftersale.reason) + '</div><div class="kk">状态</div><div class="kv-v">' + oBadge(o.aftersale.status) + '</div></div>';
    }

    var foot = '<button class="btn" data-f="c">关闭</button>';
    var nxt = NEXT_ACT[o.status];
    if (nxt) foot = '<button class="btn primary" data-f="next">' + nxt[0] + ' · ' + nxt[1] + '</button>' + foot;
    if (o.status !== '售后中' && o.status !== '已关闭' && o.status !== '已完成') foot = '<button class="btn danger" data-f="afs">发起售后</button>' + foot;
    UI.drawer('订单详情 · ' + o.id, body, foot, 540);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="next"]') && d.querySelector('[data-f="next"]').addEventListener('click', function () {
      var n = NEXT_ACT[o.status];
      o.status = n[1];
      o.logistics.push({ k: n[2], at: Date.now(), by: D.PEOPLE[0] });
      window.TX_LOG('订单', '推进物流状态', o.id + ' → ' + n[1]);
      UI.closeDrawer();
      UI.toast(o.id + ' 已推进至 ' + n[1]);
      window.TX_REFRESH_BADGES();
      window.TX_MODS.m06.render(document.getElementById('content'));
    });
    d.querySelector('[data-f="afs"]') && d.querySelector('[data-f="afs"]').addEventListener('click', function () {
      UI.closeDrawer();
      openAftersale(o);
    });
  }

  function openAftersale(o) {
    UI.modal('发起售后 · ' + o.id,
      '<div class="form-row"><div class="label">售后原因</div>' +
      '<select class="select" id="afs-reason"><option>物流外包装破损</option><option>配件质量问题</option><option>错发漏发</option><option>客户取消</option></select></div>' +
      '<div class="form-row"><div class="label">备注</div><textarea class="input" id="afs-note" rows="2" placeholder="补充说明（选填）"></textarea></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 确认发起</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var reason = document.getElementById('afs-reason').value;
      o.status = '售后中';
      o.aftersale = { reason: reason, status: '处理中', time: Date.now() };
      window.TX_LOG('订单', '发起售后申请', o.id + ' ' + reason);
      UI.closeModal();
      UI.toast('售后已发起，进入处理中');
      window.TX_REFRESH_BADGES();
      window.TX_MODS.m06.render(document.getElementById('content'));
    });
  }
})();
