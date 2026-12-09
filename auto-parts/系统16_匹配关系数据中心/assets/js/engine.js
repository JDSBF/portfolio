/* ============================================================
   成均AI · 匹配关系数据中心 — 实时数据引擎
   今日新增跳动 / 调用日志滚动 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__REL__;

  var E = {
    subs: {},
    live: {
      todayNew: 26,
      todayCalls: 3560,
      callSeq: 10060
    },
    started: false
  };

  /* ---------- 发布订阅 ---------- */
  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
  E.off = function (ch, fn) {
    if (!E.subs[ch]) return;
    E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; });
  };
  E.clear = function () { E.subs = {}; };
  function emit(ch, payload) {
    (E.subs[ch] || []).forEach(function (fn) {
      try { fn(payload); } catch (e) { /* 局部刷新失败不影响引擎 */ }
    });
  }

  /* ---------- 生成新调用日志 ---------- */
  function spawnCall() {
    var apis = ['/rel/match', '/rel/equivalents', '/rel/components', '/rel/kit', '/rel/fit', '/rel/batch'];
    var methods = ['GET', 'GET', 'POST', 'GET', 'GET', 'POST'];
    var st = Math.random() < 0.06 ? '失败' : (Math.random() < 0.1 ? '限流' : '成功');
    E.live.callSeq++;
    var call = {
      id: 'CALL-' + E.live.callSeq,
      app: D.DOWNSTREAM_APPS[Math.floor(Math.random() * D.DOWNSTREAM_APPS.length)],
      api: apis[Math.floor(Math.random() * apis.length)],
      method: methods[Math.floor(Math.random() * methods.length)],
      status: st,
      latency: st === '成功' ? 18 + Math.floor(Math.random() * 60) : (st === '限流' ? 120 + Math.floor(Math.random() * 40) : 0),
      param: ['件号', 'VIN 平台码', '关系类型', '批次号', '目录 ID'][Math.floor(Math.random() * 5)],
      time: Date.now()
    };
    D.CALLS.unshift(call);
    if (D.CALLS.length > 220) D.CALLS.length = 220;
    E.live.todayCalls++;
    if (st === '成功' && Math.random() < 0.35) E.live.todayNew++;
    emit('calls', call);
  }

  /* ---------- 主循环 ---------- */
  var sec = 0;
  function tick() {
    sec++;
    /* 每秒：今日新增随机跳动 */
    if (Math.random() < 0.34) E.live.todayNew++;
    E.live.todayCalls += (Math.random() < 0.5 ? 1 : 0);
    emit('tick');

    /* 每 2 秒：新调用日志滚动 */
    if (sec % 2 === 0) spawnCall();
    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.REL_ENGINE = E;
})();
