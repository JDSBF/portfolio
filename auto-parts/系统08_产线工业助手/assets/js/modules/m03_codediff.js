/* 成均AI · 产线工业助手 — M03 代码修改与对比 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { sel: null, view: 'diff', pending: {} };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  function applyMod(code) {
    /* 将某个数值阈值上浮，生成一次修改 */
    return code.replace(/(\d+\.?\d*)/, function (m) { return (parseFloat(m) * 1.02).toFixed(2); });
  }

  function diffLines(before, after) {
    var b = before.split('\n'), a = after.split('\n');
    var lines = [];
    var i = 0;
    while (i < b.length && i < a.length && b[i] === a[i]) { lines.push({ t: 'ctx', no: i + 1, text: b[i] }); i++; }
    var jb = b.length - 1, ja = a.length - 1;
    while (jb > i && ja > i && b[jb] === a[ja]) { jb--; ja--; }
    var mid = [];
    for (var x = i; x <= jb; x++) mid.push({ t: 'del', no: x + 1, text: b[x] });
    for (var y = i; y <= ja; y++) mid.push({ t: 'add', no: y + 1, text: a[y] });
    lines = lines.concat(mid);
    for (var z = jb + 1; z < b.length; z++) lines.push({ t: 'ctx', no: z + 1, text: b[z] });
    return lines;
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">代码修改与对比<span class="tag">CODE DIFF</span></div>' +
      '<div class="page-desc">修改前后 diff 视图 · 采纳 / 回滚 · 版本历史可追溯</div></div>' +
      '<div class="page-actions"><div class="tabs" style="border:none">' +
      '<button class="filter-chip ' + (st.view === 'diff' ? 'on' : '') + '" data-v="diff">diff 视图</button>' +
      '<button class="filter-chip ' + (st.view === 'history' ? 'on' : '') + '" data-v="history">版本历史</button></div></div></div>';

    html += '<div style="display:grid;grid-template-columns:280px 1fr;gap:12px">';
    html += '<div class="session-list" style="height:calc(100vh - 250px);min-height:460px"><div class="chat-head"><span>代码资产</span></div><div style="flex:1;overflow-y:auto;padding:8px">' +
      D.CODE_ASSETS.map(function (c) {
        return '<div class="session-item' + (st.sel === c.id ? ' on' : '') + '" data-sel="' + c.id + '"><div class="t">' + UI.esc(c.name) + '</div>' +
          '<div class="s">' + UI.esc(c.lang) + ' · ' + UI.esc(c.version) + ' · ' + UI.esc(c.status) + '</div></div>';
      }).join('') + '</div></div>';

    html += '<div id="diff-pane"></div>';
    html += '</div>';

    root.innerHTML = html;
    if (!st.sel) st.sel = D.CODE_ASSETS[0].id;
    renderPane(root);

    root.querySelectorAll('[data-v]').forEach(function (b) {
      b.addEventListener('click', function () { st.view = b.getAttribute('data-v'); renderSelf(); });
    });
    root.querySelectorAll('[data-sel]').forEach(function (el) {
      el.addEventListener('click', function () { st.sel = el.getAttribute('data-sel'); renderPane(root); });
    });

    function renderSelf() { window.COP_MODS.m03.render(document.getElementById('content')); }
  });

  function renderPane(root) {
    var pane = root.querySelector('#diff-pane');
    var c = D.CODE_ASSETS.filter(function (x) { return x.id === st.sel; })[0];
    if (!c) { pane.innerHTML = UI.empty('选择左侧代码资产'); return; }

    if (st.view === 'history') {
      pane.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 版本历史 · ' + UI.esc(c.name) + '</div>' +
        c.history.map(function (h) {
          return '<div class="issue-row" style="cursor:default"><span class="mono num" style="color:var(--accent)">' + UI.esc(h.ver) + '</span>' +
            '<div style="flex:1"><div style="font-size:12.5px">' + UI.esc(h.note) + '</div><div class="sub">' + UI.esc(h.by) + ' · ' + UI.relTime(h.at) + '</div></div>' +
            '<button class="btn sm" data-rollback="' + h.ver + '">回滚</button></div>';
        }).join('') + '</div>';
      pane.querySelectorAll('[data-rollback]').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-rollback');
          c.version = v;
          window.COP_LOG('代码对比', '回滚代码版本', c.id + ' → ' + v);
          UI.toast('已回滚至 ' + v, 'warn');
          window.COP_MODS.m03.render(document.getElementById('content'));
        });
      });
      return;
    }

    var after = st.pending[c.id] || applyMod(c.code);
    var lines = diffLines(c.code, after);
    var hasChange = c.code !== after;
    pane.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' ' + UI.esc(c.name) +
      '<span class="badge gray" style="margin-left:8px">' + UI.esc(c.lang) + '</span>' +
      '<span style="margin-left:auto;display:flex;gap:6px">' +
      '<button class="btn sm" data-req>' + UI.icon('edit', 12) + ' 请求修改</button>' +
      (hasChange ? '<button class="btn sm primary" data-adopt>' + UI.icon('check', 12) + ' 采纳修改</button>' +
        '<button class="btn sm danger" data-discard>' + UI.icon('x', 12) + ' 丢弃</button>' : '') + '</span></div>' +
      '<div class="diff-wrap"><div class="diff-head"><span class="tdot" style="width:10px;height:10px;border-radius:50%;background:#f87171"></span><span class="tdot" style="width:10px;height:10px;border-radius:50%;background:#4ade80"></span>' +
      '<span>' + UI.esc(c.id) + ' · 修改前后对比</span><span style="margin-left:auto" class="mono">+/-</span></div>' +
      lines.map(function (l) {
        var sign = l.t === 'del' ? '-' : l.t === 'add' ? '+' : ' ';
        return '<div class="diff-line ' + l.t + '"><span class="dl-no">' + l.no + '</span><span>' + sign + ' ' + UI.esc(l.text) + '</span></div>';
      }).join('') + '</div>' +
      (hasChange ? '<div style="font-size:11px;color:var(--text3);margin-top:8px">绿色为新增行 · 红色为删除行 · 采纳后版本号 +0.1 并写入仓库</div>' : '<div style="font-size:11px;color:var(--text3);margin-top:8px">当前无未采纳修改，点击「请求修改」生成变更</div>') + '</div>';

    pane.querySelector('[data-req]').addEventListener('click', function () {
      var md = UI.modal('请求修改 · ' + c.name,
        '<div class="form-row"><div class="label">修改指令</div><textarea class="input" id="req-txt" rows="3" placeholder="例如：将容差阈值上浮 2%，并补充注释"></textarea></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>' + UI.icon('send', 14) + ' 生成 diff</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        st.pending[c.id] = applyMod(c.code);
        window.COP_LOG('代码对比', '生成代码修改 diff', c.id);
        UI.closeModal();
        UI.toast('已生成修改 diff，请审阅');
        renderPane(root);
      });
    });
    var adoptBtn = pane.querySelector('[data-adopt]');
    if (adoptBtn) adoptBtn.addEventListener('click', function () {
      c.code = after;
      var parts = c.version.replace('v', '').split('.');
      parts[1] = String(parseInt(parts[1], 10) + 1);
      c.version = 'v' + parts.join('.');
      c.status = '已采纳';
      c.history.unshift({ ver: c.version, at: Date.now(), by: D.PEOPLE[0], note: '采纳修改' });
      delete st.pending[c.id];
      window.COP_LOG('代码对比', '采纳代码修改', c.id);
      window.COP_NOTIFY('代码', '代码资产 ' + c.id + ' 已采纳修改至 ' + c.version);
      UI.toast('已采纳，版本更新为 ' + c.version);
      renderPane(root);
    });
    var discardBtn = pane.querySelector('[data-discard]');
    if (discardBtn) discardBtn.addEventListener('click', function () {
      delete st.pending[c.id];
      UI.toast('已丢弃本次修改');
      renderPane(root);
    });
  }
})();
