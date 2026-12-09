/* 成均AI · NPI 质量同步导入平台 — M08 同步任务板 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var COLS = [
    { key: 0, name: '待分配', color: '#818cf8' },
    { key: 1, name: '进行中', color: '#fbbf24' },
    { key: 2, name: '待确认', color: '#34d399' },
    { key: 3, name: '完成', color: '#5f7284' }
  ];

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }
  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m08', function (root) {
    var p = curProj();
    var tasks = D.TASKS.filter(function (t) { return t.proj === p.id; });

    var html = '<div class="page-head"><div><div class="page-title">同步任务板<span class="tag">SYNC TASKS</span></div>' +
      '<div class="page-desc">由阶段门与同步设计器派生的协同任务 · 四列流转 · 逾期提醒</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建任务</button></div></div>';

    html += '<div class="kanban" style="grid-template-columns:repeat(4,1fr)">';
    COLS.forEach(function (c) {
      var colTasks = tasks.filter(function (t) { return t.col === c.key; });
      html += '<div class="task-col" style="border-top:2px solid ' + c.color + '">' +
        '<div class="tc-h"><span style="color:' + c.color + '">' + UI.icon('boxes', 14) + '</span>' + c.name + '<span class="n badge gray">' + colTasks.length + '</span></div>';
      colTasks.forEach(function (t) {
        var ov = t.due < Date.now() && t.col < 3;
        html += '<div class="task-card' + (ov ? '" style="border-color:rgba(248,113,113,.5)' : '') + '" data-tk="' + t.id + '">' +
          '<div class="tt">' + UI.esc(t.name) + '</div>' +
          '<div class="ts">' + UI.esc(t.owner) + ' · 节点 ' + UI.fmtDT(t.due).slice(5, 10) + (ov ? ' <span class="badge red">逾期</span>' : '') + '</div>' +
          '<div class="tf"><span>' + UI.esc(t.note) + '</span>' +
          (c.key < 3 ? '<button class="btn sm" data-next="' + t.id + '">推进 →</button>' : '<span class="badge green">完成</span>') + '</div></div>';
      });
      html += '</div>';
    });
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-next]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TASKS.filter(function (x) { return x.id === b.getAttribute('data-next'); })[0];
        t.col++;
        window.NPI_LOG('任务', '任务推进', t.id + ' → ' + COLS[t.col].name);
        UI.toast(t.id + ' 已推进至「' + COLS[t.col].name + '」');
        window.NPI_MODS.m08.render(document.getElementById('content'));
        window.NPI_REFRESH_BADGES();
      });
    });
    root.querySelectorAll('[data-tk]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        var t = D.TASKS.filter(function (x) { return x.id === card.getAttribute('data-tk'); })[0];
        UI.modal('任务 · ' + t.id, '<div class="kv">' +
          '<div class="kk">任务</div><div class="kv-v">' + UI.esc(t.name) + '</div>' +
          '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(t.owner) + ' · 节点 ' + UI.fmtDT(t.due) + '</div>' +
          '<div class="kk">来源</div><div class="kv-v">' + UI.esc(t.note) + '</div></div>',
          '<button class="btn" data-f="c">关闭</button>');
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    root.querySelector('[data-new]').addEventListener('click', function () {
      var p2 = curProj();
      var md = UI.modal('新建同步任务',
        '<div class="form-row"><div class="label">任务名称</div><input class="input" id="tk-name" placeholder="如：准备 G3 评审证据包"></div>' +
        '<div class="form-row c2"><div><div class="label">负责人</div><select class="select" id="tk-who">' + D.PEOPLE.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></div>' +
        '<div><div class="label">时限（天）</div><input class="input num" type="number" value="3" id="tk-due"></div></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        var nm = document.getElementById('tk-name').value.trim();
        if (!nm) { UI.toast('请填写任务名称', 'warn'); return; }
        D.TASKS.unshift({
          id: 'TSK-' + (60 + D.TASKS.length), proj: p2.id, name: nm, col: 0,
          owner: document.getElementById('tk-who').value,
          due: Date.now() + parseInt(document.getElementById('tk-due').value, 10) * 86400e3,
          note: '手动创建'
        });
        window.NPI_LOG('任务', '新建同步任务', 'TSK-' + (59 + D.TASKS.length));
        UI.closeModal();
        UI.toast('任务已创建，进入待分配列');
        window.NPI_MODS.m08.render(document.getElementById('content'));
        window.NPI_REFRESH_BADGES();
      });
    });
  });
})();
