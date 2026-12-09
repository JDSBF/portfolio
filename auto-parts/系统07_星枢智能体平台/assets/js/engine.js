/* ============================================================
   成均AI · 星枢智能体平台 — 实时数据引擎
   调用计数跳动 / 路由日志流滚动 / 成功率微动 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__STAR__;

  var E = {
    subs: {},
    live: { todayCalls: 51200, todayTokens: 39200, todayCost: 29.0, success: 97.6 },
    started: false
  };

  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
  E.off = function (ch, fn) {
    if (!E.subs[ch]) return;
    E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; });
  };
  E.clear = function () { E.subs = {}; };
  function emit(ch, p) {
    (E.subs[ch] || []).forEach(function (fn) { try { fn(p); } catch (e) {} });
  }

  var streamSeq = 0;
  function pushRoute() {
    var ag = D.AGENTS[Math.floor(Math.random() * D.AGENTS.length)];
    var route = D.ROUTES[Math.floor(Math.random() * D.ROUTES.length)];
    var status = Math.random() < 0.06 ? '失败' : (Math.random() < 0.1 ? '降级' : '成功');
    var entry = {
      time: Date.now(), route: route.id, agent: ag.name,
      msg: '命中 ' + route.name + ' · ' + ag.domain + ' → ' + ag.name,
      status: status
    };
    D.ROUTE_STREAM.unshift(entry);
    if (D.ROUTE_STREAM.length > 40) D.ROUTE_STREAM.length = 40;
    /* 同时沉淀到调用日志 */
    D.CALL_LOGS.unshift({
      id: 'CL-' + (9000 + (++streamSeq)), time: Date.now(), agent: ag.name, agentId: ag.id,
      route: route.id, latency: 150 + Math.floor(Math.random() * 320), tokens: 200 + Math.floor(Math.random() * 360),
      cost: +(0.6 + Math.random() * 1.4).toFixed(2), status: status, user: D.PEOPLE[Math.floor(Math.random() * 8)],
      level: ag.level, scene: ag.domain
    });
    if (D.CALL_LOGS.length > 120) D.CALL_LOGS.length = 120;
    emit('route', entry);
  }

  var sec = 0;
  function tick() {
    sec++;
    /* 调用计数跳动 */
    E.live.todayCalls += 3 + Math.floor(Math.random() * 9);
    E.live.todayTokens += Math.floor((3 + Math.random() * 9) * 260);
    E.live.todayCost = +(E.live.todayCost + 0.02 + Math.random() * 0.08).toFixed(2);
    E.live.success = +(Math.min(99.2, Math.max(95.8, E.live.success + (Math.random() - 0.5) * 0.08))).toFixed(1);
    emit('counts');

    /* 每 2 秒：路由日志流滚动 */
    if (sec % 2 === 0) pushRoute();

    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };
  E.pushRoute = pushRoute;

  window.STAR_ENGINE = E;
})();
