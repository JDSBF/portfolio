/* ============================================================
   成均AI · 后市场 AI 交易助手 — 实时数据引擎
   询价流滚动 / 今日计数跳动 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__TX__;

  var E = {
    subs: {},
    live: {
      todayInquiry: 86,
      todayDeal: 24,
      todayAcc: 96.8,
      avgQuoteTime: 46
    },
    started: false
  };

  /* ---------- 发布订阅 ---------- */
  E.on = function (ch, fn) {
    (E.subs[ch] = E.subs[ch] || []).push(fn);
  };
  E.off = function (ch, fn) {
    if (!E.subs[ch]) return;
    E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; });
  };
  E.clear = function () { E.subs = {}; };
  function emit(ch, payload) {
    (E.subs[ch] || []).forEach(function (fn) {
      try { fn(payload); } catch (e) { /* 局部更新失败不影响引擎 */ }
    });
  }

  /* ---------- 实时新询价生成 ---------- */
  var rtCounter = 0;
  function spawnInquiry() {
    var sku = D.SKUS[Math.floor(Math.random() * D.SKUS.length)];
    var cust = D.CUSTOMERS[Math.floor(Math.random() * D.CUSTOMERS.length)];
    rtCounter++;
    var qty = 1 + Math.floor(Math.random() * 8);
    var target = Math.round(sku.price * 0.94);
    var iq = {
      id: 'RT-' + (6100 + rtCounter),
      custId: cust.id, cust: cust.name, part: sku.name, sku: sku.id, oe: sku.oe,
      qty: qty, target: target, budget: target * qty,
      status: '待处理', priority: Math.random() < 0.35 ? '高' : '中',
      time: Date.now(), owner: '待分配', note: '实时流入',
      quoteId: null, orderId: null
    };
    D.INQUIRIES.unshift(iq);
    if (D.INQUIRIES.length > 220) D.INQUIRIES.length = 220;
    D.AUDITS.unshift({ time: Date.now(), who: '系统', mod: '询价', act: '实时流入新询价', obj: iq.id });
    E.live.todayInquiry++;
    emit('inquiry', iq);
    if (window.TX_REFRESH_BADGES) window.TX_REFRESH_BADGES();
  }

  /* ---------- 主循环 ---------- */
  var sec = 0;
  var nextInq = 7;
  function tick() {
    sec++;
    /* 今日询价计数跳动：每 3 秒 +1 */
    if (sec % 3 === 0) E.live.todayInquiry++;
    /* 今日成交计数跳动：每 11 秒 +1 */
    if (sec % 11 === 0) E.live.todayDeal++;
    emit('counts');

    /* 新询价流：6-10 秒随机 */
    nextInq--;
    if (nextInq <= 0) {
      spawnInquiry();
      nextInq = 6 + Math.floor(Math.random() * 5);
    }

    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };
  E.spawnInquiry = spawnInquiry;

  window.TX_ENGINE = E;
})();
