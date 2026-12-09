/* 成均AI · 零配件找件方案 — M05 适配数据管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FIND__;

  var st = { kw: '', fs: '全部', page: 1, tab: 'rules' };
  var PER = 8;

  function page(id, render) {
    window.FIND_MODS = window.FIND_MODS || {};
    window.FIND_MODS[id] = { render: render };
  }

  page('m05', function (root) {
    var list = D.ADAPTER_RULES.filter(function (r) {
      if (st.fs !== '全部' && r.status !== st.fs) return false;
      var q = st.kw.trim().toLowerCase();
      if (q && r.id.toLowerCase().indexOf(q) < 0 && r.name.toLowerCase().indexOf(q) < 0 && r.veh.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">适配数据管理<span class="tag">ADAPTER DATA</span></div>' +
      '<div class="page-desc">适配规则 20 条 · 规则编辑 / 冲突处理 / 批量导入 · 车型×配件适配矩阵 ' + D.ADAPTER_MATRIX.length + ' 格</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-import="1">' + UI.icon('upload', 14) + ' 批量导入</button></div></div>';

    /* 页签 */
    html += '<div class="tabs" style="margin-bottom:12px">' +
      '<div class="tab ' + (st.tab === 'rules' ? 'on' : '') + '" data-tab="rules">适配规则（' + D.ADAPTER_RULES.length + '）</div>' +
      '<div class="tab ' + (st.tab === 'matrix' ? 'on' : '') + '" data-tab="matrix">适配矩阵（' + D.ADAPTER_MATRIX.length + ' 格）</div></div>';

    if (st.tab === 'rules') {
      html += rulesHtml(root, rows, list, pages);
    } else {
      html += matrixHtml();
    }

    root.innerHTML = html;

    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        st.tab = t.getAttribute('data-tab');
        window.FIND_MODS.m05.render(document.getElementById('content'));
      });
    });

    if (st.tab === 'rules') bindRules(root);
  });

  function rulesHtml(root, rows, list, pages) {
    var html = '<div class="toolbar">' +
      '<input class="input" id="ad-kw" style="max-width:260px" placeholder="搜索规则号 / 名称 / 车型" value="' + UI.esc(st.kw) + '">' +
      '<span class="label" style="margin:0">状态：</span>' +
      ['全部', '生效', '校验中', '冲突', '停用'].map(function (s) {
        return '<button class="filter-chip ' + (st.fs === s ? 'on' : '') + '" data-fs="' + s + '">' + s + '</button>';
      }).join('') + '</div>';

    html += '<div class="card"><table class="tbl"><thead><tr><th>规则号</th><th>规则名称</th><th>品类</th><th>适配车型</th><th>置信度</th><th>状态</th><th>维护人</th><th></th></tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr data-rule="' + r.id + '"><td class="mono" style="color:var(--accent)">' + UI.esc(r.id) + '</td>' +
        '<td>' + UI.esc(r.name) + (r.conflictNote ? '<div class="sub" style="color:var(--red)">' + UI.esc(r.conflictNote) + '</div>' : '') + '</td>' +
        '<td>' + UI.esc(r.cat) + '</td><td class="mono">' + UI.esc(r.veh) + '</td>' +
        '<td class="num">' + r.conf + '%</td><td>' + window.FIND_BADGE(r.status) + '</td>' +
        '<td>' + UI.esc(r.owner) + '</td>' +
        '<td style="text-align:right;white-space:nowrap">' +
        (r.status === '冲突' ? '<button class="btn sm" data-fix="' + r.id + '">' + UI.icon('check', 12) + ' 处理</button> ' : '') +
        '<button class="btn sm" data-edit="' + r.id + '">' + UI.icon('edit', 12) + ' 编辑</button></td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';
    return html;
  }

  function matrixHtml() {
    var html = '<div class="card" style="overflow-x:auto"><div class="card-title">' + UI.icon('graph', 14) + ' 车型 × 配件 适配矩阵（' + D.ADAPTER_MATRIX.length + ' 格）</div>' +
      '<table class="tbl matrix-table"><thead><tr><th>车型 / 品类</th>' +
      D.CATS.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
    D.VEHICLES.forEach(function (v) {
      html += '<tr><td class="mono" style="text-align:left;color:var(--text2)">' + UI.esc(v.code) + '</td>';
      D.CATS.forEach(function (c) {
        var cell = D.ADAPTER_MATRIX.filter(function (m) { return m.v === v.code && m.c === c; })[0];
        var cls = cell.fit === '适配' ? 'fit-yes' : cell.fit === '不适用' ? 'fit-no' : 'fit-wait';
        html += '<td class="' + cls + '" title="' + UI.esc(cell.vname) + ' × ' + UI.esc(cell.c) + ' · ' + cell.samples + ' 样例">' + (cell.fit === '适配' ? '✓' : cell.fit === '不适用' ? '✕' : '?') + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:8px">✓ 适配 · ✕ 不适用 · ? 待校验（点击规则页签维护）</div></div>';
    return html;
  }

  function bindRules(root) {
    root.querySelector('#ad-kw').addEventListener('input', function () {
      st.kw = this.value; st.page = 1;
      window.FIND_MODS.m05.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.fs = c.getAttribute('data-fs'); st.page = 1;
        window.FIND_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.page = parseInt(b.getAttribute('data-pg'), 10);
        window.FIND_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        editRule(b.getAttribute('data-edit'));
      });
    });
    root.querySelectorAll('[data-fix]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        fixConflict(b.getAttribute('data-fix'));
      });
    });
    root.querySelectorAll('[data-rule]').forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        editRule(r.getAttribute('data-rule'));
      });
    });
    root.querySelector('[data-import]').addEventListener('click', importFile);
  }

  function fixConflict(id) {
    var r = D.ADAPTER_RULES.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var md = UI.modal('冲突处理 · ' + r.id,
      '<div style="font-size:12.5px;color:var(--text2);line-height:1.8">' + UI.esc(r.conflictNote) + '</div>' +
      '<div style="margin-top:12px" class="form-row"><div class="label">处理方式</div>' +
      '<select class="select" id="fx-way"><option value="keep">保留本规则并停用冲突方</option><option value="merge">合并参数后重新校验</option><option value="drop">停用本规则</option></select></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 确认处理</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var way = document.getElementById('fx-way').value;
      r.status = way === 'drop' ? '停用' : '生效';
      r.conflictNote = '';
      window.FIND_LOG('适配', '处理规则冲突', r.id);
      UI.closeModal();
      UI.toast(r.id + ' 冲突已处理，状态更新为 ' + r.status);
      window.FIND_REFRESH_BADGES();
      window.FIND_MODS.m05.render(document.getElementById('content'));
    });
  }

  function editRule(id) {
    var r = D.ADAPTER_RULES.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var body = '<div class="form-row"><div class="label">规则名称</div><input class="input" id="ed-name" value="' + UI.esc(r.name) + '"></div>' +
      '<div class="form-row c2"><div><div class="label">适配车型</div><select class="select" id="ed-veh">' +
      D.VEHICLES.map(function (v) { return '<option value="' + v.code + '"' + (v.code === r.veh ? ' selected' : '') + '>' + v.code + '</option>'; }).join('') +
      '</select></div><div><div class="label">品类</div><select class="select" id="ed-cat">' +
      D.CATS.map(function (c) { return '<option value="' + c + '"' + (c === r.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') +
      '</select></div></div>' +
      '<div class="form-row c2"><div><div class="label">置信度（%）</div><input class="input num" type="number" id="ed-conf" value="' + r.conf + '"></div>' +
      '<div><div class="label">状态</div><select class="select" id="ed-status">' +
      ['生效', '校验中', '冲突', '停用'].map(function (s) { return '<option value="' + s + '"' + (s === r.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select></div></div>' +
      '<div class="form-row"><div class="label">规则说明</div><textarea class="input" id="ed-desc" rows="3">' + UI.esc(r.desc) + '</textarea></div>' +
      '<div style="font-size:11px;color:var(--amber)">提示：保存后该品类找件匹配度将自动重算</div>';
    var d = UI.drawer('编辑适配规则 · ' + r.id, body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>', 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var oldCat = r.cat;
      r.name = document.getElementById('ed-name').value || r.name;
      r.veh = document.getElementById('ed-veh').value;
      r.cat = document.getElementById('ed-cat').value;
      r.conf = parseInt(document.getElementById('ed-conf').value, 10) || r.conf;
      r.status = document.getElementById('ed-status').value;
      r.desc = document.getElementById('ed-desc').value;
      r.owner = D.PEOPLE[0];
      r.updated = Date.now();
      /* 联动：编辑规则 → 找件匹配度变化（该品类加成 +3） */
      D.MATCH_BONUS[r.cat] = (D.MATCH_BONUS[r.cat] || 0) + 3;
      D.FIND_RECORDS.forEach(function (f) {
        if (f.cat === r.cat && f.match < 99) f.match = Math.min(99, f.match + 2);
      });
      window.FIND_LOG('适配', '编辑适配规则', r.id);
      UI.closeDrawer();
      UI.toast('规则已保存，' + r.cat + ' 找件匹配度已重算');
      window.FIND_REFRESH_BADGES();
      window.FIND_MODS.m05.render(document.getElementById('content'));
    });
  }

  function importFile() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xlsx,.json';
    input.onchange = function () {
      var name = (input.files && input.files[0] && input.files[0].name) || '适配规则文件';
      window.FIND_LOG('适配', '批量导入适配规则', name);
      UI.toast('已接收「' + name + '」，进入校验队列（校验通过后入库）');
    };
    input.click();
  }
})();
