/* 成均AI · 数字件档案平台 — M02 档案检索 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { q: '', cat: '全部', status: '全部', sort: 'id', page: 1, per: 9 };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  function filtered() {
    var list = D.ARCHIVES.slice();
    if (st.q) {
      var q = st.q.toUpperCase();
      list = list.filter(function (a) { return (a.id + a.oe + a.name + a.batch).toUpperCase().indexOf(q) >= 0; });
    }
    if (st.cat !== '全部') list = list.filter(function (a) { return a.cat === st.cat; });
    if (st.status !== '全部') list = list.filter(function (a) { return a.status === st.status; });
    if (st.sort === 'complete') list.sort(function (a, b) { return b.complete - a.complete; });
    if (st.sort === 'cloud') list.sort(function (a, b) { return b.cloud - a.cloud; });
    return list;
  }

  page('m02', function (root) {
    var cats = ['全部'].concat(D.ARCHIVES.map(function (a) { return a.cat; }).filter(function (v, i, s) { return s.indexOf(v) === i; }));
    var stats = ['全部', '已上云', '补录中', '待治理'];
    var html = '<div class="page-head"><div><div class="page-title">档案检索<span class="tag">ARCHIVE SEARCH</span></div>' +
      '<div class="page-desc">按档案号 / OE 码 / 名称 / 批次检索，支持分类、状态筛选与分页</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-export">' + UI.icon('copy', 13) + ' 导出清单</button></div></div>';

    html += '<div class="search-bar">' +
      '<input class="input" id="q" placeholder="检索：档案号 / OE 码 / 名称 / 批次…" value="' + UI.esc(st.q) + '">' +
      '<select class="select" id="sort" style="width:150px">' +
      '<option value="id"' + (st.sort === 'id' ? ' selected' : '') + '>按档案号排序</option>' +
      '<option value="complete"' + (st.sort === 'complete' ? ' selected' : '') + '>按完整度排序</option>' +
      '<option value="cloud"' + (st.sort === 'cloud' ? ' selected' : '') + '>按上云时间排序</option></select></div>';

    html += '<div class="toolbar">' + cats.map(function (c) {
      return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + UI.esc(c) + '">' + c + '</button>';
    }).join('') + '<span class="spacer"></span>' + stats.map(function (s) {
      return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-status="' + s + '">' + s + '</button>';
    }).join('') + '</div>';

    html += '<div class="result-count" id="rc"></div>';
    html += '<div id="arch-list" class="arch-grid"></div>';
    html += '<div id="pager"></div>';

    root.innerHTML = html;

    root.querySelector('#q').addEventListener('input', function () {
      st.q = this.value; st.page = 1; renderList(root);
    });
    root.querySelector('#sort').addEventListener('change', function () {
      st.sort = this.value; st.page = 1; renderList(root);
    });
    root.querySelectorAll('[data-cat]').forEach(function (el) {
      el.addEventListener('click', function () { st.cat = el.getAttribute('data-cat'); st.page = 1; renderAll(root); });
    });
    root.querySelectorAll('[data-status]').forEach(function (el) {
      el.addEventListener('click', function () { st.status = el.getAttribute('data-status'); st.page = 1; renderAll(root); });
    });
    root.querySelector('#btn-export').addEventListener('click', function () {
      var list = filtered();
      UI.exportCSV('档案清单.csv', ['档案号', 'OE码', '名称', '类别', '工艺版本', '完整度', '状态', '供应商', '批次'], list.map(function (a) {
        return [a.id, a.oe, a.name, a.cat, a.ver, a.complete + '%', a.status, a.supplier, a.batch];
      }));
      window.DPA_LOG('检索', '导出档案清单', list.length + ' 条');
      UI.toast('已导出 ' + list.length + ' 条档案');
    });

    renderAll(root);
  });

  function renderAll(root) {
    root.querySelector('#q').value = st.q;
    renderList(root);
  }

  function renderList(root) {
    var list = filtered();
    var total = list.length;
    var pages = Math.max(1, Math.ceil(total / st.per));
    if (st.page > pages) st.page = pages;
    var start = (st.page - 1) * st.per;
    var view = list.slice(start, start + st.per);

    root.querySelector('#rc').textContent = '共 ' + total + ' 条档案 · 第 ' + st.page + ' / ' + pages + ' 页';
    var box = root.querySelector('#arch-list');
    box.innerHTML = view.map(function (a) {
      return '<div class="arch-card" data-arch="' + a.id + '">' +
        '<div class="arch-tab">' + UI.esc(a.cat) + '</div>' +
        '<div class="ac-top"><span class="ac-oe">' + UI.esc(a.oe) + '</span>' + UI.statusBadge(a.status) + '</div>' +
        '<div class="ac-name">' + UI.esc(a.name) + '</div>' +
        '<div class="ac-meta"><span>版本 <b>' + UI.esc(a.ver) + '</b></span><span>车型 <b>' + a.models + '</b></span><span>供方 <b>' + UI.esc(a.supplier.slice(0, 4)) + '</b></span></div>' +
        '<div class="stamp ' + (a.complete >= 90 ? 'ok' : a.complete >= 70 ? 'mid' : 'low') + '"><b>' + a.complete + '</b>完整度</div>' +
        '<div class="ac-foot"><span class="mono">' + UI.esc(a.batch) + '</span>' +
        '<span style="margin-left:auto;color:var(--accent)">' + UI.icon('chev', 13) + '</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-arch]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.DPA_LOG('检索', '打开档案详情', el.getAttribute('data-arch'));
        window.DPA_OPEN_ARCH(el.getAttribute('data-arch'));
      });
    });

    /* 分页 */
    var pager = root.querySelector('#pager');
    var ph = '<div class="pager"><span>' + UI.fmtNum(total) + ' 条记录</span><div class="btns">';
    for (var i = 1; i <= pages; i++) {
      ph += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    }
    ph += '</div></div>';
    pager.innerHTML = ph;
    pager.querySelectorAll('[data-pg]').forEach(function (el) {
      el.addEventListener('click', function () { st.page = +el.getAttribute('data-pg'); renderList(root); });
    });
  }
})();
