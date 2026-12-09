/* 成均AI · AI-FDE 驻场工场 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var st = { trend: 'benefit', audPage: 1, per: 10 };

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">项目组合 · 趋势 · 审计 · 设置</div></div>' +
      '<div class="page-actions"><button class="btn" data-set="1">' + UI.icon('edit', 14) + ' 设置</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 工场趋势' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['benefit', 'projects', 'score', 'cycle'].map(function (k) {
        var lbl = { benefit: '收益', projects: '项目数', score: '评分', cycle: '周期' }[k];
        return '<button class="filter-chip ' + (st.trend === k ? 'on' : '') + '" data-trend="' + k + '" style="height:24px;font-size:10.5px">' + lbl + '</button>';
      }).join('') + '</div></div><div id="trend-box"></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 项目组合（按阶段）</div><div id="port-box"></div></div>';
    html += '</div>';

    /* 审计 */
    var pages = Math.max(1, Math.ceil(D.AUDITS.length / st.per));
    st.audPage = Math.min(st.audPage, pages);
    var auds = D.AUDITS.slice((st.audPage - 1) * st.per, st.audPage * st.per);
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计（' + D.AUDITS.length + ' 条）</div>' +
      '<div id="audit-box">' + auds.map(function (a) {
        return '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span><span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:#fdba74">' + UI.esc(a.obj) + '</span></span><span class="sub">' + UI.esc(a.who) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="pager"><span>第 ' + st.audPage + ' / ' + pages + ' 页</span><div class="btns">' +
      '<button class="pg" data-ap="prev">' + UI.icon('chevL', 13) + '</button>' +
      Array.apply(null, { length: pages }).map(function (_, i) {
        return '<button class="pg' + (st.audPage === i + 1 ? ' on' : '') + '" data-ap="' + (i + 1) + '">' + (i + 1) + '</button>';
      }).join('') +
      '<button class="pg" data-ap="next">' + UI.icon('chev', 13) + '</button></div></div></div>';

    root.innerHTML = html;
    renderTrend(root);
    renderPort(root);

    root.querySelectorAll('[data-trend]').forEach(function (c) {
      c.addEventListener('click', function () { st.trend = c.getAttribute('data-trend'); renderTrend(root); });
    });
    root.querySelectorAll('[data-ap]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-ap');
        if (v === 'prev') st.audPage = Math.max(1, st.audPage - 1);
        else if (v === 'next') st.audPage = Math.min(pages, st.audPage + 1);
        else st.audPage = parseInt(v, 10);
        window.WKS_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-set]').addEventListener('click', openSettings);
  });

  function renderTrend(root) {
    var data = D.TRENDS[st.trend];
    var box = root.querySelector('#trend-box');
    var max = Math.max.apply(null, data);
    var labels = { benefit: '累计收益（万）', projects: '驻场项目数', score: '客户评分', cycle: '平均交付周期（天）' }[st.trend];
    box.innerHTML = '<div class="kv" style="margin-bottom:8px"><div class="kk">指标</div><div class="kv-v">' + labels + ' · 近 12 月</div></div>' +
      '<div style="display:flex;align-items:flex-end;gap:6px;height:150px;padding:8px">' +
      data.map(function (v, i) {
        return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px" title="' + v + '">' +
          '<div style="width:100%;background:linear-gradient(180deg,#fb923c,#f97316);border-radius:4px 4px 0 0;height:' + (v / max * 100) + '%"></div>' +
          '<span style="font-size:9px;color:var(--text3)">' + (i + 1) + '</span></div>';
      }).join('') + '</div>';
  }

  function renderPort(root) {
    var box = root.querySelector('#port-box');
    box.innerHTML = D.STAGES.map(function (sg, i) {
      var cnt = D.PROJECTS.filter(function (p) { return p.stageIdx === i; }).length;
      return '<div class="rank-bar"><span class="rk top">' + (i + 1) + '</span><div style="flex:1"><div style="font-size:12px">' + UI.esc(sg) + '</div>' +
        '<div class="rb" style="height:8px"><i style="width:' + (cnt / D.PROJECTS.length * 100) + '%;background:linear-gradient(90deg,#ea580c,#fb923c)"></i></div></div>' +
        '<span class="rv">' + cnt + ' 个项目</span></div>';
    }).join('');
  }

  function openSettings() {
    var md = UI.modal('洞察设置',
      '<div class="form-row"><div class="label">交付周期预警阈值（天）</div><input class="input num" id="set-warn" value="30"></div>' +
      '<div class="form-row"><div class="label">客户评分目标</div><input class="input num" id="set-score" value="4.8"></div>' +
      '<div class="form-row c2"><div><div class="label">数据自动刷新</div><select class="select" id="set-refresh"><option>开启</option><option>关闭</option></select></div>' +
      '<div><div class="label">审计保留（条）</div><select class="select" id="set-keep"><option>50</option><option selected>100</option><option>200</option></select></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存设置</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      window.WKS_LOG('数据洞察', '更新洞察设置', '周期阈值 ' + document.getElementById('set-warn').value + ' 天');
      UI.closeModal();
      UI.toast('设置已保存');
    });
  }
})();
