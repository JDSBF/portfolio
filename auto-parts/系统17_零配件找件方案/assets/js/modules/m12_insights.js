/* 成均AI · 零配件找件方案 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { metric: 'find', fs: '全部', page: 1 };
  var METRICS = [
    { key: 'find', name: '找件量', unit: '次', color: '#38bdf8' },
    { key: 'parse', name: '解析量', unit: '次', color: '#34d399' },
    { key: 'cust', name: '客户数', unit: '家', color: '#f5b03c' },
    { key: 'mismatch', name: '不匹配率', unit: '%', color: '#f87171' }
  ];
  var PER = 12;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var m = METRICS.filter(function (x) { return x.key === st.metric; })[0];
    var audits = st.fs === '全部' ? D.AUDITS : D.AUDITS.filter(function (a) { return a.mod === st.fs; });
    var pages = Math.max(1, Math.ceil(audits.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = audits.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">找件趋势 · 客户分析 · 审计日志 20 条 · 系统设置</div></div></div>';

    /* 趋势 */
    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 找件趋势（近 12 周）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      METRICS.map(function (x) {
        return '<button class="filter-chip ' + (st.metric === x.key ? 'on' : '') + '" data-mt="' + x.key + '" style="height:24px;font-size:10.5px">' + x.name + '</button>';
      }).join('') + '</div></div>' +
      '<svg id="trend-svg" width="100%" height="240" viewBox="0 0 640 240"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:6px">当前：' + UI.esc(m.name) + ' · 最新值 <b class="num" style="color:' + m.color + '">' + D.TRENDS[m.key][11] + '</b> ' + m.unit + '</div></div>';

    /* 客户分析 */
    html += '<div class="card"><div class="card-title">' + UI.icon('car', 14) + ' 客户订阅构成</div>';
    var subs = ['在服', '试用', '到期', '停用'];
    var total = D.CUSTOMERS.length;
    subs.forEach(function (s) {
      var n = D.CUSTOMERS.filter(function (c) { return c.sub === s; }).length;
      var color = s === '在服' ? 'var(--green)' : s === '试用' ? 'var(--blue)' : s === '到期' ? 'var(--amber)' : 'var(--text3)';
      html += '<div class="metric-row"><div class="mk">' + s + '</div><div class="mbar"><i style="width:' + Math.round(n / total * 100) + '%;background:' + color + '"></i></div>' +
        '<div class="mv">' + n + ' 家</div></div>';
    });
    html += '<div style="font-size:11px;color:var(--text3);margin-top:8px">在服 ' + D.CUSTOMERS.filter(function (c) { return c.sub === '在服'; }).length + ' 家 · 到期提醒 ' + D.CUSTOMERS.filter(function (c) { return c.sub === '到期'; }).length + ' 家</div></div>';
    html += '</div>';

    /* 审计日志 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 审计日志 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（关键操作自动留痕）</span>' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '找件', 'VIN', '适配', '客户', '渠道', '数据服务', '培训', '营销', '智能体', '洞察', 'OE'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-af="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<div style="max-height:250px;overflow-y:auto">';
    rows.forEach(function (a) {
      html += '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5, 16) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.who) + ' · ' + UI.esc(a.act) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span></span></div>';
    });
    html += '</div><div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + audits.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    /* 系统设置 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 系统设置</div>' +
      '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="form-row"><div class="label">不匹配率阈值（%）</div><input class="input num" type="number" value="5" id="set-mismatch"></div>' +
      '<div class="form-row"><div class="label">订阅到期提醒提前（天）</div><input class="input num" type="number" value="7" id="set-expire"></div>' +
      '<div class="form-row"><div class="label">找件流式间隔（毫秒）</div><input class="input num" type="number" value="140" id="set-stream"></div>' +
      '<div style="display:flex;align-items:flex-end;padding-bottom:12px"><button class="btn primary" data-save="1">' + UI.icon('check', 14) + ' 保存设置</button></div></div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:6px">修改将写入审计日志并即时生效</div></div>';

    root.innerHTML = html;
    drawTrend(root, m);

    root.querySelectorAll('[data-mt]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.metric = c.getAttribute('data-mt');
        window.FIND_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-af]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.fs = c.getAttribute('data-af');
        st.page = 1;
        window.FIND_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page = parseInt(b.getAttribute('data-pg'), 10);
        window.FIND_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-save]').addEventListener('click', function () {
      window.FIND_LOG('洞察', '更新系统阈值', '不匹配率/到期提醒/流式间隔');
      UI.toast('系统设置已保存并即时生效');
    });
  });

  function drawTrend(root, m) {
    var svg = root.querySelector('#trend-svg');
    if (!svg) return;
    var data = D.TRENDS[m.key];
    var W = 640, H = 240, pad = 30;
    var min = Math.min.apply(null, data) * 0.92, max = Math.max.apply(null, data) * 1.06;
    var range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - 26 - (H - 50) * (v - min) / range; }
    var linePts = data.map(function (v, i) { return px(i) + ',' + py(v); });
    var g = '';
    g += '<polygon points="' + pad + ',' + (H - 26) + ' ' + linePts.join(' ') + ' ' + (W - pad) + ',' + (H - 26) + '" fill="' + m.color + '18"/>';
    g += '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="' + m.color + '" stroke-width="1.8"/>';
    data.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="3" fill="' + m.color + '"><title>第 ' + (i + 1) + ' 周 · ' + v + ' ' + m.unit + '</title></circle>';
    });
    g += '<text x="' + (W - pad) + '" y="' + (H - 4) + '" font-size="10" fill="#5f7284" text-anchor="end">W1 → W12</text>';
    svg.innerHTML = g;
  }
})();
