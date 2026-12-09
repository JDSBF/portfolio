/* 成均AI · 数字件档案平台 — M09 档案治理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { filter: '全部' };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var stats = ['全部', '待处理', '处理中', '已处置'];
    var avg = Math.round(D.ARCHIVES.reduce(function (s, a) { return s + a.complete; }, 0) / D.ARCHIVES.length);
    var low = D.ARCHIVES.filter(function (a) { return a.complete < 70; }).length;
    var html = '<div class="page-head"><div><div class="page-title">档案治理<span class="tag">GOVERNANCE</span></div>' +
      '<div class="page-desc">完整度评分 · 异常单处理 · 数据质量闭环</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-scan">' + UI.icon('scan', 13) + ' 全量巡检</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">平均完整度</div><div class="v">' + avg + '<em>%</em></div><div class="d">目标 95%</div></div>' +
      '<div class="kpi"><div class="k">低于 70% 档案</div><div class="v">' + low + '</div><div class="d">需重点治理</div></div>' +
      '<div class="kpi"><div class="k">待处理异常单</div><div class="v">' + D.GOV_ISSUES.filter(function (g) { return g.status === '待处理'; }).length + '</div><div class="d">异常单队列</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' + stats.map(function (s) {
      return '<button class="filter-chip ' + (st.filter === s ? 'on' : '') + '" data-s="' + UI.esc(s) + '">' + s + '</button>';
    }).join('') + '</div>';
    html += '<div id="gov-list"></div>';

    root.innerHTML = html;

    renderList(root);

    root.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-s'); renderList(root); });
    });
    root.querySelector('#btn-scan').addEventListener('click', function () {
      var n = 1 + Math.floor(Math.random() * 2);
      for (var i = 0; i < n; i++) {
        var a = D.ARCHIVES[Math.floor(Math.random() * D.ARCHIVES.length)];
        D.GOV_ISSUES.unshift({ id: 'GI-' + (940 + D.GOV_ISSUES.length), archId: a.id, name: a.name, kind: '批次未关联', status: '待处理', score: 50 + (i * 7), owner: '系统自动', at: Date.now() });
      }
      window.DPA_LOG('治理', '全量巡检', '新增 ' + n + ' 异常');
      UI.toast('巡检完成，新增 ' + n + ' 条异常单');
      renderList(root);
      window.DPA_REFRESH_BADGES();
    });
  });

  function renderList(root) {
    var list = D.GOV_ISSUES.slice();
    if (st.filter !== '全部') list = list.filter(function (g) { return g.status === st.filter; });
    var box = root.querySelector('#gov-list');
    var stMap = { '待处理': 'amber', '处理中': 'blue', '已处置': 'green' };
    box.innerHTML = list.map(function (g) {
      return '<div class="gov-row" data-id="' + g.id + '">' +
        '<div class="gr-score ' + (g.score < 60 ? 'low' : g.score < 80 ? 'mid' : 'hi') + '">' + g.score + '</div>' +
        '<div class="gr-main"><div style="font-size:12.5px">' + UI.esc(g.kind) + ' · ' + UI.esc(g.name) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(g.id) + ' · ' + UI.esc(g.archId) + ' · 责任人 ' + UI.esc(g.owner) + ' · ' + UI.relTime(g.at) + '</div></div>' +
        '<span class="badge ' + (stMap[g.status] || 'gray') + '">' + g.status + '</span>' +
        (g.status === '待处理' ? '<button class="btn sm" data-start="' + g.id + '">开始处理</button>' : g.status === '处理中' ? '<button class="btn sm primary" data-close="' + g.id + '">完成处置</button>' : '') +
        '</div>';
    }).join('');
    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-start]') || e.target.closest('[data-close]')) return;
        var g = D.GOV_ISSUES.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
        if (!g) return;
        UI.modal('异常单 · ' + g.id,
          '<div class="kv"><div class="kk">异常类型</div><div class="kv-v">' + UI.esc(g.kind) + '</div>' +
          '<div class="kk">档案</div><div class="kv-v">' + UI.esc(g.name) + '（' + UI.esc(g.archId) + '）</div>' +
          '<div class="kk">完整度评分</div><div class="kv-v">' + g.score + '</div>' +
          '<div class="kk">建议处置</div><div class="kv-v">' + UI.esc({ '工艺参数缺失': '补齐缺失工艺参数并复检规格限', 'OE 码重复': '核对主数据，合并重复档案', '售后记录缺失': '回填维修与适配车型记录', '批次未关联': '关联生产批次与序列号', '设计来源缺失': '补录 PLM 设计来源与图号', '规格限冲突': '校准规格限，标记生效版本' }[g.kind]) + '</div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 480);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    box.querySelectorAll('[data-start]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var g = D.GOV_ISSUES.filter(function (x) { return x.id === el.getAttribute('data-start'); })[0];
        if (!g) return;
        g.status = '处理中'; g.owner = D.PEOPLE[0];
        window.DPA_LOG('治理', '开始处理异常单', g.id);
        renderList(root);
      });
    });
    box.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var g = D.GOV_ISSUES.filter(function (x) { return x.id === el.getAttribute('data-close'); })[0];
        if (!g) return;
        g.status = '已处置'; g.at = Date.now();
        var a = D.ARCHIVES.filter(function (x) { return x.id === g.archId; })[0];
        if (a) a.complete = Math.min(100, a.complete + 5);
        window.DPA_LOG('治理', '处置异常单', g.id);
        UI.toast(g.id + ' 已处置，档案完整度 +5%');
        renderList(root);
        window.DPA_REFRESH_BADGES();
      });
    });
  }
})();
