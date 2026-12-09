/* 成均AI · 质量人才认证平台 — M09 现场实战案例 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { fs: '全部' };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var list = D.CASES.filter(function (c) { return st.fs === '全部' || c.type === st.fs; });
    var html = '<div class="page-head"><div><div class="page-title">现场实战案例<span class="tag">FIELD CASE</span></div>' +
      '<div class="page-desc">0km 缺陷处置案例库 · 市场反馈闭环案例 · 根因 · 措施 · 闭环步骤</div></div></div>';

    html += '<div class="toolbar">' +
      ['全部', '0km', '市场'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '">' + (f === '全部' ? '全部案例' : f + ' 案例') + '</button>';
      }).join('') + '<span class="spacer"></span><span class="badge violet"><i class="dot"></i>' + list.length + ' 个案例</span></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(2,1fr)">';
    list.forEach(function (c) {
      html += '<div class="course-card" data-case="' + c.id + '" style="padding:16px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">' +
        '<span class="badge ' + (c.type === '0km' ? 'blue' : 'amber') + '">' + c.type + '</span>' +
        (c.closed ? '<span class="badge green">已闭环</span>' : '<span class="badge amber">处置中</span>') +
        '<span style="margin-left:auto;color:var(--text3);font-size:11px">' + UI.relTime(c.when) + '</span></div>' +
        '<div style="font-size:14px;font-weight:600">' + UI.esc(c.title) + '</div>' +
        '<div class="mono" style="font-size:11px;color:var(--text3);margin-top:3px">' + UI.esc(c.prod) + '</div>' +
        '<div style="font-size:12px;color:var(--text2);margin-top:8px;line-height:1.6">' + UI.esc(c.phen) + '</div>' +
        '<div style="margin-top:10px;display:flex;gap:6px">' +
        c.steps.map(function (sp, i) {
          return '<div style="flex:1;text-align:center;padding:5px 2px;border-radius:6px;font-size:9px;' + (i < c.stepDone ? 'background:rgba(52,211,153,.12);color:var(--green)' : 'background:var(--panel2);color:var(--text3)') + '">' + (i + 1) + '</div>';
        }).join('') + '</div></div>';
    });
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.CERT_MODS.m09.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-case]').forEach(function (el) {
      el.addEventListener('click', function () { openCase(el.getAttribute('data-case')); });
    });
  });

  function openCase(id) {
    var c = D.CASES.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">案例编号</div><div class="kv-v mono">' + UI.esc(c.id) + '</div>' +
      '<div class="kk">类型</div><div class="kv-v">' + UI.esc(c.type) + ' 缺陷处置' + (c.closed ? ' · 已闭环' : ' · 处置中') + '</div>' +
      '<div class="kk">关联产品</div><div class="kv-v mono">' + UI.esc(c.prod) + '</div>' +
      '<div class="kk">责任人</div><div class="kv-v">' + UI.esc(c.owner) + '</div></div>' +
      '<div class="sec-title">问题现象</div><div style="font-size:12.5px;color:var(--text2);line-height:1.7">' + UI.esc(c.phen) + '</div>' +
      '<div class="sec-title">根因分析</div><div style="font-size:12.5px;color:var(--text2);line-height:1.7">' + UI.esc(c.root) + '</div>' +
      '<div class="sec-title">纠正与预防措施</div><div style="font-size:12.5px;color:var(--text2);line-height:1.7">' + UI.esc(c.fix) + '</div>' +
      '<div class="sec-title">闭环步骤（' + c.stepDone + '/6）</div>' +
      '<div class="d8-steps" style="grid-template-columns:repeat(6,1fr)">' +
      c.steps.map(function (sp, i) {
        var cls = i < c.stepDone ? ' done' : ' todo';
        return '<div class="d8-step' + cls + '"><div class="dn">' + (i + 1) + '</div><div class="dt">' + UI.esc(sp) + '</div></div>';
      }).join('') + '</div>';
    var linked = D.COURSES[c.course];
    UI.drawer(c.title, body, '<button class="btn" data-c="1">关闭</button><button class="btn primary" data-go="1">' + UI.icon('boxes', 14) + ' 关联课程：' + UI.esc(linked.name) + '</button>', 560);
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
    document.querySelector('.drawer [data-go]').addEventListener('click', function () { UI.closeDrawer(); location.hash = '#/m03'; });
  }
})();
