/* 成均AI · 垂域大模型工作台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { trend: 'calls', setting: { temp: 0.7, topP: 0.9 } };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 · 质量报告 · 审计 · 设置</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-exp">' + UI.icon('copy', 13) + ' 导出审计</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">累计调用</div><div class="v">' + UI.fmtNum(D.SCENARIOS.reduce(function (s, x) { return s + x.calls; }, 0)) + '</div><div class="d">全场景</div></div>' +
      '<div class="kpi"><div class="k">平均命中率</div><div class="v">' + (D.SCENARIOS.reduce(function (s, x) { return s + x.hit; }, 0) / D.SCENARIOS.length).toFixed(1) + '<em>%</em></div><div class="d">知识增强</div></div>' +
      '<div class="kpi"><div class="k">生成资产</div><div class="v">' + D.ASSETS.length + '</div><div class="d">采纳率 ' + Math.round(D.ASSETS.filter(function (a) { return a.status === '已采纳'; }).length / D.ASSETS.length * 100) + '%</div></div>' +
      '<div class="kpi"><div class="k">在线模型</div><div class="v">' + D.MODELS.filter(function (m) { return m.status === '在线'; }).length + '</div><div class="d">垂域微调</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 趋势 <span class="more">近 12 月</span></div>' +
      '<div class="toolbar">' +
      '<button class="filter-chip ' + (st.trend === 'calls' ? 'on' : '') + '" data-t="calls">调用量</button>' +
      '<button class="filter-chip ' + (st.trend === 'hit' ? 'on' : '') + '" data-t="hit">命中率</button>' +
      '<button class="filter-chip ' + (st.trend === 'cost' ? 'on' : '') + '" data-t="cost">成本</button></div>' +
      '<div id="trend-box"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 质量报告</div>' +
      '<div class="metric-row"><div class="mk">生成准确率</div><div class="mbar"><i style="width:94%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">94%</div></div>' +
      '<div class="metric-row"><div class="mk">引用可溯源率</div><div class="mbar"><i style="width:96%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">96%</div></div>' +
      '<div class="metric-row"><div class="mk">敏感拦截率</div><div class="mbar"><i style="width:99%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">99%</div></div>' +
      '<div class="metric-row"><div class="mk">评测回归通过率</div><div class="mbar"><i style="width:91%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">91%</div></div></div>';
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计日志（20）</div>' +
      '<div id="audit-list" style="max-height:320px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 模型参数设置</div>' +
      '<div class="form-row"><label class="label">生成温度：<b style="color:var(--cyan)">' + st.setting.temp + '</b></label>' +
      '<input type="range" min="0.1" max="1.5" step="0.1" value="' + st.setting.temp + '" id="set-temp" style="width:100%"></div>' +
      '<div class="form-row"><label class="label">Top-P：<b style="color:var(--cyan)">' + st.setting.topP + '</b></label>' +
      '<input type="range" min="0.5" max="1" step="0.05" value="' + st.setting.topP + '" id="set-top" style="width:100%"></div>' +
      '<button class="btn primary" id="btn-save">' + UI.icon('check', 13) + ' 保存设置</button></div>';
    html += '</div>';

    root.innerHTML = html;

    renderTrend(root);
    renderAudit(root);

    root.querySelectorAll('[data-t]').forEach(function (el) {
      el.addEventListener('click', function () { st.trend = el.getAttribute('data-t'); renderTrend(root); });
    });
    root.querySelector('#btn-exp').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'], D.AUDITS.map(function (a) {
        return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj];
      }));
      UI.toast('审计日志已导出');
    });
    root.querySelector('#btn-save').addEventListener('click', function () {
      window.VLW_LOG('洞察', '更新模型参数', 'temp ' + st.setting.temp);
      UI.toast('模型参数已保存');
    });
    root.querySelector('#set-temp').addEventListener('input', function () {
      st.setting.temp = +this.value;
      root.querySelector('#set-temp').closest('.form-row').querySelector('b').textContent = this.value;
    });
    root.querySelector('#set-top').addEventListener('input', function () {
      st.setting.topP = +this.value;
      root.querySelector('#set-top').closest('.form-row').querySelector('b').textContent = this.value;
    });
  });

  function renderTrend(root) {
    var box = root.querySelector('#trend-box');
    var data = D.TRENDS[st.trend];
    var label = { calls: '调用量', hit: '命中率 %', cost: '成本（万元）' }[st.trend];
    var color = st.trend === 'cost' ? '#f9a8d4' : '#f472b6';
    box.innerHTML = '<div style="font-size:11px;color:var(--text3);margin-bottom:8px">' + label + ' · 近 12 月</div>' + UI.sparkline(data, 460, 90, color);
  }

  function renderAudit(root) {
    var box = root.querySelector('#audit-list');
    box.innerHTML = D.AUDITS.map(function (a) {
      return '<div class="audit-row" style="cursor:pointer"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span><span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:var(--cyan)">' + UI.esc(a.obj) + '</span></span>' +
        '<span style="color:var(--text3);font-size:11px">' + UI.esc(a.who) + '</span></div>';
    }).join('');
    box.querySelectorAll('.audit-row').forEach(function (el) {
      el.addEventListener('click', function () { UI.toast('审计记录已查看'); });
    });
  }
})();
