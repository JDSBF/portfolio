/* 成均AI · 质量体系全景平台 — M06 过程质量监控 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;
  var st = { line: '全部', lpaLevel: '全部' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">过程质量监控<span class="tag">PROCESS MONITOR</span></div>' +
      '<div class="page-desc">关键过程合格率 / 分层审核 LPA · 实时监测关键特性</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>实时刷新</span></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 关键过程合格率 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击过程下钻 · 数值实时微动）</span></div>' +
      '<div class="toolbar">' +
      ['全部', 'A 线', 'B 线', 'C 线'].map(function (l) { return '<button class="filter-chip ' + (st.line === l ? 'on' : '') + '" data-l="' + l + '">' + l + '</button>'; }).join('') +
      '</div><div id="proc-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px"></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('check', 14) + ' 分层审核 LPA <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击勾选完成审核项）</span></div>' +
      '<div class="toolbar">' +
      ['全部'].concat(D.LPA_LEVELS).map(function (l) { return '<button class="filter-chip ' + (st.lpaLevel === l ? 'on' : '') + '" data-lv="' + l + '">' + l + '</button>'; }).join('') +
      '<span class="spacer"></span><span class="sub" style="font-size:10.5px;color:var(--text3)">本月完成 ' + D.LPA_TASKS.filter(function (t) { return t.done; }).length + '/' + D.LPA_TASKS.length + '</span></div>' +
      '<div id="lpa-list"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-l]').forEach(function (c) {
      c.addEventListener('click', function () { st.line = c.getAttribute('data-l'); renderProc(root); });
    });
    root.querySelectorAll('[data-lv]').forEach(function (c) {
      c.addEventListener('click', function () { st.lpaLevel = c.getAttribute('data-lv'); renderLpa(root); });
    });
    renderProc(root);
    renderLpa(root);

    E.on('sec', function () {
      D.PROCESSES.forEach(function (p) {
        var el = root.querySelector('[data-cur="' + p.id + '"]');
        if (el) {
          p.cur = +Math.min(100, Math.max(p.lcl, p.cur + (Math.random() - 0.5) * 0.04)).toFixed(2);
          el.textContent = p.cur + '%';
        }
      });
    });
  });

  function renderProc(root) {
    var box = root.querySelector('#proc-grid');
    var list = D.PROCESSES.filter(function (p) { return st.line === '全部' || ('PR-' + p.id.split('-')[1][0]) === 'PR-' + (st.line[0]); });
    box.innerHTML = list.map(function (p) {
      var ok = p.cur >= p.lcl;
      return '<div class="cpk-cell" data-p="' + p.id + '" style="padding:12px;cursor:pointer">' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:12.5px;font-weight:600">' + UI.esc(p.name) + '</div>' +
        '<span class="badge ' + (ok ? 'green' : 'amber') + '">' + p.id + '</span></div>' +
        '<div style="font-size:20px;font-weight:700;margin-top:6px" data-cur="' + p.id + '">' + p.cur + '%</div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">规格限 ' + p.lcl + ' ~ ' + p.ucl + ' ' + p.unit + '</div>' +
        '<div style="margin-top:8px">' + UI.sparkline(p.trend, 180, 30, ok ? '#34d399' : '#f5b03c') + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-p]').forEach(function (c) {
      c.addEventListener('click', function () { openProc(c.getAttribute('data-p')); });
    });
  }

  function openProc(id) {
    var p = D.PROCESSES.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var body = '<div class="kv"><div class="kk">过程</div><div class="kv-v">' + UI.esc(p.name) + ' · ' + p.id + '</div>' +
      '<div class="kk">当前合格率</div><div class="kv-v"><span class="count-chip count-ok">' + p.cur + '%</span></div>' +
      '<div class="kk">规格限</div><div class="kv-v mono">' + p.lcl + ' ~ ' + p.ucl + ' ' + p.unit + '</div>' +
      '<div class="kk">目标值</div><div class="kv-v num">' + p.cl + ' ' + p.unit + '</div></div>';
    body += '<div class="sec-title">近 6 期趋势</div><div style="background:#0b0906;border:1px solid var(--line2);border-radius:9px;padding:10px">' + UI.sparkline(p.trend, 460, 70, '#f5b03c') + '</div>';
    body += '<div class="sec-title">分层审核关联</div>';
    var line = p.id.split('-')[1][0];
    var lpas = D.LPA_TASKS.filter(function (t) { return t.line === line; }).slice(0, 3);
    if (!lpas.length) body += UI.empty('暂无关联分层审核项');
    lpas.forEach(function (t) { body += '<div class="issue-row" style="cursor:default"><span>' + UI.esc(t.item) + '</span><span style="margin-left:auto" class="sub">' + UI.esc(t.level) + '</span></div>'; });
    UI.drawer(p.name + ' · 过程详情', body, '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function renderLpa(root) {
    var box = root.querySelector('#lpa-list');
    var list = D.LPA_TASKS.filter(function (t) { return st.lpaLevel === '全部' || t.level === st.lpaLevel; });
    box.innerHTML = '<table class="tbl"><thead><tr><th>编号</th><th>层级</th><th>审核项</th><th>产线</th><th>审核人</th><th>时间</th><th>发现</th><th>状态</th></tr></thead><tbody>' +
      list.map(function (t) {
        return '<tr><td class="mono sub">' + UI.esc(t.id) + '</td><td>' + UI.esc(t.level) + '</td><td>' + UI.esc(t.item) + '</td><td>' + t.line + ' 线</td>' +
          '<td>' + UI.esc(t.who) + '</td><td class="sub num">' + UI.relTime(t.at) + '</td>' +
          '<td class="sub">' + (t.finding ? '<span class="badge amber">' + UI.esc(t.finding) + '</span>' : '—') + '</td>' +
          '<td><span class="badge ' + (t.done ? 'green' : 'amber') + '">' + (t.done ? '已完成' : '待完成') + '</span></td></tr>';
      }).join('') + '</tbody></table>';
    box.querySelectorAll('tr').forEach(function (tr, i) {
      var t = list[i];
      if (!t) return;
      tr.style.cursor = 'pointer';
      tr.addEventListener('click', function () {
        if (t.done) { UI.toast(t.id + ' 已完成'); return; }
        t.done = true; t.who = D.PEOPLE[0]; t.at = Date.now();
        window.QMS_LOG('过程', '执行分层审核', t.id);
        UI.toast(t.id + ' 分层审核已完成');
        renderLpa(root);
      });
    });
  }
})();
