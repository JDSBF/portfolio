/* 成均AI · 质量人才认证平台 — M07 学员管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { level: '全部', sort: 'name', q: '', page: 1, per: 8 };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  function filtered() {
    var list = D.STUDENTS.filter(function (s) {
      return (st.level === '全部' || s.level === st.level) && (s.name + s.id + s.certNo).indexOf(st.q) >= 0;
    });
    var sortFns = {
      name: function (a, b) { return a.id.localeCompare(b.id); },
      credit: function (a, b) { return b.credit - a.credit; },
      score: function (a, b) { return b.score - a.score; },
      expire: function (a, b) { return a.expire - b.expire; }
    };
    list.sort(sortFns[st.sort] || sortFns.name);
    return list;
  }

  page('m07', function (root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / st.per));
    st.page = Math.min(st.page, pages);
    var pageList = list.slice((st.page - 1) * st.per, st.page * st.per);

    var html = '<div class="page-head"><div><div class="page-title">学员管理<span class="tag">STUDENT</span></div>' +
      '<div class="page-desc">' + D.STUDENTS.length + ' 名学员 · 等级 · 学分 · 筛选排序 · 导出台账</div></div>' +
      '<div class="page-actions"><button class="btn" data-export="1">' + UI.icon('copy', 14) + ' 导出台账</button></div></div>';

    html += '<div class="toolbar">' +
      ['全部', 'FQE', 'FDE', 'AI-FDE'].map(function (l) {
        return '<button class="filter-chip ' + (st.level === l ? 'on' : '') + '" data-level="' + l + '">' + l + '</button>';
      }).join('') +
      '<span style="width:1px;height:20px;background:var(--line);margin:0 4px"></span>' +
      '<button class="filter-chip ' + (st.sort === 'credit' ? 'on' : '') + '" data-sort="credit">按学分</button>' +
      '<button class="filter-chip ' + (st.sort === 'score' ? 'on' : '') + '" data-sort="score">按成绩</button>' +
      '<button class="filter-chip ' + (st.sort === 'expire' ? 'on' : '') + '" data-sort="expire">按有效期</button>' +
      '<span class="spacer"></span>' +
      '<input class="input" id="stu-search" placeholder="搜索姓名/工号/证书号" style="width:220px" value="' + UI.esc(st.q) + '"></div>';

    html += '<div class="card"><table class="tbl"><thead><tr>' +
      ['工号', '姓名', '部门', '等级', '证书编号', '学分', '成绩', '状态', '有效期'].map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      pageList.map(function (s) {
        var d = Math.ceil((s.expire - Date.now()) / 86400e3);
        return '<tr data-s="' + s.id + '"><td class="mono" style="color:#d8b4fe">' + UI.esc(s.id) + '</td><td>' + UI.esc(s.name) + '</td>' +
        '<td class="sub">' + UI.esc(s.dept) + '</td><td><span class="badge violet">' + s.level + '</span></td>' +
        '<td class="mono" style="font-size:11px">' + UI.esc(s.certNo) + '</td><td class="num">' + s.credit + '</td><td class="num">' + s.score + '</td>' +
        '<td>' + UI.statusBadge(s.status) + '</td><td class="sub num">' + (d < 0 ? '已过期' : d + ' 天') + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>共 ' + list.length + ' 人 · 第 ' + st.page + ' / ' + pages + ' 页</span><div class="btns">' +
      '<button class="pg" data-pg="prev">' + UI.icon('chevL', 13) + '</button>' +
      Array.apply(null, { length: pages }).map(function (_, i) {
        return '<button class="pg' + (st.page === i + 1 ? ' on' : '') + '" data-pg="' + (i + 1) + '">' + (i + 1) + '</button>';
      }).join('') +
      '<button class="pg" data-pg="next">' + UI.icon('chev', 13) + '</button></div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-level]').forEach(function (c) {
      c.addEventListener('click', function () { st.level = c.getAttribute('data-level'); st.page = 1; window.CERT_MODS.m07.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-sort]').forEach(function (c) {
      c.addEventListener('click', function () { st.sort = c.getAttribute('data-sort'); st.page = 1; window.CERT_MODS.m07.render(document.getElementById('content')); });
    });
    var si = root.querySelector('#stu-search');
    si.addEventListener('input', function () {
      st.q = si.value.trim(); st.page = 1;
      window.CERT_MODS.m07.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-pg');
        if (v === 'prev') st.page = Math.max(1, st.page - 1);
        else if (v === 'next') st.page = Math.min(pages, st.page + 1);
        else st.page = parseInt(v, 10);
        window.CERT_MODS.m07.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('学员台账.csv', ['工号', '姓名', '部门', '等级', '证书编号', '学分', '成绩', '状态'],
        list.map(function (s) { return [s.id, s.name, s.dept, s.level, s.certNo, s.credit, s.score, s.status]; }));
      window.CERT_LOG('学员管理', '导出学员台账', list.length + ' 人');
      UI.toast('已导出 ' + list.length + ' 名学员台账');
    });
    root.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-s');
        var idx = D.STUDENTS.map(function (s) { return s.id; }).indexOf(id);
        location.hash = '#/m08';
      });
    });
  });
})();
