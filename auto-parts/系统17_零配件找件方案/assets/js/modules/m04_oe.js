/* 成均AI · 零配件找件方案 — M04 OE 库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { kw: '', cat: 'ALL', page: 1 };
  var PER = 10;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var list = D.OE_LIBRARY.filter(function (o) {
      if (st.cat !== 'ALL' && o.cat !== st.cat) return false;
      var q = st.kw.trim().toLowerCase();
      if (q && o.oe.toLowerCase().indexOf(q) < 0 && o.name.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">OE 库<span class="tag">OE CATALOG</span></div>' +
      '<div class="page-desc">' + D.OE_LIBRARY.length + ' 条 OE 码 · 检索 / 分页 / 类目筛选 · 覆盖统计 · 更新时间线</div></div></div>';

    /* 覆盖统计 6 组 */
    html += '<div class="grid" style="grid-template-columns:repeat(6,1fr);margin-bottom:12px">';
    D.OE_STATS.forEach(function (s) {
      html += '<div class="oe-stat-card" data-stat="' + s.cat + '"><div class="k" style="font-size:10px;color:var(--text3)">' + UI.esc(s.cat) + '</div>' +
        '<div class="os-v">' + s.total + '</div><div style="font-size:10px;color:var(--text2)">覆盖 ' + s.coverage + '% · <span style="color:var(--green)">' + s.growth + '</span></div></div>';
    });
    html += '</div>';

    /* 工具栏 */
    html += '<div class="toolbar">' +
      '<input class="input" id="oe-kw" style="max-width:280px" placeholder="搜索 OE 码 / 配件名" value="' + UI.esc(st.kw) + '">' +
      '<span class="label" style="margin:0">类目：</span>' +
      ['ALL'].concat(D.CATS).map(function (c) {
        return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + (c === 'ALL' ? '全部' : c) + '</button>';
      }).join('') + '</div>';

    /* 列表 */
    html += '<div class="card"><table class="tbl"><thead><tr><th>OE 码</th><th>配件名称</th><th>品类</th><th>适配车型</th><th>规格</th><th>价格</th><th>库存</th><th></th></tr></thead><tbody>';
    rows.forEach(function (o) {
      html += '<tr data-oe="' + o.oe + '"><td class="mono" style="color:var(--accent)">' + UI.esc(o.oe) + '</td>' +
        '<td>' + UI.esc(o.name) + '</td><td>' + UI.esc(o.cat) + '</td>' +
        '<td class="mono">' + UI.esc(o.fit) + '</td><td class="sub">' + UI.esc(o.spec) + '</td>' +
        '<td class="num">' + UI.fmtMoney(o.price) + '</td><td class="num">' + o.stock + '</td>' +
        '<td><button class="btn sm" data-copy="' + o.oe + '">' + UI.icon('copy', 12) + ' 复制</button></td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    /* 更新记录时间线 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' OE 库更新记录（时间线）</div><div style="max-height:200px;overflow-y:auto">';
    var recent = D.OE_LIBRARY.slice(0, 8).sort(function (a, b) { return b.updated - a.updated; });
    recent.forEach(function (o) {
      html += '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:56px">' + UI.relTime(o.updated) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(o.oe) + ' · ' + UI.esc(o.name) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(o.cat) + ' · ' + UI.esc(o.source) + ' · 适配 ' + UI.esc(o.fit) + '</div></div></div>';
    });
    html += '</div></div>';

    root.innerHTML = html;

    root.querySelector('#oe-kw').addEventListener('input', function () {
      st.kw = this.value; st.page = 1;
      window.FIND_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-cat]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.cat = c.getAttribute('data-cat'); st.page = 1;
        window.FIND_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-stat]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.cat = c.getAttribute('data-stat'); st.page = 1;
        window.FIND_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page = parseInt(b.getAttribute('data-pg'), 10);
        window.FIND_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-oe]').forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openDetail(r.getAttribute('data-oe'));
      });
    });
    root.querySelectorAll('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        copyOe(b.getAttribute('data-copy'));
      });
    });
  });

  function copyOe(code) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () { done(code); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
      done(code);
    }
  }
  function done(code) {
    window.FIND_LOG('OE', '复制 OE 码', code);
    UI.toast('已复制 OE 码 ' + code);
  }

  function openDetail(code) {
    var o = D.OE_LIBRARY.filter(function (x) { return x.oe === code; })[0];
    if (!o) return;
    var body = '<div class="kv"><div class="kk">OE 码</div><div class="kv-v mono" style="color:var(--accent)">' + UI.esc(o.oe) + '</div>' +
      '<div class="kk">配件</div><div class="kv-v">' + UI.esc(o.name) + '</div>' +
      '<div class="kk">品类</div><div class="kv-v">' + UI.esc(o.cat) + ' · ' + UI.esc(o.spec) + '</div>' +
      '<div class="kk">适配车型</div><div class="kv-v">' + UI.esc(o.fit) + ' · ' + UI.esc(o.fitName) + '</div>' +
      '<div class="kk">价格</div><div class="kv-v num">' + UI.fmtMoney(o.price) + '</div>' +
      '<div class="kk">库存</div><div class="kv-v">' + o.stock + ' 件</div>' +
      '<div class="kk">来源</div><div class="kv-v">' + UI.esc(o.source) + '</div>' +
      '<div class="kk">最近更新</div><div class="kv-v">' + UI.relTime(o.updated) + '</div></div>';
    var d = UI.drawer(o.oe + ' · OE 详情', body,
      '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn primary" data-f="cp">' + UI.icon('copy', 14) + ' 复制 OE 码</button>', 500);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="cp"]').addEventListener('click', function () { copyOe(o.oe); });
  }
})();
