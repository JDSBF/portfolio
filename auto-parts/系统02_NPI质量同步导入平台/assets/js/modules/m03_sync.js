/* 成均AI · NPI 质量同步导入平台 — M03 质量同步设计器（灵魂模块） */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;
  var E = window.NPI_ENGINE;

  var st = { side: '在线检测', fm: '全部方式' };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }

  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m03', function (root) {
    var p = curProj();
    var items = D.SYNC_ITEMS.filter(function (s) { return s.proj === p.id && s.side === st.side; });
    if (st.fm !== '全部方式') items = items.filter(function (s) { return s.method === st.fm; });
    var onN = D.SYNC_ITEMS.filter(function (s) { return s.proj === p.id && s.side === '在线检测'; }).length;
    var upN = D.SYNC_ITEMS.filter(function (s) { return s.proj === p.id && s.side === '上游过程控制'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">质量同步设计器<span class="tag">SYNC DESIGNER</span></div>' +
      '<div class="page-desc">「在线检测 + 上游过程控制」双清单同步设计 · 逐项评审验证 · 一键同步至产线配置</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新增检测项</button></div></div>';

    html += '<div class="card"><div class="sync-tabs">' +
      '<div class="sync-tab' + (st.side === '在线检测' ? ' on' : '') + '" data-side="在线检测"><div class="st1">在线检测清单</div><div class="st2">下线侧拦截 · 当前项目 ' + onN + ' 项</div></div>' +
      '<div class="sync-tab' + (st.side === '上游过程控制' ? ' on' : '') + '" data-side="上游过程控制"><div class="st1">上游过程控制清单</div><div class="st2">源头侧防再发 · 当前项目 ' + upN + ' 项</div></div>' +
      '</div>' +
      '<div class="toolbar">' +
      '<span style="font-size:11.5px;color:var(--text3)">检测方式：</span>' +
      ['全部方式'].concat(D.METHODS).map(function (m) {
        return '<button class="filter-chip ' + (st.fm === m ? 'on' : '') + '" data-fm="' + m + '" style="height:24px;font-size:10.5px">' + m + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<span style="font-size:11.5px;color:var(--text3)">' + items.length + ' 项 · 状态：设计中→已评审→已验证→已同步</span></div>' +
      '<div style="max-height:520px;overflow-y:auto">';
    if (!items.length) html += UI.empty('该项目暂无' + st.side + '检测项，点击右上角新增');
    items.forEach(function (s) {
      var stCls = { '设计中': 'amber', '已评审': 'blue', '已验证': 'violet', '已同步': 'green' }[s.status] || 'gray';
      html += '<div class="sync-item">' +
        '<span class="mono" style="color:#a5b4fc;flex:none;width:56px">' + UI.esc(s.id) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(s.name) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3);margin-top:2px">' + UI.esc(s.st) + ' · 规格 <span class="mono">' + UI.esc(s.spec) + '</span> · 依据 ' + UI.esc(s.basis) + '</div></div>' +
        '<span class="si-method">' + UI.esc(s.method) + '</span>' +
        '<span class="badge ' + stCls + '" style="flex:none">' + s.status + '</span>' +
        '<div style="flex:none;display:flex;gap:5px">' + flowBtns(s) +
        '<button class="btn sm" data-edit="' + s.id + '">编辑</button>' +
        '<button class="btn sm danger" data-del="' + s.id + '">删</button></div></div>';
    });
    html += '</div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-side]').forEach(function (t) {
      t.addEventListener('click', function () { st.side = t.getAttribute('data-side'); window.NPI_MODS.m03.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-fm]').forEach(function (c) {
      c.addEventListener('click', function () { st.fm = c.getAttribute('data-fm'); window.NPI_MODS.m03.render(document.getElementById('content')); });
    });
    root.querySelector('[data-new]').addEventListener('click', function () { openEdit(null); });
    root.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = D.SYNC_ITEMS.filter(function (x) { return x.id === b.getAttribute('data-edit'); })[0];
        openEdit(s);
      });
    });
    root.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = D.SYNC_ITEMS.filter(function (x) { return x.id === b.getAttribute('data-del'); })[0];
        D.SYNC_ITEMS = D.SYNC_ITEMS.filter(function (x) { return x.id !== s.id; });
        window.NPI_LOG('同步设计', '删除检测项', s.id);
        UI.toast(s.id + ' 已删除', 'warn');
        window.NPI_MODS.m03.render(document.getElementById('content'));
      });
    });
    bindFlow(root);
  });

  function flowBtns(s) {
    var map = {
      '设计中': '<button class="btn sm" data-fl="' + s.id + '" data-op="rev">提交评审</button>',
      '已评审': '<button class="btn sm primary" data-fl="' + s.id + '" data-op="ver">标记已验证</button>',
      '已验证': '<button class="btn sm primary" data-fl="' + s.id + '" data-op="sync">同步至产线</button>',
      '已同步': ''
    };
    return map[s.status] || '';
  }

  function bindFlow(root) {
    root.querySelectorAll('[data-fl]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = D.SYNC_ITEMS.filter(function (x) { return x.id === b.getAttribute('data-fl'); })[0];
        var op = b.getAttribute('data-op');
        if (op === 'rev') {
          s.status = '已评审';
          window.NPI_LOG('同步设计', '检测项提交评审', s.id);
          UI.toast(s.id + ' 已提交评审');
        }
        if (op === 'ver') {
          s.status = '已验证';
          window.NPI_LOG('同步设计', '检测项验证通过', s.id);
          UI.toast(s.id + ' 验证通过，可同步至产线');
        }
        if (op === 'sync') {
          s.status = '已同步';
          E.live.sync.unshift({ time: Date.now(), who: D.PEOPLE[0], act: '检测项 ' + s.id + ' 已同步至产线配置（' + s.name + '）', proj: s.proj });
          window.NPI_LOG('同步设计', '检测项同步至产线配置', s.id);
          var p = D.PROJECTS.filter(function (x) { return x.id === s.proj; })[0];
          if (p) {
            var done = D.SYNC_ITEMS.filter(function (x) { return x.proj === p.id && x.status === '已同步'; }).length;
            var total = D.SYNC_ITEMS.filter(function (x) { return x.proj === p.id; }).length;
            p.dims.detect = Math.min(100, Math.round(done / Math.max(1, total) * 100));
            if (s.side === '上游过程控制') {
              var upDone = D.SYNC_ITEMS.filter(function (x) { return x.proj === p.id && x.side === '上游过程控制' && x.status === '已同步'; }).length;
              var upTotal = D.SYNC_ITEMS.filter(function (x) { return x.proj === p.id && x.side === '上游过程控制'; }).length;
              p.dims.proc = Math.min(100, Math.round(upDone / Math.max(1, upTotal) * 100));
            }
          }
          UI.toast(s.id + ' 已同步至产线配置，项目检测维度进度更新');
        }
        window.NPI_MODS.m03.render(document.getElementById('content'));
      });
    });
  }

  function openEdit(s) {
    var isNew = !s;
    var body = '<div class="form-row"><div class="label">检测项名称</div><input class="input" id="sy-name" value="' + (s ? UI.esc(s.name) : '') + '" placeholder="如：端子位置度检测"></div>' +
      '<div class="form-row c2"><div><div class="label">工位 / 工序</div><input class="input" id="sy-st" value="' + (s ? UI.esc(s.st) : '') + '" placeholder="如：视觉工位"></div>' +
      '<div><div class="label">检测方式</div><select class="select" id="sy-method">' + D.METHODS.map(function (m) { return '<option' + (s && s.method === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="form-row c2"><div><div class="label">规格限</div><input class="input mono" id="sy-spec" value="' + (s ? UI.esc(s.spec) : '') + '" placeholder="如：±0.15mm"></div>' +
      '<div><div class="label">设计依据</div><select class="select" id="sy-basis"><option' + (!s || s.basis === '图纸 Rev.B' ? ' selected' : '') + '>图纸 Rev.B</option><option' + (s && s.basis === 'DFMEA 要求' ? ' selected' : '') + '>DFMEA 要求</option><option' + (s && s.basis === '客户规范' ? ' selected' : '') + '>客户规范</option><option' + (s && s.basis === '控制计划' ? ' selected' : '') + '>控制计划</option></select></div></div>';
    var md = UI.modal((isNew ? '新增' : '编辑') + '检测项', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>', 520);
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var name = md.querySelector('#sy-name').value.trim();
      var stt = md.querySelector('#sy-st').value.trim();
      if (!name || !stt) { UI.toast('请填写名称与工位', 'warn'); return; }
      if (isNew) {
        var p = curProj();
        D.SYNC_ITEMS.unshift({
          id: 'SY-' + (200 + D.SYNC_ITEMS.length), proj: p.id, side: st.side, name: name, st: stt,
          method: md.querySelector('#sy-method').value, spec: md.querySelector('#sy-spec').value || '—',
          status: '设计中', basis: md.querySelector('#sy-basis').value
        });
        window.NPI_LOG('同步设计', '新增检测项', 'SY-' + (199 + D.SYNC_ITEMS.length));
        UI.toast('检测项已创建，进入设计状态');
      } else {
        s.name = name; s.st = stt;
        s.method = md.querySelector('#sy-method').value;
        s.spec = md.querySelector('#sy-spec').value;
        s.basis = md.querySelector('#sy-basis').value;
        if (s.status === '已同步') s.status = '已验证'; /* 修改后需重新同步 */
        window.NPI_LOG('同步设计', '编辑检测项', s.id);
        UI.toast(s.id + ' 已更新' + (s.status === '已验证' ? '，需重新同步' : ''));
      }
      UI.closeModal();
      window.NPI_MODS.m03.render(document.getElementById('content'));
    });
  }
})();
