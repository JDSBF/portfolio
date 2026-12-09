/* 成均AI · 质量人才认证平台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { trend: 'passRate', audPage: 1, per: 10 };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">通过率趋势 · 认证分布 · 学员课程矩阵 · 审计 · 设置</div></div>' +
      '<div class="page-actions"><button class="btn" data-set="1">' + UI.icon('edit', 14) + ' 设置</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr">';
    /* 趋势 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 通过率趋势' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['passRate', 'holders', 'examScores'].map(function (k) {
        var lbl = { passRate: '通过率', holders: '人数', examScores: '均分' }[k];
        return '<button class="filter-chip ' + (st.trend === k ? 'on' : '') + '" data-trend="' + k + '" style="height:24px;font-size:10.5px">' + lbl + '</button>';
      }).join('') + '</div></div><div id="trend-box"></div></div>';

    /* 认证分布 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 认证分布</div><div id="dist-box"></div></div>';
    html += '</div>';

    /* 矩阵热力 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('dash', 14) + ' 学员 × 课程完成度矩阵（' + D.MATRIX.length * D.MATRIX[0].length + ' 格）</div>' +
      '<div style="overflow-x:auto"><div id="heat-box"></div></div></div>';

    /* 审计 */
    var pages = Math.max(1, Math.ceil(D.AUDITS.length / st.per));
    st.audPage = Math.min(st.audPage, pages);
    var auds = D.AUDITS.slice((st.audPage - 1) * st.per, st.audPage * st.per);
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计（' + D.AUDITS.length + ' 条）</div>' +
      '<div id="audit-box">' + auds.map(function (a) {
        return '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span><span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:#d8b4fe">' + UI.esc(a.obj) + '</span></span><span class="sub">' + UI.esc(a.who) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="pager"><span>第 ' + st.audPage + ' / ' + pages + ' 页</span><div class="btns">' +
      '<button class="pg" data-ap="prev">' + UI.icon('chevL', 13) + '</button>' +
      Array.apply(null, { length: pages }).map(function (_, i) {
        return '<button class="pg' + (st.audPage === i + 1 ? ' on' : '') + '" data-ap="' + (i + 1) + '">' + (i + 1) + '</button>';
      }).join('') +
      '<button class="pg" data-ap="next">' + UI.icon('chev', 13) + '</button></div></div></div>';

    root.innerHTML = html;
    renderTrend(root);
    renderDist(root);
    renderHeat(root);

    root.querySelectorAll('[data-trend]').forEach(function (c) {
      c.addEventListener('click', function () { st.trend = c.getAttribute('data-trend'); renderTrend(root); });
    });
    root.querySelectorAll('[data-ap]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-ap');
        if (v === 'prev') st.audPage = Math.max(1, st.audPage - 1);
        else if (v === 'next') st.audPage = Math.min(pages, st.audPage + 1);
        else st.audPage = parseInt(v, 10);
        window.CERT_MODS.m12.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-set]').addEventListener('click', openSettings);
  });

  function renderTrend(root) {
    var data = D.TRENDS[st.trend];
    var box = root.querySelector('#trend-box');
    var max = Math.max.apply(null, data);
    box.innerHTML = '<div style="display:flex;align-items:flex-end;gap:6px;height:150px;padding:8px">' +
      data.map(function (v, i) {
        return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px" title="' + v + '">' +
          '<div style="width:100%;background:linear-gradient(180deg,#c084fc,#a855f7);border-radius:4px 4px 0 0;height:' + (v / max * 100) + '%"></div>' +
          '<span style="font-size:9px;color:var(--text3)">' + (i + 1) + '</span></div>';
      }).join('') + '</div>';
  }

  function renderDist(root) {
    var box = root.querySelector('#dist-box');
    var total = D.TRENDS.certDist.reduce(function (a, b) { return a + b; }, 0);
    box.innerHTML = D.CERTS.map(function (c, i) {
      var v = D.TRENDS.certDist[i];
      return '<div class="rank-bar"><span class="rk top">' + (i + 1) + '</span><div style="flex:1"><div style="font-size:12px">' + UI.esc(c.name) + '</div>' +
        '<div class="rb" style="height:8px"><i style="width:' + (v / total * 100) + '%;background:linear-gradient(90deg,#a855f7,#c084fc)"></i></div></div>' +
        '<span class="rv">' + v + ' 人 · ' + (v / total * 100).toFixed(0) + '%</span></div>';
    }).join('');
  }

  function renderHeat(root) {
    var box = root.querySelector('#heat-box');
    var html = '<div class="heat-grid" style="grid-template-columns:90px repeat(' + D.MATRIX_COLS.length + ',1fr)">';
    html += '<div style="font-size:10px;color:var(--text3);padding:4px">学员 \\ 课程</div>';
    D.MATRIX_COLS.forEach(function (c) {
      html += '<div style="font-size:9px;color:var(--text3);text-align:center;writing-mode:vertical-rl;padding:2px">' + UI.esc(c) + '</div>';
    });
    D.MATRIX.forEach(function (row, i) {
      html += '<div style="font-size:10px;color:var(--text2);padding:4px">' + UI.esc(D.MATRIX_ROWS[i]) + '</div>';
      row.forEach(function (v) {
        var a = 0.15 + v / 100 * 0.85;
        html += '<div class="heat-cell" style="background:rgba(192,132,252,' + a.toFixed(2) + ');color:' + (v > 55 ? '#12081d' : 'var(--text3)') + '" title="' + v + '%">' + v + '</div>';
      });
    });
    html += '</div>';
    box.innerHTML = html;
  }

  function openSettings() {
    var md = UI.modal('洞察设置',
      '<div class="form-row"><div class="label">通过率目标（%）</div><input class="input num" id="set-target" value="80"></div>' +
      '<div class="form-row"><div class="label">续证预警提前期（天）</div><input class="input num" id="set-warn" value="45"></div>' +
      '<div class="form-row c2"><div><div class="label">数据自动刷新</div><select class="select" id="set-refresh"><option>开启</option><option>关闭</option></select></div>' +
      '<div><div class="label">审计保留（条）</div><select class="select" id="set-keep"><option>50</option><option selected>100</option><option>200</option></select></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存设置</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      window.CERT_LOG('数据洞察', '更新洞察设置', '通过率目标 ' + document.getElementById('set-target').value + '%');
      UI.closeModal();
      UI.toast('设置已保存');
    });
  }
})();
