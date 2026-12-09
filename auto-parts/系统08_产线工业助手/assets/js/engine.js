/* ============================================================
   成均AI · 产线工业助手 — 实时数据引擎
   处理量跳动 / 打字机流式输出 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__COP__;

  var E = {
    subs: {},
    live: { today: 286, active: 4, gen: 15, hit: 94.6 },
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

  /* ---------- 打字机流式输出 ---------- */
  E.typewrite = function (el, text, cps, onDone) {
    if (!el) { if (onDone) onDone(); return; }
    var i = 0;
    var step = cps || 4;
    function tick() {
      i += step;
      if (i >= text.length) {
        el.innerHTML = text.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '<span class="cursor-blink"></span>';
        if (onDone) onDone();
        return;
      }
      var partial = text.slice(0, i);
      el.innerHTML = partial.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '<span class="cursor-blink"></span>';
      setTimeout(tick, 28);
    }
    tick();
  };

  var sec = 0;
  function tickCount() {
    sec++;
    E.live.today += 1;
    emit('counts');
    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tickCount, 2000);
  };

  window.COP_ENGINE = E;
})();
