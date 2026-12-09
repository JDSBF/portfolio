/* 成均AI · 数字件档案平台 — M04 质量履历 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { id: null, filter: '全部' };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  function cur() {
    var sel = window.DPA_SEL();
    var found = D.ARCHIVES.filter(function (x) { return x.id === sel; })[0];
    return found || D.ARCHIVES[0];
  }

  page('m04', function (root) {
    var a = cur();
    st.id = a.id;
    var kinds = ['全部'].concat(['下线检测', '过程巡检', '台架试验', '市场反馈', 'ECN 变更', '售后索赔', '供应商整改', '工艺优化']);
    var html = '<div class="page-head"><div><div class="page-title">质量履历<span class="tag">QUALITY HISTORY</span></div>' +
      '<div class="page-desc">下线检测 → 市场反馈 → ECN 变更 全链路时间线</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-gen">' + UI.icon('ai', 13) + ' 生成履历</button>' +
      '<button class="btn sm" id="btn-exp">' + UI.icon('copy', 13) + ' 导出</button></div></div>';

    html += '<div class="toolbar">' + kinds.map(function (k) {
      return '<button class="filter-chip ' + (st.filter === k ? 'on' : '') + '" data-k="' + UI.esc(k) + '">' + k + '</button>';
    }).join('') + '</div>';

    html += '<div style="display:grid;grid-template-columns:240px 1fr;gap:12px">';
    /* 左：档案选择 */
    html += '<div class="card" style="max-height:calc(100vh - 240px);overflow-y:auto"><div class="card-title">' + UI.icon('boxes', 14) + ' 档案列表</div>' +
      '<div id="tl-arch-list"></div></div>';
    /* 右：时间线 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' ' + UI.esc(a.name) + ' · 质量履历' +
      '<span class="mono" style="margin-left:auto;font-size:10.5px;color:var(--text3)">' + UI.esc(a.id) + '</span></div>' +
      '<div id="tl-main" class="tl"></div></div>';
    html += '</div>';

    root.innerHTML = html;

    renderArchList(root);
    renderTimeline(root);

    root.querySelectorAll('[data-k]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-k'); renderTimeline(root); });
    });
    root.querySelector('#btn-exp').addEventListener('click', function () {
      var tl = D.ARCH_TIMELINE[a.id];
      UI.exportCSV('质量履历_' + a.id + '.csv', ['节点', '类型', '责任人', '时间', '说明'], tl.map(function (n) {
        return [a.id, n.kind, n.by, UI.fmtDT(n.at), n.note];
      }));
      window.DPA_LOG('履历', '导出质量履历', a.id);
      UI.toast('履历已导出');
    });
    root.querySelector('#btn-gen').addEventListener('click', function () {
      D.AGENT_RUN.unshift({ time: Date.now(), agent: '履历生成智能体', task: '生成 ' + a.id + ' 履历草稿（' + D.ARCH_TIMELINE[a.id].length + ' 节点）', need: 0 });
      D.AUDITS.unshift({ time: Date.now(), who: D.PEOPLE[0], mod: '履历', act: '生成质量履历', obj: a.id });
      UI.toast('履历生成智能体已生成 ' + a.id + ' 履历草稿');
      window.DPA_REFRESH_BADGES();
    });
  });

  function renderArchList(root) {
    var box = root.querySelector('#tl-arch-list');
    box.innerHTML = D.ARCHIVES.slice(0, 24).map(function (a) {
      return '<div class="issue-row' + (a.id === st.id ? ' sel' : '') + '" data-arch="' + a.id + '" style="cursor:pointer">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(a.name) + '</div>' +
        '<div class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(a.oe) + '</div></div>' +
        '<span class="mono" style="font-size:9.5px;color:var(--text3)">' + a.complete + '%</span></div>';
    }).join('');
    box.querySelectorAll('[data-arch]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.id = el.getAttribute('data-arch'); window.DPA_SEL(st.id);
        window.DPA_MODS.m04.render(document.getElementById('content'));
      });
    });
  }

  function renderTimeline(root) {
    var a = D.ARCHIVES.filter(function (x) { return x.id === st.id; })[0];
    if (!a) return;
    var box = root.querySelector('#tl-main');
    var tl = D.ARCH_TIMELINE[a.id];
    if (st.filter !== '全部') tl = tl.filter(function (n) { return n.kind === st.filter; });
    box.innerHTML = tl.map(function (n, i) {
      return '<div class="tl-node ' + (i === 0 ? 'act' : n.ok === false ? 'warn' : '') + '" data-node="' + i + '" style="cursor:pointer">' +
        '<div class="dot"></div>' +
        '<div class="tt">' + UI.esc(n.kind) + (n.ok === false ? '<span class="badge amber">异常</span>' : '<span class="badge green">正常</span>') +
        '<span class="tm">' + UI.relTime(n.at) + '</span></div>' +
        '<div class="td">' + UI.esc(n.by) + ' · ' + UI.esc(n.note) + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-node]').forEach(function (el) {
      el.addEventListener('click', function () {
        var n = tl[+el.getAttribute('data-node')];
        UI.modal('履历节点 · ' + n.kind,
          '<div class="kv"><div class="kk">档案</div><div class="kv-v">' + UI.esc(a.name) + '（' + UI.esc(a.id) + '）</div>' +
          '<div class="kk">节点类型</div><div class="kv-v">' + UI.esc(n.kind) + '</div>' +
          '<div class="kk">责任人</div><div class="kv-v">' + UI.esc(n.by) + '</div>' +
          '<div class="kk">时间</div><div class="kv-v">' + UI.fmtDT(n.at) + '</div>' +
          '<div class="kk">说明</div><div class="kv-v">' + UI.esc(n.note) + '</div>' +
          '<div class="kk">结论</div><div class="kv-v">' + (n.ok === false ? '识别到批量波动，已触发横向展开核查' : '记录已归档，参数处于规格限内') + '</div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
  }
})();
