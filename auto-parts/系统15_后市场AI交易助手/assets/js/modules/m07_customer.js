/* 成均AI · 后市场 AI 交易助手 — M07 客户管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { level: '全部', kw: '', page: 1 };
  var PER = 8;
  var LEVELS = ['全部', 'AAA', 'AA', 'A', 'B', 'C'];
  var LEVEL_CREDIT = { 'AAA': 95, 'AA': 85, 'A': 75, 'B': 65, 'C': 55 };

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function lBadge(l) {
    var map = { 'AAA': 'green', 'AA': 'blue', 'A': 'violet', 'B': 'amber', 'C': 'red' };
    return '<span class="badge ' + (map[l] || 'gray') + '">' + l + '</span>';
  }

  function creditDots(n) {
    var lv = Math.max(1, Math.min(5, Math.ceil(n / 20)));
    var h = '';
    for (var i = 0; i < 5; i++) h += '<i class="' + (i < lv ? 'on' : '') + '"></i>';
    return '<span class="credit-bar">' + h + '<span class="cval">' + n + '</span></span>';
  }

  function filtered() {
    return D.CUSTOMERS.filter(function (c) {
      if (st.level !== '全部' && c.level !== st.level) return false;
      if (st.kw) {
        if ((c.id + c.name + c.region + c.contact).toUpperCase().indexOf(st.kw.toUpperCase()) < 0) return false;
      }
      return true;
    });
  }

  page('m07', function (root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">客户管理<span class="tag">CUSTOMER</span></div>' +
      '<div class="page-desc">客户档案 · 信用评级 · 询价历史 · 跟进记录 · 评级变更留痕</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + D.CUSTOMERS.length + ' 家客户</span></div></div>';

    html += '<div class="toolbar">' +
      LEVELS.map(function (l) {
        return '<button class="filter-chip ' + (st.level === l ? 'on' : '') + '" data-lv="' + l + '">' + l + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<input class="input" id="c-search" placeholder="搜索客户号 / 名称 / 联系人…" value="' + UI.esc(st.kw) + '" style="width:240px"></div>';

    html += '<div class="card"><table class="tbl"><thead><tr>' +
      '<th>客户号</th><th>客户名称</th><th>信用评级</th><th>区域</th><th>联系人</th><th>累计订单</th><th>累计金额</th><th>操作</th></tr></thead><tbody>';
    if (!rows.length) html += '<tr><td colspan="8">' + UI.empty('无匹配客户') + '</td></tr>';
    rows.forEach(function (c) {
      html += '<tr data-c="' + c.id + '"><td class="mono">' + UI.esc(c.id) + '</td>' +
        '<td>' + UI.esc(c.name) + '</td>' +
        '<td>' + creditDots(c.credit) + ' ' + lBadge(c.level) + '</td>' +
        '<td>' + UI.esc(c.region) + '</td><td>' + UI.esc(c.contact) + '</td>' +
        '<td class="num">' + c.orders + '</td>' +
        '<td><span class="amt">' + UI.fmtMoney(c.amt) + '</span></td>' +
        '<td><button class="btn sm" data-detail="' + c.id + '">详情</button></td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 家</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-lv]').forEach(function (c) {
      c.addEventListener('click', function () { st.level = c.getAttribute('data-lv'); st.page = 1; window.TX_MODS.m07.render(document.getElementById('content')); });
    });
    root.querySelector('#c-search').addEventListener('input', function () { st.kw = this.value; st.page = 1; });
    root.querySelector('#c-search').addEventListener('keydown', function (e) { if (e.key === 'Enter') window.TX_MODS.m07.render(document.getElementById('content')); });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.TX_MODS.m07.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-c]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (e.target.closest('button')) return; openDetail(tr.getAttribute('data-c')); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-detail')); });
    });
  });

  function openDetail(id) {
    var c = D.CUSTOMERS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var inqs = D.INQUIRIES.filter(function (i) { return i.custId === c.id; }).slice(0, 8);
    var body = '<div class="sec-title" style="margin-top:0">客户档案</div>' +
      '<div class="kv"><div class="kk">客户号</div><div class="kv-v mono">' + UI.esc(c.id) + '</div>' +
      '<div class="kk">客户名称</div><div class="kv-v" style="font-weight:600">' + UI.esc(c.name) + '</div>' +
      '<div class="kk">信用评级</div><div class="kv-v">' + creditDots(c.credit) + ' ' + lBadge(c.level) + '</div>' +
      '<div class="kk">区域 / 联系人</div><div class="kv-v">' + UI.esc(c.region) + ' · ' + UI.esc(c.contact) + '</div>' +
      '<div class="kk">累计订单</div><div class="kv-v num">' + c.orders + ' 单 · ' + UI.fmtMoney(c.amt) + '</div>' +
      '<div class="kk">合作起始</div><div class="kv-v">' + UI.relTime(c.since) + '</div></div>';

    body += '<div class="sec-title">询价历史（近 8 条）</div>';
    if (!inqs.length) body += UI.empty('暂无询价记录');
    inqs.forEach(function (i) {
      body += '<div class="issue-row" style="cursor:default"><div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(i.part) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(i.id) + ' · ' + UI.relTime(i.time) + '</div></div>' +
        '<div style="text-align:right"><div class="amt">' + UI.fmtMoney(i.budget) + '</div><span class="badge gray">' + i.status + '</span></div></div>';
    });

    body += '<div class="sec-title">跟进记录</div><div id="follow-list">';
    if (!c.follows.length) body += UI.empty('暂无跟进记录');
    c.follows.forEach(function (f) {
      body += '<div class="act-item"><span class="tm">' + UI.relTime(f.time) + '</span><span class="who">' + UI.esc(f.who) + '</span><span>' + UI.esc(f.note) + '</span></div>';
    });
    body += '</div>' +
      '<div class="chat-input-row" style="border-top:none;padding:0;margin-top:8px">' +
      '<input class="input" id="follow-input" placeholder="输入跟进记录…">' +
      '<button class="btn primary" id="follow-add">' + UI.icon('plus', 14) + ' 记录</button></div>';

    var foot = '<button class="btn" data-f="c">关闭</button>' +
      '<button class="btn primary" data-f="credit">' + UI.icon('edit', 14) + ' 编辑信用评级</button>';
    UI.drawer('客户详情 · ' + c.name, body, foot, 560);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="credit"]').addEventListener('click', function () { UI.closeDrawer(); editCredit(c); });
    d.querySelector('#follow-add').addEventListener('click', function () {
      var v = d.querySelector('#follow-input').value.trim();
      if (!v) { UI.toast('请输入跟进内容', 'warn'); return; }
      c.follows.push({ time: Date.now(), who: D.PEOPLE[0], note: v });
      window.TX_LOG('客户', '新增客户跟进记录', c.id);
      UI.toast('跟进记录已保存');
      UI.closeDrawer();
      openDetail(c.id);
    });
  }

  function editCredit(c) {
    var opts = ['AAA', 'AA', 'A', 'B', 'C'].map(function (l) {
      return '<option value="' + l + '" ' + (c.level === l ? 'selected' : '') + '>' + l + '</option>';
    }).join('');
    UI.modal('编辑信用评级 · ' + c.name,
      '<div class="form-row"><div class="label">信用评级</div><select class="select" id="credit-lv">' + opts + '</select></div>' +
      '<div class="form-row"><div class="label">信用分（自动换算）</div><input class="input num" id="credit-score" type="number" value="' + c.credit + '" min="0" max="100"></div>' +
      '<div style="font-size:11px;color:var(--text3)">评级变更将写入审计日志并同步风控模块</div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var lv = document.getElementById('credit-lv').value;
      var score = parseInt(document.getElementById('credit-score').value, 10);
      if (!(score >= 0 && score <= 100)) { UI.toast('信用分需在 0-100', 'warn'); return; }
      c.level = lv;
      c.credit = score;
      window.TX_LOG('客户', '调整客户信用评级', c.id + ' → ' + lv + ' (' + score + ')');
      UI.closeModal();
      UI.toast('信用评级已更新并留痕');
      window.TX_REFRESH_BADGES();
    });
  }
})();
