/* 成均AI · AI 车间监控 — M10 模型与调参 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">模型与调参<span class="tag">MODEL &amp; TUNING</span></div>' +
      '<div class="page-desc">10 个检测模型版本 · 调参记录 · 点击卡片查看详情</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">模型总数</div><div class="v">' + D.MODELS.length + '</div><div class="d">线上 ' + D.MODELS.filter(function (m) { return m.status === '线上运行'; }).length + ' 个</div></div>' +
      '<div class="kpi"><div class="k">平均准确率</div><div class="v">' + (D.MODELS.reduce(function (a, m) { return a + m.acc; }, 0) / D.MODELS.length).toFixed(1) + '%</div><div class="d">目标 96%</div></div>' +
      '<div class="kpi"><div class="k">平均误报率</div><div class="v">0.5%</div><div class="d">目标 0.5% 以内</div></div>' +
      '<div class="kpi"><div class="k">调参记录</div><div class="v">' + D.TUNINGS.length + '</div><div class="d">近 30 天</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      ['ALL', '线上运行', '灰度', '训练中', '已下线'].map(function (f) { return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部状态' : f) + '</button>'; }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(5,1fr)" id="model-grid"></div>';
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('edit', 14) + ' 调参记录 <span class="sub" style="font-weight:400;color:var(--text3)">（' + D.TUNINGS.length + ' 条）</span></div>' +
      '<table class="tbl"><thead><tr><th>记录</th><th>模型</th><th>参数</th><th>变更</th><th>原因</th><th>效果</th><th>操作人</th><th>时间</th></tr></thead><tbody id="tuning-body"></tbody></table></div>';

    root.innerHTML = html;
    renderModels(root);
    renderTunings(root);

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderModels(root); });
    });
  });

  function models() {
    if (st.filter === 'ALL') return D.MODELS;
    return D.MODELS.filter(function (m) { return m.status === st.filter; });
  }

  function renderModels(root) {
    var box = root.querySelector('#model-grid');
    box.innerHTML = models().map(function (m) {
      var stBadge = m.status === '线上运行' ? 'green' : m.status === '灰度' ? 'blue' : m.status === '训练中' ? 'amber' : 'gray';
      return '<div class="model-card" data-model="' + m.id + '"><div class="mc-head"><span class="mono" style="color:var(--accent);font-weight:700">' + m.id + '</span><span class="badge ' + stBadge + '" style="margin-left:auto"><i class="dot"></i>' + m.status + '</span></div>' +
        '<div style="font-size:12.5px;font-weight:600;margin-bottom:3px">' + UI.esc(m.name) + '</div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3);margin-bottom:8px">' + m.ver + ' · ' + UI.esc(m.stName) + '</div>' +
        '<div class="mc-stats"><div><div class="v">' + m.acc.toFixed(1) + '</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + m.recall.toFixed(1) + '</div><div class="k">召回</div></div>' +
        '<div><div class="v">' + m.fpr.toFixed(1) + '</div><div class="k">误报</div></div></div></div>';
    }).join('');
    box.querySelectorAll('[data-model]').forEach(function (c) {
      c.addEventListener('click', function () { openModel(c.getAttribute('data-model')); });
    });
  }

  function renderTunings(root) {
    var box = root.querySelector('#tuning-body');
    box.innerHTML = D.TUNINGS.map(function (t) {
      return '<tr data-model="' + t.modelId + '" style="cursor:pointer"><td class="mono" style="color:var(--accent)">' + t.id + '</td>' +
        '<td>' + UI.esc(t.model) + '</td><td class="sub">' + UI.esc(t.param) + '</td>' +
        '<td class="mono num">' + t.oldVal + ' → ' + t.newVal + '</td><td class="sub">' + UI.esc(t.reason) + '</td>' +
        '<td><span class="badge green">' + UI.esc(t.effect) + '</span></td><td>' + UI.esc(t.by) + '</td><td class="sub">' + UI.relTime(t.time) + '</td></tr>';
    }).join('');
    box.querySelectorAll('[data-model]').forEach(function (row) {
      row.addEventListener('click', function () { openModel(row.getAttribute('data-model')); });
    });
  }

  function openModel(id) {
    var m = D.MODELS.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    var ts = D.TUNINGS.filter(function (t) { return t.modelId === m.id; });
    var body = '<div class="kv"><div class="kk">模型</div><div class="kv-v">' + UI.esc(m.name) + ' · ' + m.ver + '</div>' +
      '<div class="kk">推理框架</div><div class="kv-v">' + UI.esc(m.framework) + ' · ' + m.size + '</div>' +
      '<div class="kk">部署工位</div><div class="kv-v">' + UI.esc(m.stName) + '</div>' +
      '<div class="kk">指标</div><div class="kv-v num">准确率 ' + m.acc.toFixed(1) + '% · 召回 ' + m.recall.toFixed(1) + '% · 误报 ' + m.fpr.toFixed(1) + '%</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(m.status) + '</div></div>';
    body += '<div class="sec-title">本模型调参记录</div>';
    if (!ts.length) body += UI.empty('暂无调参记录');
    ts.forEach(function (t) {
      body += '<div class="issue-row" style="cursor:default"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(t.param) + ' <span class="mono num">' + t.oldVal + ' → ' + t.newVal + '</span></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(t.reason) + ' · ' + UI.esc(t.by) + ' · ' + UI.relTime(t.time) + '</div></div>' +
        '<span class="badge green">' + UI.esc(t.effect) + '</span></div>';
    });
    body += '</div>';
    var d = UI.drawer(m.id + ' · 模型详情', body, '<button class="btn" data-edit>' + UI.icon('edit', 12) + ' 新增调参</button><button class="btn" data-c>关闭</button>', 540);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-edit]').addEventListener('click', function () {
      UI.closeDrawer();
      openTuning(m);
    });
  }

  function openTuning(m) {
    var body = '<div class="label">调整参数</div><div class="form-row"><select class="select" id="tp-param">' +
      ['置信度阈值', 'NMS 阈值', '输入分辨率', '学习率', '正样本权重', '数据增强强度'].map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div class="label">新值</div><div class="form-row"><input class="input" id="tp-val" value="0.62"></div>' +
      '<div class="label">变更原因</div><div class="form-row"><input class="input" id="tp-reason" value="降低误报率"></div>';
    var d = UI.modal('新增调参 · ' + m.name, body, '<button class="btn primary" id="tp-go">' + UI.icon('check', 12) + ' 提交调参</button><button class="btn" data-c>取消</button>', 440);
    d.querySelector('[data-c]').addEventListener('click', UI.closeModal);
    d.querySelector('#tp-go').addEventListener('click', function () {
      var p = d.querySelector('#tp-param').value;
      var v = d.querySelector('#tp-val').value;
      var r = d.querySelector('#tp-reason').value;
      D.TUNINGS.unshift({ id: 'TP-' + (500 + D.TUNINGS.length), modelId: m.id, model: m.name, param: p, oldVal: 0.6, newVal: +v || 0.6, reason: r, by: D.PEOPLE[0], time: Date.now(), effect: '待评估' });
      window.AIWS_LOG('模型与调参', '新增调参记录', m.id + ' · ' + p);
      UI.toast('调参记录已提交：' + p + ' → ' + v);
      UI.closeModal();
      window.AIWS_MODS.m10.render(document.getElementById('content'));
    });
  }
})();
