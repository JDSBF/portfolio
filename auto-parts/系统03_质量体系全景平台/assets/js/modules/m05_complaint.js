/* 成均AI · 质量体系全景平台 — M05 0km 与市场投诉考核 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var st = { tab: 'list', src: '全部', page: 0, size: 8, board: '客户' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function ring(pct, color, label, val, unit) {
    var size = 120, r = (size - 14) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<div class="ring-wrap" style="width:' + size + 'px;height:' + size + 'px"><svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#2a2216" stroke-width="10"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg><div class="ring-center"><div class="pv" style="font-size:20px">' + val + '</div><div class="pk">' + label + ' ' + unit + '</div></div></div>';
  }

  page('m05', function (root) {
    var open = D.COMPLAINTS.filter(function (c) { return c.status === '处理中'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">0km 与市场投诉考核<span class="tag">PPM CONTROL</span></div>' +
      '<div class="page-desc">ppm 仪表 / 投诉台账 / 考核看板 · 以 0km 与市场投诉率驱动闭环</div></div>' +
      '<div class="page-actions"><span class="badge ' + (open ? 'amber' : 'green') + '"><i class="dot"></i>处理中 ' + open + ' 条</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr 1fr 1fr">' +
      '<div class="card" style="display:flex;justify-content:space-around;align-items:center">' +
      ring(40, '#34d399', '0km', '0.6', 'ppm') + ring(84, '#f5b03c', '市场', '2.1', 'ppm') + '</div>' +
      '<div class="kpi"><div class="k">0km 目标</div><div class="v">1.0 <small>ppm</small></div><div class="d">当前 0.6 · 达标</div></div>' +
      '<div class="kpi"><div class="k">市场目标</div><div class="v">2.5 <small>ppm</small></div><div class="d">当前 2.1 · 达标</div></div>' +
      '<div class="kpi"><div class="k">8D 平均闭环</div><div class="v">9 <small>天</small></div><div class="d">客户考核 A 级</div></div></div>';

    html += '<div class="tabs" style="margin-top:12px">' +
      '<div class="tab' + (st.tab === 'list' ? ' on' : '') + '" data-tab="list">投诉台账</div>' +
      '<div class="tab' + (st.tab === 'board' ? ' on' : '') + '" data-tab="board">考核看板</div></div>';
    html += '<div id="m05-body" style="margin-top:12px"></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        st.tab = t.getAttribute('data-tab');
        window.QMS_MODS.m05.render(document.getElementById('content'));
      });
    });
    if (st.tab === 'list') renderList(root);
    else renderBoard(root);
  });

  function renderList(root) {
    var box = root.querySelector('#m05-body');
    var list = D.COMPLAINTS.filter(function (c) { return st.src === '全部' || c.src === st.src; });
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    box.innerHTML = '<div class="card"><div class="toolbar">' +
      ['全部', '0km', '市场'].map(function (s) { return '<button class="filter-chip ' + (st.src === s ? 'on' : '') + '" data-src="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm" data-csv>导出台账</button></div>' +
      '<table class="tbl"><thead><tr><th>编号</th><th>来源</th><th>客户</th><th>产品</th><th>批次</th><th>现象</th><th>ppm</th><th>8D</th><th>状态</th></tr></thead><tbody>' +
      slice.map(function (c) {
        return '<tr data-c="' + c.id + '"><td class="mono sub">' + UI.esc(c.id) + '</td><td><span class="badge ' + (c.src === '0km' ? 'red' : 'blue') + '">' + c.src + '</span></td>' +
          '<td>' + UI.esc(c.cust) + '</td><td class="sub">' + UI.esc(c.prod) + '</td><td class="mono sub">' + UI.esc(c.batch) + '</td>' +
          '<td>' + UI.esc(c.phen) + '</td><td class="num">' + c.ppm + '</td><td class="num">D' + c.d8 + '</td><td>' + UI.statusBadge(c.status) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      pager(pages, st.page) + '</div>';

    box.querySelectorAll('[data-src]').forEach(function (c) {
      c.addEventListener('click', function () { st.src = c.getAttribute('data-src'); st.page = 0; renderList(root); });
    });
    box.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('投诉台账.csv', ['编号', '来源', '客户', '产品', '批次', '现象', 'ppm', '状态'],
        list.map(function (c) { return [c.id, c.src, c.cust, c.prod, c.batch, c.phen, c.ppm, c.status]; }));
      UI.toast('投诉台账已导出');
    });
    box.querySelectorAll('[data-c]').forEach(function (tr) {
      tr.addEventListener('click', function () { openComplaint(tr.getAttribute('data-c')); });
    });
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderList(root); });
    });
  }

  function pager(pages, cur) {
    if (pages <= 1) return '';
    var h = '<div class="pager"><span>共 ' + pages + ' 页</span><div class="btns">';
    for (var i = 0; i < pages; i++) h += '<span class="pg' + (i === cur ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    return h + '</div></div>';
  }

  function renderBoard(root) {
    var box = root.querySelector('#m05-body');
    var dim = st.board === '客户' ? 'cust' : 'prod';
    var map = {};
    D.COMPLAINTS.forEach(function (c) {
      var k = c[dim];
      map[k] = map[k] || { n: 0, ppm: 0, open: 0 };
      map[k].n++; map[k].ppm += c.ppm; if (c.status === '处理中') map[k].open++;
    });
    var rows = Object.keys(map).map(function (k) { return { k: k, n: map[k].n, ppm: +(map[k].ppm / map[k].n).toFixed(2), open: map[k].open }; });
    rows.sort(function (a, b) { return b.n - a.n; });
    box.innerHTML = '<div class="card"><div class="toolbar">' +
      '<button class="filter-chip ' + (st.board === '客户' ? 'on' : '') + '" data-b="客户">按客户</button>' +
      '<button class="filter-chip ' + (st.board === '产品' ? 'on' : '') + '" data-b="产品">按产品</button>' +
      '<span class="spacer"></span><span class="sub" style="font-size:10.5px;color:var(--text3)">投诉量 / 平均 ppm / 未关闭</span></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      rows.map(function (r, i) {
        return '<div class="issue-row" style="border:1px solid var(--line);border-radius:9px;background:var(--panel2);cursor:default">' +
          '<span class="rk" style="width:26px;height:26px;border-radius:7px;background:var(--panel3);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;flex:none">' + (i + 1) + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(r.k) + '</div>' +
          '<div class="sub" style="font-size:10.5px;color:var(--text3)">投诉 ' + r.n + ' 条 · 平均 ' + r.ppm + ' ppm · 未关闭 ' + r.open + '</div></div>' +
          '<div style="flex:none"><div class="score-bar" style="width:90px"><i style="width:' + Math.min(100, r.n * 14) + '%;background:' + (r.open ? '#f5b03c' : '#34d399') + '"></i></div></div></div>';
      }).join('') + '</div></div>';
    box.querySelectorAll('[data-b]').forEach(function (c) {
      c.addEventListener('click', function () { st.board = c.getAttribute('data-b'); renderBoard(root); });
    });
  }

  function openComplaint(id) {
    var c = D.COMPLAINTS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var d8names = ['D1 团队', 'D2 描述', 'D3 围堵', 'D4 根因', 'D5 措施', 'D6 实施', 'D7 预防', 'D8 闭环'];
    var body = '<div class="kv"><div class="kk">来源 / 客户</div><div class="kv-v">' + c.src + ' · ' + UI.esc(c.cust) + '</div>' +
      '<div class="kk">产品 / 批次</div><div class="kv-v">' + UI.esc(c.prod) + ' · <span class="mono">' + UI.esc(c.batch) + '</span></div>' +
      '<div class="kk">现象 / ppm</div><div class="kv-v">' + UI.esc(c.phen) + ' · ' + c.ppm + ' ppm</div>' +
      '<div class="kk">数量 / 金额</div><div class="kv-v num">' + c.qty + ' 件 · ' + UI.fmtMoney(c.amt) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(c.owner) + '</div></div>';
    body += '<div class="sec-title">8D 处置流程（点击推进步骤）</div>';
    body += '<div class="d8-steps">' + d8names.map(function (n, i) {
      var cls = i < c.d8 ? ' done' : (i === c.d8 ? ' on' : ' todo');
      return '<div class="d8-step' + cls + '" data-d8="' + i + '"><div class="dn">' + n.split(' ')[0] + '</div><div class="dt">' + n.split(' ')[1] + '</div></div>';
    }).join('') + '</div>';
    UI.drawer(c.id + ' · 投诉详情', body,
      (c.status === '处理中' ? '<button class="btn primary" data-f="close">完成闭环</button>' : '') + '<button class="btn" data-f="c">关闭</button>', 600);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var cl = d.querySelector('[data-f="close"]');
    if (cl) cl.addEventListener('click', function () {
      c.status = '已关闭'; c.d8 = 8;
      window.QMS_LOG('投诉', '关闭客户投诉', c.id);
      UI.closeDrawer();
      UI.toast(c.id + ' 已闭环，0km/市场投诉率联动下降');
      if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      window.QMS_MODS.m05.render(document.getElementById('content'));
    });
    d.querySelectorAll('[data-d8]').forEach(function (s) {
      s.addEventListener('click', function () {
        var i = Number(s.getAttribute('data-d8'));
        if (i <= c.d8) { UI.toast('该步骤已完成'); return; }
        if (i === c.d8 + 1) {
          c.d8 = i;
          if (c.d8 === 8 && c.status === '处理中') { c.status = '已关闭'; window.QMS_LOG('投诉', '8D 闭环', c.id); if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES(); }
          UI.closeDrawer();
          openComplaint(c.id);
        } else { UI.toast('请按顺序推进步骤', 'warn'); }
      });
    });
  }
})();
