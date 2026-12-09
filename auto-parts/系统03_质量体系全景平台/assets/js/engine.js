/* ============================================================
   成均AI · 质量体系全景平台 — 实时数据引擎
   证书倒计时 / 复审倒计时 / 智能体审查流 / 体系健康评分 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__QMS__;

  var E = {
    subs: {},
    live: {
      healthScore: 92.4,
      healthDelta: 0,
      reviewSeq: 0,
      lastFileWarn: 0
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

  /* ---------- 倒计时工具 ---------- */
  E.daysLeft = function (ts) {
    return Math.max(0, Math.ceil((ts - Date.now()) / 86400e3));
  };
  E.countdownHMS = function (ts) {
    var diff = ts - Date.now();
    if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0 };
    var d = Math.floor(diff / 86400e3);
    var h = Math.floor((diff % 86400e3) / 3600e3);
    var m = Math.floor((diff % 3600e3) / 60e3);
    var s = Math.floor((diff % 60e3) / 1000);
    return { d: d, h: h, m: m, s: s };
  };

  /* ---------- 智能体审查流滚动 ---------- */
  var FLOW_TASKS = [
    '完成 IATF 8.5.1 条款符合性核查', '比对受控文件现场版本与发行版本',
    '识别待更新受控文件', '供应商评分模型月度复核',
    '生成监督审核准备清单草稿', '核查 CAPA 有效性验证记录'
  ];
  var flowSeq = 0;
  function pushFlow() {
    flowSeq++;
    var ag = D.AGENTS[flowSeq % 3];
    D.AGENT_FLOW.unshift({
      time: Date.now(), agent: ag.name, task: FLOW_TASKS[flowSeq % FLOW_TASKS.length], need: flowSeq % 6 === 0 ? 1 : 0
    });
    if (D.AGENT_FLOW.length > 60) D.AGENT_FLOW.length = 60;
    emit('flow');
  }

  /* ---------- 主循环 ---------- */
  var sec = 0;
  function tick() {
    sec++;
    emit('sec');

    /* 每 3 秒：智能体审查流 */
    if (sec % 3 === 0) pushFlow();

    /* 每 5 秒：体系健康评分微动 */
    if (sec % 5 === 0) {
      var drift = (Math.random() - 0.5) * 0.06;
      E.live.healthScore = +Math.min(99, Math.max(88, E.live.healthScore + drift)).toFixed(1);
      E.live.healthDelta = +drift.toFixed(2);
      emit('health');
    }

    /* 每 45 秒：偶发文件待更新提醒 */
    if (sec % 45 === 0) {
      var files = D.FILES.filter(function (f) { return f.status === '受控'; });
      var f = files[Math.floor(Math.random() * files.length)];
      if (f && Date.now() - E.live.lastFileWarn > 60e3) {
        E.live.lastFileWarn = Date.now();
        D.NOTIFS.unshift({ t: '文件', msg: f.name + ' 建议复核版本有效性', time: Date.now() });
        emit('notif');
        if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      }
    }
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };
  E.pushFlow = pushFlow;

  window.QMS_ENGINE = E;
})();
