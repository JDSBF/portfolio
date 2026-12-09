/* 成均AI · 数字件档案平台 — M01 档案总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  function statCounts() {
    var archs = D.ARCHIVES;
    var complete = Math.round(archs.reduce(function (s, a) { return s + a.complete; }, 0) / archs.length);
    var today = D.ARCHIVES.filter(function (a) { return a.today; }).length + E.live.todayCloud;
    var staffRun = D.DIGITAL_STAFF.filter(function (s) { return s.status === '执行中' || s.status === '排队中'; }).length;
    return { n: archs.length, complete: complete, today: today, staffRun: staffRun };
  }

  page('m01', function (root) {
    var c = statCounts();
    var html = '<div class="page-head"><div><div class="page-title">档案总览<span class="tag">ARCHIVE OVERVIEW</span></div>' +
      '<div class="page-desc">商品车下线即数字车上云 · 平移到零部件 = 一件一档，OE 码 / 工艺 / 质量 / 售后全链路</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>上云管线实时运行</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">档案总数</div><div class="v">' + c.n + ' <em>件</em></div><div class="d">覆盖 ' + D.SUPPLIERS.length + ' 供应商 · ' + D.VEHICLES.length + ' 车型平台</div></div>' +
      '<div class="kpi"><div class="k">平均完整度</div><div class="v">' + c.complete + '<em>%</em></div><div class="d">目标 95% · 月度持续提升</div></div>' +
      '<div class="kpi"><div class="k">今日上云件数</div><div class="v" id="k-today">' + c.today + '</div><div class="d">同步成功率 99.1%</div></div>' +
      '<div class="kpi"><div class="k">数字员工任务</div><div class="v">' + c.staffRun + '</div><div class="d">执行中 / 排队中 · 自动巡检</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">' +
      quick('m02', 'search', '档案检索', '搜索 / 筛选 / 分页定位档案') +
      quick('m08', 'upload', '数据上云管线', '下线 → 上云 流程与同步状态') +
      quick('m07', 'graph', '工艺数据管控', '工艺参数监控与异常识别') +
      quick('m10', 'link', '关联图谱', '档案 - 车型 - 供应商 - 批次') + '</div>';

    html += '<div id="ov-grid" style="margin-top:12px;display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:12px">';
    /* 最近上云 */
    html += '<div class="card"><div class="card-title">' + UI.icon('upload', 14) + ' 最近上云档案 <span class="more" data-go="m08">查看管线 →</span></div>' +
      '<div id="ov-cloud" style="max-height:300px;overflow-y:auto"></div></div>';
    /* 数字员工 */
    html += '<div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 数字员工任务 <span class="more" data-go="m06">全部 →</span></div>' +
      '<div id="ov-staff" style="max-height:300px;overflow-y:auto"></div></div>';
    /* 异常单 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 治理异常单 <span class="more" data-go="m09">全部 →</span></div>' +
      '<div id="ov-gov" style="max-height:300px;overflow-y:auto"></div></div>';
    html += '</div>';

    root.innerHTML = html;

    function quick(id, ic, t, d) {
      return '<div class="quick-card" data-go="' + id + '"><div class="qi">' + UI.icon(ic, 17) + '</div>' +
        '<div class="qn">' + t + '</div><div class="qd">' + d + '</div>' +
        '<div class="arr">' + UI.icon('chev', 15) + '</div></div>';
    }

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });

    renderCloud(root);
    renderStaff(root);
    renderGov(root);

    /* 实时订阅 */
    E.on('pipe', function () { renderCloud(root); var k = root.querySelector('#k-today'); if (k) k.textContent = statCounts().today; });
    E.on('staff', function () { renderStaff(root); });
    E.on('counts', function () { var k = root.querySelector('#k-today'); if (k) k.textContent = statCounts().today; });
  });

  function renderCloud(root) {
    var box = root.querySelector('#ov-cloud');
    if (!box) return;
    var list = D.PIPELINE.slice(0, 10);
    box.innerHTML = list.map(function (p) {
      var cls = p.status === '成功' ? 'ok' : p.status === '同步中' || p.status === '重试中' ? 'run' : 'fail';
      return '<div class="pipe-row" data-arch="' + p.archId + '"><span class="p-dot ' + cls + '"></span>' +
        '<div class="p-main"><div style="font-size:12px">' + UI.esc(p.name) + '</div>' +
        '<div class="p-sub">' + UI.esc(p.id) + ' · ' + UI.esc(p.batch) + '</div></div>' +
        '<span class="badge ' + (p.status === '成功' ? 'green' : p.status === '失败' ? 'red' : p.status === '重试中' ? 'amber' : 'blue') + '">' + p.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-arch]').forEach(function (el) {
      el.addEventListener('click', function () { window.DPA_OPEN_ARCH(el.getAttribute('data-arch')); });
    });
  }

  function renderStaff(root) {
    var box = root.querySelector('#ov-staff');
    if (!box) return;
    var list = D.DIGITAL_STAFF.slice(0, 8);
    box.innerHTML = list.map(function (s) {
      var stMap = { '已完成': 'green', '执行中': 'blue', '排队中': 'gray', '失败': 'red' };
      return '<div class="staff-item" data-id="' + s.id + '"><div class="si-ic">' + UI.icon(s.type === '自动巡检' ? 'scan' : s.type === '补录提醒' ? 'bell' : 'history', 14) + '</div>' +
        '<div class="si-main"><div class="si-t">' + UI.esc(s.name) + '</div><div class="si-s">' + UI.esc(s.id) + ' · ' + UI.relTime(s.time) + '</div></div>' +
        '<span class="badge ' + (stMap[s.status] || 'gray') + '">' + s.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m06'; });
    });
  }

  function renderGov(root) {
    var box = root.querySelector('#ov-gov');
    if (!box) return;
    var list = D.GOV_ISSUES.slice(0, 6);
    box.innerHTML = list.map(function (g) {
      var stMap = { '待处理': 'amber', '处理中': 'blue', '已处置': 'green' };
      return '<div class="gov-row" style="margin-bottom:6px" data-arch="' + g.archId + '">' +
        '<div class="gr-score ' + (g.score < 60 ? 'low' : g.score < 80 ? 'mid' : 'hi') + '">' + g.score + '</div>' +
        '<div class="gr-main"><div style="font-size:12px">' + UI.esc(g.kind) + ' · ' + UI.esc(g.name) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(g.id) + ' · ' + UI.esc(g.owner) + '</div></div>' +
        '<span class="badge ' + (stMap[g.status] || 'gray') + '">' + g.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-arch]').forEach(function (el) {
      el.addEventListener('click', function () { window.DPA_OPEN_ARCH(el.getAttribute('data-arch')); });
    });
  }
})();
