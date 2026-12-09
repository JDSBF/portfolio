/* 成均AI · AI-FDE 驻场工场 — M07 效果评估 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var st = { pid: 0, confirmed: {} };

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  var METRICS = [
    { k: '0km 缺陷率', unit: 'ppm', before: 1200, after: 720 },
    { k: '缺陷检出率', unit: '%', before: 85, after: 98 },
    { k: '一次合格率', unit: '%', before: 92, after: 97 },
    { k: '平均响应时长', unit: '分钟', before: 45, after: 18 }
  ];

  page('m07', function (root) {
    var p = D.PROJECTS[st.pid];
    var html = '<div class="page-head"><div><div class="page-title">效果评估<span class="tag">EFFECT</span></div>' +
      '<div class="page-desc">交付前后指标对比 · 收益计算 · 客户确认</div></div>' +
      '<div class="page-actions"><select class="select" id="ef-proj" style="width:230px">' +
      D.PROJECTS.map(function (x, i) { return '<option value="' + i + '"' + (i === st.pid ? ' selected' : '') + '>' + x.id + ' · ' + x.name + '</option>'; }).join('') + '</select></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 交付前后指标对比</div>' +
      METRICS.map(function (m) {
        var max = Math.max(m.before, m.after);
        return '<div class="compare-row"><div class="ck">' + UI.esc(m.k) + '</div>' +
          '<div style="flex:1"><div class="before" title="交付前 ' + m.before + '"><i style="width:' + (m.before / max * 100) + '%"></i></div><div style="font-size:10px;color:var(--text3)">交付前 ' + m.before + m.unit + '</div></div>' +
          '<div style="flex:1"><div class="after" title="交付后 ' + m.after + '"><i style="width:' + (m.after / max * 100) + '%"></i></div><div style="font-size:10px;color:var(--text3)">交付后 ' + m.after + m.unit + '</div></div></div>';
      }).join('') + '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 收益核算</div>' +
      '<div class="kv"><div class="kk">项目</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">预计年收益</div><div class="kv-v" style="font-size:18px;font-weight:700;color:#fb923c">' + UI.fmtMoney(p.benefit * 10000) + '</div>' +
      '<div class="kk">客户评分</div><div class="kv-v num">' + p.score + ' / 5.0</div></div>' +
      '<div class="sec-title">收益构成</div>' +
      ['质量损失降低 ' + (p.benefit * 0.5).toFixed(0) + ' 万', '返工成本下降 ' + (p.benefit * 0.3).toFixed(0) + ' 万', '效率提升折算 ' + (p.benefit * 0.2).toFixed(0) + ' 万'].map(function (t) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:5px"><span class="mono num" style="color:var(--text3)">·</span><span>' + t + '</span></div>';
      }).join('') +
      '<div style="margin-top:10px">' +
      (st.confirmed[p.id] ? '<span class="badge green" style="font-size:12px"><i class="dot"></i>客户已确认</span>' :
        '<button class="btn primary" data-confirm="1">' + UI.icon('check', 14) + ' 提交客户确认</button>') + '</div></div>';
    html += '</div>';

    root.innerHTML = html;
    root.querySelector('#ef-proj').addEventListener('change', function () {
      st.pid = parseInt(this.value, 10);
      window.WKS_MODS.m07.render(document.getElementById('content'));
    });
    var b = root.querySelector('[data-confirm]');
    if (b) b.addEventListener('click', function () {
      st.confirmed[p.id] = true;
      D.NOTIFS.unshift({ t: '效果', msg: '项目 ' + p.id + ' 效果评估已获客户确认', time: Date.now() });
      window.WKS_LOG('效果评估', '客户确认效果', p.id);
      UI.toast('效果评估已获客户确认');
      window.WKS_MODS.m07.render(document.getElementById('content'));
    });
  });
})();
