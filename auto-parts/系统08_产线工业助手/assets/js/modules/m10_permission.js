/* 成均AI · 产线工业助手 — M10 权限与安全 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { lockAll: false, grants: {} };
  var CAPS = ['代码生成', '代码修改', '故障诊断', '知识问答', '导出'];

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  function state(sid, cap) {
    if (st.lockAll) return 'lock';
    return st.grants[sid + '|' + cap] ? 'grant' : null;
  }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">权限与安全<span class="tag">PERMISSION</span></div>' +
      '<div class="page-desc">工位权限矩阵（12 × 5）· 敏感工艺保护 · 操作全程审计</div></div>' +
      '<div class="page-actions">' + (st.lockAll
        ? '<button class="btn primary" data-unlock>' + UI.icon('shield', 14) + ' 解除全局锁定</button>'
        : '<button class="btn danger" data-lockall>' + UI.icon('shield', 14) + ' 锁定敏感工艺</button>') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">工位数</div><div class="v">12</div><div class="d">覆盖全产线</div></div>' +
      '<div class="kpi"><div class="k">能力域</div><div class="v">5</div><div class="d">代码 / 诊断 / 问答 / 导出</div></div>' +
      '<div class="kpi"><div class="k">敏感工艺保护</div><div class="v">' + (st.lockAll ? '已锁定' : '未锁定') + '</div><div class="d">锁定后全工位只读</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 工位 × 能力权限矩阵 <span class="badge gray">12 × 5 = 60 格</span></div>' +
      '<table class="perm-matrix"><thead><tr><th style="text-align:left">工位</th>' + CAPS.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
    D.STATIONS.forEach(function (s) {
      html += '<tr><td class="name">' + UI.esc(s.name) + '</td>' +
        CAPS.map(function (c) {
          var s2 = state(s.id, c);
          return '<td><span class="perm-cell ' + (s2 === 'grant' ? 'grant' : s2 === 'lock' ? 'lock' : '') + '" data-cell="' + s.id + '|' + c + '">' + (s2 === 'grant' ? '授权' : s2 === 'lock' ? '锁定' : '未授权') + '</span></td>';
        }).join('') + '</tr>';
    });
    html += '</tbody></table>' +
      '<div class="page-desc" style="margin-top:8px">点击单元格在「授权 / 未授权」间切换；全局锁定时所有单元格强制锁定</div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('eye', 14) + ' 敏感工艺保护规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>扭矩/压力等关键参数默认只读，修改需工位授权</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>导出操作记录工位与用途，超范围导出被拦截</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>代码上线前必须通过代码审查智能体</div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-cell]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (st.lockAll) { UI.toast('敏感工艺已全局锁定，需先解除锁定', 'warn'); return; }
        var key = el.getAttribute('data-cell');
        st.grants[key] = !st.grants[key];
        var sid = key.split('|')[0];
        window.COP_LOG('权限', '变更工位权限', key);
        UI.toast(key + ' 权限已更新');
        renderSelf();
      });
    });
    root.querySelector('[data-lockall]').addEventListener('click', function () {
      st.lockAll = true;
      window.COP_LOG('权限', '锁定敏感工艺', '—');
      window.COP_NOTIFY('权限', '敏感工艺已全局锁定');
      UI.toast('敏感工艺已锁定', 'warn');
      renderSelf();
    });
    root.querySelector('[data-unlock]').addEventListener('click', function () {
      st.lockAll = false;
      window.COP_LOG('权限', '解除敏感工艺锁定', '—');
      UI.toast('已解除全局锁定');
      renderSelf();
    });

    function renderSelf() { window.COP_MODS.m10.render(document.getElementById('content')); }
  });
})();
