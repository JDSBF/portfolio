/* 成均AI · AI-FDE 驻场工场 — M03 九式作业法 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">九式作业法<span class="tag">NINE METHODS</span></div>' +
      '<div class="page-desc">需求拆解 · 场景验证 · 数据治理 · 智能体编排 · 驻场作业 · 效果评估 · 知识沉淀 · 客户协同 · 风险管控</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.METHODS.forEach(function (m, i) {
      html += '<div class="method-card" data-m="' + i + '">' +
        '<div class="m-no">第' + m.no + '式 · ' + String(i + 1).padStart(2, '0') + '/09</div>' +
        '<div class="m-t">' + UI.esc(m.name) + '</div>' +
        '<div class="m-d">' + UI.esc(m.desc) + '</div>' +
        '<div class="m-tags">' + m.tools.map(function (t) { return '<span class="m-tag">' + UI.esc(t) + '</span>'; }).join('') + '</div>' +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center"><span class="badge violet" style="margin-right:auto">' + UI.esc(m.deliver) + '</span>' +
        '<button class="btn sm primary" data-open="' + i + '">展开</button></div></div>';
    });
    html += '</div>';

    /* 覆盖矩阵 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('dash', 14) + ' 项目 × 九式 覆盖矩阵（' + D.MATRIX.length * D.MATRIX[0].length + ' 格）</div>' +
      '<div style="overflow-x:auto"><table class="tbl" style="min-width:820px"><thead><tr><th>项目</th>' +
      D.METHODS.map(function (m) { return '<th style="text-align:center">' + UI.esc(m.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      D.PROJECTS.map(function (p, i) {
        return '<tr><td style="white-space:nowrap">' + UI.esc(p.id) + ' · ' + UI.esc(p.name) + '</td>' +
          D.MATRIX[i].map(function (v) {
            return '<td style="text-align:center">' + (v ? '<span style="color:var(--green)">' + UI.icon('check', 14) + '</span>' : '<span style="color:var(--text3)">—</span>') + '</td>';
          }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openMethod(parseInt(b.getAttribute('data-open'), 10)); });
    });
    root.querySelectorAll('[data-m]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openMethod(parseInt(el.getAttribute('data-m'), 10)); });
    });
  });

  function openMethod(i) {
    var m = D.METHODS[i];
    var logs = D.AUDITS.filter(function (a) { return a.mod === '驻场作业台' || a.mod === '数据治理' || a.mod === '智能体编排'; }).slice(0, 4);
    var body = '<div class="kv"><div class="kk">作业法</div><div class="kv-v">第' + m.no + '式 · ' + UI.esc(m.name) + '</div>' +
      '<div class="kk">说明</div><div class="kv-v">' + UI.esc(m.desc) + '</div></div>' +
      '<div class="sec-title">配套工具</div>' +
      m.tools.map(function (t) { return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:5px"><span class="mono num" style="color:var(--text3)">·</span><span>' + UI.esc(t) + '</span></div>'; }).join('') +
      '<div class="sec-title">交付物</div><div class="badge violet">' + UI.esc(m.deliver) + '</div>' +
      '<div class="sec-title">最近执行记录</div>' +
      (logs.length ? logs.map(function (a) {
        return '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span><span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:#fdba74">' + UI.esc(a.obj) + '</span></span><span class="sub">' + UI.esc(a.who) + '</span></div>';
      }).join('') : UI.empty('暂无执行记录'));
    UI.drawer('第' + m.no + '式 · ' + m.name, body, '<button class="btn" data-c="1">关闭</button><button class="btn primary" data-rec="1">' + UI.icon('check', 14) + ' 登记执行记录</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
    document.querySelector('.drawer [data-rec]').addEventListener('click', function () {
      window.WKS_LOG('驻场作业台', '执行九式·' + m.name, 'PJ-240' + (1 + i));
      UI.closeDrawer();
      UI.toast('已登记「' + m.name + '」执行记录');
    });
  }
})();
