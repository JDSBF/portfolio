/* ============================================================
   成均AI · 数字件档案平台 — 实时数据引擎
   上云管线同步流 / 数字员工执行记录 / 工艺参数微动 / 异常识别
   ============================================================ */
(function () {
  'use strict';
  var D = window.__DPA__;

  var E = {
    subs: {},
    live: {
      todayCloud: 128,
      params: {},     /* 参数key -> 当前值 */
      pipeIdx: 0,
      staffIdx: 0,
      agentIdx: 0
    },
    started: false
  };

  D.PROCESS_PARAMS.forEach(function (p) {
    E.live.params[p.key] = +p.cl.toFixed(3);
  });

  E.on = function (ch, fn) { (E.subs[ch] = E.subs[ch] || []).push(fn); };
  E.off = function (ch, fn) { if (!E.subs[ch]) return; E.subs[ch] = E.subs[ch].filter(function (f) { return f !== fn; }); };
  E.clear = function () { E.subs = {}; };
  function emit(ch, payload) {
    (E.subs[ch] || []).forEach(function (fn) { try { fn(payload); } catch (e) {} });
  }

  /* 工艺参数越界 / 接近限判定 */
  E.paramState = function (p) {
    var v = E.live.params[p.key];
    var range = p.ucl - p.lcl || 1;
    if (v > p.ucl || v < p.lcl) return 'err';
    if (v > p.ucl - range * 0.18 || v < p.lcl + range * 0.18) return 'warn';
    return 'ok';
  };

  var sec = 0;
  var nextPipe = 5, nextStaff = 9;
  function tick() {
    sec++;

    /* 每秒：工艺参数微动 */
    D.PROCESS_PARAMS.forEach(function (p) {
      var cur = E.live.params[p.key] || p.cl;
      var range = p.ucl - p.lcl || 1;
      var drift = (Math.random() - 0.5) * range * 0.05;
      E.live.params[p.key] = +Math.min(p.ucl + range * 0.18, Math.max(p.lcl - range * 0.18, cur + drift)).toFixed(3);
    });
    emit('param');

    /* 每 6 秒：新上云管线记录 */
    nextPipe--;
    if (nextPipe <= 0) {
      var arch = D.ARCHIVES[(E.live.pipeIdx * 3 + 5) % D.ARCHIVES.length];
      var rec = {
        id: 'UP-' + String(3400 + E.live.pipeIdx), archId: arch.id, name: arch.name, batch: arch.batch,
        stage: 2, status: '同步中', at: Date.now(), retry: 0, by: D.PEOPLE[E.live.pipeIdx % D.PEOPLE.length]
      };
      D.PIPELINE.unshift(rec);
      if (D.PIPELINE.length > 60) D.PIPELINE.length = 60;
      E.live.pipeIdx++;
      emit('pipe', rec);
      /* 2.5 秒后置为成功 */
      setTimeout((function (r) {
        return function () {
          r.status = '成功'; r.stage = 4; r.at = Date.now();
          D.AUDITS.unshift({ time: Date.now(), who: '系统', mod: '上云', act: '确认上云同步', obj: r.id });
          E.live.todayCloud++;
          emit('pipe', r); emit('counts');
          if (window.DPA_REFRESH_BADGES) window.DPA_REFRESH_BADGES();
        };
      })(rec), 2500);
      nextPipe = 5 + Math.floor(Math.random() * 4);
    }

    /* 每 8 秒：数字员工执行记录新增 */
    nextStaff--;
    if (nextStaff <= 0) {
      var arch2 = D.ARCHIVES[(E.live.staffIdx + 3) % D.ARCHIVES.length];
      var st = {
        id: 'DS-' + String(7300 + E.live.staffIdx), type: '自动巡检', name: '自动巡检 · ' + arch2.name,
        target: arch2.id, status: '已完成', time: Date.now(),
        detail: '扫描 128 项字段，本次巡检无异常，完整度 ' + (90 + (E.live.staffIdx % 10)) + '%'
      };
      D.DIGITAL_STAFF.unshift(st);
      if (D.DIGITAL_STAFF.length > 40) D.DIGITAL_STAFF.length = 40;
      E.live.staffIdx++;
      emit('staff', st);
      if (window.DPA_REFRESH_BADGES) window.DPA_REFRESH_BADGES();
      nextStaff = 7 + Math.floor(Math.random() * 6);
    }

    /* 每 10 秒：智能体执行记录 */
    if (sec % 10 === 0) {
      var ag = D.AGENTS[E.live.agentIdx % 3];
      var run = {
        time: Date.now(), agent: ag.name,
        task: E.live.agentIdx % 3 === 0 ? '审查 DA-' + (24001 + E.live.agentIdx) + ' 通过' : E.live.agentIdx % 3 === 1 ? '生成 DA-' + (24002 + E.live.agentIdx) + ' 履历草稿' : '更新周报草稿',
        need: 0
      };
      D.AGENT_RUN.unshift(run);
      if (D.AGENT_RUN.length > 40) D.AGENT_RUN.length = 40;
      E.live.agentIdx++;
      emit('agent', run);
    }

    /* 每 4 秒：工艺异常识别 */
    if (sec % 4 === 0) {
      D.PROCESS_PARAMS.forEach(function (p) {
        var st = E.paramState(p);
        if (st !== 'ok' && Math.random() < 0.05) {
          D.PROC_ANOMALIES.unshift({ key: p.key, name: p.name, state: st, at: Date.now(), val: E.live.params[p.key] });
          if (D.PROC_ANOMALIES.length > 20) D.PROC_ANOMALIES.length = 20;
          emit('anomaly', { key: p.key, name: p.name, state: st });
        }
      });
    }

    emit('sec');
  }

  E.start = function () { if (E.started) return; E.started = true; setInterval(tick, 1000); };

  window.DPA_ENGINE = E;
})();
