/* 成均AI · FDE 质量前置平台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;

  var st = { metric: 'detect', fs: '全部', page: 1 };
  var METRICS = [
    { key: 'detect', name: '视觉检出率', unit: '%', color: '#22d3ee' },
    { key: 'zero', name: '0km 投诉率', unit: 'ppm', color: '#34d399' },
    { key: 'market', name: '市场投诉率', unit: 'ppm', color: '#f5b03c' },
    { key: 'cycle', name: '平均闭环周期', unit: '小时', color: '#60a5fa' },
    { key: 'poke', name: '防错生效数', unit: '项', color: '#a78bfa' }
  ];
  var PER = 12;

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var m = METRICS.filter(function (x) { return x.key === st.metric; })[0];
    var audits = st.fs === '全部' ? D.AUDITS : D.AUDITS.filter(function (a) { return a.mod === st.fs; });
    var pages = Math.max(1, Math.ceil(audits.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = audits.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 · 帕累托 · 产线对比 · 周报 · 系统设置 · 审计日志</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-week="1">' + UI.icon('edit', 14) + ' 生成周报</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:0">';
    /* 趋势 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 关键趋势（近 12 周）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      METRICS.map(function (x) {
        return '<button class="filter-chip ' + (st.metric === x.key ? 'on' : '') + '" data-mt="' + x.key + '" style="height:24px;font-size:10.5px">' + x.name + '</button>';
      }).join('') + '</div></div>' +
      '<svg id="trend-svg" width="100%" height="240" viewBox="0 0 640 240"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:6px">当前：' + UI.esc(m.name) + ' · 最新值 <b class="num" style="color:' + m.color + '">' + D.TRENDS[m.key][11] + '</b> ' + m.unit + '</div></div>';

    /* 帕累托 */
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 缺陷类型帕累托（本月）</div>' +
      '<div style="max-height:300px">';
    var total = D.PARETO.reduce(function (s, p) { return s + p.v; }, 0);
    var acc = 0;
    D.PARETO.forEach(function (p, i) {
      acc += p.v;
      html += '<div class="dist-row"><div class="dk" style="width:130px;text-align:right">' + UI.esc(p.t) + '</div>' +
        '<div class="dbar"><i style="width:' + Math.round(p.v / D.PARETO[0].v * 100) + '%;background:' + (i < 3 ? 'linear-gradient(90deg,#0284c7,#22d3ee)' : 'linear-gradient(90deg,#334155,#475569)') + '"></i></div>' +
        '<div class="dv" style="width:70px;text-align:right">' + p.v + ' · ' + Math.round(acc / total * 100) + '%</div></div>';
    });
    html += '</div></div>';
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr;margin-top:12px">';
    /* 产线对比 */
    html += '<div class="card"><div class="card-title">' + UI.icon('dash', 14) + ' 产线对比（本周）</div>' +
      '<table class="tbl"><thead><tr><th>指标</th><th>A 线</th><th>B 线</th><th>C 线</th></tr></thead><tbody>' +
      '<tr><td>缺陷拦截</td><td class="num">48</td><td class="num">31</td><td class="num">23</td></tr>' +
      '<tr><td>平均闭环</td><td class="num">18h</td><td class="num">22h</td><td class="num">27h</td></tr>' +
      '<tr><td>防错生效</td><td class="num">7</td><td class="num">5</td><td class="num">3</td></tr>' +
      '<tr><td>SPC 达标</td><td><span class="badge green">100%</span></td><td><span class="badge green">100%</span></td><td><span class="badge amber">75%</span></td></tr></tbody></table>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:8px">C 线拆解扭矩 CPK 1.26 低于警戒线，已在整改</div></div>';

    /* 审计日志 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 审计日志 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（关键操作自动留痕）</span>' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '事件台', '根因', '整改', '防错', 'SPC', '视觉', '智能体', '团队', '投诉'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-af="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<div style="max-height:250px;overflow-y:auto">';
    rows.forEach(function (a) {
      html += '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5, 16) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.who) + ' · ' + UI.esc(a.act) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span></span></div>';
    });
    html += '</div><div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';
    html += '</div>';

    /* 系统设置 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 系统设置</div>' +
      '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="form-row"><div class="label">SLA 响应时限（分钟）</div><input class="input num" type="number" value="15" id="set-sla"></div>' +
      '<div class="form-row"><div class="label">超时升级阈值（分钟）</div><input class="input num" type="number" value="10" id="set-up"></div>' +
      '<div class="form-row"><div class="label">智能体复核阈值（%）</div><input class="input num" type="number" value="90" id="set-th"></div>' +
      '<div style="display:flex;align-items:flex-end;padding-bottom:12px"><button class="btn primary" data-save="1">' + UI.icon('check', 14) + ' 保存设置</button></div></div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:6px">修改将写入审计日志并即时生效</div></div>';

    root.innerHTML = html;
    drawTrend(root, m);
    root.querySelectorAll('[data-mt]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.metric = c.getAttribute('data-mt');
        window.FDE_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-af]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.fs = c.getAttribute('data-af');
        st.page = 1;
        window.FDE_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page = parseInt(b.getAttribute('data-pg'), 10);
        window.FDE_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-week]').addEventListener('click', function () {
      var open = D.EVENTS.filter(function (e) { return e.status !== '已闭环'; }).length;
      var closed = D.EVENTS.filter(function (e) { return e.status === '已闭环'; }).length;
      var body = '<div class="sec-title">第 49 周质量周报（草稿 · 待人工复核）</div>' +
        '<div style="font-size:12.8px;line-height:2;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:14px">' +
        '1. 缺陷拦截：本周拦截 128 件，闭环 ' + closed + ' 件，进行中 ' + open + ' 件，平均闭环周期 21 小时。<br>' +
        '2. 0km / 市场投诉率：0.6 ppm / 2.1 ppm，均低于年度目标。<br>' +
        '3. SPC：12 组参数中 10 组 CPK ≥ 1.33，C 线拆解扭矩（1.26）列入下周整改重点。<br>' +
        '4. 防错：新生效 2 项，累计拦截 486 次；待审批 1 项、验证中 3 项。<br>' +
        '5. 智能体：初判 4,212 件，人工复核 6 件，周报由报告生成智能体起草。</div>';
      var md = UI.modal('周报生成', body,
        '<button class="btn" data-f="c">关闭</button>' +
        '<button class="btn primary" data-f="ok">' + UI.icon('down', 14) + ' 复核通过并导出</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        window.FDE_LOG('洞察', '生成周报', '第49周');
        UI.exportCSV('FDE质量周报_第49周.csv', ['项目', '内容'], [
          ['缺陷拦截', '128 件'], ['闭环', closed + ' 件'], ['0km 投诉率', '0.6 ppm'], ['市场投诉率', '2.1 ppm'], ['平均闭环周期', '21 小时']
        ]);
        UI.closeModal();
        UI.toast('周报已复核通过并导出');
      });
    });
    root.querySelector('[data-save]').addEventListener('click', function () {
      window.FDE_LOG('洞察', '更新系统设置', 'SLA/升级阈值/复核阈值');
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
    var g = '';
    var linePts = data.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polygon points="' + pad + ',' + (H - 26) + ' ' + linePts.join(' ') + ' ' + (W - pad) + ',' + (H - 26) + '" fill="' + m.color + '18"/>';
    g += '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="' + m.color + '" stroke-width="1.8"/>';
    data.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="3" fill="' + m.color + '"><title>第 ' + (i + 1) + ' 周 · ' + v + ' ' + m.unit + '</title></circle>';
    });
    g += '<text x="' + (W - pad) + '" y="' + (H - 4) + '" font-size="10" fill="#5f7284" text-anchor="end">W1 → W12</text>';
    svg.innerHTML = g;
  }
})();
