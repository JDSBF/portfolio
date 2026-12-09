/* ============================================================
   成均AI · 对话式配件查询 — 实时引擎
   流式回复 / 意图识别 / 配件推荐 / 消息流
   ============================================================ */
(function () {
  'use strict';
  var D = window.__CHAT__;

  var E = {
    subs: {},
    live: {
      todaySessions: 1280,
      todayConv: 214,
      streaming: false
    },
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
      try { fn(payload); } catch (e) { /* 局部失败不影响引擎 */ }
    });
  }

  /* ---------- 意图识别（关键词） ---------- */
  E.detectIntent = function (text) {
    var t = String(text || '');
    if (/刹车/.test(t)) return '刹车片查询';
    if (/机油|机滤/.test(t)) return '机油机滤查询';
    if (/火花塞/.test(t)) return '火花塞查询';
    if (/雨刮/.test(t)) return '雨刮查询';
    if (/电池|电瓶|蓄电/.test(t)) return '蓄电池查询';
    if (/适配|型号|平台|PL-/.test(t)) return '适配确认';
    if (/价格|多少钱|报价/.test(t)) return '价格咨询';
    if (/人工|客服|转人工/.test(t)) return '人工客服';
    if (/保养/.test(t)) return '保养提醒';
    return '车型识别';
  };

  /* ---------- 配件推荐（按意图 + 车型） ---------- */
  E.recommend = function (intent, vehicleId) {
    var catMap = {
      '刹车片查询': '刹车系统', '机油机滤查询': '保养件', '火花塞查询': '点火系统',
      '雨刮查询': '雨刮', '蓄电池查询': '电气', '保养提醒': '保养件'
    };
    var cat = catMap[intent];
    var arr = D.PARTS.filter(function (p) { return p.status === '在售'; });
    if (cat) arr = arr.filter(function (p) { return p.cat === cat; });
    if (vehicleId) arr = arr.filter(function (p) { return p.fit.indexOf(vehicleId) >= 0; });
    if (!arr.length) arr = D.PARTS.filter(function (p) { return p.status === '在售'; }).slice(0, 3);
    return arr.slice(0, 3);
  };

  /* ---------- 生成回复 ---------- */
  E.reply = function (text) {
    var intent = E.detectIntent(text);
    var vehicleId = (text.match(/PL-\d{2}[A-Z]/) || [null])[0];
    var cards = E.recommend(intent, vehicleId);
    var head = '';
    if (intent === '车型识别') head = '请提供您的车辆平台代号（如 PL-08A），我将为您精准适配配件。';
    else if (intent === '人工客服') head = '已为您登记转人工请求，稍后会有客服同事与您联系。';
    else if (intent === '价格咨询') head = '为您列出以下在售配件的实时价格，点击卡片即可发起询价。';
    else head = '已识别到「' + intent + '」，根据您的车型推荐以下高匹配配件：';
    return { intent: intent, head: head, cards: cards, vehicleId: vehicleId };
  };

  /* ---------- 流式输出 ---------- */
  E.stream = function (container, full, cb) {
    E.live.streaming = true;
    var idx = 0;
    container.innerHTML = '';
    function step() {
      idx += 2;
      container.textContent = full.slice(0, idx);
      if (idx < full.length) { setTimeout(step, 14); }
      else { E.live.streaming = false; if (cb) cb(); }
    }
    step();
  };

  /* ---------- 主循环（频道心跳） ---------- */
  var sec = 0;
  function tick() {
    sec++;
    if (sec % 6 === 0) {
      E.live.todaySessions += 1 + Math.floor(Math.random() * 2);
      emit('sessions');
    }
    if (sec % 9 === 0) {
      E.live.todayConv += Math.random() < 0.3 ? 1 : 0;
      emit('conv');
    }
    emit('sec');
  }

  E.start = function () {
    if (E.started) return;
    E.started = true;
    setInterval(tick, 1000);
  };

  window.CHAT_ENGINE = E;
})();
