/* ============================================================
   成均AI · 质量人才认证平台 — 实时数据引擎
   有效期倒计时 / 学习动态流滚动 / 考核计时 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__CERT__;

  var E = {
    subs: {},
    live: {
      examTimer: 0,          /* 考核剩余秒 */
      examRunning: false,
      passedToday: 4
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
      try { fn(payload); } catch (e) { /* 局部更新失败不影响引擎 */ }
    });
  }

  /* ---------- 有效期剩余天数 ---------- */
  E.expireDays = function (ts) {
    return Math.max(0, Math.ceil((ts - Date.now()) / 86400e3));
  };

  /* ---------- 主循环 ---------- */
  var sec = 0;
  function tick() {
    sec++;
    if (E.live.examRunning && E.live.examTimer > 0) E.live.examTimer--;
    emit('sec');
    /* 每 6 秒：推进一条学习动态流 */
    if (sec % 6 === 0) {
      var acts = [
        '完成了「防错技术 Poka-Yoke」章节学习', '通过「FMEA 失效模式分析」随堂练习',
        '报名了 FDE 进阶班', '提交了续证申请', '完成了「市场反馈闭环管理」案例拆解',
        '获得 3 个课程学分'
      ];
      var who = D.STUDENTS[Math.floor(Math.random() * D.STUDENTS.length)];
      D.ACTIVITIES.unshift({ who: who.name, act: acts[Math.floor(Math.random() * acts.length)], time: Date.now() });
      if (D.ACTIVITIES.length > 60) D.ACTIVITIES.length = 60;
      emit('activity');
    }
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.CERT_ENGINE = E;
})();
