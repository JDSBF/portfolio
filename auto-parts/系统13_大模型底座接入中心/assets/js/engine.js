/* ============================================================
   成均AI · 大模型底座接入中心 — 实时数据引擎
   消耗数字跳动 / 路由日志滚动 / 延迟抖动 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__LLM__;

  var E = {
    subs: {},
    live: {
      totalTokens: 3428000000,   /* 累计 token 消耗，跳动 */
      todayCalls: 1284660,
      todayCost: 41.7,
      todayBase: 6
    },
    started: false
  };

  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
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

  var routeCounter = 60;
  var sec = 0;
  var nextRouteIn = 2;

  function spawnRoute() {
    routeCounter++;
    var b = D.BASES[Math.floor(Math.random() * 5)]; /* 排除维护中的 LLM-06 */
    var sc = D.SCENES[Math.floor(Math.random() * D.SCENES.length)];
    var ap = D.APPS[Math.floor(Math.random() * D.APPS.length)];
    var from = D.BASES[Math.floor(Math.random() * 5)];
    var reasons = ['自动路由', '延迟最优', '负载均衡', '成本最低', '降级保底'];
    var st = Math.random() < 0.86 ? '成功' : (Math.random() < 0.6 ? '降级' : '失败');
    var rt = {
      id: 'RT-' + (8800 + routeCounter), time: Date.now(), base: b.id, baseName: b.name,
      scene: sc.id, sceneName: sc.name, app: ap.id, from: from.id, to: b.id,
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      latency: st === '失败' ? '—' : (40 + Math.floor(Math.random() * 380)) + 'ms',
      status: st, fresh: true
    };
    D.ROUTES.unshift(rt);
    if (D.ROUTES.length > 90) D.ROUTES.length = 90;
    emit('route', rt);
  }

  function tick() {
    sec++;

    /* 每秒：token 消耗跳动 */
    var inc = 3800 + Math.floor(Math.random() * 4600);
    E.live.totalTokens += inc;
    E.live.todayCalls += 24 + Math.floor(Math.random() * 38);
    E.live.todayCost = +(E.live.todayCost + (Math.random() * 0.06)).toFixed(1);
    emit('consume');

    /* 每 2-3 秒：路由日志滚动 */
    nextRouteIn--;
    if (nextRouteIn <= 0) {
      spawnRoute();
      nextRouteIn = 2 + Math.floor(Math.random() * 2);
    }

    /* 每 4 秒：延迟抖动 */
    if (sec % 4 === 0) {
      D.BASES.forEach(function (b) {
        if (b.status === '维护') return;
        b.latencyP50 = Math.max(30, b.latencyP50 + Math.round((Math.random() - 0.5) * 18));
        b.latencyP95 = Math.max(80, b.latencyP95 + Math.round((Math.random() - 0.5) * 44));
        b.success = +Math.min(100, Math.max(96, b.success + (Math.random() - 0.5) * 0.4)).toFixed(1);
      });
      emit('perf');
    }
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.LLM_ENGINE = E;
})();
