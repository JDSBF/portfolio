/* ============================================================
   成均AI · AI-FDE 驻场工场 — 实时数据引擎
   交付周期倒计时 / 驻场动态流滚动 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__WKS__;

  var E = {
    subs: {},
    live: { todayBenefit: 12 },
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

  /* ---------- 交付周期剩余天数 ---------- */
  E.dueLeft = function (ts) {
    return Math.max(0, Math.ceil((ts - Date.now()) / 86400e3));
  };

  /* ---------- 主循环 ---------- */
  var sec = 0;
  function tick() {
    sec++;
    emit('sec');
    if (sec % 7 === 0) {
      var acts = ['提交 1 项交付物待验收', '完成四码盘点更新', '智能体编排联调通过', '登记驻场日志', '推进项目到下一阶段', '确认 1 个里程碑', '归档 1 份知识资产', '识别 1 项风险'];
      var who = D.PEOPLE[Math.floor(Math.random() * D.PEOPLE.length)];
      var pj = D.PROJECTS[Math.floor(Math.random() * D.PROJECTS.length)];
      D.STREAMS.unshift({ who: who, project: pj.name, act: acts[Math.floor(Math.random() * acts.length)], time: Date.now() });
      if (D.STREAMS.length > 60) D.STREAMS.length = 60;
      emit('stream');
    }
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.WKS_ENGINE = E;
})();
