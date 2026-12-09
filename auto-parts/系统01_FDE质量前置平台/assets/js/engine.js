/* ============================================================
   成均AI · FDE 质量前置平台 — 实时数据引擎
   参数跳动 / SPC 落点 / 视觉检出流 / 缺陷生成 / 秒表 / 发布订阅
   ============================================================ */
(function () {
  'use strict';
  var D = window.__FDE__;

  var E = {
    subs: {},          /* channel -> [fn] */
    live: {
      params: {},      /* 工位id -> 当前参数值 */
      spcIdx: {},      /* 参数key -> 当前落点游标 */
      todayIntercept: 128,
      todayOutput: 1320,
      visionCount: 42120,
      defPop: null     /* 待弹出的新缺陷 */
    },
    started: false
  };

  /* 初始化实时参数值 */
  D.SPC_PARAMS.forEach(function (p) {
    E.live.params[p.st] = +p.cl.toFixed(3);
    E.live.spcIdx[p.key] = p.pts.length;
  });
  D.STATIONS.forEach(function (s) {
    if (!E.live.params[s.id] && s.lcl > 0) {
      E.live.params[s.id] = +((s.lcl + s.ucl) / 2).toFixed(3);
    }
  });

  /* ---------- 发布订阅 ---------- */
  E.on = function (ch, fn) {
    (E.subs[ch] = E.subs[ch] || []).push(fn);
  };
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

  /* ---------- 缺陷生成 ---------- */
  var DEF_TYPES = [
    { t: '密封圈压装偏位', sev: '高' }, { t: '扭矩离散超限', sev: '中' }, { t: '壳体气孔', sev: '高' },
    { t: '流量测试波动', sev: '中' }, { t: '轴承压入位移异常', sev: '中' }, { t: '热压厚度超差', sev: '中' },
    { t: '绕组电阻异常', sev: '高' }, { t: '输出电压漂移', sev: '中' }, { t: '装箱扫码漏扫', sev: '低' },
    { t: 'AI 检出低置信度', sev: '低' }
  ];
  var defCounter = 99;
  function spawnDefect() {
    var dt = DEF_TYPES[Math.floor(Math.random() * DEF_TYPES.length)];
    var stn = D.STATIONS[Math.floor(Math.random() * D.STATIONS.length)];
    defCounter++;
    var ev = {
      id: 'DE-' + (2600 + defCounter), time: Date.now(), st: stn.id, stName: stn.name,
      type: dt.t, sev: dt.sev, batch: 'WP-2412-' + (200 + defCounter), qty: 1,
      detect: stn.detect === 'AI 视觉全检' ? 'AI 视觉' : (stn.detect.indexOf('防') >= 0 ? '防错装置' : '在线检测'),
      status: '新发生', owner: '待响应', sla: 15,
      measure: null, timeline: [{ k: '发现', by: '系统自动', at: Date.now() }]
    };
    D.EVENTS.unshift(ev);
    D.AUDITS.unshift({ time: Date.now(), who: '系统', mod: stn.detect === 'AI 视觉全检' ? '视觉' : 'SPC', act: '自动生成缺陷事件', obj: ev.id });
    E.live.defPop = ev;
    emit('defect', ev);
    emit('events', ev);
    if (window.FDE_REFRESH_BADGES) window.FDE_REFRESH_BADGES();
  }

  /* ---------- 主循环 ---------- */
  var sec = 0;
  var nextDefectIn = 8;
  function tick() {
    sec++;
    var i;

    /* 每秒：参数微动 */
    D.STATIONS.forEach(function (s) {
      if (s.lcl <= 0) return;
      var cur = E.live.params[s.id] || (s.lcl + s.ucl) / 2;
      var drift = (Math.random() - 0.5) * (s.ucl - s.lcl) * 0.06;
      E.live.params[s.id] = +Math.min(s.ucl + (s.ucl - s.lcl) * 0.15, Math.max(s.lcl - (s.ucl - s.lcl) * 0.15, cur + drift)).toFixed(3);
    });
    emit('param');

    /* 每 2 秒：SPC 落点 */
    if (sec % 2 === 0) {
      D.SPC_PARAMS.forEach(function (p) {
        var v = p.cl + (Math.random() - 0.5) * 2 * p.sigma;
        if (Math.random() < 0.02) v = p.cl + (Math.random() < 0.5 ? -1 : 1) * p.sigma * 3.4; /* 偶发越界 */
        p.pts.push(+v.toFixed(3));
        if (p.pts.length > 120) p.pts.shift();
      });
      emit('spc');
    }

    /* 每 4 秒：视觉检出流 */
    if (sec % 4 === 0) {
      var isDef = Math.random() < 0.04;
      var sts = ['A04', 'B04', 'C04'];
      D.VISION.unshift({
        time: Date.now(), st: sts[Math.floor(Math.random() * 3)], ok: !isDef,
        conf: isDef ? 80 + Math.floor(Math.random() * 16) : 95 + Math.floor(Math.random() * 4),
        item: isDef ? ['密封圈偏位', '表面划伤', '气孔', '缺件'][Math.floor(Math.random() * 4)] : '合格'
      });
      if (D.VISION.length > 120) D.VISION.length = 120;
      E.live.visionCount++;
      if (isDef) E.live.todayIntercept++;
      emit('vision');
    }

    /* 每 5 秒：产量 */
    if (sec % 5 === 0) {
      E.live.todayOutput += 1 + Math.floor(Math.random() * 3);
      emit('counts');
    }

    /* 缺陷生成：8-18 秒随机 */
    nextDefectIn--;
    if (nextDefectIn <= 0) {
      spawnDefect();
      nextDefectIn = 8 + Math.floor(Math.random() * 10);
    }

    /* 每秒：秒表 */
    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };
  E.spawnDefect = spawnDefect;

  /* SLA 剩余秒 */
  E.slaLeft = function (ev) {
    if (!ev || !ev.sla) return null;
    var opened = ev.timeline && ev.timeline.length ? ev.timeline[0].at : ev.time;
    return Math.max(0, Math.round(ev.sla * 60 - (Date.now() - opened) / 1000));
  };

  window.FDE_ENGINE = E;
})();
