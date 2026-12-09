/* 成均AI · AI-FDE 驻场工场 — M08 驻场工程师 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var st = { fs: '全部' };

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">驻场工程师<span class="tag">ENGINEER</span></div>' +
      '<div class="page-desc">排班 · 驻场日志 · 差旅与工时</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-log="1">' + UI.icon('plus', 14) + ' 登记日志</button></div></div>';

    /* 排班表 */
    html += '<div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 本周驻场排班</div>' +
      '<table class="tbl"><thead><tr><th>工程师</th><th>驻场项目</th><th>驻场地点</th><th>班次</th><th>状态</th></tr></thead><tbody>' +
      D.PEOPLE.map(function (nm, i) {
        var p = D.PROJECTS[i % 10];
        return '<tr><td>' + UI.esc(nm) + '</td><td>' + UI.esc(p.name) + '</td><td class="sub">' + UI.esc(['一车间', '二车间', '三车间', '检测中心', '装配线'][i % 5]) + '</td>' +
        '<td class="sub">' + (i % 2 ? '夜班' : '白班') + '</td><td>' + (i % 4 === 0 ? '<span class="badge amber">交接中</span>' : '<span class="badge green">在岗</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    /* 驻场日志 */
    var logs = D.LOGS.filter(function (l) { return st.fs === '全部' || l.engineer === st.fs; });
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 驻场日志（' + logs.length + ' 条）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部'].concat(D.PEOPLE.slice(0, 5)).map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '" style="height:24px;font-size:10.5px">' + (f === '全部' ? '全部' : f) + '</button>';
      }).join('') + '</div></div>' +
      logs.map(function (l) {
        return '<div class="issue-row" style="cursor:default"><span class="badge blue" style="flex:none">' + UI.esc(l.site) + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(l.content) + '</div><div class="sub">' + UI.esc(l.id) + ' · ' + UI.esc(l.project) + ' · ' + UI.relTime(l.time) + '</div></div>' +
          '<span class="sub">' + UI.esc(l.engineer) + '</span></div>';
      }).join('') + '</div>';

    /* 差旅工时 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('globe', 14) + ' 差旅与工时（近 7 天）</div>' +
      '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      [['驻场工时', '186 h', '↑ 12%'], ['差旅里程', '1,240 km', '3 个基地'], ['出差人次', '24 人次', '本周'], ['工时利用率', '82%', '目标 80%']].map(function (k) {
        return '<div class="kpi"><div class="k">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="d">' + k[2] + '</div></div>';
      }).join('') + '</div></div>';

    root.innerHTML = html;

    root.querySelector('[data-log]').addEventListener('click', newLog);
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.WKS_MODS.m08.render(document.getElementById('content')); });
    });
  });

  function newLog() {
    var md = UI.modal('登记驻场日志',
      '<div class="form-row"><div class="label">驻场项目</div><select class="select" id="nl-proj">' + D.PROJECTS.map(function (p) { return '<option>' + p.id + ' · ' + p.name + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><div class="label">驻场地点</div><input class="input" id="nl-site" value="一车间"></div>' +
      '<div class="form-row"><div class="label">日志内容</div><textarea class="input" rows="3" id="nl-content" placeholder="记录当日驻场作业与发现…"></textarea></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 提交日志</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var content = document.getElementById('nl-content').value.trim();
      if (!content) { UI.toast('请填写日志内容', 'warn'); return; }
      D.LOGS.unshift({
        id: 'LG-' + (920 + D.LOGS.length), engineer: D.PEOPLE[0],
        project: document.getElementById('nl-proj').value.split(' ')[0], content: content,
        site: document.getElementById('nl-site').value.trim() || '一车间', time: Date.now()
      });
      window.WKS_LOG('驻场工程师', '登记驻场日志', 'LG-' + (919 + D.LOGS.length));
      UI.closeModal();
      UI.toast('驻场日志已登记');
      window.WKS_MODS.m08.render(document.getElementById('content'));
    });
  }
})();
