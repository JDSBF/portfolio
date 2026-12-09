/* 成均AI · 垂域大模型工作台 — M10 提示词模板库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { filter: '全部', fav: false };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var scenes = ['全部'].concat(D.SCENARIOS.map(function (s) { return s.name; }));
    var html = '<div class="page-head"><div><div class="page-title">提示词模板库<span class="tag">PROMPT TEMPLATES</span></div>' +
      '<div class="page-desc">模板 · 收藏 · 使用统计</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-new">' + UI.icon('plus', 13) + ' 新建模板</button></div></div>';

    html += '<div class="toolbar">' + scenes.map(function (s) {
      return '<button class="filter-chip ' + (st.filter === s ? 'on' : '') + '" data-s="' + UI.esc(s) + '">' + s + '</button>';
    }).join('') + '<span class="spacer"></span>' +
      '<button class="filter-chip ' + (st.fav ? 'on' : '') + '" id="btn-fav">' + UI.icon('check', 12) + ' 仅看收藏</button></div>';

    html += '<div id="tpl-list" class="asset-grid"></div>';

    root.innerHTML = html;

    renderList(root);

    root.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-s'); renderList(root); });
    });
    root.querySelector('#btn-fav').addEventListener('click', function () { st.fav = !st.fav; renderList(root); });
    root.querySelector('#btn-new').addEventListener('click', function () {
      var t = { id: 'TP-' + (100 + D.TEMPLATES.length), name: '自定义模板 ' + (D.TEMPLATES.length + 1), scene: D.SCENARIOS[0].name, sceneId: 'SC-01', content: '请基于知识库{{kb}}，针对{{input}}输出结构化结果。', uses: 0, fav: false, by: D.PEOPLE[0] };
      D.TEMPLATES.unshift(t);
      window.VLW_LOG('模板', '新建提示词模板', t.id);
      UI.toast('已新建 ' + t.id);
      renderList(root);
    });
  });

  function renderList(root) {
    var list = D.TEMPLATES.slice();
    if (st.filter !== '全部') list = list.filter(function (t) { return t.scene === st.filter; });
    if (st.fav) list = list.filter(function (t) { return t.fav; });
    var box = root.querySelector('#tpl-list');
    box.innerHTML = list.map(function (t) {
      return '<div class="asset-card" data-id="' + t.id + '" style="cursor:pointer">' +
        '<div class="as-head"><span class="ver-badge">' + UI.esc(t.scene) + '</span>' +
        '<span class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(t.id) + '</span>' +
        '<span style="margin-left:auto;color:' + (t.fav ? 'var(--amber)' : 'var(--text3)') + ';cursor:pointer" data-fav="' + t.id + '">' + UI.icon(t.fav ? 'check' : 'plus', 14) + '</span></div>' +
        '<div style="font-size:13px;font-weight:600">' + UI.esc(t.name) + '</div>' +
        '<div class="as-txt">' + UI.esc(t.content) + '</div>' +
        '<div class="as-foot"><span style="font-size:10px;color:var(--text3)">' + UI.esc(t.by) + ' · 使用 ' + t.uses + ' 次</span>' +
        '<button class="btn sm primary" style="margin-left:auto" data-use="' + t.id + '">使用</button></div></div>';
    }).join('');
    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-fav]') || e.target.closest('[data-use]')) return;
        var t = D.TEMPLATES.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
        if (!t) return;
        UI.modal('模板 · ' + t.name,
          '<div class="kv"><div class="kk">场景</div><div class="kv-v">' + UI.esc(t.scene) + '</div>' +
          '<div class="kk">使用次数</div><div class="kv-v">' + t.uses + ' 次</div>' +
          '<div class="kk">创建人</div><div class="kv-v">' + UI.esc(t.by) + '</div></div>' +
          '<div class="sec-title">模板内容</div><p style="font-size:12.5px;color:var(--text);line-height:1.7;white-space:pre-wrap">' + UI.esc(t.content) + '</p>',
          '<button class="btn" data-f="c">关闭</button><button class="btn primary" data-use="' + t.id + '">使用此模板</button>', 500);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-use]').addEventListener('click', function () { UI.closeModal(); useTemplate(t); });
      });
    });
    box.querySelectorAll('[data-fav]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TEMPLATES.filter(function (x) { return x.id === el.getAttribute('data-fav'); })[0];
        if (!t) return;
        t.fav = !t.fav;
        window.VLW_LOG('模板', t.fav ? '收藏模板' : '取消收藏模板', t.id);
        UI.toast(t.fav ? '已收藏 ' + t.name : '已取消收藏');
        renderList(root);
      });
    });
    box.querySelectorAll('[data-use]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TEMPLATES.filter(function (x) { return x.id === el.getAttribute('data-use'); })[0];
        if (!t) return;
        useTemplate(t);
      });
    });
  }

  function useTemplate(t) {
    t.uses++;
    window.VLW_LOG('模板', '使用提示词模板', t.id);
    UI.toast('已加载模板 ' + t.name + '，跳转提示词工作区');
    location.hash = '#/m03';
  }
})();
