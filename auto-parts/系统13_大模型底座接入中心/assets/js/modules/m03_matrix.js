/* 成均AI · 大模型底座接入中心 — M03 场景覆盖矩阵 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  function cell(s, b) {
    return D.MATRIX.filter(function (c) { return c.s === s && c.b === b; })[0];
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">场景覆盖矩阵<span class="tag">MATRIX</span></div>' +
      '<div class="page-desc">10 类场景 × 6 底座 · 点击单元格切换启用 · 涉密场景锁定（不可停用）</div></div>' +
      '<div class="page-actions">' +
      ['ALL', '涉密', '非密'].map(function (f) {
        return '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</button>';
      }).join('') +
      '<button class="btn" id="m3-reset">' + UI.icon('refresh', 13) + ' 重置推荐配置</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      '<div class="kpi"><div class="k">已启用格</div><div class="v" id="m3-on">' + D.MATRIX.filter(function (c) { return c.on; }).length + '</div><div class="d">共 ' + D.MATRIX.length + ' 格</div></div>' +
      '<div class="kpi"><div class="k">涉密锁定格</div><div class="v">' + D.MATRIX.filter(function (c) { return c.locked; }).length + '</div><div class="d">5 类涉密场景</div></div>' +
      '<div class="kpi"><div class="k">场景覆盖密度</div><div class="v">' + Math.round(D.MATRIX.filter(function (c) { return c.on; }).length / D.MATRIX.length * 100) + '%</div><div class="d">按启用格计算</div></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('scan', 14) + ' 场景 × 底座 覆盖矩阵' +
      '<span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击单元格切换 · 涉密为琥珀锁定）</span></div>';
    html += '<div class="matrix-wrap"><table class="matrix"><thead><tr><th class="corner" style="width:150px">场景 \ 底座</th>';
    D.BASES.forEach(function (b) {
      html += '<th class="mh" data-bh="' + b.id + '" style="cursor:pointer">' + UI.esc(b.id) + '<div class="s">' + UI.esc(b.name.split('-')[1]) + '</div></th>';
    });
    html += '</tr></thead><tbody>';
    D.SCENES.forEach(function (s) {
      if (st.filter === '涉密' && !s.secret) return;
      if (st.filter === '非密' && s.secret) return;
      html += '<tr><td class="rh" data-sh="' + s.id + '" style="cursor:pointer">' + UI.esc(s.name) +
        (s.secret ? ' <span class="badge amber">涉密</span>' : '') + '<div class="s">' + UI.esc(s.id) + ' · ' + UI.esc(s.dept) + '</div></td>';
      D.BASES.forEach(function (b) {
        var c = cell(s.id, b.id);
        html += '<td><div class="cell ' + (c.on ? 'on' : 'off') + (c.locked ? ' lock' : '') + '" data-b="' + b.id + '" data-s="' + s.id + '" title="' + UI.esc(s.name) + ' × ' + UI.esc(b.name) + '">' +
          '<span class="sw-dot"></span><span class="cc">' + (c.on ? '启用' : '停用') + '</span></div></td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table></div></div>';
    root.innerHTML = html;

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.filter = c.getAttribute('data-f');
        window.LLM_MODS.m03.render(document.getElementById('content'));
      });
    });
    root.querySelector('#m3-reset').addEventListener('click', function () {
      D.MATRIX.forEach(function (c) {
        c.on = c.locked ? true : (((D.BASES.map(function (x) { return x.id; }).indexOf(c.b) * 3 + D.SCENES.map(function (x) { return x.id; }).indexOf(c.s) * 2 + 1) % 4 !== 0));
      });
      window.LLM_LOG('场景矩阵', '重置推荐配置', '—');
      UI.toast('已重置为推荐配置');
      window.LLM_MODS.m03.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-b][data-s]').forEach(function (el) {
      el.addEventListener('click', function () { toggle(el.getAttribute('data-b'), el.getAttribute('data-s'), root); });
    });
    root.querySelectorAll('[data-sh]').forEach(function (el) {
      el.addEventListener('click', function () { sceneDetail(el.getAttribute('data-sh')); });
    });
    root.querySelectorAll('[data-bh]').forEach(function (el) {
      el.addEventListener('click', function () { baseDetail(el.getAttribute('data-bh')); });
    });
  });

  function toggle(b, s, root) {
    var c = cell(s, b);
    if (c.locked) { UI.toast('涉密场景已锁定，不可停用', 'warn'); return; }
    c.on = !c.on;
    c.cost = +(D.SCENES.filter(function (x) { return x.id === s; })[0].tokens / 6 * (c.on ? 1 : 0.3) / 1000000).toFixed(2);
    window.LLM_LOG('场景矩阵', (c.on ? '启用' : '停用') + '场景覆盖', s + ' × ' + b);
    if (!c.on) D.NOTIFS.unshift({ t: '矩阵', msg: s + ' × ' + b + ' 场景覆盖已停用', time: Date.now() });
    UI.toast(s + ' × ' + b + (c.on ? ' 已启用' : ' 已停用'));
    var onEl = root.querySelector('#m3-on');
    if (onEl) onEl.textContent = D.MATRIX.filter(function (x) { return x.on; }).length;
    root.querySelectorAll('[data-b][data-s]').forEach(function (el) {
      if (el.getAttribute('data-b') === b && el.getAttribute('data-s') === s) {
        el.className = 'cell ' + (c.on ? 'on' : 'off') + (c.locked ? ' lock' : '');
        el.querySelector('.cc').textContent = c.on ? '启用' : '停用';
      }
    });
  }

  function sceneDetail(id) {
    var s = D.SCENES.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var cells = D.MATRIX.filter(function (c) { return c.s === id; });
    var on = cells.filter(function (c) { return c.on; }).length;
    var body = '<div class="kv"><div class="kk">场景</div><div class="kv-v">' + UI.esc(s.name) + '（' + UI.esc(s.id) + '）</div>' +
      '<div class="kk">归属部门</div><div class="kv-v">' + UI.esc(s.dept) + '</div>' +
      '<div class="kk">数据分级</div><div class="kv-v">' + (s.secret ? '<span class="badge amber">涉密</span>' : '<span class="badge green">非密</span>') + '</div>' +
      '<div class="kk">启用底座</div><div class="kv-v">' + on + ' / ' + cells.length + '</div>' +
      '<div class="kk">累计调用</div><div class="kv-v num">' + UI.fmtNum(s.calls) + '</div>' +
      '<div class="kk">累计 Token</div><div class="kv-v num">' + UI.fmtNum(s.tokens) + '</div></div>';
    body += '<div class="sec-title">覆盖底座分布</div>';
    body += cells.map(function (c) {
      var b = D.BASES.filter(function (x) { return x.id === c.b; })[0];
      return '<div class="metric-row"><span class="mk">' + UI.esc(b.name) + '</span><span class="mbar"><i style="width:' + (c.on ? 100 : 12) + '%;background:' + (c.on ? '#60a5fa' : '#2b3d4f') + '"></i></span><span class="mv">' + (c.on ? '启用' : '停用') + (c.locked ? ' · 锁定' : '') + '</span></div>';
    }).join('');
    UI.drawer(s.name + ' · 场景详情', body, '<button class="btn" data-f="c">关闭</button>', 520).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function baseDetail(id) {
    var b = D.BASES.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var cells = D.MATRIX.filter(function (c) { return c.b === id; });
    var on = cells.filter(function (c) { return c.on; }).length;
    var body = '<div class="kv"><div class="kk">底座</div><div class="kv-v">' + UI.esc(b.name) + '（' + UI.esc(b.id) + '）</div>' +
      '<div class="kk">模型</div><div class="kv-v mono">' + UI.esc(b.model) + ' ' + UI.esc(b.ver) + '</div>' +
      '<div class="kk">覆盖场景</div><div class="kv-v">' + on + ' / ' + cells.length + '</div>' +
      '<div class="kk">主备角色</div><div class="kv-v">' + UI.esc(b.role) + '</div></div>';
    body += '<div class="sec-title">覆盖场景明细</div>';
    body += cells.map(function (c) {
      return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:6px"><span>' + UI.esc(c.s + ' · ' + D.SCENES.filter(function (x) { return x.id === c.s; })[0].name) + '</span>' +
        '<span class="ic">' + (c.on ? '<span class="badge green">启用</span>' : '<span class="badge gray">停用</span>') + (c.locked ? ' <span class="badge amber">锁定</span>' : '') + '</span></div>';
    }).join('');
    UI.drawer(b.name + ' · 底座覆盖', body, '<button class="btn" data-f="c">关闭</button>', 520).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
