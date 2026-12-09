/* 成均AI · AI 工厂成熟度评估 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { metric: 'avg', page: 1, per: 10, afilter: 'ALL' };
  var SETTINGS = { l2Th: 60, l3Th: 80, gapTh: 15 };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var dist = { L0: 0, L1: 0, L2: 0, L3: 0 };
    D.FACTORIES.forEach(function (f) { dist[f.level]++; });
    var dimAvg = D.DIMS.map(function (d) {
      var sum = D.FACTORIES.reduce(function (a, f) { return a + f.dims[d.key]; }, 0);
      return { dim: d, avg: Math.round(sum / D.FACTORIES.length) };
    });

    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">分布统计 · 趋势 · 审计 · 设置</div></div>' +
      '<div class="page-actions"><button class="btn" id="i-settings">' + UI.icon('edit', 13) + ' 阈值设置</button>' +
      '<button class="btn" id="i-export">' + UI.icon('copy', 13) + ' 导出审计</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-bottom:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 趋势洞察（近 12 期）' +
      ['avg', 'l3', 'assessed'].map(function (m) {
        var label = m === 'avg' ? '平均分' : m === 'l3' ? 'L3 占比%' : '评估次数';
        return '<span class="filter-chip ' + (st.metric === m ? 'on' : '') + '" style="margin-left:5px" data-m="' + m + '">' + label + '</span>';
      }).join('') + '</div><div id="trend-box"><svg id="trend-svg" width="100%" height="220" viewBox="0 0 560 220"></svg></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 分布统计</div>' +
      '<div class="sec-title" style="margin-top:0">等级分布</div>' +
      ['L3', 'L2', 'L1', 'L0'].map(function (l) {
        var c = { L3: '#34d399', L2: '#f5b03c', L1: '#60a5fa', L0: '#94a3b8' }[l];
        return '<div class="rank-bar"><span class="rk">' + l + '</span><span class="rb"><i style="width:' + (dist[l] / D.FACTORIES.length * 100) + '%;background:' + c + '"></i></span><span class="rv">' + dist[l] + ' 厂</span></div>';
      }).join('') +
      '<div class="sec-title">六维均值</div>' +
      dimAvg.map(function (x) {
        return '<div class="dim-bar"><span class="dk">' + UI.esc(x.dim.name) + '</span><span class="db"><i style="width:' + x.avg + '%"></i></span><span class="dv">' + x.avg + '</span></div>';
      }).join('') + '</div>';
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计日志（' + D.AUDITS.length + ' 条）' +
      '<select class="select" id="a-filter" style="width:150px;margin-left:auto"><option value="ALL">全部模块</option>' +
      D.AUDITS.map(function (a) { return a.mod; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).map(function (m) {
        return '<option value="' + UI.esc(m) + '">' + UI.esc(m) + '</option>';
      }).join('') + '</select></div><div id="audit-box"></div><div id="audit-pager"></div></div>';

    root.innerHTML = html;
    drawTrend(root);
    renderAudit(root);

    root.querySelectorAll('[data-m]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-m'); drawTrend(root); });
    });
    root.querySelector('#i-settings').addEventListener('click', function () { settings(); });
    root.querySelector('#i-export').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'], D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj]; }));
      UI.toast('审计日志已导出');
    });
    root.querySelector('#a-filter').addEventListener('change', function (e) { st.afilter = e.target.value; st.page = 1; renderAudit(root); });
  });

  function trendData() {
    if (st.metric === 'l3') return D.TRENDS.l3Ratio;
    if (st.metric === 'assessed') return D.TRENDS.assessed;
    return D.TRENDS.avgScore;
  }

  function drawTrend(root) {
    var svg = root.querySelector('#trend-svg');
    if (!svg) return;
    var vals = trendData();
    var W = 560, H = 220, padL = 40, padB = 24, padT = 14, padR = 14;
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var range = (max - min) || 1;
    var lo = min - range * 0.2, hi = max + range * 0.2;
    function px(i) { return padL + (W - padL - padR) * i / (vals.length - 1); }
    function py(v) { return padT + (H - padT - padB) * (1 - (v - lo) / (hi - lo)); }
    var g = '';
    for (var j = 0; j <= 4; j++) {
      var vv = lo + (hi - lo) * j / 4;
      g += '<line x1="' + padL + '" y1="' + py(vv) + '" x2="' + (W - padR) + '" y2="' + py(vv) + '" stroke="#123526"/><text x="' + (padL - 5) + '" y="' + (py(vv) + 3) + '" font-size="9" fill="#5f7284" text-anchor="end">' + vv.toFixed(0) + '</text>';
    }
    var pts = vals.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#34d399" stroke-width="2"/>';
    g += '<polygon points="' + pts.join(' ') + ' ' + px(vals.length - 1) + ',' + (H - padB) + ' ' + px(0) + ',' + (H - padB) + '" fill="rgba(52,211,153,.08)"/>';
    vals.forEach(function (v, i) {
      g += '<circle data-i="' + i + '" cx="' + px(i) + '" cy="' + py(v) + '" r="3.4" fill="#05110b" stroke="#34d399" stroke-width="1.6" style="cursor:pointer"/>';
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-i]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.getAttribute('data-i');
        var unit = st.metric === 'l3' ? '%' : st.metric === 'assessed' ? ' 次' : ' 分';
        UI.toast('第 ' + (vals.length - i) + ' 期：' + vals[i] + unit, 'info');
      });
    });
  }

  function renderAudit(root) {
    var box = root.querySelector('#audit-box');
    if (!box) return;
    var arr = D.AUDITS.filter(function (a) { return st.afilter === 'ALL' || a.mod === st.afilter; });
    var pages = Math.max(1, Math.ceil(arr.length / st.per));
    if (st.page > pages) st.page = pages;
    var rows = arr.slice((st.page - 1) * st.per, st.page * st.per);
    box.innerHTML = rows.map(function (a) {
      return '<div class="audit-row"><span class="at">' + UI.relTime(a.time) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span><span class="aa">' + UI.esc(a.who) + ' · ' + UI.esc(a.act) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span></span></div>';
    }).join('');
    var pager = root.querySelector('#audit-pager');
    var pg = '<span>共 ' + arr.length + ' 条</span><span class="btns">';
    for (var i = 1; i <= pages; i++) pg += '<span class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</span>';
    pg += '</span>';
    pager.innerHTML = '<div class="pager">' + pg + '</div>';
    pager.querySelectorAll('[data-pg]').forEach(function (el) {
      el.addEventListener('click', function () { st.page = +el.getAttribute('data-pg'); renderAudit(root); });
    });
  }

  function settings() {
    var body = '<div class="form-row"><label class="label">L2 评级阈值（分）</label><input class="input" id="s-l2" type="number" value="' + SETTINGS.l2Th + '"></div>' +
      '<div class="form-row"><label class="label">L3 评级阈值（分）</label><input class="input" id="s-l3" type="number" value="' + SETTINGS.l3Th + '"></div>' +
      '<div class="form-row"><label class="label">差距整改阈值（分）</label><input class="input" id="s-gap" type="number" value="' + SETTINGS.gapTh + '"></div>';
    var m = UI.modal('评估阈值设置', body, '<button class="btn" data-a="c">取消</button><button class="btn primary" data-a="s">保存</button>', 440);
    m.querySelector('[data-a="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-a="s"]').addEventListener('click', function () {
      SETTINGS.l2Th = +m.querySelector('#s-l2').value || SETTINGS.l2Th;
      SETTINGS.l3Th = +m.querySelector('#s-l3').value || SETTINGS.l3Th;
      SETTINGS.gapTh = +m.querySelector('#s-gap').value || SETTINGS.gapTh;
      window.MAT_LOG('数据洞察', '调整评估阈值', '—');
      UI.toast('评估阈值已更新');
      UI.closeModal();
    });
  }
})();
