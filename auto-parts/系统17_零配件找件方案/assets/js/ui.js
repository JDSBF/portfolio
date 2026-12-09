/* ============================================================
   成均AI · 汽配智链平台 — 通用 UI 组件库
   ============================================================ */
(function () {
  'use strict';

  var I = {};
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- 图标集（线性风格，stroke=currentColor） ---------- */
  function icon(name, size, extra) {
    var s = size || 16;
    var body = I[name] || I.dot;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + body + '</svg>';
  }
  I.dot = '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>';
  I.dash = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M9 9v10M15 9v10"/>';
  I.boxes = '<rect x="3" y="8" width="7" height="7" rx="1.5"/><rect x="14" y="8" width="7" height="7" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5" opacity=".4"/><rect x="14" y="15" width="7" height="6" rx="1.5" opacity=".4"/>';
  I.graph = '<circle cx="5.5" cy="6" r="2"/><circle cx="18.5" cy="6" r="2"/><circle cx="12" cy="18" r="2.4"/><path d="M7.2 7l3.4 8.2M10.6 15.2l5-6.9"/>';
  I.car = '<path d="M5 13l1.6-4.2A2 2 0 0 1 8.5 7.5h7a2 2 0 0 1 1.9 1.3L19 13"/><rect x="3.5" y="13" width="17" height="5" rx="1.6"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/><path d="M8 10.5h8"/>';
  I.bot = '<rect x="4" y="7" width="16" height="12" rx="2.4"/><circle cx="9.4" cy="13" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.6" cy="13" r="1.15" fill="currentColor" stroke="none"/><path d="M9 17.6c.9.7 2 1.05 3 1.05s2.1-.35 3-1.05"/><circle cx="12" cy="4.6" r="1.5"/><path d="M12 6.1V7"/>';
  I.send = '<path d="M4 12l16-7-4.5 16-4-6.3-7.5-2.7z"/><path d="M15.5 14.7L20 5"/>';
  I.upload = '<path d="M12 15V4"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M4 14.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3.5"/>';
  I.shield = '<path d="M12 3l7.5 3v5.4c0 4.6-3.1 8.2-7.5 9.6-4.4-1.4-7.5-5-7.5-9.6V6z"/><path d="M9 11.8l2.1 2.1 4-4.2"/>';
  I.bell = '<path d="M6 9.5a6 6 0 0 1 12 0c0 4.5 1.6 5.5 1.6 5.5H4.4S6 14 6 9.5z"/><path d="M10 18.5a2.1 2.1 0 0 0 4 0"/>';
  I.search = '<circle cx="10.8" cy="10.8" r="6.4"/><path d="M15.6 15.6L21 21"/>';
  I.plus = '<path d="M12 5v14M5 12h14"/>';
  I.down = '<path d="M7 10l5 5 5-5"/>';
  I.x = '<path d="M6 6l12 12M18 6L6 18"/>';
  I.check = '<path d="M5 12.5l4.5 4.5L19 7"/>';
  I.chev = '<path d="M9 5l7 7-7 7"/>';
  I.chevL = '<path d="M15 5l-7 7 7 7"/>';
  I.warn = '<path d="M12 3.5L21.5 20h-19z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r=".4" fill="currentColor"/>';
  I.info = '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.2"/><circle cx="12" cy="8" r=".4" fill="currentColor"/>';
  I.okc = '<circle cx="12" cy="12" r="8.6"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/>';
  I.edit = '<path d="M4 20h4.2L19.5 8.7a2.1 2.1 0 0 0-3-3L5.2 17z"/><path d="M14.8 6.6l2.6 2.6"/>';
  I.copy = '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>';
  I.filter = '<path d="M4 5h16M7 12h10M10 19h4"/>';
  I.cal = '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/>';
  I.link = '<path d="M10 14a4 4 0 0 0 6 .6l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4"/><path d="M14 10a4 4 0 0 0-6-.6l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4"/>';
  I.logout = '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4"/><path d="M6.5 12H21"/>';
  I.refresh = '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 3.5V8h-4.5"/>';
  I.scan = '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M4 12h16"/>';
  I.globe = '<circle cx="12" cy="12" r="8.6"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3.4c2.5 2.4 3.8 5.3 3.8 8.6s-1.3 6.2-3.8 8.6c-2.5-2.4-3.8-5.3-3.8-8.6S9.5 5.8 12 3.4z"/>';
  I.eye = '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.7"/>';
  I.history = '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/><path d="M12 8v4.4l3 1.8"/>';
  I.ai = '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z"/>';

  /* ---------- 工具函数 ---------- */
  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtMoney(n) {
    if (n === 0) return '—';
    return '¥' + Number(n).toLocaleString('zh-CN', { minimumFractionDigits: n % 1 ? 1 : 0, maximumFractionDigits: 2 });
  }
  function fmtNum(n) { return Number(n).toLocaleString('zh-CN'); }
  function relTime(ts) {
    var d = Date.now() - ts;
    if (d < 60e3) return '刚刚';
    if (d < 3600e3) return Math.floor(d / 60e3) + ' 分钟前';
    if (d < 86400e3) return Math.floor(d / 3600e3) + ' 小时前';
    return Math.floor(d / 86400e3) + ' 天前';
  }
  function fmtDT(ts) {
    var d = new Date(ts);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function confColor(c) {
    if (c >= 95) return '#34d399';
    if (c >= 88) return '#f5b03c';
    return '#f87171';
  }

  /* ---------- Toast ---------- */
  function toast(msg, type, ms) {
    var root = document.getElementById('toast-root');
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    var ic = type === 'warn' ? 'warn' : type === 'error' ? 'warn' : 'okc';
    el.innerHTML = '<span class="ic">' + icon(ic, 16) + '</span><div class="flex1">' + esc(msg) + '</div><span class="close">' + icon('x', 13) + '</span>';
    root.appendChild(el);
    var kill = function () { el.style.transition = 'all .25s'; el.style.opacity = '0'; el.style.transform = 'translateX(30px)'; setTimeout(function () { el.remove(); }, 260); };
    el.querySelector('.close').onclick = kill;
    setTimeout(kill, ms || 3600);
  }

  /* ---------- 遮罩 + 抽屉 + 弹窗 ---------- */
  function overlay(onclick) {
    var o = document.createElement('div');
    o.className = 'overlay';
    if (onclick) o.onclick = onclick;
    return o;
  }
  function drawer(title, bodyHtml, footHtml, width) {
    var o = overlay(closeDrawer);
    var d = document.createElement('div');
    d.className = 'drawer';
    if (width) d.style.width = width + 'px';
    d.innerHTML = '<div class="drawer-head"><div class="t">' + esc(title) + '</div><button class="close-x">' + icon('x', 18) + '</button></div>' +
      '<div class="drawer-body">' + bodyHtml + '</div>' +
      (footHtml ? '<div class="drawer-foot">' + footHtml + '</div>' : '');
    var host = document.getElementById('overlay-root');
    host.appendChild(o); host.appendChild(d);
    d.querySelector('.close-x').onclick = closeDrawer;
    return d;
  }
  function modal(title, bodyHtml, footHtml, width) {
    var o = overlay(closeModal);
    var m = document.createElement('div');
    m.className = 'modal';
    if (width) m.style.width = width + 'px';
    m.innerHTML = '<div class="modal-head"><span>' + esc(title) + '</span><button class="close-x">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' + bodyHtml + '</div>' +
      (footHtml ? '<div class="modal-foot">' + footHtml + '</div>' : '');
    var host = document.getElementById('overlay-root');
    host.appendChild(o); host.appendChild(m);
    m.querySelector('.close-x').onclick = closeModal;
    return m;
  }
  function closeOverlays() {
    var host = document.getElementById('overlay-root');
    host.querySelectorAll('.modal').forEach(function (n) { n.remove(); });
    host.querySelectorAll('.drawer').forEach(function (n) { n.remove(); });
    host.querySelectorAll('.overlay').forEach(function (n) { n.remove(); });
  }
  function closeDrawer() { closeOverlays(); }
  function closeModal() { closeOverlays(); }

  /* ---------- CSV 导出 ---------- */
  function exportCSV(filename, head, rows) {
    function cell(v) {
      v = v === null || v === undefined ? '' : String(v);
      return '"' + v.replace(/"/g, '""') + '"';
    }
    var lines = [head.map(cell).join(',')];
    rows.forEach(function (r) { lines.push(r.map(cell).join(',')); });
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1200);
  }

  /* ---------- 迷你图 ---------- */
  function sparkline(values, w, h, color) {
    w = w || 120; h = h || 30;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var range = max - min || 1;
    var pts = values.map(function (v, i) {
      var x = 2 + (w - 4) * i / (values.length - 1);
      var y = h - 3 - (h - 6) * (v - min) / range;
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    var id = 'sp' + Math.random().toString(36).slice(2, 8);
    return '<svg class="spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + (color || '#22d3ee') + '" stop-opacity=".28"/>' +
      '<stop offset="1" stop-color="' + (color || '#22d3ee') + '" stop-opacity="0"/></linearGradient></defs>' +
      '<polygon points="2,' + h + ' ' + pts.join(' ') + ' ' + (w - 2) + ',' + h + '" fill="url(#' + id + ')"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + (color || '#22d3ee') + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- 环形进度 ---------- */
  function ring(pct, size, color, label) {
    var r = (size - 10) / 2;
    var c = 2 * Math.PI * r;
    var off = c * (1 - pct / 100);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#1d2a38" stroke-width="7"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (color || '#22d3ee') + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg>';
  }

  /* ---------- 徽标 ---------- */
  function statusBadge(s) {
    var map = {
      '在用': 'green', '量产': 'green', '售后件': 'blue', '试制': 'amber',
      '已发布': 'green', '待审核': 'amber', '校验中': 'blue', '校验失败': 'red', '排队中': 'gray',
      '待处理': 'amber', '处理中': 'blue', '已采纳': 'green', '已驳回': 'red'
    };
    return '<span class="badge ' + (map[s] || 'gray') + '"><i class="dot"></i>' + esc(s) + '</span>';
  }

  /* ---------- 空态 ---------- */
  function empty(msg) {
    return '<div class="empty"><div class="big">◎</div>' + esc(msg || '暂无数据') + '</div>';
  }

  window.CJ = window.CJ || {};
  window.UI = {
    icon: icon, esc: esc, fmtMoney: fmtMoney, fmtNum: fmtNum, relTime: relTime, fmtDT: fmtDT,
    confColor: confColor, toast: toast, drawer: drawer, modal: modal, closeDrawer: closeDrawer, closeModal: closeModal,
    exportCSV: exportCSV, sparkline: sparkline, ring: ring, statusBadge: statusBadge, empty: empty,
    SVGNS: SVGNS
  };
})();
