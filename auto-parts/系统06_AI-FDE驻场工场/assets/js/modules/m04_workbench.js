/* 成均AI · AI-FDE 驻场工场 — M04 驻场作业台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var st = { pid: 0, tab: 'task', page: 1, per: 10 };

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var p = D.PROJECTS[st.pid];
    var tasks = D.TASKS.filter(function (t) { return t.project === p.id; });
    var dvs = D.DELIVERABLES.filter(function (d) { return d.project === p.id; });
    var html = '<div class="page-head"><div><div class="page-title">驻场作业台<span class="tag">WORKBENCH</span></div>' +
      '<div class="page-desc">当前项目作业流 · 任务 · 交付物清单 · 工单记录分页</div></div>' +
      '<div class="page-actions"><select class="select" id="wb-proj" style="width:230px">' +
      D.PROJECTS.map(function (x, i) { return '<option value="' + i + '"' + (i === st.pid ? ' selected' : '') + '>' + x.id + ' · ' + x.name + '</option>'; }).join('') + '</select></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr">';
    /* 任务 */
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 作业任务（' + tasks.length + '）</div>' +
      tasks.map(function (t) {
        return '<div class="issue-row" data-tk="' + t.id + '" style="cursor:pointer">' +
          '<span style="flex:none;width:20px;height:20px;border-radius:6px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line2);color:' + (t.status === '已完成' ? 'var(--green)' : 'transparent') + '">' + UI.icon('check', 13) + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(t.name) + '</div><div class="sub">' + UI.esc(t.id) + ' · ' + UI.esc(t.method) + ' · ' + UI.esc(t.owner) + '</div></div>' +
          '<span class="badge ' + (t.status === '已完成' ? 'green' : t.status === '进行中' ? 'blue' : 'amber') + '">' + t.status + '</span></div>';
      }).join('') + '</div>';
    /* 交付物 */
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 交付物清单（' + dvs.length + '）</div>' +
      dvs.map(function (d) {
        return '<div class="deliverable-row" data-dv="' + d.id + '"><span class="d-ic">' + UI.icon('upload', 15) + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(d.name) + '</div><div class="sub">' + UI.esc(d.id) + ' · ' + UI.esc(d.type) + ' · ' + UI.relTime(d.time) + '</div></div>' +
          '<span class="badge ' + (d.status === '已验收' ? 'green' : d.status === '进行中' ? 'blue' : 'amber') + '">' + d.status + '</span></div>';
      }).join('') + '</div>';
    html += '</div>';

    /* 工单分页 */
    var wls = D.WORKLOGS.filter(function (w) { return w.project === p.id; });
    var pages = Math.max(1, Math.ceil(D.WORKLOGS.length / st.per));
    st.page = Math.min(st.page, pages);
    var pageList = D.WORKLOGS.slice((st.page - 1) * st.per, st.page * st.per);
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 驻场工单记录（' + D.WORKLOGS.length + ' 条）</div>' +
      '<table class="tbl"><thead><tr><th>工单号</th><th>项目</th><th>工程师</th><th>类型</th><th>工时</th><th>时间</th></tr></thead><tbody>' +
      pageList.map(function (w) {
        return '<tr><td class="mono" style="color:#fdba74">' + UI.esc(w.id) + '</td><td>' + UI.esc(w.project) + '</td><td>' + UI.esc(w.engineer) + '</td>' +
        '<td><span class="badge gray">' + UI.esc(w.type) + '</span></td><td class="num">' + w.hours + 'h</td><td class="sub">' + UI.relTime(w.time) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页</span><div class="btns">' +
      '<button class="pg" data-pg="prev">' + UI.icon('chevL', 13) + '</button>' +
      Array.apply(null, { length: pages }).map(function (_, i) {
        return '<button class="pg' + (st.page === i + 1 ? ' on' : '') + '" data-pg="' + (i + 1) + '">' + (i + 1) + '</button>';
      }).join('') +
      '<button class="pg" data-pg="next">' + UI.icon('chev', 13) + '</button></div></div></div>';

    root.innerHTML = html;

    root.querySelector('#wb-proj').addEventListener('change', function () {
      st.pid = parseInt(this.value, 10); st.page = 1;
      window.WKS_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-tk]').forEach(function (el) {
      el.addEventListener('click', function () { toggleTask(el.getAttribute('data-tk')); });
    });
    root.querySelectorAll('[data-dv]').forEach(function (el) {
      el.addEventListener('click', function () { acceptDv(el.getAttribute('data-dv')); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-pg');
        if (v === 'prev') st.page = Math.max(1, st.page - 1);
        else if (v === 'next') st.page = Math.min(pages, st.page + 1);
        else st.page = parseInt(v, 10);
        window.WKS_MODS.m04.render(document.getElementById('content'));
      });
    });
  });

  function toggleTask(id) {
    var t = D.TASKS.filter(function (x) { return x.id === id; })[0];
    if (t.status === '已完成') { t.status = '进行中'; }
    else { t.status = '已完成'; }
    window.WKS_LOG('驻场作业台', '更新任务状态', t.id + '/' + t.status);
    UI.toast(t.id + ' → ' + t.status);
    window.WKS_MODS.m04.render(document.getElementById('content'));
  }

  function acceptDv(id) {
    var d = D.DELIVERABLES.filter(function (x) { return x.id === id; })[0];
    if (d.status === '待验收') {
      d.status = '已验收';
      D.NOTIFS.unshift({ t: '交付', msg: '交付物 ' + d.id + ' ' + d.name + ' 已验收', time: Date.now() });
      window.WKS_LOG('驻场作业台', '交付物验收', d.id);
      UI.toast('交付物 ' + d.id + ' 已验收');
      window.WKS_MODS.m04.render(document.getElementById('content'));
      window.WKS_REFRESH_BADGES();
    } else {
      UI.toast(d.id + ' 当前状态「' + d.status + '」');
    }
  }
})();
