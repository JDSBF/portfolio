/* 成均AI · 质量体系全景平台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;
  var st = { metric: 'ppm0', auditMod: '全部', settings: { ppmTarget: 1.0, mktTarget: 2.5, healthWarn: 90 } };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  var METRICS = [
    { k: 'ppm0', name: '0km 投诉率', unit: 'ppm', color: '#34d399' },
    { k: 'ppmMkt', name: '市场投诉率', unit: 'ppm', color: '#f5b03c' },
    { k: 'qualify', name: '关键过程合格率', unit: '%', color: '#60a5fa' },
    { k: 'cost', name: '质量成本', unit: '万元', color: '#f87171' },
    { k: 'supply', name: '供方批次合格率', unit: '%', color: '#a78bfa' }
  ];

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 / 管理评审报告 / 审计日志 / 设置</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-csv>导出审计日志</button></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 质量趋势（近 12 月）' +
      '<span class="spacer" style="flex:1"></span>' +
      METRICS.map(function (m) { return '<button class="filter-chip ' + (st.metric === m.k ? 'on' : '') + '" data-m="' + m.k + '">' + m.name + '</button>'; }).join('') + '</div>' +
      '<div id="trend-chart"></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('copy', 14) + ' 管理评审报告</div><div id="mr-list"></div>' +
      '<div class="sec-title">设置（保存后联动）</div>' +
      '<div class="form-row c2"><div><label class="label">0km 目标 ppm</label><input class="input" id="set-ppm" type="number" value="' + st.settings.ppmTarget + '"></div>' +
      '<div><label class="label">市场目标 ppm</label><input class="input" id="set-mkt" type="number" value="' + st.settings.mktTarget + '"></div></div>' +
      '<div class="form-row"><label class="label">健康评分预警阈值</label><input class="input" id="set-health" type="number" value="' + st.settings.healthWarn + '"></div>' +
      '<button class="btn primary sm" id="btn-save-set">保存设置</button></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计日志 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（' + D.AUDIT_LOGS.length + ' 条）</span>' +
      '<span class="spacer" style="flex:1"></span><select class="select" id="audit-mod" style="width:120px"><option>全部</option></select></div>' +
      '<div id="audit-list" style="max-height:420px;overflow-y:auto"></div></div></div>';

    root.innerHTML = html;

    var mods = ['全部'];
    D.AUDIT_LOGS.forEach(function (a) { if (mods.indexOf(a.mod) < 0) mods.push(a.mod); });
    var sel = root.querySelector('#audit-mod');
    sel.innerHTML = mods.map(function (m) { return '<option' + (st.auditMod === m ? ' selected' : '') + '>' + m + '</option>'; }).join('');
    sel.addEventListener('change', function () { st.auditMod = sel.value; renderAudit(root); });

    root.querySelectorAll('[data-m]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-m'); drawTrend(root); });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'],
        D.AUDIT_LOGS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj]; }));
      UI.toast('审计日志已导出');
    });
    root.querySelector('#btn-save-set').addEventListener('click', function () {
      st.settings.ppmTarget = +root.querySelector('#set-ppm').value;
      st.settings.mktTarget = +root.querySelector('#set-mkt').value;
      st.settings.healthWarn = +root.querySelector('#set-health').value;
      window.QMS_LOG('洞察', '更新质量目标阈值', 'SETTINGS');
      UI.toast('质量目标阈值已保存');
    });

    drawTrend(root);
    renderMr(root);
    renderAudit(root);
  });

  function drawTrend(root) {
    var box = root.querySelector('#trend-chart');
    var m = METRICS.filter(function (x) { return x.k === st.metric; })[0];
    var data = D.TRENDS[st.metric];
    var W = 800, H = 200, pad = 30;
    var min = Math.min.apply(null, data), max = Math.max.apply(null, data), range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (data.length - 1); }
    function py(v) { return H - pad - (H - pad * 2) * (v - min) / range; }
    var g = '';
    for (var i = 0; i < data.length; i++) {
      g += '<text x="' + px(i) + '" y="' + (H - 8) + '" font-size="9" fill="#5f7284" text-anchor="middle">' + (i % 2 === 0 ? D.COST_MONTHS[i].replace('月', '') : '') + '</text>';
      g += '<circle cx="' + px(i) + '" cy="' + py(data[i]) + '" r="3" fill="' + m.color + '"><title>' + m.name + ' ' + data[i] + ' ' + m.unit + '</title></circle>';
    }
    g += '<polyline points="' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="' + m.color + '" stroke-width="2"/>';
    g += '<polygon points="' + px(0) + ',' + H + ' ' + data.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + ' ' + px(data.length - 1) + ',' + H + '" fill="' + m.color + '" opacity=".08"/>';
    box.innerHTML = '<svg width="100%" height="220" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
  }

  function renderMr(root) {
    var box = root.querySelector('#mr-list');
    box.innerHTML = D.MGMT_REVIEWS.map(function (r) {
      return '<div class="issue-row" data-mr="' + r.id + '"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.title) + '</div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(r.id) + ' · ' + UI.esc(r.owner) + ' · ' + UI.relTime(r.date) + '</div></div>' + UI.statusBadge(r.status) + '</div>';
    }).join('');
    box.querySelectorAll('[data-mr]').forEach(function (el) {
      el.addEventListener('click', function () {
        var r = D.MGMT_REVIEWS.filter(function (x) { return x.id === el.getAttribute('data-mr'); })[0];
        UI.drawer(r.title, '<div class="kv"><div class="kk">编号</div><div class="kv-v mono">' + UI.esc(r.id) + '</div>' +
          '<div class="kk">编制人</div><div class="kv-v">' + UI.esc(r.owner) + '</div>' +
          '<div class="kk">结论数</div><div class="kv-v num">' + r.conclusions + ' 条</div>' +
          '<div class="kk">状态</div><div class="kv-v">' + r.status + '</div></div>', '<button class="btn" data-f="c">关闭</button>', 500);
        document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
      });
    });
  }

  function renderAudit(root) {
    var box = root.querySelector('#audit-list');
    var list = D.AUDIT_LOGS.filter(function (a) { return st.auditMod === '全部' || a.mod === st.auditMod; });
    box.innerHTML = list.map(function (a) {
      return '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span>' +
        '<span class="am">' + UI.esc(a.who) + '</span><span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.act) + (a.obj ? ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span>' : '') + '</span></div>';
    }).join('');
  }
})();
