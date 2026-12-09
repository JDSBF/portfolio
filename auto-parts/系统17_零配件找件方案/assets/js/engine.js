/* ============================================================
   成均AI · 零配件找件方案 — 实时数据引擎
   今日找件量 / 解析量 / 询价量秒级跳动 · 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__FIND__;

  var E = {
    subs: {},
    live: {
      todayFind: 128,
      todayParse: 42,
      todayQuote: 21,
      todayMismatch: 4.2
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

  /* ---------- 主循环 ---------- */
  var sec = 0;
  function tick() {
    sec++;

    /* 每秒：今日找件量随机 +1 */
    if (Math.random() < 0.35) E.live.todayFind++;

    /* 每 3 秒：解析量 / 询价量 / 不匹配率微动 */
    if (sec % 3 === 0) {
      if (Math.random() < 0.5) E.live.todayParse++;
      if (Math.random() < 0.4) E.live.todayQuote++;
      E.live.todayMismatch = +Math.max(2.5, E.live.todayMismatch + (Math.random() - 0.5) * 0.15).toFixed(1);
    }

    emit('sec');
    emit('counts');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.FIND_ENGINE = E;
})();
