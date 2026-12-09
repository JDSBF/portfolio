/* 成均AI · 产线工业助手 — M07 会话记录 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { type: '全部', page: 1, size: 10, onlyStar: false };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  var TYPES = ['代码生成', '故障诊断', '知识问答', '代码修改'];

  page('m07', function (root) {
    var arr = D.SESSIONS.filter(function (s) {
      var okT = st.type === '全部' || s.type === st.type;
      var okS = !st.onlyStar || s.star;
      return okT && okS;
    });
    var pg = D.paginate(arr, st.page, st.size);
    var html = '<div class="page-head"><div><div class="page-title">会话记录<span class="tag">SESSIONS</span></div>' +
      '<div class="page-desc">20 条历史会话 · 收藏 / 导出 · 按类型检索</div></div>' +
      '<div class="page-actions"><button class="btn" data-export>' + UI.icon('copy', 14) + ' 导出会话</button></div></div>';

    html += '<div class="toolbar">' +
      ['全部'].concat(TYPES).map(function (t) { return '<button class="filter-chip ' + (st.type === t ? 'on' : '') + '" data-t="' + t + '">' + t + '</button>'; }).join('') +
      '<button class="filter-chip ' + (st.onlyStar ? 'on' : '') + '" data-star>' + UI.icon('okc', 12) + ' 仅看收藏</button>' +
      '<span class="spacer"></span><span class="badge gray">' + pg.total + ' 条</span></div>';

    html += '<table class="tbl"><thead><tr><th>会话</th><th>类型</th><th>智能体</th><th>消息数</th><th>状态</th><th>收藏</th><th>时间</th><th>操作</th></tr></thead><tbody>';
    pg.items.forEach(function (s) {
      html += '<tr data-s="' + s.id + '"><td><b>' + UI.esc(s.title) + '</b><div class="mono sub">' + UI.esc(s.id) + '</div></td>' +
        '<td>' + UI.esc(s.type) + '</td><td>' + UI.esc(s.agent) + '</td><td class="num">' + s.msgs + '</td>' +
        '<td>' + UI.statusBadge(s.status) + '</td><td class="num" style="color:' + (s.star ? 'var(--amber)' : 'var(--text3)') + '">' + (s.star ? '★' : '☆') + '</td>' +
        '<td class="num">' + UI.relTime(s.time) + '</td>' +
        '<td><button class="btn sm" data-star-tog="' + s.id + '">' + (s.star ? '取消收藏' : '收藏') + '</button></td></tr>';
    });
    html += '</tbody></table>' + D.pagerBar(pg);

    root.innerHTML = html;

    root.querySelectorAll('[data-t]').forEach(function (c) { c.addEventListener('click', function () { st.type = c.getAttribute('data-t'); st.page = 1; renderSelf(); }); });
    root.querySelector('[data-star]').addEventListener('click', function () { st.onlyStar = !st.onlyStar; st.page = 1; renderSelf(); });
    root.querySelectorAll('[data-pg]').forEach(function (b) { b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); renderSelf(); }); });
    root.querySelectorAll('[data-s]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openSession(tr.getAttribute('data-s')); });
    });
    root.querySelectorAll('[data-star-tog]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var s = D.SESSIONS.filter(function (x) { return x.id === b.getAttribute('data-star-tog'); })[0];
        s.star = !s.star;
        window.COP_LOG('会话', s.star ? '收藏会话' : '取消收藏会话', s.id);
        UI.toast(s.star ? '已收藏' : '已取消收藏');
        renderSelf();
      });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('会话记录.csv', ['ID', '标题', '类型', '智能体', '消息数', '状态', '收藏', '时间'],
        D.SESSIONS.map(function (s) { return [s.id, s.title, s.type, s.agent, s.msgs, s.status, s.star ? '是' : '否', UI.fmtDT(s.time)]; }));
      window.COP_LOG('会话', '导出会话记录', '—');
      UI.toast('会话记录已导出');
    });

    function renderSelf() { window.COP_MODS.m07.render(document.getElementById('content')); }
  });

  function openSession(id) {
    var s = D.SESSIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var turns = ['用户：请生成该工位的控制代码', '智能体：已生成，见代码块', '用户：请补充参数说明', '智能体：已补充并标注语法'];
    var body = '<div class="kv"><div class="kk">会话</div><div class="kv-v">' + UI.esc(s.title) + '</div>' +
      '<div class="kk">类型</div><div class="kv-v">' + UI.esc(s.type) + '</div>' +
      '<div class="kk">智能体</div><div class="kv-v">' + UI.esc(s.agent) + '</div>' +
      '<div class="kk">消息数</div><div class="kv-v num">' + s.msgs + '</div></div>' +
      '<div class="sec-title">对话摘要（近 ' + Math.min(4, turns.length) + ' 轮）</div>' +
      turns.slice(0, 4).map(function (t) { return '<div class="act-item"><span class="tm">' + (turns.indexOf(t) + 1) + '</span><span>' + UI.esc(t) + '</span></div>'; }).join('');
    var d = UI.drawer('会话详情 · ' + s.id, body,
      '<button class="btn" data-c>关闭</button><button class="btn primary" data-resume>继续会话</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-resume]').addEventListener('click', function () {
      var target = s.type === '代码生成' ? 'm02' : s.type === '故障诊断' ? 'm04' : 'm05';
      location.hash = '#/' + target;
    });
  }
})();
