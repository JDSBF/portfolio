/* ============================================================
   成均AI · 垂域大模型工作台 — 实时数据引擎
   调用量 / token 消耗 / 成本 / 场景调用流 / 知识库命中率
   ============================================================ */
(function () {
  'use strict';
  var D = window.__VLW__;

  var E = {
    subs: {},
    live: {
      todayCalls: 6044,
      todayTokens: 312400,
      todayCost: 29.6,
      hitRate: 94.6,
      sceneIdx: 0,
      agentIdx: 0
    },
    started: false
  };

  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
  E.off = function (ch, fn) { if (!E.subs[ch]) return; E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; }); };
  E.clear = function () { E.subs = {}; };
  function emit(ch, payload) {
    (E.subs[ch] || []).forEach(function (fn) { try { fn(payload); } catch (e) {} });
  }

  var sec = 0;
  var nextScene = 4;
  function tick() {
    sec++;

    /* 每秒：调用量 / token / 成本 */
    var inc = 1 + Math.floor(Math.random() * 3);
    E.live.todayCalls += inc;
    E.live.todayTokens += inc * (400 + Math.floor(Math.random() * 600));
    E.live.todayCost = +(E.live.todayCost + inc * 0.004 + Math.random() * 0.002).toFixed(2);
    E.live.hitRate = +Math.min(99.2, Math.max(88, E.live.hitRate + (Math.random() - 0.5) * 0.02)).toFixed(1);
    emit('counts');

    /* 每 5 秒：场景调用流 */
    nextScene--;
    if (nextScene <= 0) {
      var sc = D.SCENARIOS[E.live.sceneIdx % 6];
      sc.today += 1 + Math.floor(Math.random() * 3);
      sc.calls += 1;
      emit('scene', sc);
      E.live.sceneIdx++;
      nextScene = 4 + Math.floor(Math.random() * 3);
    }

    /* 每 7 秒：智能体执行流 */
    if (sec % 7 === 0) {
      var ag = D.AGENTS[E.live.agentIdx % 3];
      var flow = {
        time: Date.now(), agent: ag.name,
        task: E.live.agentIdx % 3 === 0 ? '召回 5 个知识片段，命中率 ' + E.live.hitRate + '%' : E.live.agentIdx % 3 === 1 ? '生成内容 460 tokens，已流式输出' : '合规审查通过，无敏感信息',
        need: 0
      };
      D.AGENT_FLOW.unshift(flow);
      if (D.AGENT_FLOW.length > 40) D.AGENT_FLOW.length = 40;
      E.live.agentIdx++;
      emit('agent', flow);
    }

    emit('sec');
  }

  E.start = function () { if (E.started) return; E.started = true; setInterval(tick, 1000); };

  window.VLW_ENGINE = E;
})();
