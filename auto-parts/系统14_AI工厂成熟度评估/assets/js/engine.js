/* ============================================================
   成均AI · AI 工厂成熟度评估 — 实时数据引擎
   评估动态流滚动 / 评分跳动 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__MAT__;

  var E = {
    subs: {},
    live: {
      totalAssessed: 34,
      avgScore: 74.2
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

  var sec = 0;
  var nextFeedIn = 3;

  function spawnFeed() {
    var f = D.FACTORIES[Math.floor(Math.random() * D.FACTORIES.length)];
    var msgs = ['六维评分已更新', '评级重新核定', '雷达图生成', '行动计划自动生成'];
    var fd = {
      time: Date.now(), factory: f.name,
      msg: msgs[Math.floor(Math.random() * msgs.length)],
      score: f.score + (Math.floor(Math.random() * 5) - 2),
      level: f.level, fresh: true
    };
    D.MAT_FEED.unshift(fd);
    if (D.MAT_FEED.length > 40) D.MAT_FEED.length = 40;
    emit('feed', fd);
  }

  function tick() {
    sec++;
    E.live.totalAssessed += (sec % 5 === 0 ? 1 : 0);
    E.live.avgScore = +(E.live.avgScore + (Math.random() - 0.5) * 0.3).toFixed(1);
    emit('tick');

    nextFeedIn--;
    if (nextFeedIn <= 0) { spawnFeed(); nextFeedIn = 3 + Math.floor(Math.random() * 2); }
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.MAT_ENGINE = E;
})();
