/* 成均AI · 后市场 AI 交易助手 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { metric: 'inquiry', fs: '全部', page: 1 };
  var PER = 10;
  var METRICS = [
    { key: 'inquiry', name: '询价量', unit: '单', color: '#fbbf24' },
    { key: 'deal', name: '成交量', unit: '单', color: '#34d399' },
    { key: 'gmv', name: '成交额', unit: '万元', color: '#f5b03c' },
    { key: 'acc', name: '识别准确率', unit: '%', color: '#60a5fa' }
  ];
  var MODS = ['全部'].concat(D.AUDITS.map(function (a) { return a.mod; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; }));

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var m = METRICS.filter(function (x) { return x.key === st.metric; })[0];
    var audits = st.fs === '全部' ? D.AUDITS : D.AUDITS.filter(function (a) { return a.mod === st.fs; });
    var pages = Math.max(1, Math.ceil(audits.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = audits.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">转化漏斗 · 趋势 · 审计日志 · 系统设置 · 运营决策支持</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-export="1">' + UI.icon('down', 14) + ' 导出审计日志</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';
    /* 转化漏斗 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 交易转化漏斗（本月）</div>';
    var maxF = D.FUNNEL[0].v;
    D.FUNNEL.forEach(function (f, i) {
      var rate = i === 0 ? '100%' : Math.round(f.v / D.FUNNEL[i - 1].v * 100) + '%';
      html += '<div class="funnel-row" data-stage="' + f.stage + '" style="cursor:pointer">' +
        '<span class="fk">' + f.stage + '</span>' +
        '<span class="fbar"><i style="width:' + Math.round(f.v / maxF * 100) + '%"></i></span>' +
        '<span class="fv">' + f.v + ' <span style="color:var(--text3);font-size:10px">· ' + rate + '</span></span></div>';
    });
    html += '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">点击各阶段查看下钻说明</div></div>';

    /* 趋势图 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 关键趋势（近 12 周）' +
      '<div class="toolbar" style="margin:0 0 0 8px;flex:1;justify-content:flex-end">' +
      METRICS.map(function (x) {
        return '<button class="filter-chip ' + (st.metric === x.key ? 'on' : '') + '" data-mt="' + x.key + '" style="height:24px;font-size:10.5px">' + x.name + '</button>';
      }).join('') + '</div></div>' +
      '<svg id="trend-svg" width="100%" height="210" viewBox="0 0 460 210"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:6px">最新值 <b class="num" style="color:' + m.color + '">' + D.TRENDS[m.key][11] + '</b> ' + m.unit + '</div></div>';
    html += '</div>';

    /* 审计日志 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 审计日志 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（关键操作自动留痕）</span>' +
      '<div class="toolbar" style="margin:0 0 0 8px;flex:1;justify-content:flex-end;flex-wrap:wrap">' +
      MODS.map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-af="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<div style="max-height:260px;overflow-y:auto">';
    rows.forEach(function (a) {
      html += '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5, 16) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.who) + ' · ' + UI.esc(a.act) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span></span></div>';
    });
    html += '</div><div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + audits.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    /* 设置 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 系统设置</div>' +
      '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="form-row"><div class="label">识别复核阈值（%）</div><input class="input num" type="number" value="90" id="set-rec"></div>' +
      '<div class="form-row"><div class="label">比价超时（秒）</div><input class="input num" type="number" value="90" id="set-timeout"></div>' +
      '<div class="form-row"><div class="label">库存警戒系数</div><input class="input num" type="number" value="1.5" id="set-warn"></div>' +
      '<div style="display:flex;align-items:flex-end;padding-bottom:12px"><button class="btn primary" data-save="1">' + UI.icon('check', 14) + ' 保存设置</button></div></div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:6px">修改将写入审计日志并即时生效</div></div>';

    root.innerHTML = html;
    drawTrend(root, m);

    root.querySelectorAll('[data-mt]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-mt'); window.TX_MODS.m12.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-af]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-af'); st.page = 1; window.TX_MODS.m12.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.TX_MODS.m12.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-stage]').forEach(function (r) {
      r.addEventListener('click', function () { stageDetail(r.getAttribute('data-stage')); });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('审计日志_' + Date.now() + '.csv', ['时间', '模块', '操作人', '动作', '对象'],
        D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.mod, a.who, a.act, a.obj]; }));
      window.TX_LOG('洞察', '导出审计日志', D.AUDITS.length + ' 条');
      UI.toast('已导出审计日志');
    });
    root.querySelector('[data-save]').addEventListener('click', function () {
      window.TX_LOG('洞察', '更新系统设置', '识别阈值/比价超时/警戒系数');
      UI.toast('系统设置已保存并即时生效');
    });
  });

  function drawTrend(root, m) {
    var svg = root.querySelector('#trend-svg');
    if (!svg) return;
    var data = D.TRENDS[m.key];
    var W = 460, H = 210, pad = 26;
    var min = Math.min.apply(null, data) * 0.9, max = Math.max.apply(null, data) * 1.05;
    var range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - 26 - (H - 52) * (v - min) / range; }
    var pts = data.map(function (v, i) { return px(i) + ',' + py(v); });
    var g = '<polygon points="' + pad + ',' + (H - 26) + ' ' + pts.join(' ') + ' ' + (W - pad) + ',' + (H - 26) + '" fill="' + m.color + '18"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + m.color + '" stroke-width="1.8"/>';
    data.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="3" fill="' + m.color + '"><title>第 ' + (i + 1) + ' 周 · ' + v + ' ' + m.unit + '</title></circle>';
    });
    g += '<text x="' + (W - pad) + '" y="' + (H - 4) + '" font-size="9" fill="#5f7284" text-anchor="end">W1 → W12</text>';
    svg.innerHTML = g;
  }

  function stageDetail(stage) {
    var map = {
      '询价': '本月共收到 428 条询价，来源含会话询价、识别联动与批量询价。',
      '报价': '342 条询价进入比价并生成报价单，转化率 80%。',
      '成交': '189 张报价单确认成交，成交转化率 55%。',
      '复购': '96 家客户产生复购，复购率 51%。'
    };
    UI.drawer('转化漏斗 · ' + stage, '<div style="font-size:12.8px;line-height:2;padding:8px">' + UI.esc(map[stage] || '暂无数据') + '</div>', '<button class="btn" data-f="c">关闭</button>', 460);
    document.querySelector('.drawer [data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
