/* 成均AI · 垂域大模型工作台 — M06 生成资产 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { filter: '全部', page: 1, per: 8 };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var stats = ['全部', '待审核', '已采纳', '已驳回'];
    var html = '<div class="page-head"><div><div class="page-title">生成资产<span class="tag">GENERATED ASSETS</span></div>' +
      '<div class="page-desc">历史生成内容 · 审核状态 · 导出</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-exp">' + UI.icon('copy', 13) + ' 导出资产</button></div></div>';

    html += '<div class="toolbar">' + stats.map(function (s) {
      return '<button class="filter-chip ' + (st.filter === s ? 'on' : '') + '" data-s="' + UI.esc(s) + '">' + s + '</button>';
    }).join('') + '</div>';
    html += '<div id="asset-list" class="asset-grid"></div>';
    html += '<div id="pager"></div>';

    root.innerHTML = html;

    renderList(root);

    root.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-s'); st.page = 1; renderList(root); });
    });
    root.querySelector('#btn-exp').addEventListener('click', function () {
      var list = filtered();
      UI.exportCSV('生成资产.csv', ['资产号', '场景', '标题', '状态', '生成人', '模型', 'tokens'], list.map(function (a) {
        return [a.id, a.scene, a.title, a.status, a.by, a.model, a.tokens];
      }));
      window.VLW_LOG('生成资产', '导出生成资产', list.length + ' 条');
      UI.toast('已导出 ' + list.length + ' 条资产');
    });
  });

  function filtered() {
    var list = D.ASSETS.slice();
    if (st.filter !== '全部') list = list.filter(function (a) { return a.status === st.filter; });
    return list;
  }

  function renderList(root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / st.per));
    if (st.page > pages) st.page = pages;
    var view = list.slice((st.page - 1) * st.per, (st.page - 1) * st.per + st.per);
    var box = root.querySelector('#asset-list');
    var stMap = { '已采纳': 'green', '待审核': 'amber', '已驳回': 'red' };
    box.innerHTML = view.map(function (a) {
      return '<div class="asset-card" data-id="' + a.id + '" style="cursor:pointer">' +
        '<div class="as-head"><span class="ver-badge">' + UI.esc(a.scene) + '</span>' +
        '<span class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(a.id) + '</span>' +
        '<span class="badge ' + (stMap[a.status] || 'gray') + '" style="margin-left:auto">' + a.status + '</span></div>' +
        '<div style="font-size:13px;font-weight:600">' + UI.esc(a.title) + '</div>' +
        '<div class="as-txt">' + UI.esc(a.content) + '</div>' +
        '<div class="as-foot"><span style="font-size:10px;color:var(--text3)">' + UI.esc(a.by) + ' · ' + UI.relTime(a.time) + '</span>' +
        '<span class="mono" style="margin-left:auto;font-size:9.5px;color:var(--text3)">' + a.tokens + ' tok · ' + a.cites + ' 引用</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        var a = D.ASSETS.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
        if (!a) return;
        UI.modal('生成资产 · ' + a.id,
          '<div class="kv"><div class="kk">标题</div><div class="kv-v">' + UI.esc(a.title) + '</div>' +
          '<div class="kk">场景</div><div class="kv-v">' + UI.esc(a.scene) + '</div>' +
          '<div class="kk">生成模型</div><div class="kv-v mono">' + UI.esc(a.model) + '</div>' +
          '<div class="kk">引用数 / tokens</div><div class="kv-v">' + a.cites + ' / ' + a.tokens + '</div></div>' +
          '<div class="sec-title">内容</div><p style="font-size:12.5px;color:var(--text);line-height:1.7">' + UI.esc(a.content) + '</p>',
          '<button class="btn" data-f="c">关闭</button>' +
          (a.status === '待审核' ? '<button class="btn primary" data-adopt="' + a.id + '">采纳</button><button class="btn danger" data-reject="' + a.id + '">驳回</button>' : ''), 520);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        var ad = document.querySelector('.modal [data-adopt]');
        if (ad) ad.addEventListener('click', function () { a.status = '已采纳'; window.VLW_LOG('生成资产', '采纳生成资产', a.id); UI.closeModal(); UI.toast(a.id + ' 已采纳'); renderList(root); window.VLW_REFRESH_BADGES(); });
        var rj = document.querySelector('.modal [data-reject]');
        if (rj) rj.addEventListener('click', function () { a.status = '已驳回'; window.VLW_LOG('生成资产', '驳回生成资产', a.id); UI.closeModal(); UI.toast(a.id + ' 已驳回'); renderList(root); window.VLW_REFRESH_BADGES(); });
      });
    });

    var pager = root.querySelector('#pager');
    var ph = '<div class="pager"><span>' + list.length + ' 条记录</span><div class="btns">';
    for (var i = 1; i <= pages; i++) ph += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    ph += '</div></div>';
    pager.innerHTML = ph;
    pager.querySelectorAll('[data-pg]').forEach(function (el) {
      el.addEventListener('click', function () { st.page = +el.getAttribute('data-pg'); renderList(root); });
    });
  }
})();
