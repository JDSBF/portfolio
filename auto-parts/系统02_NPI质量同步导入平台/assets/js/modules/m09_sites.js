/* 成均AI · NPI 质量同步导入平台 — M09 多基地复制 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var st = { sel: '天津' };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var sel = D.SITES.filter(function (s) { return s.id === st.sel; })[0] || D.SITES[1];
    var html = '<div class="page-head"><div><div class="page-title">多基地复制<span class="tag">MULTI-SITE</span></div>' +
      '<div class="page-desc">原型基地（长春）→ 复制基地逐项移植 · 首件验证与过程能力复测 · 客户批准</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>三基地协同中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.SITES.forEach(function (s) {
      var col = s.progress === 100 ? '#34d399' : s.progress >= 50 ? '#fbbf24' : '#818cf8';
      html += '<div class="kpi" style="border-color:' + col + '44;cursor:pointer" data-site="' + s.id + '">' +
        '<div class="k" style="color:' + col + '">' + UI.icon('globe', 13) + ' ' + UI.esc(s.id) + '基地</div>' +
        '<div class="v" style="font-size:16px;margin-top:8px">' + UI.esc(s.role) + '</div>' +
        '<div style="margin-top:10px"><div class="progress"><i style="width:' + s.progress + '%;background:' + col + '"></i></div></div>' +
        '<div class="d" style="margin-top:6px">移植进度 ' + s.progress + '%' + (s.items ? ' · ' + s.items.filter(function (_, i) { return s.states[i] === '完成'; }).length + '/' + s.items.length + ' 项' : '') + '</div></div>';
    });
    html += '</div>';

    if (sel.items) {
      html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('check', 14) + ' ' + UI.esc(sel.id) + '基地 · 移植清单（12 项）' +
        '<span class="more" style="color:var(--text3)">点击条目推进状态</span></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
      sel.items.forEach(function (it, i) {
        var s = sel.states[i];
        var stCls = s === '完成' ? 'green' : s === '移植中' ? 'amber' : 'gray';
        html += '<div class="sync-item" data-mig="' + i + '" style="margin-bottom:0">' +
          '<span class="pt-idx" style="width:20px;height:20px;border-radius:6px;background:rgba(129,140,248,.12);color:#a5b4fc;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none">' + (i + 1) + '</span>' +
          '<span style="flex:1;font-size:12.5px">' + UI.esc(it) + '</span>' +
          '<span class="badge ' + stCls + '">' + s + '</span></div>';
      });
      html += '</div>' +
        '<div class="sec-title">复制验证记录</div>' +
        '<div class="kv">' +
        '<div class="kk">首件验证</div><div class="kv-v">' + (sel.progress >= 40 ? '通过（' + sel.id + '-FA-1203）' : '未到节点') + '</div>' +
        '<div class="kk">过程能力复测</div><div class="kv-v">' + (sel.progress >= 60 ? '通过（Ppk ≥ 1.67）' : '未到节点') + '</div>' +
        '<div class="kk">客户批准</div><div class="kv-v">' + (sel.progress >= 80 ? '已获客户书面批准' : '未到节点') + '</div></div></div>';
    }

    root.innerHTML = html;
    root.querySelectorAll('[data-site]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.sel = c.getAttribute('data-site');
        window.NPI_MODS.m09.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-mig]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(el.getAttribute('data-mig'), 10);
        var s = D.SITES.filter(function (x) { return x.id === st.sel; })[0];
        var order = ['未开始', '移植中', '已验证', '完成'];
        var idx = order.indexOf(s.states[i]);
        if (idx < order.length - 1) {
          s.states[i] = order[idx + 1];
          s.progress = Math.round(s.items.filter(function (_, j) { return s.states[j] === '完成'; }).length / s.items.length * 100);
          window.NPI_LOG('基地', '移植清单项确认', st.sel + ' 第' + (i + 1) + '项 → ' + s.states[i]);
          UI.toast('第 ' + (i + 1) + ' 项 → ' + s.states[i] + '（复制进度 ' + s.progress + '%）');
          window.NPI_MODS.m09.render(document.getElementById('content'));
        } else {
          UI.toast('该项已完成');
        }
      });
    });
  });
})();
