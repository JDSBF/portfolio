/* 成均AI · 垂域大模型工作台 — M04 知识库管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { open: null };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var totalDocs = D.KB.reduce(function (s, k) { return s + k.docs; }, 0);
    var totalChunks = D.KB.reduce(function (s, k) { return s + k.chunks; }, 0);
    var html = '<div class="page-head"><div><div class="page-title">知识库管理<span class="tag">KNOWLEDGE BASE</span></div>' +
      '<div class="page-desc">知识库列表 · 文档数 · 向量化状态 · 检索增强数据沉淀</div></div>' +
      '<div class="page-actions"><button class="btn sm primary" id="btn-new">' + UI.icon('plus', 13) + ' 新建知识库</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">知识库数量</div><div class="v">' + D.KB.length + '</div><div class="d">垂域数据资产</div></div>' +
      '<div class="kpi"><div class="k">文档总数</div><div class="v">' + totalDocs + '</div><div class="d">已归档文档</div></div>' +
      '<div class="kpi"><div class="k">向量片段</div><div class="v">' + UI.fmtNum(totalChunks) + '</div><div class="d">RAG 检索单元</div></div></div>';

    html += '<div id="kb-list" style="margin-top:12px"></div>';

    root.innerHTML = html;

    renderList(root);

    root.querySelector('#btn-new').addEventListener('click', function () {
      var id = 'KB-0' + (D.KB.length + 1);
      D.KB.push({ id: id, name: '新建知识库 ' + (D.KB.length + 1), docs: 0, chunks: 0, status: '待向量化', updated: Date.now(), hit: 0, vec: 0 });
      window.VLW_LOG('知识库', '新建知识库', id);
      UI.toast('已新建 ' + id);
      renderList(root);
    });
  });

  function renderList(root) {
    var box = root.querySelector('#kb-list');
    var stMap = { '已向量化': 'green', '向量化中': 'blue', '待向量化': 'amber' };
    box.innerHTML = D.KB.map(function (k) {
      var open = st.open === k.id;
      var docs = D.KB_DOCS[k.id] || [];
      var body = '';
      if (open) {
        body = '<div class="kb-body">' + docs.map(function (d, i) {
          return '<div class="kb-doc" data-doc="' + UI.esc(d) + '"><span style="color:var(--accent)">' + UI.icon('copy', 13) + '</span>' +
            '<span style="flex:1">' + UI.esc(d) + '</span><span class="ver-badge">chunk ' + (120 + i * 47) + '</span></div>';
        }).join('') +
          (k.status === '待向量化' ? '<div style="margin-top:8px"><button class="btn sm primary" data-vec="' + k.id + '">' + UI.icon('refresh', 12) + ' 发起向量化</button></div>' : '') +
          '</div>';
      }
      return '<div class="kb-item"><div class="kb-head" data-kb="' + k.id + '">' +
        '<div class="qi" style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:rgba(244,114,182,.12);color:var(--accent);border:1px solid rgba(244,114,182,.25);flex:none">' + UI.icon('boxes', 15) + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(k.name) + ' <span class="mono" style="color:var(--text3);font-size:10px">' + UI.esc(k.id) + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + k.docs + ' 文档 · ' + UI.fmtNum(k.chunks) + ' 片段 · ' + UI.relTime(k.updated) + ' 更新</div></div>' +
        '<div style="text-align:right"><span class="badge ' + (stMap[k.status] || 'gray') + '">' + k.status + '</span>' +
        '<div style="font-size:10px;color:var(--text3);margin-top:3px">命中 ' + k.hit + '%</div></div>' +
        '<span style="color:var(--text3)">' + UI.icon(open ? 'down' : 'chev', 14) + '</span></div>' +
        '<div class="progress" style="margin:0 13px 6px;height:4px"><i style="width:' + k.vec + '%"></i></div>' + body + '</div>';
    }).join('');

    box.querySelectorAll('[data-kb]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-kb');
        st.open = st.open === id ? null : id;
        renderList(root);
      });
    });
    box.querySelectorAll('[data-doc]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        UI.toast('文档：' + el.getAttribute('data-doc') + ' · 已归档');
      });
    });
    box.querySelectorAll('[data-vec]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var k = D.KB.filter(function (x) { return x.id === el.getAttribute('data-vec'); })[0];
        if (!k) return;
        k.status = '向量化中'; k.vec = 10;
        window.VLW_LOG('知识库', '发起向量化', k.id);
        UI.toast(k.id + ' 开始向量化');
        renderList(root);
        var iv = setInterval(function () {
          k.vec += 15;
          if (k.vec >= 100) {
            k.vec = 100; k.status = '已向量化'; k.chunks += 200; k.updated = Date.now();
            clearInterval(iv);
            UI.toast(k.id + ' 向量化完成');
          }
          if (!document.querySelector('#kb-list')) clearInterval(iv);
          else renderList(root);
        }, 500);
      });
    });
  }
})();
