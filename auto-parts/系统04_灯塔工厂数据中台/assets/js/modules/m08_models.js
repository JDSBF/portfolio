/* 成均AI · 灯塔工厂数据中台 — M08 模型与算法管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var st = { type: '全部' };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var types = ['全部'];
    D.MODELS.forEach(function (m) { if (types.indexOf(m.type) < 0) types.push(m.type); });
    var html = '<div class="page-head"><div><div class="page-title">模型与算法管理<span class="tag">AI MODELS</span></div>' +
      '<div class="page-desc">检测模型版本 / 准确率 / 更新记录 · 12 个模型统一管理</div></div>' +
      '<div class="page-actions"><span class="badge violet"><i class="dot"></i>' + D.MODELS.length + ' 个模型</span></div></div>';

    html += '<div class="card"><div class="toolbar">' +
      types.map(function (t) { return '<button class="filter-chip ' + (st.type === t ? 'on' : '') + '" data-t="' + t + '">' + t + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm" data-csv>导出模型清单</button></div>' +
      '<div id="model-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-t]').forEach(function (c) {
      c.addEventListener('click', function () { st.type = c.getAttribute('data-t'); renderGrid(root); });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('模型清单.csv', ['编号', '名称', '类型', '版本', '准确率', '状态', '更新次数'],
        D.MODELS.map(function (m) { return [m.id, m.name, m.type, m.ver, m.acc, m.status, m.updates]; }));
      UI.toast('模型清单已导出');
    });
    renderGrid(root);
  });

  function renderGrid(root) {
    var box = root.querySelector('#model-grid');
    var list = D.MODELS.filter(function (m) { return st.type === '全部' || m.type === st.type; });
    box.innerHTML = list.map(function (m) {
      var stBadge = m.status === '生产中' ? 'green' : m.status === '运行中' ? 'blue' : m.status === '验证中' ? 'amber' : 'gray';
      return '<div class="model-card" data-m="' + m.id + '"><div style="display:flex;justify-content:space-between;align-items:center">' +
        '<span class="badge ' + stBadge + '">' + m.status + '</span><span class="mono sub" style="font-size:10px">' + UI.esc(m.id) + '</span></div>' +
        '<div style="font-size:13px;font-weight:600;margin-top:8px">' + UI.esc(m.name) + '</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">' + UI.esc(m.type) + ' · ' + UI.esc(m.ver) + ' · 部署 ' + UI.esc(m.st) + '</div>' +
        '<div class="mc-acc" style="margin-top:8px">' + m.acc + '%</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">准确率 · 更新 ' + m.updates + ' 次</div></div>';
    }).join('');
    box.querySelectorAll('[data-m]').forEach(function (c) {
      c.addEventListener('click', function () { openModel(c.getAttribute('data-m'), root); });
    });
  }

  function openModel(id, root) {
    var m = D.MODELS.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    var body = '<div class="kv"><div class="kk">模型</div><div class="kv-v">' + UI.esc(m.name) + ' · ' + UI.esc(m.ver) + '</div>' +
      '<div class="kk">类型 / 状态</div><div class="kv-v">' + UI.esc(m.type) + ' · ' + m.status + '</div>' +
      '<div class="kk">准确率</div><div class="kv-v"><span class="count-chip count-ok">' + m.acc + '%</span></div>' +
      '<div class="kk">部署位置</div><div class="kv-v mono">' + UI.esc(m.st) + '</div>' +
      '<div class="kk">更新次数</div><div class="kv-v num">' + m.updates + ' 次 · 最近 ' + UI.relTime(m.last) + '</div></div>';
    body += '<div class="sec-title">版本更新记录</div>';
    var vers = ['初始版本', m.ver + ' 当前', '下一版本（草稿）'];
    vers.forEach(function (v, i) {
      body += '<div class="issue-row" style="cursor:default"><span style="color:' + (i === 1 ? 'var(--lt)' : 'var(--text3)') + '">' + UI.icon(i === 1 ? 'okc' : 'history', 13) + '</span><div>' + UI.esc(v) + '</div></div>';
    });
    UI.drawer(m.name, body,
      (m.status === '验证中' ? '<button class="btn primary" data-f="pub">发布上线</button>' : m.status !== '生产中' && m.status !== '运行中' ? '<button class="btn primary" data-f="dep">部署</button>' : '') +
      '<button class="btn" data-f="c">关闭</button>', 540);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var pub = d.querySelector('[data-f="pub"]');
    if (pub) pub.addEventListener('click', function () {
      m.status = '生产中';
      /* 联动：视觉工位准确率 */
      var vs = D.VISION_STATIONS.filter(function (s) { return s.id === m.st; })[0];
      if (vs) vs.detect = +Math.max(vs.detect, m.acc).toFixed(1);
      window.LTH_LOG('模型', '发布模型版本', m.id);
      UI.closeDrawer(); UI.toast(m.id + ' 已发布，视觉工位检出率联动 ' + m.acc + '%');
      renderGrid(root);
    });
    var dep = d.querySelector('[data-f="dep"]');
    if (dep) dep.addEventListener('click', function () {
      m.status = '运行中'; window.LTH_LOG('模型', '部署模型', m.id);
      UI.closeDrawer(); UI.toast(m.id + ' 已部署'); renderGrid(root);
    });
  }
})();
