/* 成均AI · 垂域大模型工作台 — M05 模型管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { filter: '全部' };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m05', function (root) {
    var types = ['全部', '底座', '微调'];
    var html = '<div class="page-head"><div><div class="page-title">模型管理<span class="tag">MODEL HUB</span></div>' +
      '<div class="page-desc">底座版本 · 微调记录 · 评测分 · 自研可控</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-rank">' + UI.icon('graph', 13) + ' 按评测分排序</button></div></div>';

    html += '<div class="toolbar">' + types.map(function (t) {
      return '<button class="filter-chip ' + (st.filter === t ? 'on' : '') + '" data-t="' + UI.esc(t) + '">' + t + '</button>';
    }).join('') + '</div>';
    html += '<div class="model-grid" id="model-grid"></div>';

    root.innerHTML = html;

    renderGrid(root);

    root.querySelectorAll('[data-t]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-t'); renderGrid(root); });
    });
    root.querySelector('#btn-rank').addEventListener('click', function () {
      var sorted = D.MODELS.slice().sort(function (a, b) { return b.score - a.score; });
      UI.modal('模型评测分排序',
        sorted.map(function (m, i) {
          return '<div class="metric-row"><div class="mk" style="width:170px">' + (i + 1) + '. ' + UI.esc(m.name) + '</div>' +
            '<div class="mbar"><i style="width:' + m.score + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div>' +
            '<div class="mv">' + m.score + '</div></div>';
        }).join(''),
        '<button class="btn primary" data-f="c">关闭</button>', 480);
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    });
  });

  function renderGrid(root) {
    var box = root.querySelector('#model-grid');
    var list = D.MODELS.slice();
    if (st.filter !== '全部') list = list.filter(function (m) { return m.type === st.filter; });
    var stMap = { '在线': 'green', '灰度': 'amber', '下线': 'gray' };
    box.innerHTML = list.map(function (m) {
      return '<div class="model-card" data-md="' + m.id + '">' +
        '<div class="mc-top"><span class="ver-badge">' + UI.esc(m.ver) + '</span>' +
        '<span class="badge ' + (m.type === '底座' ? 'blue' : 'violet') + '" style="margin-left:auto">' + m.type + '</span></div>' +
        '<div class="mc-name">' + UI.esc(m.name) + '</div>' +
        '<div class="mc-stat"><span>底座 <b>' + UI.esc(m.base) + '</b></span><span>参数量 <b>' + UI.esc(m.params) + '</b></span></div>' +
        '<div class="mc-bar"><i style="width:' + m.score + '%"></i></div>' +
        '<div class="mc-stat" style="margin-top:7px"><span>评测分 <b style="color:var(--cyan)">' + m.score + '</b></span>' +
        '<span class="badge ' + (stMap[m.status] || 'gray') + '" style="margin-left:auto">' + m.status + '</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-md]').forEach(function (el) {
      el.addEventListener('click', function () {
        var m = D.MODELS.filter(function (x) { return x.id === el.getAttribute('data-md'); })[0];
        if (!m) return;
        var actions = '';
        if (m.status === '灰度') actions = '<button class="btn primary" data-act="online">转为在线</button>';
        else if (m.status === '在线') actions = '<button class="btn" data-act="gray">转为灰度</button>';
        else actions = '<button class="btn primary" data-act="gray">重新启用（灰度）</button>';
        UI.modal('模型 · ' + m.name,
          '<div class="kv"><div class="kk">版本</div><div class="kv-v">' + UI.esc(m.ver) + ' · ' + m.type + '</div>' +
          '<div class="kk">底座</div><div class="kv-v mono">' + UI.esc(m.base) + ' · ' + UI.esc(m.params) + '</div>' +
          '<div class="kk">评测分</div><div class="kv-v">' + m.score + '</div>' +
          '<div class="kk">更新时间</div><div class="kv-v">' + UI.relTime(m.updated) + '</div>' +
          '<div class="kk">微调记录</div><div class="kv-v">' + (m.type === '微调' ? '基于 ' + UI.esc(m.base) + ' 完成垂域微调，评测集回归通过' : '开源底座版本，未进行垂域微调') + '</div></div>',
          '<button class="btn" data-f="c">关闭</button>' + actions, 480);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        var act = document.querySelector('.modal [data-act]');
        if (act) act.addEventListener('click', function () {
          var a = act.getAttribute('data-act');
          m.status = a === 'online' ? '在线' : '灰度';
          window.VLW_LOG('模型', '切换模型状态', m.id);
          UI.closeModal();
          UI.toast(m.id + ' 已' + (a === 'online' ? '转为在线' : '转为灰度'));
          renderGrid(root);
        });
      });
    });
  }
})();
