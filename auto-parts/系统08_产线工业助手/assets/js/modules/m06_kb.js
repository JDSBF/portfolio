/* 成均AI · 产线工业助手 — M06 知识库管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { cat: '全部', status: '全部', page: 1, size: 10 };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  var CATS = ['工艺规程', '设备手册', '标准规范', '维护指南', '设计图纸'];

  page('m06', function (root) {
    var arr = D.KNOWLEDGE.filter(function (k) {
      return (st.cat === '全部' || k.category === st.cat) && (st.status === '全部' || k.status === st.status);
    });
    var pg = D.paginate(arr, st.page, st.size);
    var html = '<div class="page-head"><div><div class="page-title">知识库管理<span class="tag">KNOWLEDGE BASE</span></div>' +
      '<div class="page-desc">60 份工程文档 · 上传记录 / 向量化状态 / 分类治理</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-upload>' + UI.icon('upload', 14) + ' 上传文档</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">文档总数</div><div class="v">60</div><div class="d">工程文档底座</div></div>' +
      '<div class="kpi"><div class="k">已向量化</div><div class="v" style="color:var(--green)">' + D.KNOWLEDGE.filter(function (k) { return k.status === '已向量化'; }).length + '</div><div class="d">参与 RAG 检索</div></div>' +
      '<div class="kpi"><div class="k">向量化中</div><div class="v" style="color:var(--amber)">' + D.KNOWLEDGE.filter(function (k) { return k.status === '向量化中'; }).length + '</div><div class="d">处理队列</div></div>' +
      '<div class="kpi"><div class="k">待向量化</div><div class="v">' + D.KNOWLEDGE.filter(function (k) { return k.status === '待向量化'; }).length + '</div><div class="d">待调度</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      '<select class="select" style="max-width:140px" data-cat><option>全部</option>' + CATS.map(function (c) { return '<option' + (st.cat === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      ['全部', '已向量化', '向量化中', '待向量化'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><span class="badge gray">' + pg.total + ' 条</span></div>';

    html += '<table class="tbl"><thead><tr><th>文档</th><th>分类</th><th>所属工位</th><th>页数</th><th>向量化</th><th>更新时间</th><th>操作</th></tr></thead><tbody>';
    pg.items.forEach(function (k) {
      html += '<tr data-k="' + k.id + '"><td><b>' + UI.esc(k.name) + '</b><div class="mono sub">' + UI.esc(k.id) + '</div></td>' +
        '<td>' + UI.esc(k.category) + '</td><td>' + UI.esc(k.station) + '</td><td class="num">' + k.pages + '</td>' +
        '<td>' + UI.statusBadge(k.status) + '</td><td class="num">' + UI.relTime(k.updated) + '</td>' +
        '<td><button class="btn sm" data-vec="' + k.id + '">' + (k.status === '已向量化' ? '重向量化' : '立即向量化') + '</button></td></tr>';
    });
    html += '</tbody></table>' + D.pagerBar(pg);

    root.innerHTML = html;

    root.querySelector('[data-cat]').addEventListener('change', function (e) { st.cat = e.target.value; st.page = 1; renderSelf(); });
    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); st.page = 1; renderSelf(); }); });
    root.querySelectorAll('[data-pg]').forEach(function (b) { b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); renderSelf(); }); });
    root.querySelectorAll('[data-k]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openDoc(tr.getAttribute('data-k')); });
    });
    root.querySelectorAll('[data-vec]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var k = D.KNOWLEDGE.filter(function (x) { return x.id === b.getAttribute('data-vec'); })[0];
        k.status = '向量化中';
        window.COP_LOG('知识库', '触发向量化', k.id);
        UI.toast(k.id + ' 已进入向量化队列');
        renderSelf();
      });
    });
    root.querySelector('[data-upload]').addEventListener('click', function () {
      var md = UI.modal('上传知识文档',
        '<div class="form-row"><div class="label">文档名称</div><input class="input" id="kb-name" placeholder="例如：压铸工艺参数 · 第7版"></div>' +
        '<div class="form-row"><div class="label">分类</div><select class="select" id="kb-cat">' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row"><div class="label">所属工位</div><select class="select" id="kb-st">' + D.STATIONS.map(function (s) { return '<option>' + s.name + '</option>'; }).join('') + '</select></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>上传并向量化</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        var name = document.getElementById('kb-name').value.trim() || '未命名文档';
        var id = 'KD-' + (500 + D.KNOWLEDGE.length);
        D.KNOWLEDGE.unshift({ id: id, name: name, category: document.getElementById('kb-cat').value, status: '向量化中', pages: 8, updated: Date.now(), author: D.PEOPLE[0], tags: [name.slice(0, 4), 'V1'], station: document.getElementById('kb-st').value });
        window.COP_LOG('知识库', '上传知识文档', id);
        window.COP_NOTIFY('知识库', '文档 ' + name + ' 上传成功，开始向量化');
        UI.closeModal();
        UI.toast('文档已上传，进入向量化');
        window.COP_REFRESH_BADGES();
        renderSelf();
      });
    });

    function renderSelf() { window.COP_MODS.m06.render(document.getElementById('content')); }
  });

  function openDoc(id) {
    var k = D.KNOWLEDGE.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    UI.drawer('文档详情 · ' + k.name,
      '<div class="kv"><div class="kk">文档</div><div class="kv-v">' + UI.esc(k.name) + '</div>' +
      '<div class="kk">分类</div><div class="kv-v">' + UI.esc(k.category) + '</div>' +
      '<div class="kk">工位</div><div class="kv-v">' + UI.esc(k.station) + '</div>' +
      '<div class="kk">标签</div><div class="kv-v">' + k.tags.map(function (t) { return '<span class="oem-tag">' + UI.esc(t) + '</span>'; }).join(' ') + '</div>' +
      '<div class="kk">向量化</div><div class="kv-v">' + UI.statusBadge(k.status) + '</div>' +
      '<div class="kk">页数 / 作者</div><div class="kv-v num">' + k.pages + ' 页 · ' + UI.esc(k.author) + '</div></div>',
      '<button class="btn" data-c>关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
