/* 成均AI · 星枢智能体平台 — M07 数据主权中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { locked: true, filter: '全部' };
  var LEVELS = ['私有', '共享', '出境', '禁出'];

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function sources() {
    return D.DATA_SOURCES.filter(function (s) { return st.filter === '全部' || s.level === st.filter; });
  }

  function cellCls(level) {
    return level === '私有' ? 'on-private' : level === '共享' ? 'on-shared' : level === '出境' ? 'on-egress' : 'on-block';
  }

  page('m07', function (root) {
    var arr = sources();
    var html = '<div class="page-head"><div><div class="page-title">数据主权中心<span class="tag">DATA SOVEREIGNTY</span></div>' +
      '<div class="page-desc">数据分级：私有 / 共享 / 出境 · 策略锁定后不可越权修改 · 全链路主权可追溯</div></div>' +
      '<div class="page-actions">' + (st.locked
        ? '<button class="btn danger" data-unlock>' + UI.icon('shield', 14) + ' 解锁策略</button><span class="sov-lock">' + UI.icon('okc', 13) + ' 策略已锁定</span>'
        : '<button class="btn primary" data-lock>' + UI.icon('shield', 14) + ' 锁定策略</button>') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">私有数据源</div><div class="v" style="color:var(--blue)">' + D.DATA_SOURCES.filter(function (s) { return s.level === '私有'; }).length + '</div><div class="d">不出域</div></div>' +
      '<div class="kpi"><div class="k">共享数据源</div><div class="v" style="color:var(--green)">' + D.DATA_SOURCES.filter(function (s) { return s.level === '共享'; }).length + '</div><div class="d">脱敏后开放</div></div>' +
      '<div class="kpi"><div class="k">出境数据源</div><div class="v" style="color:var(--amber)">' + D.DATA_SOURCES.filter(function (s) { return s.level === '出境'; }).length + '</div><div class="d">逐条审批</div></div>' +
      '<div class="kpi"><div class="k">禁出字段</div><div class="v" style="color:var(--red)">' + D.DATA_SOURCES.filter(function (s) { return s.level === '禁出'; }).length + '</div><div class="d">硬阻断</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 数据源 × 数据分级矩阵' +
      '<span class="more" style="cursor:default;color:var(--text3)">' + arr.length + ' × 4 = ' + (arr.length * 4) + ' 格 · ' + (st.locked ? '只读' : '点击切换') + '</span></div>' +
      '<div class="toolbar">' + ['全部'].concat(LEVELS).map(function (l) {
        return '<button class="filter-chip ' + (st.filter === l ? 'on' : '') + '" data-f="' + l + '">' + l + '</button>';
      }).join('') + '</div>' +
      '<table class="sov-matrix"><thead><tr><th style="text-align:left">数据源</th>' + LEVELS.map(function (l) { return '<th>' + l + '</th>'; }).join('') + '</tr></thead><tbody>';
    arr.forEach(function (s) {
      html += '<tr><td class="name">' + UI.esc(s.name) + '<div class="mono sub" style="font-size:9.5px;color:var(--text3)">' + UI.esc(s.id) + '</div></td>' +
        LEVELS.map(function (l) {
          return '<td><span class="sov-cell ' + (s.level === l ? cellCls(l) : '') + '" data-cell="' + s.id + '|' + l + '">' + l + '</span></td>';
        }).join('') + '</tr>';
    });
    html += '</tbody></table></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-f]').forEach(function (c) { c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderSelf(); }); });
    root.querySelectorAll('[data-cell]').forEach(function (el) {
      el.addEventListener('click', function () {
        var parts = el.getAttribute('data-cell').split('|');
        var s = D.DATA_SOURCES.filter(function (x) { return x.id === parts[0]; })[0];
        var target = parts[1];
        if (st.locked) { UI.toast('数据主权策略已锁定，需先解锁才能修改', 'warn'); return; }
        if (s.level === target) return;
        s.level = target;
        window.STAR_LOG('主权', '切换数据分级', s.id + ' → ' + target);
        window.STAR_NOTIFY('主权', '数据源 ' + s.name + ' 分级变更为 ' + target);
        UI.toast(s.name + ' 已切换为 ' + target);
        renderSelf();
      });
    });
    root.querySelector('[data-unlock]').addEventListener('click', function () {
      var md = UI.modal('解锁数据主权策略',
        '<div style="font-size:12.5px;color:var(--text2);line-height:1.8">解锁后允许修改数据分级，操作将记录审计并同步通知。确认解锁？</div>' +
        '<div class="form-row" style="margin-top:10px"><div class="label">解锁事由</div><input class="input" id="unlock-reason" placeholder="例如：季度数据治理调整"></div>',
        '<button class="btn" data-c>取消</button><button class="btn danger" data-ok>确认解锁</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        st.locked = false;
        window.STAR_LOG('主权', '解锁数据主权策略', document.getElementById('unlock-reason').value || '—');
        UI.closeModal();
        UI.toast('策略已解锁，可修改数据分级', 'warn');
        renderSelf();
      });
    });
    root.querySelector('[data-lock]').addEventListener('click', function () {
      st.locked = true;
      window.STAR_LOG('主权', '锁定数据主权策略', '—');
      UI.toast('策略已锁定');
      renderSelf();
    });

    function renderSelf() { window.STAR_MODS.m07.render(document.getElementById('content')); }
  });
})();
