/* 成均AI · 大模型底座接入中心 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;

  var st = { metric: 'token', page: 1, per: 10, afilter: 'ALL' };
  var SETTINGS = { p95Th: 400, succTh: 99, quotaTh: 90, failRate: 10 };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 · 成本报告 · 审计 · 设置</div></div>' +
      '<div class="page-actions"><button class="btn" id="i-settings">' + UI.icon('edit', 13) + ' 阈值设置</button>' +
      '<button class="btn" id="i-export">' + UI.icon('copy', 13) + ' 导出审计</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-bottom:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 趋势洞察（近 12 月）' +
      ['token', 'cost', 'success'].map(function (m) {
        var label = m === 'token' ? 'Token 消耗' : m === 'cost' ? '成本' : '成功率';
        return '<span class="filter-chip ' + (st.metric === m ? 'on' : '') + '" style="margin-left:5px" data-m="' + m + '">' + label + '</span>';
      }).join('') + '</div><div id="trend-box"><svg id="trend-svg" width="100%" height="240" viewBox="0 0 560 240"></svg></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 成本报告摘要</div>' +
      '<div id="report-box"></div></div>';
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计日志（' + D.AUDITS.length + ' 条）' +
      '<select class="select" id="a-filter" style="width:150px;margin-left:auto"><option value="ALL">全部模块</option>' +
      D.AUDITS.map(function (a) { return a.mod; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).map(function (m) {
        return '<option value="' + UI.esc(m) + '">' + UI.esc(m) + '</option>';
      }).join('') + '</select></div><div id="audit-box"></div><div id="audit-pager"></div></div>';

    root.innerHTML = html;
    drawTrend(root);
    renderReport(root);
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
    if (st.metric === 'token') return D.TRENDS.token;
    if (st.metric === 'cost') return D.TRENDS.cost;
    return D.TRENDS.success;
  }

  function drawTrend(root) {
    var svg = root.querySelector('#trend-svg');
    if (!svg) return;
    var vals = trendData();
    var W = 560, H = 240, padL = 46, padB = 26, padT = 16, padR = 16;
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var range = (max - min) || 1;
    var lo = min - range * 0.15, hi = max + range * 0.15;
    function px(i) { return padL + (W - padL - padR) * i / (vals.length - 1); }
    function py(v) { return padT + (H - padT - padB) * (1 - (v - lo) / (hi - lo)); }
    var g = '';
    for (var j = 0; j <= 4; j++) {
      var vv = lo + (hi - lo) * j / 4;
      g += '<line x1="' + padL + '" y1="' + py(vv) + '" x2="' + (W - padR) + '" y2="' + py(vv) + '" stroke="#172a45"/><text x="' + (padL - 6) + '" y="' + (py(vv) + 3) + '" font-size="9" fill="#5f7284" text-anchor="end">' + vv.toFixed(1) + '</text>';
    }
    var pts = vals.map(function (v, i) { return px(i) + ',' + py(v); });
    var color = st.metric === 'success' ? '#34d399' : '#60a5fa';
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2"/>';
    g += '<polygon points="' + pts.join(' ') + ' ' + px(vals.length - 1) + ',' + (H - padB) + ' ' + px(0) + ',' + (H - padB) + '" fill="rgba(96,165,250,.08)"/>';
    vals.forEach(function (v, i) {
      g += '<circle data-i="' + i + '" cx="' + px(i) + '" cy="' + py(v) + '" r="3.6" fill="#0b1526" stroke="' + color + '" stroke-width="1.6" style="cursor:pointer"/>';
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-i]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.getAttribute('data-i');
        var unit = st.metric === 'token' ? ' 亿' : st.metric === 'cost' ? ' 万元' : '%';
        UI.toast('第 ' + (vals.length - i) + ' 月：' + vals[i] + unit, 'info');
      });
    });
  }

  function renderReport(root) {
    var box = root.querySelector('#report-box');
    if (!box) return;
    box.innerHTML = '<div class="metric-row"><span class="mk">年度预算执行</span><span class="mbar"><i style="width:' + D.BUDGET.progress + '%;background:#60a5fa"></i></span><span class="mv">' + D.BUDGET.progress + '%</span></div>' +
      '<div class="metric-row"><span class="mk">本月成本</span><span class="mbar"><i style="width:64%;background:#7dd3fc"></i></span><span class="mv">' + D.COST_CURVE[D.COST_CURVE.length - 1] + ' 万元</span></div>' +
      '<div class="metric-row"><span class="mk">平均成功率</span><span class="mbar"><i style="width:' + D.TRENDS.success[D.TRENDS.success.length - 1] + '%;background:#34d399"></i></span><span class="mv">' + D.TRENDS.success[D.TRENDS.success.length - 1] + '%</span></div>' +
      '<div class="metric-row"><span class="mk">月均 Token</span><span class="mbar"><i style="width:82%;background:#93c5fd"></i></span><span class="mv">' + D.TRENDS.token[D.TRENDS.token.length - 1] + ' 亿</span></div>';
    box.innerHTML += '<div class="sec-title">成本分摊 TOP3</div>';
    D.COST_SHARE.slice().sort(function (a, b) { return b.cost - a.cost; }).slice(0, 3).forEach(function (c, i) {
      box.innerHTML += '<div class="quota-bar"><span class="qk">' + (i + 1) + '. ' + UI.esc(c.name) + '</span><span class="qb"><i style="width:' + c.pct + '%"></i></span><span class="qv">' + c.cost + ' 万元</span></div>';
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
    var body = '<div class="form-row"><label class="label">P95 延迟阈值（ms）</label><input class="input" id="s-p95" type="number" value="' + SETTINGS.p95Th + '"></div>' +
      '<div class="form-row"><label class="label">成功率阈值（%）</label><input class="input" id="s-succ" type="number" value="' + SETTINGS.succTh + '"></div>' +
      '<div class="form-row"><label class="label">配额预警阈值（%）</label><input class="input" id="s-quota" type="number" value="' + SETTINGS.quotaTh + '"></div>' +
      '<div class="form-row"><label class="label">熔断失败率阈值（%）</label><input class="input" id="s-fail" type="number" value="' + SETTINGS.failRate + '"></div>';
    var m = UI.modal('监控阈值设置', body, '<button class="btn" data-a="c">取消</button><button class="btn primary" data-a="s">保存</button>', 440);
    m.querySelector('[data-a="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-a="s"]').addEventListener('click', function () {
      SETTINGS.p95Th = +m.querySelector('#s-p95').value || SETTINGS.p95Th;
      SETTINGS.succTh = +m.querySelector('#s-succ').value || SETTINGS.succTh;
      SETTINGS.quotaTh = +m.querySelector('#s-quota').value || SETTINGS.quotaTh;
      SETTINGS.failRate = +m.querySelector('#s-fail').value || SETTINGS.failRate;
      window.LLM_LOG('数据洞察', '更新监控阈值', '—');
      UI.toast('监控阈值已更新');
      UI.closeModal();
    });
  }
})();
