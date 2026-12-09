/* 成均AI · 匹配关系数据中心 — M04 关系导入 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { page: 1, status: '全部' };
  var PER = 8;

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var list = D.IMPORTS.filter(function (b) { return st.status === '全部' || b.status === st.status; });
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);
    var confSum = D.IMPORTS.reduce(function (s, b) { return s + (b.conflict || 0); }, 0);

    var html = '<div class="page-head"><div><div class="page-title">关系导入<span class="tag">IMPORT</span></div>' +
      '<div class="page-desc">' + D.IMPORTS.length + ' 个导入批次 · 待处置冲突 ' + confSum + ' 条 · 校验 / 冲突处理 / 新建导入</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('upload', 14) + ' 新建导入</button></div></div>';

    html += '<div class="toolbar">' +
      ['全部', '校验中', '待处理', '已入库', '已驳回'].map(function (s) {
        return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-fs="' + s + '">' + s + '</button>';
      }).join('') + '<span class="spacer"></span><span class="badge amber"><i class="dot"></i>待处置冲突 ' + confSum + '</span></div>';

    html += '<div class="card" style="padding:0"><div style="overflow-x:auto"><table class="tbl"><thead><tr>' +
      '<th>批次号</th><th>批次名称</th><th>来源</th><th>总行数</th><th>新增</th><th>冲突</th><th>失败</th><th>状态</th><th>负责人</th><th>时间</th><th>操作</th></tr></thead><tbody>';
    rows.forEach(function (b) {
      var stBadge = b.status === '已入库' ? '<span class="badge green"><i class="dot"></i>已入库</span>' :
        b.status === '待处理' ? '<span class="badge amber"><i class="dot"></i>待处理</span>' :
        b.status === '校验中' ? '<span class="badge blue"><i class="dot"></i>校验中</span>' : '<span class="badge red"><i class="dot"></i>已驳回</span>';
      html += '<tr data-row="' + b.id + '">' +
        '<td class="mono">' + UI.esc(b.id) + '</td>' +
        '<td>' + UI.esc(b.name) + '</td>' +
        '<td class="sub">' + UI.esc(b.src) + '</td>' +
        '<td class="num">' + b.total + '</td>' +
        '<td class="num" style="color:var(--green)">+' + b.added + '</td>' +
        '<td class="num" style="color:' + (b.conflict ? 'var(--amber)' : 'var(--text3)') + '">' + b.conflict + '</td>' +
        '<td class="num" style="color:' + (b.failed ? 'var(--red)' : 'var(--text3)') + '">' + b.failed + '</td>' +
        '<td>' + stBadge + '</td>' +
        '<td class="sub">' + UI.esc(b.owner) + '</td>' +
        '<td class="sub">' + UI.relTime(b.time) + '</td>' +
        '<td><button class="btn sm" data-detail="' + b.id + '">' + UI.icon('eye', 11) + ' 校验详情</button></td></tr>';
    });
    html += '</tbody></table></div>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 批</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-fs'); st.page = 1; rerender(); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); rerender(); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function () { openDetail(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-row]').forEach(function (r) {
      r.addEventListener('click', function () { openDetail(r.getAttribute('data-row')); });
    });
    root.querySelector('[data-new]').addEventListener('click', newImport);

    function rerender() { window.REL_MODS.m04.render(document.getElementById('content')); }
  });

  function conflictItems(b) {
    var out = [];
    for (var k = 0; k < (b.conflict || 0); k++) {
      var a = D.NODES[k % D.NODES.length];
      var c = D.NODES[(k * 4 + 3) % D.NODES.length];
      out.push({ code: a.code, name: a.name, alt: c.code, type: D.REL_TYPES[k % 5].name, note: '与现有关系冲突（既有条目 ' + (a.code + ' → ' + c.code) + '）' });
    }
    return out;
  }

  function openDetail(id) {
    var b = D.IMPORTS.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var body = '<div class="kv">' +
      '<div class="kk">批次号</div><div class="kv-v mono">' + UI.esc(b.id) + '</div>' +
      '<div class="kk">文件名</div><div class="kv-v mono">' + UI.esc(b.fileName) + '</div>' +
      '<div class="kk">来源</div><div class="kv-v">' + UI.esc(b.src) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.esc(b.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(b.owner) + '</div></div>';

    body += '<div class="sec-title">校验结果</div>';
    b.checks.forEach(function (c) {
      body += '<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:12.5px">' +
        '<span style="color:' + (c.ok ? 'var(--green)' : 'var(--amber)') + '">' + UI.icon(c.ok ? 'okc' : 'warn', 14) + '</span>' +
        '<b style="width:80px">' + UI.esc(c.k) + '</b><span style="color:var(--text2);flex:1">' + UI.esc(c.msg) + '</span></div>';
    });

    if (b.conflict > 0) {
      body += '<div class="sec-title">冲突处理（' + b.conflict + ' 条待处置）</div><div id="cf-list">';
      conflictItems(b).forEach(function (c, i) {
        body += '<div class="issue-row" style="cursor:default" data-cf="' + i + '">' +
          '<div style="flex:1;min-width:0"><div class="mono" style="font-size:11.5px">' + UI.esc(c.code) + ' <span style="color:var(--text3)">→</span> ' + UI.esc(c.alt) + '</div>' +
          '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(c.note) + '</div></div>' +
          '<button class="btn sm primary" data-acc="' + i + '">采纳</button>' +
          '<button class="btn sm" data-ign="' + i + '">忽略</button></div>';
      });
      body += '</div>';
    }

    var foot = '<button class="btn" data-f="c">关闭</button>';
    if (b.conflict > 0) foot += '<button class="btn primary" data-f="all">' + UI.icon('check', 13) + ' 全部采纳</button>';
    var d = UI.drawer('导入批次 · ' + b.id, body, foot, 540);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () { adopt(b, parseInt(btn.getAttribute('data-acc'), 10)); UI.closeDrawer(); window.REL_MODS.m04.render(document.getElementById('content')); });
    });
    d.querySelectorAll('[data-ign]').forEach(function (btn) {
      btn.addEventListener('click', function () { ignore(b); UI.closeDrawer(); window.REL_MODS.m04.render(document.getElementById('content')); });
    });
    if (d.querySelector('[data-f="all"]')) d.querySelector('[data-f="all"]').addEventListener('click', function () { adoptAll(b); UI.closeDrawer(); window.REL_MODS.m04.render(document.getElementById('content')); });
  }

  function adopt(b, i) {
    var c = conflictItems(b)[i];
    if (!c) return;
    D.ENTRIES.unshift({
      id: 'RL-' + String(8660 + D.ENTRIES.length), fromCode: c.code, toCode: c.alt, fromName: c.name, toName: c.alt,
      type: c.type, source: b.src, conf: 84, status: '待认证', owner: D.PEOPLE[0], time: Date.now(),
      note: '导入批次 ' + b.id + ' 冲突采纳', weight: 1
    });
    b.conflict = Math.max(0, b.conflict - 1);
    if (b.conflict === 0 && b.status === '待处理') b.status = '已入库';
    window.REL_LOG('导入', '处理导入批次冲突（采纳）', b.id + ' → ' + c.code);
    UI.toast('已采纳 ' + c.code + '，生成待认证条目');
    window.REL_REFRESH_BADGES();
  }
  function ignore(b) {
    b.conflict = Math.max(0, b.conflict - 1);
    if (b.conflict === 0 && b.status === '待处理') b.status = '已入库';
    window.REL_LOG('导入', '处理导入批次冲突（忽略）', b.id);
    UI.toast('已忽略该冲突', 'warn');
    window.REL_REFRESH_BADGES();
  }
  function adoptAll(b) {
    var n = b.conflict;
    conflictItems(b).forEach(function (c) {
      D.ENTRIES.unshift({
        id: 'RL-' + String(8660 + D.ENTRIES.length), fromCode: c.code, toCode: c.alt, fromName: c.name, toName: c.alt,
        type: c.type, source: b.src, conf: 84, status: '待认证', owner: D.PEOPLE[0], time: Date.now(),
        note: '导入批次 ' + b.id + ' 批量采纳', weight: 1
      });
    });
    b.conflict = 0;
    if (b.status === '待处理') b.status = '已入库';
    window.REL_LOG('导入', '批量采纳导入冲突', b.id + ' ×' + n);
    UI.toast('已批量采纳 ' + n + ' 条冲突，生成待认证条目');
    window.REL_REFRESH_BADGES();
  }

  function newImport() {
    var body = '<div class="form-row"><div class="label">批次名称</div><input class="input" id="ni-name" placeholder="如：制动系统等效件批次"></div>' +
      '<div class="form-row"><div class="label">来源</div><select class="select" id="ni-src">' + D.SOURCES.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><div class="label">关系文件（CSV）</div><div style="border:1px dashed var(--line2);border-radius:9px;padding:18px;text-align:center;color:var(--text3);cursor:pointer" id="ni-drop">' + UI.icon('upload', 20) + '<div style="margin-top:6px;font-size:12px">点击选择或拖拽关系文件到此</div></div></div>';
    var md = UI.modal('新建关系导入', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 提交校验</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('#ni-drop').addEventListener('click', function () { UI.toast('文件已加入上传队列，进入校验流程'); });
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var name = (md.querySelector('#ni-name').value || '').trim() || '未命名导入批次';
      var src = md.querySelector('#ni-src').value;
      D.IMPORTS.unshift({
        id: 'IB-' + String(2415 + D.IMPORTS.length), name: name, src: src, fileName: 'RL-BATCH-NEW.csv',
        total: 52, added: 0, conflict: 4, failed: 0, status: '校验中', owner: D.PEOPLE[0], time: Date.now(),
        checks: [
          { k: '格式校验', ok: true, msg: 'CSV 结构合规，字段完整' },
          { k: '编码识别', ok: true, msg: '件号编码已识别' },
          { k: '冲突检测', ok: false, msg: '4 条与现有关系冲突' }
        ]
      });
      window.REL_LOG('导入', '新建关系导入', name);
      UI.closeModal();
      UI.toast('导入批次已创建并进入校验');
      window.REL_REFRESH_BADGES();
      window.REL_MODS.m04.render(document.getElementById('content'));
    });
  }
})();
