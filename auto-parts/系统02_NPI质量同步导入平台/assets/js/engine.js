/* ============================================================
   成均AI · NPI 质量同步导入平台 — 轻量实时引擎
   里程碑倒计时 / 同步事件流 / 智能审查流
   ============================================================ */
(function () {
  'use strict';
  var D = window.__NPI__;

  var SYNC_POOL = [
    { who: '陈曦', act: '检测项 SY-105 已同步至长春基地产线配置', proj: 'NPI-2609' },
    { who: '李建平', act: '上游过程控制项「热压曲线监控」已通过评审', proj: 'NPI-2607' },
    { who: '孙倩', act: '供应商 SUP-04 PPAP 第 14 要素已确认', proj: 'NPI-2606' },
    { who: '赵海', act: '天津基地移植清单第 5 项完成验证', proj: 'NPI-2608' },
    { who: '林晓芸', act: '试产批 PP-2-105 缺陷关闭率 100%，提交 G4 证据', proj: 'NPI-2603' },
    { who: '周凯', act: 'Ppk 复测完成：拧紧扭矩 1.66 → 1.81', proj: 'NPI-2609' },
    { who: '吴敏', act: 'DV-11 高温耐久试验通过，矩阵更新', proj: 'NPI-2607' },
    { who: '王成均', act: 'G2 检查清单 12 项全部确认，提交评审', proj: 'NPI-2607' }
  ];
  var REVIEW_POOL = [
    { agent: '检查表审查智能体', task: 'G3 清单「MSA 记录」证据已核验通过', need: 0 },
    { agent: '风险提示智能体', task: 'FMEA-82 RPN 140 超限，建议 48 小时内制定措施', need: 1 },
    { agent: '检查表审查智能体', task: 'G4 清单「防错清单确认」缺少现场照片佐证', need: 1 },
    { agent: '导入报告生成智能体', task: 'NPI-2606 放行报告草稿更新，待复核', need: 0 }
  ];

  var E = {
    subs: {},
    live: { sync: [], reviews: [], sec: 0, syncIdx: 0, revIdx: 0 },
    started: false
  };
  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
  E.off = function (ch, fn) { if (!E.subs[ch]) return; E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; }); };
  E.clear = function () { E.subs = {}; };
  function emit(ch, payload) {
    (E.subs[ch] || []).forEach(function (fn) {
      try { fn(payload); } catch (e) {}
    });
  }

  E.msLeft = function (p) {
    return Math.max(0, p.ms.at - Date.now());
  };
  E.msText = function (ms) {
    if (ms <= 0) return '已到达';
    var d = Math.floor(ms / 86400e3);
    var h = Math.floor(ms % 86400e3 / 3600e3);
    var m = Math.floor(ms % 3600e3 / 60e3);
    return (d > 0 ? d + '天 ' : '') + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  };

  function tick() {
    E.live.sec++;
    emit('sec');
    if (E.live.sec % 6 === 0) {
      var s = SYNC_POOL[E.live.syncIdx % SYNC_POOL.length];
      E.live.syncIdx++;
      E.live.sync.unshift({ time: Date.now(), who: s.who, act: s.act, proj: s.proj });
      if (E.live.sync.length > 40) E.live.sync.length = 40;
      emit('sync', E.live.sync[0]);
    }
    if (E.live.sec % 9 === 0) {
      var r = REVIEW_POOL[E.live.revIdx % REVIEW_POOL.length];
      E.live.revIdx++;
      E.live.reviews.unshift({ time: Date.now(), agent: r.agent, task: r.task, need: r.need });
      if (E.live.reviews.length > 30) E.live.reviews.length = 30;
      emit('review', E.live.reviews[0]);
    }
  }
  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.NPI_ENGINE = E;
})();
