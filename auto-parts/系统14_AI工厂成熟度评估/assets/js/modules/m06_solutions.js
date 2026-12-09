/* 成均AI · AI 工厂成熟度评估 — M06 建设方案库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { type: 'ALL', dim: 'ALL' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">建设方案库<span class="tag">SOLUTIONS</span></div>' +
      '<div class="page-desc">12 个方案模板 · 预算 / 周期 · 采纳即生成行动项</div></div>' +
      '<div class="page-actions">' +
      ['ALL', '平台输出型', '垂直一体型', '极限制造型'].map(function (t) {
        return '<button class="filter-chip ' + (st.type === t ? 'on' : '') + '" data-t="' + t + '">' + (t === 'ALL' ? '全部范式' : t) + '</button>';
      }).join('') +
      '<select class="select" id="s-dim" style="width:150px"><option value="ALL">全部维度</option>' +
      D.DIMS.map(function (d) { return '<option value="' + d.key + '">' + UI.esc(d.name) + '</option>'; }).join('') + '</select></div></div>';

    html += '<div id="sol-grid" class="grid" style="grid-template-columns:repeat(3,1fr)"></div>';
    root.innerHTML = html;
    renderGrid(root);

    root.querySelectorAll('[data-t]').forEach(function (c) {
      c.addEventListener('click', function () { st.type = c.getAttribute('data-t'); renderGrid(root); });
    });
    root.querySelector('#s-dim').addEventListener('change', function (e) { st.dim = e.target.value; renderGrid(root); });
  });

  function list() {
    return D.SOLUTIONS.filter(function (s) {
      return (st.type === 'ALL' || s.type === st.type) && (st.dim === 'ALL' || s.dim === st.dim);
    });
  }

  function renderGrid(root) {
    var box = root.querySelector('#sol-grid');
    if (!box) return;
    var arr = list();
    box.innerHTML = arr.map(function (s) {
      var dimName = D.DIMS.filter(function (d) { return d.key === s.dim; })[0];
      return '<div class="paradigm-card" data-s="' + s.id + '" style="cursor:pointer">' +
        '<div class="pc-tag"><span class="badge gray">' + UI.esc(s.type) + '</span></div>' +
        '<div style="font-size:13px;font-weight:600;margin-bottom:4px">' + UI.esc(s.name) + '</div>' +
        '<div class="sub" style="margin-bottom:8px;min-height:34px">' + UI.esc(s.desc) + '</div>' +
        '<div class="pc-dim"><span>关联维度</span><b>' + UI.esc(dimName ? dimName.name : '—') + '</b></div>' +
        '<div class="pc-dim"><span>预算</span><b>¥' + s.budget + ' 万</b></div>' +
        '<div class="pc-dim"><span>建设周期</span><b>' + s.cycle + ' 个月</b></div>' +
        '<button class="btn sm primary" style="margin-top:10px" data-adopt="' + s.id + '">' + UI.icon('check', 12) + ' 采纳方案</button></div>';
    }).join('');
    box.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-adopt]')) return;
        detail(el.getAttribute('data-s'));
      });
    });
    box.querySelectorAll('[data-adopt]').forEach(function (el) {
      el.addEventListener('click', function () { adopt(el.getAttribute('data-adopt')); });
    });
  }

  function detail(id) {
    var s = D.SOLUTIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var dimName = D.DIMS.filter(function (d) { return d.key === s.dim; })[0];
    var body = '<div class="kv"><div class="kk">方案编号</div><div class="kv-v mono">' + UI.esc(s.id) + '</div>' +
      '<div class="kk">方案名称</div><div class="kv-v">' + UI.esc(s.name) + '</div>' +
      '<div class="kk">适用范式</div><div class="kv-v">' + UI.esc(s.type) + '</div>' +
      '<div class="kk">关联维度</div><div class="kv-v">' + UI.esc(dimName ? dimName.name : '—') + '</div>' +
      '<div class="kk">预算</div><div class="kv-v num">¥' + s.budget + ' 万</div>' +
      '<div class="kk">周期</div><div class="kv-v num">' + s.cycle + ' 个月</div></div>';
    body += '<div class="sec-title">方案说明</div><div style="font-size:12.5px;color:var(--text2);line-height:1.8">' + UI.esc(s.desc) + '</div>';
    var d = UI.drawer(s.name + ' · 方案详情', body, '<button class="btn primary" data-a="adopt">' + UI.icon('check', 13) + ' 采纳方案</button><button class="btn" data-a="c">关闭</button>', 500);
    d.querySelector('[data-a="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-a="adopt"]').addEventListener('click', function () {
      UI.closeDrawer();
      adopt(s.id);
    });
  }

  function adopt(id) {
    var s = D.SOLUTIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var dimName = D.DIMS.filter(function (d) { return d.key === s.dim; })[0];
    D.ACTIONS.unshift({
      id: 'AC-' + (520 + D.ACTIONS.length), item: s.name, factory: 'F-01', dim: dimName ? dimName.name : '—',
      owner: D.PEOPLE[D.ACTIONS.length % 8], due: Date.now() + s.cycle * 30 * 24 * 3600e3,
      status: '待开始', priority: '高', progress: 0
    });
    window.MAT_LOG('方案库', '采纳建设方案', s.id);
    D.NOTIFS.unshift({ t: '方案', msg: '已采纳方案 ' + s.id + ' ' + s.name, time: Date.now() });
    UI.toast('方案 ' + s.id + ' 已采纳并生成行动项');
  }
})();
