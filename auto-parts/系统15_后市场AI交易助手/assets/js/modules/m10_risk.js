/* 成均AI · 后市场 AI 交易助手 — M10 风险控制 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { lv: '全部' };
  var LVS = ['全部', '高', '中', '低'];

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function lvBadge(l) {
    var map = { '高': 'red', '中': 'amber', '低': 'green' };
    return '<span class="badge ' + (map[l] || 'gray') + '"><i class="dot"></i>' + l + '</span>';
  }

  function abnList() {
    return D.ABNORMALS.filter(function (a) { return st.lv === '全部' || a.level === st.lv; });
  }

  page('m10', function (root) {
    var abns = abnList();
    var html = '<div class="page-head"><div><div class="page-title">风险控制<span class="tag">RISK CONTROL</span></div>' +
      '<div class="page-desc">单据审核 · 异常询价监测 · 套利检测规则 · 审核联动客户信用与审计</div></div>' +
      '<div class="page-actions"><span class="badge red"><i class="dot"></i>' + D.REVIEWS.length + ' 条待审核</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.35fr 1fr">';

    /* 审核队列 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 单据审核队列 <span class="badge amber">' + D.REVIEWS.length + '</span></div>' +
      '<div style="max-height:430px;overflow-y:auto">';
    if (!D.REVIEWS.length) html += UI.empty('审核队列已清空');
    D.REVIEWS.forEach(function (r) {
      var cls = r.level === '高' ? 'high' : r.level === '中' ? 'mid' : 'low';
      html += '<div class="review-card ' + cls + '" style="margin-bottom:9px">' +
        '<div class="rv-head"><span class="badge ' + (r.level === '高' ? 'red' : r.level === '中' ? 'amber' : 'green') + '">' + r.type + '</span>' +
        lvBadge(r.level) + '<span class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(r.id) + '</span>' +
        '<span style="margin-left:auto;font-size:10.5px;color:var(--text3)">' + UI.relTime(r.time) + '</span></div>' +
        '<div style="font-size:12px">' + UI.esc(r.part) + ' · <span class="mono" style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.obj) + '</span></div>' +
        '<div style="display:flex;align-items:center;margin-top:7px"><span class="amt">' + UI.fmtMoney(r.amt) + '</span>' +
        '<span style="margin-left:8px;font-size:11px;color:var(--text3)">' + UI.esc(r.cust) + ' · 申请人 ' + UI.esc(r.applicant) + '</span>' +
        '<button class="btn sm primary" data-pass="' + r.id + '" style="margin-left:auto">' + UI.icon('check', 12) + ' 通过</button>' +
        '<button class="btn sm danger" data-rej="' + r.id + '">驳回</button></div></div>';
    });
    html += '</div></div>';

    /* 右侧：异常询价 + 套利规则 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 异常询价监测' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      LVS.map(function (l) { return '<button class="filter-chip ' + (st.lv === l ? 'on' : '') + '" data-lv="' + l + '" style="height:24px;font-size:10.5px">' + l + '</button>'; }).join('') + '</div></div>' +
      '<div style="max-height:210px;overflow-y:auto">';
    abns.forEach(function (a) {
      html += '<div class="issue-row" style="cursor:default">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(a.kind) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(a.obj) + ' · ' + UI.esc(a.cust) + ' · ' + UI.relTime(a.time) + '</div></div>' +
        lvBadge(a.level) + '<span class="badge ' + (a.status === '待处置' ? 'amber' : 'gray') + '">' + a.status + '</span></div>';
    });
    html += '</div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('link', 14) + ' 套利检测规则</div>' +
      '<div style="max-height:190px;overflow-y:auto">';
    D.RISK_RULES.forEach(function (r) {
      html += '<div class="issue-row" style="cursor:default">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(r.name) + (r.hit ? ' <span class="badge red">今日命中 ' + r.hit + '</span>' : '') + '</div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(r.desc) + '</div></div>' +
        '<span class="toggle ' + (r.enabled ? 'on' : '') + '" data-rr="' + r.id + '"></span></div>';
    });
    html += '</div></div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-pass]').forEach(function (b) {
      b.addEventListener('click', function () { doReview(b.getAttribute('data-pass'), true); });
    });
    root.querySelectorAll('[data-rej]').forEach(function (b) {
      b.addEventListener('click', function () { doReview(b.getAttribute('data-rej'), false); });
    });
    root.querySelectorAll('[data-lv]').forEach(function (c) {
      c.addEventListener('click', function () { st.lv = c.getAttribute('data-lv'); window.TX_MODS.m10.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-rr]').forEach(function (t) {
      t.addEventListener('click', function () {
        var r = D.RISK_RULES.filter(function (x) { return x.id === t.getAttribute('data-rr'); })[0];
        r.enabled = !r.enabled;
        window.TX_LOG('风控', (r.enabled ? '启用' : '停用') + '套利检测规则', r.id);
        UI.toast('规则 ' + r.name + ' 已' + (r.enabled ? '启用' : '停用'));
        window.TX_MODS.m10.render(document.getElementById('content'));
      });
    });
  });

  function doReview(id, pass) {
    var idx = -1;
    D.REVIEWS.forEach(function (r, i) { if (r.id === id) idx = i; });
    if (idx < 0) return;
    var r = D.REVIEWS[idx];
    D.REVIEWS.splice(idx, 1);
    /* 联动客户信用 */
    var cust = D.CUSTOMERS.filter(function (c) { return c.name === r.cust; })[0];
    if (cust) {
      if (pass) cust.credit = Math.min(100, cust.credit + 1);
      else cust.credit = Math.max(0, cust.credit - 2);
    }
    /* 通过 → 生成报价单 */
    if (pass) {
      var sku = D.SKUS.filter(function (x) { return x.part === r.part; })[0] || D.SKUS[0];
      D.QUOTES.unshift({
        id: 'QT-' + (7400 + Math.floor(Math.random() * 90)), inquiry: r.obj,
        cust: r.cust, part: r.part, sku: sku.id, qty: 1, price: Math.round(sku.price * 0.95), total: Math.round(sku.price * 0.95),
        supplier: D.SUPPLIERS[0].name, supplierId: D.SUPPLIERS[0].id, status: '待确认', time: Date.now(), owner: D.PEOPLE[0], orderId: null
      });
    }
    window.TX_LOG('风控', pass ? '审核通过单据' : '审核驳回单据', r.id + ' ' + r.type);
    window.TX_REFRESH_BADGES();
    UI.toast(r.id + ' 已' + (pass ? '通过' : '驳回') + (cust ? ' · 客户信用已更新' : ''), pass ? 'success' : 'warn');
    window.TX_MODS.m10.render(document.getElementById('content'));
  }
})();
