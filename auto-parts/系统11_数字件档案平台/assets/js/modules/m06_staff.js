/* 成均AI · 数字件档案平台 — M06 数字员工 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { filter: '全部' };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var types = ['全部', '自动巡检', '补录提醒', '履历生成', '同步校验'];
    var cnt = {
      run: D.DIGITAL_STAFF.filter(function (s) { return s.status === '执行中' || s.status === '排队中'; }).length,
      done: D.DIGITAL_STAFF.filter(function (s) { return s.status === '已完成'; }).length,
      fail: D.DIGITAL_STAFF.filter(function (s) { return s.status === '失败'; }).length
    };
    var html = '<div class="page-head"><div><div class="page-title">数字员工<span class="tag">DIGITAL STAFF</span></div>' +
      '<div class="page-desc">自动巡检 · 补录提醒 · 执行记录 · 任务队列智能调度</div></div>' +
      '<div class="page-actions"><button class="btn sm primary" id="btn-new">' + UI.icon('plus', 13) + ' 新建任务</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">执行中 / 排队中</div><div class="v">' + cnt.run + '</div><div class="d">实时刷新</div></div>' +
      '<div class="kpi"><div class="k">已完成</div><div class="v">' + cnt.done + '</div><div class="d">累计执行</div></div>' +
      '<div class="kpi"><div class="k">失败任务</div><div class="v">' + cnt.fail + '</div><div class="d">待重试</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' + types.map(function (t) {
      return '<button class="filter-chip ' + (st.filter === t ? 'on' : '') + '" data-t="' + UI.esc(t) + '">' + t + '</button>';
    }).join('') + '</div>';
    html += '<div id="staff-list" class="staff-list"></div>';

    root.innerHTML = html;

    renderList(root);

    root.querySelectorAll('[data-t]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-t'); renderList(root); });
    });
    root.querySelector('#btn-new').addEventListener('click', function () {
      var arch = D.ARCHIVES[Math.floor(Math.random() * D.ARCHIVES.length)];
      var t = {
        id: 'DS-' + String(7400 + D.DIGITAL_STAFF.length), type: '补录提醒', name: '补录提醒 · ' + arch.name,
        target: arch.id, status: '排队中', time: Date.now(), detail: '手动创建：补齐工艺参数与设计来源字段'
      };
      D.DIGITAL_STAFF.unshift(t);
      window.DPA_LOG('数字员工', '新建补录任务', t.id);
      UI.toast('已新建任务 ' + t.id);
      renderList(root);
      window.DPA_REFRESH_BADGES();
    });

    E.on('staff', function () { renderList(root); });
  });

  function renderList(root) {
    var list = D.DIGITAL_STAFF.slice();
    if (st.filter !== '全部') list = list.filter(function (s) { return s.type === st.filter; });
    var box = root.querySelector('#staff-list');
    if (!box) return;
    var stMap = { '已完成': 'green', '执行中': 'blue', '排队中': 'gray', '失败': 'red' };
    var icMap = { '自动巡检': 'scan', '补录提醒': 'bell', '履历生成': 'history', '同步校验': 'refresh' };
    box.innerHTML = list.slice(0, 20).map(function (s) {
      return '<div class="staff-item" data-id="' + s.id + '">' +
        '<div class="si-ic">' + UI.icon(icMap[s.type] || 'bot', 14) + '</div>' +
        '<div class="si-main"><div class="si-t">' + UI.esc(s.name) + '</div>' +
        '<div class="si-s">' + UI.esc(s.id) + ' · 目标 ' + UI.esc(s.target) + ' · ' + UI.relTime(s.time) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text2);margin-top:3px">' + UI.esc(s.detail) + '</div></div>' +
        '<span class="badge ' + (stMap[s.status] || 'gray') + '">' + s.status + '</span>' +
        (s.status === '执行中' || s.status === '排队中' ? '<button class="btn sm" data-done="' + s.id + '">完成</button>' : '') +
        '</div>';
    }).join('');
    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-done]')) return;
        var s = D.DIGITAL_STAFF.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
        if (!s) return;
        UI.modal('数字员工任务 · ' + s.id,
          '<div class="kv"><div class="kk">任务类型</div><div class="kv-v">' + UI.esc(s.type) + '</div>' +
          '<div class="kk">目标档案</div><div class="kv-v">' + UI.esc(s.target) + ' · ' + UI.esc(s.name) + '</div>' +
          '<div class="kk">状态</div><div class="kv-v">' + UI.esc(s.status) + '</div>' +
          '<div class="kk">详情</div><div class="kv-v">' + UI.esc(s.detail) + '</div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    box.querySelectorAll('[data-done]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var s = D.DIGITAL_STAFF.filter(function (x) { return x.id === el.getAttribute('data-done'); })[0];
        if (!s) return;
        s.status = '已完成'; s.time = Date.now();
        window.DPA_LOG('数字员工', '标记任务完成', s.id);
        UI.toast(s.id + ' 已完成');
        renderList(root);
        window.DPA_REFRESH_BADGES();
      });
    });
  }
})();
