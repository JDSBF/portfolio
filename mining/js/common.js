/* ============================================================
   选矿厂AI智能体管控平台 · 共享工具库
   ============================================================ */
(function (global) {
  'use strict';

  var XK = { charts: {}, actions: {}, scale: 1, _streams: [], _jitters: [] };

  /* ---------- 屏幕自适应缩放 (1920×1080 基准) ---------- */
  XK.fitScreen = function () {
    var scr = document.querySelector('.screen');
    if (!scr) return;
    var s = Math.min(global.innerWidth / 1920, global.innerHeight / 1080);
    XK.scale = s;
    scr.style.transform = 'scale(' + s + ')';
    scr.style.left = Math.max(0, (global.innerWidth - 1920 * s) / 2) + 'px';
    scr.style.top = Math.max(0, (global.innerHeight - 1080 * s) / 2) + 'px';
  };

  /* ---------- 时钟 ---------- */
  XK.clock = function () {
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var tick = function () {
      var d = new Date();
      var hm = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      var date = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
        ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
      document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = hm; });
      document.querySelectorAll('[data-date]').forEach(function (el) { el.textContent = date; });
    };
    tick();
    setInterval(tick, 1000);
  };

  /* ---------- 图标 ---------- */
  var S = function (d) { return '<path d="' + d + '"/>'; };
  var ICONS = {
    mine: '<path d="M3 19 L9.5 6 L12 12 L14.5 6 L21 19 Z"/><path d="M12 12 L12 15"/><path d="M10 15 L14 15"/>',
    back: '<path d="M15 6 L9 12 L15 18"/><path d="M9 12 L20 12"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5 L12 12 L15.5 14"/>',
    refresh: '<path d="M20 12 A8 8 0 1 1 17.7 6.3"/><path d="M20 3.5 L20 7.5 L16 7.5"/>',
    bell: '<path d="M6 16 L4.5 17.5 L19.5 17.5 L18 16 L18 10.5 A6 6 0 0 0 6 10.5 Z"/><path d="M10 20.5 A2.4 2.4 0 0 0 14 20.5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5 L12 6.5 M12 17.5 L12 20.5 M3.5 12 L6.5 12 M17.5 12 L20.5 12 M6 6 L8.1 8.1 M15.9 15.9 L18 18 M18 6 L15.9 8.1 M8.1 15.9 L6 18"/>',
    chart: '<path d="M4 20 L4 4"/><path d="M4 20 L20 20"/><path d="M7 15 L11 9.5 L14.5 12.5 L19 6"/>',
    monitor: '<rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/><path d="M9 20 L15 20 M12 16.5 L12 20"/>',
    list: '<path d="M4 6 L20 6 M4 12 L20 12 M4 18 L20 18"/>',
    doc: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8.5 8 L15.5 8 M8.5 12 L15.5 12 M8.5 16 L13 16"/>',
    rock: '<path d="M5 16 L7.5 8.5 L11 12 L13.5 6.5 L19 16 Z"/><path d="M11 12 L11 16"/>',
    mill: '<path d="M5.5 8 L18.5 8 L18.5 16 A3.5 3.5 0 0 1 15 19.5 L9 19.5 A3.5 3.5 0 0 1 5.5 16 Z"/><path d="M5.5 12 L18.5 12"/><circle cx="12" cy="8" r="2.2"/>',
    bubble: '<circle cx="8.5" cy="12.5" r="2.6"/><circle cx="14.5" cy="9" r="1.9"/><circle cx="13.5" cy="15.5" r="2.2"/><circle cx="18.5" cy="13" r="1.4"/><path d="M4.5 20 A9 9 0 0 1 19.5 20"/>',
    dam: '<path d="M3.5 18.5 L7 6.5 L17 6.5 L20.5 18.5 Z"/><path d="M7 6.5 L12 3.5 L17 6.5"/><path d="M6 10.5 L9.5 10.5 M10.5 13.5 L13 13.5"/>',
    chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><path d="M9.5 3.5 L9.5 6.5 M14.5 3.5 L14.5 6.5 M9.5 17.5 L9.5 20.5 M14.5 17.5 L14.5 20.5 M3.5 9.5 L6.5 9.5 M3.5 14.5 L6.5 14.5 M17.5 9.5 L20.5 9.5 M17.5 14.5 L20.5 14.5"/><path d="M10 12 L11.5 13.5 L14 11"/>',
    net: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M12 7.2 L5.8 16 M12 7.2 L18.2 16 M7 17.6 L17 17.6"/>',
    check: '<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5"/>',
    warn: '<path d="M12 3.5 L22 20 L2 20 Z"/><path d="M12 9.5 L12 14"/><circle cx="12" cy="16.8" r="0.4"/>',
    down: '<path d="M12 4 L12 19 M6.5 13.5 L12 19 L17.5 13.5"/><path d="M5 4.5 L5 2.5 L19 2.5 L19 4.5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L20.5 20.5"/>',
    play: '<path d="M8 5.5 L19 12 L8 18.5 Z"/>',
    drop: '<path d="M12 3.5 C12 3.5 6 10.5 6 14.5 A6 6 0 0 0 18 14.5 C18 10.5 12 3.5 12 3.5 Z"/>',
    bolt: '<path d="M13 3.5 L5.5 13.5 L11 13.5 L9.5 20.5 L18 10 L12.5 10 Z"/>',
    gauge: '<path d="M4.5 18 A9 9 0 1 1 19.5 18"/><path d="M12 18 L16.5 10.5"/><circle cx="12" cy="18" r="1.6"/>',
    wave: '<path d="M3 12 C5.5 6 8 6 10.5 12 C13 18 15.5 18 18 12 C19.5 8.5 21 8.5 21 12" transform="translate(0,2)"/>',
    camera: '<rect x="3.5" y="7" width="17" height="11.5" rx="2"/><circle cx="12" cy="12.8" r="3.6"/><path d="M8.5 7 L10 4.5 L14 4.5 L15.5 7"/>',
    temp: '<path d="M10 4.5 A2.6 2.6 0 0 0 7.4 7.1 L7.4 14 A4.4 4.4 0 1 0 12.6 14 L12.6 7.1 A2.6 2.6 0 0 0 10 4.5 Z"/><path d="M10 9 L10 16"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    right: '<path d="M9 5 L16 12 L9 19"/>',
    fire: '<path d="M12 3.5 C13 8 16.5 9.5 16.5 14 A4.5 4.5 0 0 1 7.5 14 C7.5 11.5 9 9.5 10 8.5 C10 10.5 11 11.5 11.5 12 C11.8 9.5 12.5 6.5 12 3.5 Z"/>',
    file: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 8 L15 8 M9 12 L15 12 M9 16 L15 16"/>',
    hand: '<path d="M8 11.5 L8 5.5 A1.6 1.6 0 0 1 11.2 5.5 L11.2 10 M11.2 10 L11.2 4 A1.6 1.6 0 0 1 14.4 4 L14.4 10.5 M14.4 10.5 L14.4 5.5 A1.6 1.6 0 0 1 17.6 5.5 L17.6 13.5 C17.6 17 15.5 20 12 20 C9 20 6.8 18 6.2 15.2 L4.8 9.5 A1.6 1.6 0 0 1 8 8.4 Z"/>',
    scale: '<path d="M12 3.5 L6 8 L6 15.5 L12 20 L18 15.5 L18 8 Z"/><path d="M12 8.5 L12 12.5 M12 15 L12 16.5"/>',
    layer: '<path d="M12 3.5 L20 8 L12 12.5 L4 8 Z"/><path d="M4 12.5 L12 17 L20 12.5"/><path d="M4 16.5 L12 21 L20 16.5"/>'
  };
  XK.ic = function (name) {
    var d = ICONS[name];
    return '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none">' + (d || '') + '</svg>';
  };
  XK.injectIcons = function (root) {
    (root || document).querySelectorAll('[data-ic]').forEach(function (el) {
      el.innerHTML = XK.ic(el.getAttribute('data-ic'));
    });
  };

  /* ---------- ECharts 主题 ---------- */
  var THEME = {
    color: ['#29c5ff', '#1fe6c3', '#ffc53d', '#ff8a3d', '#9a6bff', '#2ee6a8', '#3b7cff', '#ff4d5e', '#5d7fa6'],
    backgroundColor: 'transparent',
    textStyle: { color: '#8fb0d6' },
    title: { textStyle: { color: '#d9e7ff', fontSize: 14 } },
    legend: { textStyle: { color: '#8fb0d6' }, itemWidth: 14, itemHeight: 8, icon: 'roundRect' },
    tooltip: {
      backgroundColor: 'rgba(8,22,44,.96)', borderColor: '#1d4a7d',
      textStyle: { color: '#d9e7ff', fontSize: 12 },
      axisPointer: { lineStyle: { color: 'rgba(41,197,255,.5)' }, crossStyle: { color: 'rgba(41,197,255,.5)' } }
    },
    categoryAxis: {
      axisLine: { lineStyle: { color: '#1d4a7d' } },
      axisTick: { show: false },
      axisLabel: { color: '#8fb0d6', fontSize: 11 },
      splitLine: { show: false }
    },
    valueAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8fb0d6', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(20,54,92,.55)', type: 'dashed' } }
    },
    grid: { left: 8, right: 12, top: 30, bottom: 6, containLabel: true }
  };
  XK.themeName = 'xk-industrial';
  if (global.echarts && !global.echarts._xkTheme) {
    global.echarts.registerTheme(XK.themeName, THEME);
    global.echarts._xkTheme = true;
  }

  /* ---------- 图表工厂 ---------- */
  XK.chart = function (id, option, opts) {
    var el = typeof id === 'string' ? document.getElementById(id) : id;
    if (!el || !global.echarts) return null;
    var c = global.echarts.init(el, XK.themeName, { renderer: 'canvas' });
    c.setOption(option);
    XK.charts[id] = c;
    return c;
  };
  XK.resizeAll = function () { Object.keys(XK.charts).forEach(function (k) { XK.charts[k] && XK.charts[k].resize(); }); };
  XK.disposeAll = function () { Object.keys(XK.charts).forEach(function (k) { XK.charts[k] && XK.charts[k].dispose(); }); XK.charts = {}; };

  /* ---------- 功能标签页 ---------- */
  XK.initTabs = function () {
    document.querySelectorAll('[data-tabs]').forEach(function (group) {
      var scopeId = group.getAttribute('data-tabs');
      var scope = document.getElementById(scopeId) || document;
      group.querySelectorAll('[data-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var name = btn.getAttribute('data-tab');
          group.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('active', b === btn); });
          scope.querySelectorAll('[data-panel]').forEach(function (p) {
            var on = p.getAttribute('data-panel') === name;
            p.classList.toggle('active', on);
          });
          requestAnimationFrame(function () {
            Object.keys(XK.charts).forEach(function (k) {
              var c = XK.charts[k];
              if (c && !c.isDisposed()) c.resize();
            });
          });
        });
      });
    });
  };

  /* ---------- 弹窗 ---------- */
  XK.modal = function (html, opts) {
    XK.closeModal();
    opts = opts || {};
    var mask = document.createElement('div');
    mask.className = 'modal-mask';
    var buttons = '';
    (opts.buttons || []).forEach(function (b) {
      buttons += '<button class="btn ' + (b.cls || 'btn-ghost') + '" data-modal-btn="' + (b.key || '') + '">' + b.label + '</button>';
    });
    var wCls = opts.wide ? ' w-lg' : '';
    mask.innerHTML =
      '<div class="modal' + wCls + '">' +
      '<div class="modal-hd"><div class="mh-t">' + (opts.icon ? '<span style="font-size:18px;color:var(--cyan)">' + XK.ic(opts.icon) + '</span>' : '') + '<span>' + (opts.title || '') + '</span></div>' +
      '<div class="modal-x" data-modal-x>✕</div></div>' +
      '<div class="modal-bd">' + html + '</div>' +
      (buttons ? '<div class="modal-ft">' + buttons + '</div>' : '') +
      '</div>';
    (document.querySelector('.screen') || document.body).appendChild(mask);
    XK.injectIcons(mask);
    mask.querySelector('[data-modal-x]').addEventListener('click', XK.closeModal);
    mask.addEventListener('click', function (e) { if (e.target === mask) XK.closeModal(); });
    mask.querySelectorAll('[data-modal-btn]').forEach(function (b) {
      b.addEventListener('click', function () {
        var hit = (opts.buttons || []).filter(function (x) { return x.key === b.getAttribute('data-modal-btn'); })[0];
        if (hit && hit.onclick) hit.onclick();
      });
    });
    document.addEventListener('keydown', XK._escClose);
    return mask;
  };
  XK._escClose = function (e) { if (e.key === 'Escape') XK.closeModal(); };
  XK.closeModal = function () {
    document.removeEventListener('keydown', XK._escClose);
    var m = document.querySelector('.modal-mask');
    if (m) m.remove();
  };

  /* ---------- Toast ---------- */
  XK.toast = function (text, type, dur) {
    var wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      (document.querySelector('.screen') || document.body).appendChild(wrap);
    }
    var icons = { ok: 'check', warn: 'warn', err: 'warn', info: 'bell' };
    var t = document.createElement('div');
    t.className = 'toast ' + (type || 'info');
    t.innerHTML = '<span class="ts-ic">' + XK.ic(icons[type] || 'bell') + '</span><span>' + text + '</span>';
    wrap.appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { t.remove(); }, 380);
    }, dur || 3600);
  };

  /* ---------- 下拉菜单 ---------- */
  XK.initDropdowns = function () {
    document.addEventListener('click', function (e) {
      document.querySelectorAll('.dd.open').forEach(function (d) {
        if (!d.contains(e.target)) d.classList.remove('open');
      });
    });
    document.querySelectorAll('.dd').forEach(function (dd) {
      dd.querySelector('.dd-btn').addEventListener('click', function (e) {
        e.stopPropagation();
        document.querySelectorAll('.dd.open').forEach(function (d) { if (d !== dd) d.classList.remove('open'); });
        dd.classList.toggle('open');
      });
      dd.querySelectorAll('[data-dd-val]').forEach(function (item) {
        item.addEventListener('click', function () {
          var val = item.getAttribute('data-dd-val');
          var label = item.querySelector('.dd-lb') || item;
          var labelEl = dd.querySelector('.dd-label');
          if (labelEl) labelEl.textContent = label.textContent.trim();
          dd.classList.remove('open');
          var act = item.getAttribute('data-act');
          if (act && XK.actions[act]) XK.actions[act](val, item);
          var ev = new CustomEvent('ddchange', { detail: { value: val } });
          dd.dispatchEvent(ev);
        });
      });
    });
  };

  /* ---------- 数字与格式化 ---------- */
  XK.fmt = function (n, dec) {
    if (n === null || n === undefined || isNaN(n)) return '--';
    var d = dec === undefined ? 1 : dec;
    return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  XK.pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  XK.now = function () {
    var d = new Date();
    return XK.pad(d.getHours()) + ':' + XK.pad(d.getMinutes()) + ':' + XK.pad(d.getSeconds());
  };
  XK.hm = function (d) { return XK.pad(d.getHours()) + ':' + XK.pad(d.getMinutes()); };
  XK.hmOffset = function (min) {
    var d = new Date(Date.now() + min * 60000);
    return XK.hm(d);
  };
  XK.rnd = function (a, b, dec) {
    var v = a + Math.random() * (b - a);
    if (dec !== undefined) v = Number(v.toFixed(dec));
    return v;
  };
  XK.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

  /* ---------- 数字滚动 ---------- */
  XK.animateNumber = function (el, to, opts) {
    if (!el) return;
    opts = opts || {};
    var dec = opts.dec !== undefined ? opts.dec : 1;
    var from = parseFloat(el.getAttribute('data-num')) || 0;
    if (isNaN(from)) from = 0;
    var dur = opts.dur || 900;
    var suffix = opts.suffix || '';
    var t0 = null;
    var step = function (ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var ease = 1 - Math.pow(1 - p, 3);
      var v = from + (to - from) * ease;
      el.textContent = XK.fmt(v, dec) + suffix;
      el.setAttribute('data-num', v);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- 表格渲染 ---------- */
  XK.renderTable = function (el, cfg) {
    if (!el) return;
    var h = '<tr>' + cfg.head.map(function (x) { return '<th' + (x.center ? ' style="text-align:center"' : '') + '>' + x.t + '</th>'; }).join('') + '</tr>';
    var rows = cfg.rows.map(function (r) {
      return '<tr>' + r.map(function (cell) {
        if (cell && typeof cell === 'object') {
          var cls = [];
          if (cell.c) cls.push('c-' + cell.c);
          if (cell.center) cls.push('center');
          if (cell.bold) cls.push('num');
          return '<td class="' + cls.join(' ') + '">' + cell.v + '</td>';
        }
        return '<td>' + (cell === undefined || cell === null ? '' : cell) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    el.innerHTML = '<table class="tbl">' + h + rows + '</table>';
  };

  /* ---------- 告警列表渲染 ---------- */
  XK.renderAlerts = function (el, items, onclick) {
    if (!el) return;
    var lvlName = { 1: '一级', 2: '二级', 3: '三级', 4: '四级' };
    el.innerHTML = items.map(function (it, i) {
      var lvl = it.lvl === 'ok' ? '' : '<span class="lvl lvl-' + it.lvl + '">' + (lvlName[it.lvl] || '提示') + '</span>';
      var dotCls = it.lvl === 1 ? 'err' : it.lvl === 2 ? 'warn' : it.lvl === 3 ? 'info' : 'ok';
      if (it.lvl === 'ok') dotCls = 'ok';
      return '<div class="alert-item' + (it.alerting ? ' alerting' : '') + '" data-alert-idx="' + i + '">' +
        '<span class="dot ' + dotCls + ' ' + (it.alerting ? 'pulse' : '') + '" style="margin-top:4px"></span>' +
        '<div class="ai-main"><div class="ai-title">' + lvl + '<b>' + it.title + '</b>' +
        (it.tag ? '<span class="tag ' + it.tagCls + '">' + it.tag + '</span>' : '') + '</div>' +
        (it.desc ? '<div class="ai-desc">' + it.desc + '</div>' : '') + '</div>' +
        '<div class="ai-time">' + it.time + '</div></div>';
    }).join('') || '<div class="empty-hint"><span class="eh-ic" data-ic="check"></span>当前无未处置告警</div>';
    XK.injectIcons(el);
    if (onclick) {
      el.querySelectorAll('[data-alert-idx]').forEach(function (node) {
        node.addEventListener('click', function () { onclick(items[+node.getAttribute('data-alert-idx')]); });
      });
    }
  };

  /* ---------- 事件流 / 日志 ---------- */
  XK.pushEvent = function (el, ev) {
    if (!el) return;
    var node = document.createElement('div');
    node.className = 'event-item';
    node.innerHTML = '<span class="ev-ic ic-' + ev.ic + '" data-ic="' + ev.icon + '"></span>' +
      '<span class="ev-txt">' + ev.txt + '</span><span class="ev-time">' + (ev.time || XK.now()) + '</span>';
    XK.injectIcons(node);
    el.insertBefore(node, el.firstChild);
    while (el.children.length > 12) el.removeChild(el.lastChild);
  };
  XK.pushLog = function (el, ev) {
    if (!el) return;
    var node = document.createElement('div');
    node.className = 'log-item';
    node.innerHTML = '<span class="lg-time">' + (ev.time || XK.now()) + '</span>' +
      '<span class="lg-tag ' + (ev.tagCls || 'tag info') + '" style="padding:0 6px;font-size:11px;border-radius:3px">' + ev.tag + '</span>' +
      '<span class="lg-txt">' + ev.txt + '</span>';
    el.insertBefore(node, el.firstChild);
    while (el.children.length > 40) el.removeChild(el.lastChild);
  };
  XK.startStream = function (el, pool, interval) {
    var stopped = false;
    var timer = setInterval(function () {
      if (stopped || document.hidden) return;
      var ev = XK.pick(pool);
      XK.pushEvent(el, ev);
    }, interval || 7000);
    XK._streams.push(timer);
    return function () { stopped = true; clearInterval(timer); };
  };
  XK.startJitter = function (interval, fn) {
    var stopped = false;
    var timer = setInterval(function () { if (!stopped && !document.hidden) fn(); }, interval);
    XK._jitters.push(timer);
    return function () { stopped = true; clearInterval(timer); };
  };

  /* ---------- 顶部状态标签 ---------- */
  XK.setStatus = function (el, state) {
    if (!el) return;
    var map = {
      ok: { cls: 'ok', txt: '运行正常' },
      warn: { cls: 'warn', txt: '预警处置中' },
      err: { cls: 'err', txt: '故障处置中' }
    };
    var s = map[state];
    if (!s) return;
    el.className = 'tb-status ' + s.cls;
    el.innerHTML = '<span class="dot ' + s.cls + (state !== 'ok' ? ' pulse' : ' pulse-cyan') + '"></span>' + s.txt;
  };

  /* ---------- KPI 数字初始值 ---------- */
  XK.initKpi = function (root) {
    (root || document).querySelectorAll('.kpi-num').forEach(function (el) {
      var v = parseFloat(el.textContent.replace(/[^\d.]/g, ''));
      if (!isNaN(v)) el.setAttribute('data-num', v);
    });
  };

  /* ---------- 初始化 ---------- */
  XK.boot = function () {
    XK.fitScreen();
    global.addEventListener('resize', XK.fitScreen);
    XK.clock();
    XK.injectIcons();
    XK.initTabs();
    XK.initDropdowns();
    XK.initKpi();
  };
  document.addEventListener('DOMContentLoaded', XK.boot);

  global.XK = XK;
})(window);
