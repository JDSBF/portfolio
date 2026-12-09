/* ============================================================
   成均AI · AI 车间监控 — 实时数据引擎
   工位参数刷新 / 机器人负载能耗 / 视觉检出流滚动 / 质检事件生成
   ============================================================ */
(function () {
  'use strict';
  var D = window.__AIWS__;

  var E = {
    subs: {},
    live: {
      params: {},        /* 工位id -> 当前参数值 */
      todayOutput: 1320,
      todayIntercept: 128,
      visionCount: 42120,
      robotLoad: {},     /* 机器人id -> 负载 */
      robotEnergy: {},   /* 机器人id -> 能耗 */
      defPop: null
    },
    started: false
  };

  /* 初始化实时参数 */
  D.STATIONS.forEach(function (s) {
    if (s.lcl > 0) E.live.params[s.id] = +((s.lcl + s.ucl) / 2).toFixed(3);
  });
  D.ROBOTS.forEach(function (r) {
    E.live.robotLoad[r.id] = r.load;
    E.live.robotEnergy[r.id] = r.energy;
  });

  /* ---------- 发布订阅 ---------- */
  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
  E.off = function (ch, fn) {
    if (!E.subs[ch]) return;
    E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; });
  };
  E.clear = function () { E.subs = {}; };
  function emit(ch, payload) {
    (E.subs[ch] || []).forEach(function (fn) {
      try { fn(payload); } catch (e) { /* 局部失败不影响引擎 */ }
    });
  }

  /* ---------- 工位状态判定 ---------- */
  E.stState = function (s) {
    var open = D.QC_EVENTS.filter(function (e) { return e.st === s.id && e.status !== '已闭环'; });
    if (open.length) return 'err';
    if (s.lcl > 0) {
      var v = E.live.params[s.id];
      if (v === undefined) return 'run';
      var range = s.ucl - s.lcl;
      if (v > s.ucl || v < s.lcl) return 'warn';
      if (v > s.ucl - range * 0.2 || v < s.lcl + range * 0.2) return 'warn';
    }
    return 'run';
  };

  /* ---------- 质检事件生成 ---------- */
  var DEF_POOL = ['密封圈压装偏位', '壳体气孔', '表面划伤', '缺件', '毛刺', '扭矩离散超限'];
  var qcCounter = 99;
  function spawnQc() {
    var stn = D.STATIONS[Math.floor(Math.random() * D.STATIONS.length)];
    qcCounter++;
    var ev = {
      id: 'QC-' + (3100 + qcCounter), st: stn.id, stName: stn.name,
      item: DEF_POOL[Math.floor(Math.random() * DEF_POOL.length)],
      batch: 'WP-2501-' + (200 + qcCounter), qty: 1,
      detect: stn.vision ? 'AI 视觉' : (stn.robot ? '机器人+防错' : '在线检测'),
      sev: Math.random() < 0.4 ? '高' : '中',
      status: '已拦截', owner: '待响应', time: Date.now(),
      timeline: [{ k: '拦截', by: stn.vision ? 'AI 视觉' : '防错装置', at: Date.now() }]
    };
    D.QC_EVENTS.unshift(ev);
    D.AUDITS.unshift({ time: Date.now(), who: '系统', mod: '质检闭环', act: '自动拦截质检事件', obj: ev.id });
    E.live.todayIntercept++;
    E.live.defPop = ev;
    emit('qc', ev);
    emit('qcflow', ev);
    if (window.AIWS_REFRESH_BADGES) window.AIWS_REFRESH_BADGES();
  }

  /* ---------- 主循环 ---------- */
  var sec = 0;
  var nextQcIn = 12;
  function tick() {
    sec++;

    /* 每秒：工位参数微动 */
    D.STATIONS.forEach(function (s) {
      if (s.lcl <= 0) return;
      var cur = E.live.params[s.id] || (s.lcl + s.ucl) / 2;
      var drift = (Math.random() - 0.5) * (s.ucl - s.lcl) * 0.06;
      E.live.params[s.id] = +Math.min(s.ucl + (s.ucl - s.lcl) * 0.15, Math.max(s.lcl - (s.ucl - s.lcl) * 0.15, cur + drift)).toFixed(3);
    });
    emit('param');

    /* 每 2 秒：机器人负载/能耗漂移 */
    if (sec % 2 === 0) {
      D.ROBOTS.forEach(function (r) {
        if (r.status === '运行中') {
          E.live.robotLoad[r.id] = Math.min(100, Math.max(5, r.load + (Math.random() - 0.5) * 8));
          E.live.robotEnergy[r.id] = +(r.energy * (0.92 + Math.random() * 0.16)).toFixed(1);
        } else if (r.status === '待机') {
          E.live.robotLoad[r.id] = Math.min(30, Math.max(3, E.live.robotLoad[r.id] + (Math.random() - 0.5) * 4));
        }
      });
      emit('robot');
    }

    /* 每 4 秒：视觉检出流 */
    if (sec % 4 === 0) {
      var vs = ['A04', 'B04', 'C04', 'C08'];
      var isDef = Math.random() < 0.04;
      D.VISION.unshift({
        time: Date.now(), st: vs[Math.floor(Math.random() * 4)], ok: !isDef,
        conf: isDef ? 80 + Math.floor(Math.random() * 16) : 95 + Math.floor(Math.random() * 4),
        item: isDef ? ['密封圈偏位', '表面划伤', '气孔', '缺件', '毛刺'][Math.floor(Math.random() * 5)] : '合格'
      });
      if (D.VISION.length > 120) D.VISION.length = 120;
      E.live.visionCount++;
      emit('vision');
    }

    /* 每 5 秒：产量 */
    if (sec % 5 === 0) {
      E.live.todayOutput += 1 + Math.floor(Math.random() * 3);
      emit('counts');
    }

    /* 质检事件生成：12-20 秒随机 */
    nextQcIn--;
    if (nextQcIn <= 0) {
      spawnQc();
      nextQcIn = 12 + Math.floor(Math.random() * 8);
    }

    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };
  E.spawnQc = spawnQc;

  window.AIWS_ENGINE = E;
})();
