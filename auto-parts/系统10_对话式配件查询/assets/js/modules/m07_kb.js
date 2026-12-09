/* 成均AI · 对话式配件查询 — M07 知识库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { cat: 'ALL', q: '', open: null };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  function list() {
    var arr = D.FAQ.filter(function (f) {
      return (st.cat === 'ALL' || f.cat === st.cat) && (!st.q || (f.q + f.a).indexOf(st.q) >= 0);
    });
    return arr;
  }

  page('m07', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">知识库<span class="tag">KNOWLEDGE BASE</span></div>' +
      '<div class="page-desc">25 条 FAQ · 安装说明 · 适配知识 · 点击条目展开答案</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-add>' + UI.icon('plus', 12) + ' 新增条目</button></div></div>';

    html += '<div class="toolbar"><input class="input" id="kb-search" placeholder="搜索 FAQ…" style="max-width:260px">' +
      ['ALL', '适配知识', '安装说明', '保养常识', '售后政策'].map(function (c) { return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + (c === 'ALL' ? '全部' : c) + '</button>'; }).join('') + '</div>';

    html += '<div class="card"><div id="kb-list"></div></div>';
    root.innerHTML = html;
    renderList(root);

    root.querySelector('#kb-search').addEventListener('input', function () { st.q = this.value.trim(); renderList(root); });
    root.querySelectorAll('[data-cat]').forEach(function (c) { c.addEventListener('click', function () { st.cat = c.getAttribute('data-cat'); renderList(root); }); });
    root.querySelector('[data-add]').addEventListener('click', function () { openFaq(null); });
  });

  function renderList(root) {
    var box = root.querySelector('#kb-list');
    var arr = list();
    box.innerHTML = arr.map(function (f) {
      var open = st.open === f.id;
      return '<div class="issue-row" data-faq="' + f.id + '" style="cursor:pointer;align-items:flex-start;flex-direction:column;gap:6px">' +
        '<div style="display:flex;align-items:center;gap:8px;width:100%"><span class="badge blue" style="flex:none">' + f.cat + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.q) + '</div></div>' +
        '<span class="sub" style="font-size:10px;color:var(--text3)">' + UI.fmtNum(f.hits) + ' 次</span>' +
        '<span style="color:var(--text3)">' + UI.icon(open ? 'down' : 'chev', 13) + '</span></div>' +
        (open ? '<div style="background:var(--panel2);border-radius:8px;padding:10px 12px;font-size:12.5px;color:var(--text2);width:100%">' + UI.esc(f.a) + '</div>' : '') +
        '</div>';
    }).join('');
    box.querySelectorAll('[data-faq]').forEach(function (row) {
      row.addEventListener('click', function () {
        st.open = st.open === row.getAttribute('data-faq') ? null : row.getAttribute('data-faq');
        renderList(root);
      });
    });
  }

  function openFaq(id) {
    var f = id ? D.FAQ.filter(function (x) { return x.id === id; })[0] : { id: 'FK-NEW', cat: '适配知识', q: '', a: '', hits: 0 };
    var body = '<div class="form-row c2"><div><div class="label">分类</div><select class="select" id="f-cat">' + ['适配知识', '安装说明', '保养常识', '售后政策'].map(function (c) { return '<option' + (c === f.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">命中数</div><input class="input" id="f-hits" value="' + f.hits + '"></div></div>' +
      '<div class="label">问题</div><div class="form-row"><input class="input" id="f-q" value="' + UI.esc(f.q) + '"></div>' +
      '<div class="label">答案</div><div class="form-row"><textarea class="input" id="f-a" rows="3">' + UI.esc(f.a) + '</textarea></div>';
    var d = UI.modal(id ? '编辑 FAQ · ' + f.id : '新增 FAQ', body, '<button class="btn primary" data-save>' + UI.icon('check', 12) + ' 保存</button><button class="btn" data-c>取消</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeModal);
    d.querySelector('[data-save]').addEventListener('click', function () {
      if (!id) {
        D.FAQ.push({ id: 'FK-' + (400 + D.FAQ.length), cat: d.querySelector('#f-cat').value, q: d.querySelector('#f-q').value, a: d.querySelector('#f-a').value, hits: +d.querySelector('#f-hits').value || 0 });
      } else {
        f.cat = d.querySelector('#f-cat').value; f.q = d.querySelector('#f-q').value; f.a = d.querySelector('#f-a').value; f.hits = +d.querySelector('#f-hits').value || 0;
      }
      window.CHAT_LOG('知识库', '更新 FAQ 知识库', id || 'FK-NEW');
      UI.toast('FAQ 已保存');
      UI.closeModal();
      window.CHAT_MODS.m07.render(document.getElementById('content'));
    });
  }
})();
