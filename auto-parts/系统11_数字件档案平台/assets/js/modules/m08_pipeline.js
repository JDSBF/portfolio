/* 成均AI · 数字件档案平台 — M08 数据上云管线 */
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

  page('m08', function (root) {
    var stats = ['全部', '同步中', '成功', '失败', '重试中'];
    var cnt = {
      ok: D.PIPELINE.filter(function (p) { return p.status === '成功'; }).length,
      run: D.PIPELINE.filter(function (p) { return p.status === '同步中' || p.status === '重试中'; }).length,
      fail: D.PIPELINE.filter(function (p) { return p.status === '失败'; }).length
    };
    var html = '<div class="page-head"><div><div class="page-title">数据上云管线<span class="tag">CLOUD PIPELINE</span></div>' +
      '<div class="page-desc">下线 → 上云 全流程 · 同步状态 · 失败重试</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>同步流实时滚动</span></div></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('upload', 14) + ' 上云阶段</div>' +
      '<div class="pipe-stage">' +
      '<div class="ps done">下线扫码</div><div class="ps done">数据校验</div><div class="ps run">加密传输</div><div class="ps">云端归档</div><div class="ps">链路回执</div>' +
      '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">今日同步成功</div><div class="v" id="k-ok">' + (E.live.todayCloud) + '</div><div class="d">成功率 99.1%</div></div>' +
      '<div class="kpi"><div class="k">进行中</div><div class="v">' + cnt.run + '</div><div class="d">同步 / 重试</div></div>' +
      '<div class="kpi"><div class="k">失败待重试</div><div class="v">' + cnt.fail + '</div><div class="d">自动重试</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' + stats.map(function (s) {
      return '<button class="filter-chip ' + (st.filter === s ? 'on' : '') + '" data-s="' + UI.esc(s) + '">' + s + '</button>';
    }).join('') + '</div>';
    html += '<div class="card"><div id="pipe-flow" class="pipe-flow"></div></div>';

    root.innerHTML = html;

    renderFlow(root);

    root.querySelectorAll('[data-s]').forEach(function (el) {
      el.addEventListener('click', function () { st.filter = el.getAttribute('data-s'); renderFlow(root); });
    });

    E.on('pipe', function () { renderFlow(root); });
    E.on('counts', function () { var k = root.querySelector('#k-ok'); if (k) k.textContent = E.live.todayCloud; });
  });

  function renderFlow(root) {
    var box = root.querySelector('#pipe-flow');
    if (!box) return;
    var list = D.PIPELINE.slice();
    if (st.filter !== '全部') list = list.filter(function (p) { return p.status === st.filter; });
    box.innerHTML = list.slice(0, 30).map(function (p) {
      var cls = p.status === '成功' ? 'ok' : p.status === '同步中' || p.status === '重试中' ? 'run' : 'fail';
      var badge = p.status === '成功' ? 'green' : p.status === '失败' ? 'red' : p.status === '重试中' ? 'amber' : 'blue';
      return '<div class="pipe-row" data-id="' + p.id + '" data-arch="' + p.archId + '">' +
        '<span class="p-dot ' + cls + '"></span>' +
        '<div class="p-main"><div style="font-size:12px">' + UI.esc(p.name) + (p.retry ? ' <span class="mono" style="color:var(--amber);font-size:10px">重试 ' + p.retry + ' 次</span>' : '') + '</div>' +
        '<div class="p-sub">' + UI.esc(p.id) + ' · ' + UI.esc(p.batch) + ' · ' + UI.esc(p.by) + ' · ' + UI.relTime(p.at) + '</div></div>' +
        '<span class="badge ' + badge + '">' + p.status + '</span>' +
        (p.status === '失败' ? '<button class="btn sm" data-retry="' + p.id + '">重试</button>' : '') + '</div>';
    }).join('');

    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-retry]')) return;
        window.DPA_OPEN_ARCH(el.getAttribute('data-arch'));
      });
    });
    box.querySelectorAll('[data-retry]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = D.PIPELINE.filter(function (x) { return x.id === el.getAttribute('data-retry'); })[0];
        if (!p) return;
        p.status = '重试中'; p.retry = (p.retry || 0) + 1; p.at = Date.now();
        window.DPA_LOG('上云', '重试失败同步', p.id);
        UI.toast(p.id + ' 已进入重试队列');
        renderFlow(root);
        window.DPA_REFRESH_BADGES();
      });
    });
  }
})();
