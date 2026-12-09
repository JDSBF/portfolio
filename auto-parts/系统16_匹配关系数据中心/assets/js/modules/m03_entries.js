/* 成均AI · 匹配关系数据中心 — M03 关系条目管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { q: '', type: '全部', status: '全部', page: 1, sort: 'time', dir: 'desc' };
  var PER = 12;

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  function typeChip(t) {
    var map = { '替代': 'alt', '互换': 'inter', '从属': 'sub', '配套': 'kit', '适用': 'fit' };
    return '<span class="type-chip ' + (map[t] || 'kit') + '">' + t + '</span>';
  }

  page('m03', function (root) {
    /* 图谱节点联动：预置检索 */
    if (window.__REL__.focusCode) { st.q = window.__REL__.focusCode; window.__REL__.focusCode = null; }

    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);
    var pending = D.ENTRIES.filter(function (e) { return e.status === '待认证'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">关系条目管理<span class="tag">ENTRIES</span></div>' +
      '<div class="page-desc">共 ' + D.ENTRIES.length + ' 条关系条目 · 待认证 ' + pending + ' 条 · 分页 / 搜索 / 筛选 / 排序 / 认证流转</div></div>' +
      '<div class="page-actions"><button class="btn" data-exp="1">' + UI.icon('down', 14) + ' 批量导出 CSV</button>' +
      '<button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建关系</button></div></div>';

    html += '<div class="toolbar">' +
      '<input class="input" id="ent-q" placeholder="搜索：关系号 / 件号 / 名称 / 类型…" value="' + UI.esc(st.q) + '" style="width:260px">' +
      '<select class="select" id="ent-type" style="width:130px">' +
      ['全部', '替代', '互换', '从属', '配套', '适用'].map(function (t) { return '<option' + (st.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
      '<select class="select" id="ent-status" style="width:130px">' +
      ['全部', '待认证', '认证通过', '认证驳回'].map(function (s) { return '<option' + (st.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span>' +
      '<span class="badge amber"><i class="dot"></i>待认证 ' + pending + '</span></div>';

    html += '<div class="card" style="padding:0"><div style="overflow-x:auto"><table class="tbl"><thead><tr>' +
      '<th>关系号</th><th>源件</th><th>目标件</th><th>类型</th><th>来源</th>' +
      '<th class="sortable" data-sort="conf">置信度 ' + sortMark('conf') + '</th>' +
      '<th>状态</th><th>负责人</th><th class="sortable" data-sort="time">更新时间 ' + sortMark('time') + '</th><th>操作</th></tr></thead><tbody>';

    if (!rows.length) {
      html += '<tr><td colspan="10" style="text-align:center">' + UI.empty('未匹配到关系条目').replace('◎', '') + '</td></tr>';
    } else {
      rows.forEach(function (e) {
        var stBadge = e.status === '认证通过' ? '<span class="badge green"><i class="dot"></i>认证通过</span>' :
          e.status === '待认证' ? '<span class="badge amber"><i class="dot"></i>待认证</span>' : '<span class="badge red"><i class="dot"></i>认证驳回</span>';
        var ops = e.status === '待认证'
          ? '<button class="btn sm primary" data-ok="' + e.id + '">' + UI.icon('check', 11) + ' 通过</button> <button class="btn sm danger" data-no="' + e.id + '">' + UI.icon('x', 11) + ' 驳回</button>'
          : '<button class="btn sm" data-detail="' + e.id + '">' + UI.icon('eye', 11) + ' 详情</button>';
        html += '<tr data-row="' + e.id + '">' +
          '<td class="mono">' + UI.esc(e.id) + '</td>' +
          '<td><div class="mono" style="font-size:11.5px">' + UI.esc(e.fromCode) + '</div><div class="sub">' + UI.esc(e.fromName) + '</div></td>' +
          '<td><div class="mono" style="font-size:11.5px">' + UI.esc(e.toCode) + '</div><div class="sub">' + UI.esc(e.toName) + '</div></td>' +
          '<td>' + typeChip(e.type) + '</td>' +
          '<td class="sub">' + UI.esc(e.source) + '</td>' +
          '<td><span class="conf-bar"><span class="bar"><i style="width:' + e.conf + '%;background:' + UI.confColor(e.conf) + '"></i></span><b class="num" style="font-size:11px;color:' + UI.confColor(e.conf) + '">' + e.conf + '%</b></span></td>' +
          '<td>' + stBadge + '</td>' +
          '<td class="sub">' + UI.esc(e.owner) + '</td>' +
          '<td class="sub">' + UI.relTime(e.time) + '</td>' +
          '<td>' + ops + '</td></tr>';
      });
    }
    html += '</tbody></table></div>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelector('#ent-q').addEventListener('input', function (e) {
      st.q = e.target.value; st.page = 1;
      var v = e.target.value;
      rerender();
      var inp = document.getElementById('ent-q');
      if (inp) { inp.focus(); try { inp.setSelectionRange(v.length, v.length); } catch (err) {} }
    });
    root.querySelector('#ent-type').addEventListener('change', function (e) { st.type = e.target.value; st.page = 1; rerender(); });
    root.querySelector('#ent-status').addEventListener('change', function (e) { st.status = e.target.value; st.page = 1; rerender(); });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); rerender(); });
    });
    root.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (st.sort === k) st.dir = st.dir === 'desc' ? 'asc' : 'desc';
        else { st.sort = k; st.dir = 'desc'; }
        rerender();
      });
    });
    root.querySelectorAll('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); certify(b.getAttribute('data-ok'), '认证通过'); });
    });
    root.querySelectorAll('[data-no]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); certify(b.getAttribute('data-no'), '认证驳回'); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-row]').forEach(function (r) {
      r.addEventListener('click', function () { openDetail(r.getAttribute('data-row')); });
    });
    root.querySelector('[data-exp]').addEventListener('click', function () {
      var all = filtered();
      UI.exportCSV('关系条目清单.csv', ['关系号', '源件号', '目标件号', '类型', '来源', '置信度', '状态', '负责人', '更新时间'], all.map(function (e) {
        return [e.id, e.fromCode, e.toCode, e.type, e.source, e.conf + '%', e.status, e.owner, UI.fmtDT(e.time)];
      }));
      window.REL_LOG('条目', '导出关系清单', list.length + ' 条');
      UI.toast('已导出 ' + all.length + ' 条关系条目');
    });
    root.querySelector('[data-new]').addEventListener('click', function () { newEntry(root); });

    function rerender() { window.REL_MODS.m03.render(document.getElementById('content')); }
  });

  function filtered() {
    var q = st.q.trim().toUpperCase();
    var list = D.ENTRIES.filter(function (e) {
      if (st.type !== '全部' && e.type !== st.type) return false;
      if (st.status !== '全部' && e.status !== st.status) return false;
      if (q && (e.id + e.fromCode + e.toCode + e.fromName + e.toName + e.type + e.source).toUpperCase().indexOf(q) < 0) return false;
      return true;
    });
    list.sort(function (a, b) {
      var r = 0;
      if (st.sort === 'conf') r = a.conf - b.conf;
      else if (st.sort === 'time') r = a.time - b.time;
      return st.dir === 'asc' ? r : -r;
    });
    return list;
  }

  function sortMark(k) { return st.sort === k ? (st.dir === 'desc' ? '↓' : '↑') : ''; }

  function certify(id, status) {
    var e = D.ENTRIES.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    e.status = status;
    e.owner = D.PEOPLE[0];
    e.time = Date.now();
    window.REL_LOG('条目', status === '认证通过' ? '认证通过关系条目' : '驳回关系条目', id);
    UI.toast(id + ' 已' + (status === '认证通过' ? '认证通过' : '驳回'), status === '认证通过' ? 'success' : 'warn');
    window.REL_REFRESH_BADGES();
    window.REL_MODS.m03.render(document.getElementById('content'));
  }

  function openDetail(id) {
    var e = D.ENTRIES.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var body = '<div class="kv">' +
      '<div class="kk">关系号</div><div class="kv-v mono">' + UI.esc(e.id) + '</div>' +
      '<div class="kk">源件</div><div class="kv-v">' + UI.esc(e.fromCode) + ' · ' + UI.esc(e.fromName) + '</div>' +
      '<div class="kk">目标件</div><div class="kv-v">' + UI.esc(e.toCode) + ' · ' + UI.esc(e.toName) + '</div>' +
      '<div class="kk">关系类型</div><div class="kv-v">' + typeChip(e.type) + '</div>' +
      '<div class="kk">来源</div><div class="kv-v">' + UI.esc(e.source) + '</div>' +
      '<div class="kk">置信度</div><div class="kv-v num">' + e.conf + '%</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.esc(e.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(e.owner) + '</div>' +
      '<div class="kk">更新时间</div><div class="kv-v">' + UI.relTime(e.time) + '</div>' +
      '<div class="kk">佐证权重</div><div class="kv-v num">' + e.weight + ' 条佐证</div></div>';
    body += '<div class="sec-title">备注说明</div><div style="font-size:12.5px;color:var(--text2)">' + UI.esc(e.note) + '</div>';
    var foot = '<button class="btn" data-f="c">关闭</button>';
    if (e.status === '待认证') {
      foot += '<button class="btn danger" data-f="no">' + UI.icon('x', 13) + ' 驳回</button>' +
        '<button class="btn primary" data-f="ok">' + UI.icon('check', 13) + ' 认证通过</button>';
    }
    var d = UI.drawer('关系条目 · ' + e.id, body, foot, 520);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    if (d.querySelector('[data-f="ok"]')) d.querySelector('[data-f="ok"]').addEventListener('click', function () { UI.closeDrawer(); certify(id, '认证通过'); });
    if (d.querySelector('[data-f="no"]')) d.querySelector('[data-f="no"]').addEventListener('click', function () { UI.closeDrawer(); certify(id, '认证驳回'); });
  }

  function newEntry(root) {
    var body = '<div class="form-row c2"><div><div class="label">源件号</div><input class="input" id="ne-a" placeholder="CP-"></div>' +
      '<div><div class="label">目标件号</div><input class="input" id="ne-b" placeholder="CP-"></div></div>' +
      '<div class="form-row c2"><div><div class="label">关系类型</div><select class="select" id="ne-t">' +
      ['替代', '互换', '从属', '配套', '适用'].map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">来源</div><select class="select" id="ne-s">' + D.SOURCES.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="form-row"><div class="label">备注说明</div><input class="input" id="ne-note" placeholder="可选"></div>';
    var md = UI.modal('新建关系条目', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建为待认证</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var a = (md.querySelector('#ne-a').value || '').trim();
      var b = (md.querySelector('#ne-b').value || '').trim();
      if (!a || !b) { UI.toast('请填写源件号与目标件号', 'warn'); return; }
      D.ENTRIES.unshift({
        id: 'RL-' + String(8660 + D.ENTRIES.length), fromCode: a, toCode: b, fromName: a, toName: b,
        type: md.querySelector('#ne-t').value, source: md.querySelector('#ne-s').value,
        conf: 82, status: '待认证', owner: D.PEOPLE[0], time: Date.now(), note: md.querySelector('#ne-note').value || '人工录入候选关系', weight: 1
      });
      window.REL_LOG('条目', '新建关系条目', a + ' ↔ ' + b);
      UI.closeModal();
      UI.toast('关系条目已创建并进入待认证');
      window.REL_REFRESH_BADGES();
      window.REL_MODS.m03.render(document.getElementById('content'));
    });
  }
})();
