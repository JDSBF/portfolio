/* 成均AI · NPI 质量同步导入平台 — M12 组合洞察与设置 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var st = { mt: 'cycle', fa: '全部', page: 1 };
  var METRICS = [
    { key: 'cycle', name: '导入周期（天）', color: '#818cf8', unit: '天' },
    { key: 'pass', name: '阶段门一次通过率', color: '#34d399', unit: '%' },
    { key: 'defectClose', name: '试产缺陷关闭率', color: '#fbbf24', unit: '%' }
  ];
  var PER = 12;

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var m = METRICS.filter(function (x) { return x.key === st.mt; })[0];
    var audits = st.fa === '全部' ? D.AUDITS : D.AUDITS.filter(function (a) { return a.mod === st.fa; });
    var pages = Math.max(1, Math.ceil(audits.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = audits.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">组合洞察与设置<span class="tag">PORTFOLIO</span></div>' +
      '<div class="page-desc">组合健康度 · 趋势 · 导入报告 · 系统设置 · 审计日志</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-report="1">' + UI.icon('edit', 14) + ' 生成导入报告</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr">';
    /* 趋势 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 组合趋势（近 8 个项目）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      METRICS.map(function (x) {
        return '<button class="filter-chip ' + (st.mt === x.key ? 'on' : '') + '" data-mt="' + x.key + '" style="height:24px;font-size:10.5px">' + x.name + '</button>';
      }).join('') + '</div></div>' +
      '<svg id="pf-trend" width="100%" height="230" viewBox="0 0 600 230"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:6px">最新值 <b class="num" style="color:' + m.color + '">' + D.TRENDS[m.key][7] + '</b> ' + m.unit + ' · 项目 NPI-2602 → NPI-2609</div></div>';

    /* 健康度 */
    html += '<div class="card"><div class="card-title">' + UI.icon('dash', 14) + ' 项目组合健康度（五维度）</div>' +
      '<div class="health-grid" id="health-grid" style="grid-template-columns:auto repeat(5,1fr)">' +
      '<div class="mx-row-label" style="height:26px"></div>' +
      ['检测', '过程', '供应', '基地', '风险'].map(function (d) { return '<div class="mx-head" style="height:26px">' + d + '</div>'; }).join('') +
      D.PROJECTS.map(function (p) {
        var cells = [
          cell(p.dims.detect, 80), cell(p.dims.proc, 80), cell(p.dims.supp, 80),
          p.site === '长春' ? 'g' : cell(p.dims.site, 50),
          p.risk === '高' ? 'r' : p.risk === '中' ? 'y' : 'g'
        ];
        return '<div class="mx-row-label" style="height:26px">' + UI.esc(p.id) + '</div>' +
          cells.map(function (c) {
            var label = c === 'g' ? '正常' : c === 'y' ? '关注' : '滞后';
            return '<div class="health-cell ' + c + '" data-h="' + p.id + '" title="' + p.id + ' · ' + label + '">' + (c === 'g' ? '●' : c === 'y' ? '◐' : '○') + '</div>';
          }).join('');
      }).join('') + '</div>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:8px;display:flex;gap:10px">' +
      '<span class="health-cell g" style="width:auto;padding:0 10px">● 正常</span>' +
      '<span class="health-cell y" style="width:auto;padding:0 10px">◐ 关注</span>' +
      '<span class="health-cell r" style="width:auto;padding:0 10px">○ 滞后</span></div></div>';
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.3fr;margin-top:12px">';
    /* 设置 */
    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 系统设置</div>' +
      '<div class="form-row"><div class="label">阶段门通过阈值（%）</div><input class="input num" type="number" value="100" id="set-gate"></div>' +
      '<div class="form-row"><div class="label">试产放行 · 合格率（%）</div><input class="input num" type="number" value="98" id="set-pass"></div>' +
      '<div class="form-row"><div class="label">试产放行 · 缺陷关闭率（%）</div><input class="input num" type="number" value="100" id="set-close"></div>' +
      '<div class="form-row"><div class="label">里程碑预警提前量（天）</div><input class="input num" type="number" value="3" id="set-ms"></div>' +
      '<button class="btn primary" style="width:100%;height:34px" data-save="1">' + UI.icon('check', 14) + ' 保存设置</button>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:8px">修改将写入审计日志并即时生效</div></div>';

    /* 审计 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 审计日志' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '项目', '同步设计', '阶段门', 'PPAP', '能力', '试产', '基地', '任务', '报告'].map(function (f) {
        return '<button class="filter-chip ' + (st.fa === f ? 'on' : '') + '" data-af="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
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

    root.innerHTML = html;
    drawTrend(root, m);
    root.querySelectorAll('[data-mt]').forEach(function (c) {
      c.addEventListener('click', function () { st.mt = c.getAttribute('data-mt'); window.NPI_MODS.m12.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-af]').forEach(function (c) {
      c.addEventListener('click', function () { st.fa = c.getAttribute('data-af'); st.page = 1; window.NPI_MODS.m12.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.NPI_MODS.m12.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-h]').forEach(function (c) {
      c.addEventListener('click', function () {
        window.NPI_SETCTX(c.getAttribute('data-h'));
        UI.toast('已切换项目上下文至 ' + c.getAttribute('data-h'));
      });
    });
    root.querySelector('[data-save]').addEventListener('click', function () {
      window.NPI_LOG('报告', '更新系统设置', '门阈值/放行标准/预警量');
      UI.toast('系统设置已保存并即时生效');
    });
    root.querySelector('[data-report]').addEventListener('click', function () {
      var p = D.PROJECTS.filter(function (x) { return x.id === window.NPI_CTX(); })[0];
      var body = '<div class="sec-title">' + p.id + ' · ' + p.gm + ' 导入报告（草稿 · 待人工复核）</div>' +
        '<div style="font-size:12.8px;line-height:2;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:14px">' +
        '1. 项目概况：' + p.name + '，' + p.line + ' 产品线，' + p.site + '基地，进度 ' + p.progress + '%。<br>' +
        '2. 质量同步：检测方案 ' + p.dims.detect + '%，过程控制 ' + p.dims.proc + '%，供应商 PPAP ' + p.dims.supp + '%，基地复制 ' + p.dims.site + '%。<br>' +
        '3. 阶段门：当前 ' + p.gm + '，历史评审一次通过率 88%。<br>' +
        '4. 风险：等级「' + p.risk + '」，未关闭问题 ' + D.ISSUES.filter(function (i) { return i.proj === p.id && i.status !== '关闭'; }).length + ' 项。<br>' +
        '5. 下一里程碑：' + p.ms.name + '（' + UI.fmtDT(p.ms.at) + '）。</div>';
      var md = UI.modal('生成导入报告', body,
        '<button class="btn" data-f="c">关闭</button>' +
        '<button class="btn primary" data-f="ok">' + UI.icon('down', 14) + ' 复核通过并导出</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        window.NPI_LOG('报告', '生成导入报告', p.id);
        UI.exportCSV('导入报告_' + p.id + '.csv', ['项目', '内容'], [
          ['项目', p.name], ['阶段门', p.gm], ['进度', p.progress + '%'],
          ['检测方案', p.dims.detect + '%'], ['过程控制', p.dims.proc + '%'],
          ['供应商 PPAP', p.dims.supp + '%'], ['基地复制', p.dims.site + '%'], ['风险', p.risk]
        ]);
        UI.closeModal();
        UI.toast('报告已复核通过并导出');
      });
    });
  });

  function cell(v, th) { return v >= th ? 'g' : v >= th * 0.5 ? 'y' : 'r'; }

  function drawTrend(root, m) {
    var svg = root.querySelector('#pf-trend');
    if (!svg) return;
    var data = D.TRENDS[m.key];
    var W = 600, H = 230, pad = 30;
    var min = Math.min.apply(null, data) * 0.9, max = Math.max.apply(null, data) * 1.05;
    var range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - 26 - (H - 50) * (v - min) / range; }
    var g = '';
    var linePts = data.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polygon points="' + pad + ',' + (H - 26) + ' ' + linePts.join(' ') + ' ' + (W - pad) + ',' + (H - 26) + '" fill="' + m.color + '18"/>';
    g += '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="' + m.color + '" stroke-width="1.8"/>';
    data.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="3" fill="' + m.color + '"><title>项目 ' + (i + 1) + ' · ' + v + ' ' + m.unit + '</title></circle>';
    });
    g += '<text x="' + (W - pad) + '" y="' + (H - 4) + '" font-size="10" fill="#5f7284" text-anchor="end">NPI-2602 → NPI-2609</text>';
    svg.innerHTML = g;
  }
})();
