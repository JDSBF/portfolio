/* ============================================================
   成均AI · 灯塔工厂数据中台 — 实时数据引擎
   点位值每秒刷新 / 告警流滚动 / 视觉检出流 / 智能体流 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__LTH__;

  var E = {
    subs: {},
    live: {
      points: {},        /* 点位id -> 当前值 */
      visionCount: 42100,
      alarmSeq: 99,
      todayOutput: 1620,
      storm: 0
    },
    started: false
  };

  /* 初始化点位值 */
  D.POINTS.forEach(function (p) { E.live.points[p.id] = p.value; });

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

  /* ---------- 告警生成 ---------- */
  var ALARM_DESCS = ['参数超上限', '参数低于下限', '趋势漂移异常', '点位值突变', '阈值连续越界', '通讯中断'];
  function spawnAlarm() {
    E.live.alarmSeq++;
    var dev = D.DEVICES[Math.floor(Math.random() * D.DEVICES.length)];
    var pt = D.POINTS[Math.floor(Math.random() * D.POINTS.length)];
    var level = E.live.alarmSeq % 4 === 0 ? '严重' : (E.live.alarmSeq % 2 ? '一般' : '提示');
    var al = {
      id: 'AL-' + (8700 + E.live.alarmSeq), dev: dev.id, devName: dev.name, pt: pt.id, ptName: pt.name,
      level: level, desc: ALARM_DESCS[Math.floor(Math.random() * ALARM_DESCS.length)],
      value: +(E.live.points[pt.id] * 1.15).toFixed(2), unit: pt.unit,
      status: '新告警', sla: 5, time: Date.now(), owner: '待响应',
      timeline: [{ k: '发现', by: '系统', at: Date.now() }]
    };
    D.ALARMS.unshift(al);
    if (D.ALARMS.length > 120) D.ALARMS.length = 120;
    D.AUDITS.unshift({ time: Date.now(), who: '系统', mod: '告警', act: '自动生成告警', obj: al.id });
    emit('alarm', al);
    if (window.LTH_REFRESH_BADGES) window.LTH_REFRESH_BADGES();
  }

  /* ---------- 主循环 ---------- */
  var sec = 0, nextAlarm = 12;
  function tick() {
    sec++;
    /* 每秒：点位值刷新 */
    D.POINTS.forEach(function (p) {
      var cur = E.live.points[p.id];
      var span = p.max - p.min;
      var v = cur + (Math.random() - 0.5) * span * 0.04;
      if (Math.random() < 0.012) v = p.min + Math.random() * span; /* 偶发跳变 */
      E.live.points[p.id] = +Math.min(p.max * 1.1, Math.max(p.min * 0.9, v)).toFixed(2);
    });
    emit('points');
    emit('sec');

    /* 每 3 秒：视觉检出流 */
    if (sec % 3 === 0) {
      var isDef = Math.random() < 0.04;
      var sts = ['VS-A04', 'VS-A16', 'VS-B04', 'VS-C01'];
      D.VISION_FLOW.unshift({
        time: Date.now(), st: sts[Math.floor(Math.random() * 4)], ok: !isDef,
        conf: isDef ? 80 + Math.floor(Math.random() * 16) : 95 + Math.floor(Math.random() * 4),
        item: isDef ? ['表面划伤', '缺件', '气孔', '尺寸超差'][Math.floor(Math.random() * 4)] : '合格'
      });
      if (D.VISION_FLOW.length > 100) D.VISION_FLOW.length = 100;
      E.live.visionCount++;
      emit('vision');
    }

    /* 每 5 秒：智能体流 + 产量 */
    if (sec % 5 === 0) {
      var ag = D.AGENTS[sec % 3];
      D.AGENT_FLOW.unshift({ time: Date.now(), agent: ag.name, task: '处理中台任务（' + ag.scope + '）', need: sec % 15 === 0 ? 1 : 0 });
      if (D.AGENT_FLOW.length > 60) D.AGENT_FLOW.length = 60;
      emit('flow');
      E.live.todayOutput += Math.floor(Math.random() * 2);
      emit('counts');
    }

    /* 告警生成：12-22 秒随机 */
    nextAlarm--;
    if (nextAlarm <= 0) {
      spawnAlarm();
      nextAlarm = 12 + Math.floor(Math.random() * 10);
    }
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };
  E.spawnAlarm = spawnAlarm;

  /* SLA 剩余秒 */
  E.slaLeft = function (al) {
    if (!al || !al.sla) return null;
    var opened = al.timeline && al.timeline.length ? al.timeline[0].at : al.time;
    return Math.max(0, Math.round(al.sla * 60 - (Date.now() - opened) / 1000));
  };

  window.LTH_ENGINE = E;
})();
