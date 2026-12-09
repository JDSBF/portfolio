/* 成均AI · 垂域大模型工作台 — M01 工作台总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var online = D.MODELS.filter(function (m) { return m.status === '在线'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">工作台总览<span class="tag">OVERVIEW</span></div>' +
      '<div class="page-desc">开源底座 + 企业知识库 + 智能体框架 · 自研可控垂域落地</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>模型推理实时运行</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">在线模型版本</div><div class="v">' + online + '<em> / ' + D.MODELS.length + '</em></div><div class="d">底座 + 垂域微调</div></div>' +
      '<div class="kpi"><div class="k">今日调用量</div><div class="v" id="k-calls">' + UI.fmtNum(E.live.todayCalls) + '</div><div class="d">每秒实时累加</div></div>' +
      '<div class="kpi"><div class="k">知识库命中率</div><div class="v" id="k-hit">' + E.live.hitRate + '<em>%</em></div><div class="d">RAG 检索增强</div></div>' +
      '<div class="kpi"><div class="k">今日成本</div><div class="v" id="k-cost">¥' + E.live.todayCost + '</div><div class="d">token 计费 · 配额内</div></div></div>';

    html += '<div class="quick-grid" style="margin-top:12px">' +
      quick('m03', 'send', '提示词工作区', '流式生成 / 引用溯源 / 采纳') +
      quick('m04', 'boxes', '知识库管理', D.KB.length + ' 个知识库 · 向量化') +
      quick('m05', 'graph', '模型管理', D.MODELS.length + ' 个版本 · 微调 / 评测') +
      quick('m06', 'history', '生成资产', D.ASSETS.length + ' 条 · 审核 / 导出') + '</div>';

    html += '<div id="ov-grid" style="margin-top:12px;display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 模型版本 <span class="more" data-go="m05">全部 →</span></div>' +
      '<div id="ov-models" style="max-height:300px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 知识库命中率 <span class="more" data-go="m04">全部 →</span></div>' +
      '<div id="ov-kb" style="max-height:300px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 最近生成资产 <span class="more" data-go="m06">全部 →</span></div>' +
      '<div id="ov-assets" style="max-height:300px;overflow-y:auto"></div></div>';
    html += '</div>';

    root.innerHTML = html;

    function quick(id, ic, t, d) {
      return '<div class="quick-card" data-go="' + id + '"><div class="qi">' + UI.icon(ic, 17) + '</div>' +
        '<div class="qn">' + t + '</div><div class="qd">' + d + '</div>' +
        '<div class="arr">' + UI.icon('chev', 15) + '</div></div>';
    }

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });

    renderModels(root);
    renderKb(root);
    renderAssets(root);

    E.on('counts', function () {
      var c = root.querySelector('#k-calls'); if (c) c.textContent = UI.fmtNum(E.live.todayCalls);
      var h = root.querySelector('#k-hit'); if (h) h.innerHTML = E.live.hitRate + '<em>%</em>';
      var k = root.querySelector('#k-cost'); if (k) k.textContent = '¥' + E.live.todayCost;
    });
  });

  function renderModels(root) {
    var box = root.querySelector('#ov-models');
    box.innerHTML = D.MODELS.map(function (m) {
      var stMap = { '在线': 'green', '灰度': 'amber', '下线': 'gray' };
      return '<div class="issue-row" data-go="m05" style="cursor:pointer"><div style="flex:1;min-width:0">' +
        '<div style="font-size:12px">' + UI.esc(m.name) + ' <span class="ver-badge">' + UI.esc(m.ver) + '</span></div>' +
        '<div class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(m.id) + ' · ' + UI.esc(m.params) + '</div></div>' +
        '<span class="badge ' + (stMap[m.status] || 'gray') + '">' + m.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-go]').forEach(function (el) { el.addEventListener('click', function () { location.hash = '#/m05'; }); });
  }

  function renderKb(root) {
    var box = root.querySelector('#ov-kb');
    box.innerHTML = D.KB.map(function (k) {
      return '<div class="metric-row" data-go="m04" style="cursor:pointer"><div class="mk">' + UI.esc(k.name) + '</div>' +
        '<div class="mbar"><i style="width:' + k.hit + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div>' +
        '<div class="mv">' + k.hit + '%</div></div>';
    }).join('');
    box.querySelectorAll('[data-go]').forEach(function (el) { el.addEventListener('click', function () { location.hash = '#/m04'; }); });
  }

  function renderAssets(root) {
    var box = root.querySelector('#ov-assets');
    box.innerHTML = D.ASSETS.slice(0, 8).map(function (a) {
      var stMap = { '已采纳': 'green', '待审核': 'amber', '已驳回': 'red' };
      return '<div class="issue-row" data-go="m06" style="cursor:pointer"><div style="flex:1;min-width:0">' +
        '<div style="font-size:12px">' + UI.esc(a.title) + '</div>' +
        '<div class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(a.id) + ' · ' + UI.esc(a.scene) + '</div></div>' +
        '<span class="badge ' + (stMap[a.status] || 'gray') + '">' + a.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-go]').forEach(function (el) { el.addEventListener('click', function () { location.hash = '#/m06'; }); });
  }
})();
