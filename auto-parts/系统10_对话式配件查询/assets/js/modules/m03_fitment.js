/* 成均AI · 对话式配件查询 — M03 适配搜索 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { vehicle: 'PL-08A', cat: 'ALL', view: 'list' };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  function fitParts() {
    var arr = D.PARTS.filter(function (p) { return p.fit.indexOf(st.vehicle) >= 0 && p.status === '在售'; });
    if (st.cat !== 'ALL') arr = arr.filter(function (p) { return p.cat === st.cat; });
    return arr.sort(function (a, b) { return b.fitRate - a.fitRate; });
  }

  page('m03', function (root) {
    var veh = D.VEHICLES.filter(function (v) { return v.id === st.vehicle; })[0];
    var html = '<div class="page-head"><div><div class="page-title">适配搜索<span class="tag">FITMENT SEARCH</span></div>' +
      '<div class="page-desc">车型输入 → 适配配件列表带匹配度 · OE / 适配数据已校验</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-view>' + UI.icon('scan', 12) + (st.view === 'list' ? ' 查看覆盖矩阵' : ' 查看列表') + '</button></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('search', 14) + ' 车型选择 <span class="sub" style="font-weight:400;color:var(--text3)">（输入平台代号或选择）</span></div>' +
      '<div class="form-row c2"><select class="select" id="vehicle-select">' +
      D.VEHICLES.map(function (v) { return '<option value="' + v.id + '"' + (v.id === st.vehicle ? ' selected' : '') + '>' + v.id + ' · ' + v.type + ' ' + v.year + '</option>'; }).join('') +
      '</select><input class="input" id="vehicle-input" placeholder="如 PL-08A"></div>' +
      '<div class="vehicle-card"><div style="display:flex;align-items:center;gap:10px"><span class="badge blue">' + veh.id + '</span>' +
      '<b style="font-size:13px">' + UI.esc(veh.type) + '</b><span class="sub">' + veh.year + ' · ' + veh.engine + ' · ' + veh.disp + '</span></div></div></div>';

    if (st.view === 'list') {
      html += '<div class="toolbar" style="margin-top:12px">' +
        '<button class="filter-chip ' + (st.cat === 'ALL' ? 'on' : '') + '" data-cat="ALL">全部类别</button>' +
        D.PARTS_CATS.map(function (c) { return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + c + '</button>'; }).join('') + '</div>';
      html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)" id="fit-grid"></div>';
    } else {
      html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 适配覆盖矩阵（配件 × 平台 · ' + (D.PARTS.length * D.VEHICLES.length) + ' 格）</div><div id="fit-matrix"></div></div>';
    }

    root.innerHTML = html;
    if (st.view === 'list') renderFit(root); else renderMatrix(root);

    root.querySelector('[data-view]').addEventListener('click', function () {
      st.view = st.view === 'list' ? 'matrix' : 'list';
      window.CHAT_MODS.m03.render(document.getElementById('content'));
    });
    root.querySelector('#vehicle-select').addEventListener('change', function () {
      st.vehicle = this.value;
      window.CHAT_MODS.m03.render(document.getElementById('content'));
    });
    root.querySelector('#vehicle-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var v = this.value.trim().toUpperCase();
        if (D.VEHICLES.some(function (x) { return x.id === v; })) { st.vehicle = v; window.CHAT_MODS.m03.render(document.getElementById('content')); }
        else UI.toast('未找到平台 ' + v + '，请从列表选择', 'warn');
      }
    });
    root.querySelectorAll('[data-cat]').forEach(function (c) {
      c.addEventListener('click', function () { st.cat = c.getAttribute('data-cat'); renderFit(root); });
    });
  });

  function renderFit(root) {
    var box = root.querySelector('#fit-grid');
    var arr = fitParts();
    box.innerHTML = arr.length ? arr.map(function (p) {
      return '<div class="part-card" data-part="' + p.id + '"><div class="pc-head"><span class="mono" style="color:var(--accent)">' + p.id + '</span><b style="font-size:12.5px">' + UI.esc(p.name) + '</b></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3);margin-bottom:6px">' + UI.esc(p.oe) + ' · ' + UI.esc(p.cat) + '</div>' +
        '<div class="pc-fit"><span class="sub" style="font-size:10px;color:var(--text3)">匹配度</span><div class="bar"><i style="width:' + p.fitRate + '%"></i></div><b class="num" style="color:#2dd4bf">' + p.fitRate + '%</b></div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:8px"><span class="num" style="color:#d1faf1">¥' + p.price + '</span><span class="sub" style="font-size:10px;color:var(--text3)">库存 ' + p.stock + '</span></div></div>';
    }).join('') : UI.empty('该平台暂无适配配件');
    box.querySelectorAll('[data-part]').forEach(function (c) {
      c.addEventListener('click', function () { openPart(c.getAttribute('data-part')); });
    });
  }

  function renderMatrix(root) {
    var box = root.querySelector('#fit-matrix');
    var cols = 14 + D.VEHICLES.length * 46;
    var html = '<div style="display:grid;grid-template-columns:' + cols + 'px auto;gap:2px">';
    html += '<div style="font-size:10px;color:var(--text3);padding:3px">配件</div>';
    D.VEHICLES.forEach(function (v) {
      html += '<div style="font-size:9px;color:var(--text3);text-align:center;writing-mode:vertical-rl;padding:3px 0" title="' + v.id + '">' + v.id + '</div>';
    });
    D.PARTS.forEach(function (p) {
      html += '<div style="font-size:10px;color:var(--text2);padding:3px;white-space:nowrap;overflow:hidden" title="' + p.name + '">' + p.id + '</div>';
      D.VEHICLES.forEach(function (v) {
        var fit = p.fit.indexOf(v.id) >= 0;
        html += '<div class="fit-cell ' + (fit ? 'c1' : 'c0') + '" title="' + p.name + ' × ' + v.id + '">' + (fit ? '✓' : '—') + '</div>';
      });
    });
    html += '</div>';
    box.innerHTML = html;
  }

  function openPart(id) {
    var p = D.PARTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var fits = D.VEHICLES.filter(function (v) { return p.fit.indexOf(v.id) >= 0; });
    var body = '<div class="kv"><div class="kk">配件</div><div class="kv-v">' + UI.esc(p.name) + ' · ' + UI.esc(p.id) + '</div>' +
      '<div class="kk">OE 编号</div><div class="kv-v mono">' + UI.esc(p.oe) + '</div>' +
      '<div class="kk">类别 / 价格</div><div class="kv-v num">' + UI.esc(p.cat) + ' · ¥' + p.price + '</div>' +
      '<div class="kk">库存 / 状态</div><div class="kv-v">' + p.stock + ' 件 · ' + UI.statusBadge(p.status) + '</div>' +
      '<div class="kk">说明</div><div class="kv-v">' + UI.esc(p.desc) + '</div></div>';
    body += '<div class="sec-title">适配平台（' + fits.length + '）</div>';
    body += '<div class="oem-tags">' + fits.map(function (v) { return '<span class="oem-tag">' + v.id + ' · ' + v.type + '</span>'; }).join('') + '</div>';
    var d = UI.drawer(p.name + ' · 适配详情', body, '<button class="btn primary" data-inq>' + UI.icon('send', 12) + ' 发起询价</button><button class="btn" data-c>关闭</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-inq]').addEventListener('click', function () {
      window.CHAT_LOG('适配搜索', '发起配件询价', p.id);
      UI.toast('已发起询价：' + p.name);
      UI.closeDrawer();
    });
  }
})();
