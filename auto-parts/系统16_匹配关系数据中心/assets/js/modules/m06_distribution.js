/* 成均AI · 匹配关系数据中心 — M06 关系类型分布 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { sel: null, sort: 'count' };

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  function typeCounts() {
    return D.REL_TYPES.map(function (t) {
      var c = D.ENTRIES.filter(function (e) { return e.type === t.name; }).length;
      return { name: t.name, key: t.key, color: t.color, count: c };
    });
  }

  page('m06', function (root) {
    var counts = typeCounts();
    if (st.sort === 'count') counts.sort(function (a, b) { return b.count - a.count; });
    else counts.sort(function (a, b) { return a.name.localeCompare(b.name); });
    var total = D.ENTRIES.length;
    var max = Math.max.apply(null, counts.map(function (c) { return c.count; })) || 1;
    var sel = st.sel ? counts.filter(function (c) { return c.name === st.sel; })[0] : counts[0];
    var selEntries = D.ENTRIES.filter(function (e) { return e.type === sel.name; }).slice(0, 8);

    var html = '<div class="page-head"><div><div class="page-title">关系类型分布<span class="tag">DISTRIBUTION</span></div>' +
      '<div class="page-desc">五类关系统计 · 条形 / 占比 · 类型筛选 · 联动条目管理</div></div>' +
      '<div class="page-actions"><button class="btn" data-sort="1">' + UI.icon('refresh', 14) + (st.sort === 'count' ? ' 按数量' : ' 按名称') + '</button>' +
      '<button class="btn primary" data-go="m03">' + UI.icon('boxes', 14) + ' 去条目管理</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.3fr 1fr">';
    /* 条形 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 五类关系统计（共 ' + total + ' 条）</div>';
    counts.forEach(function (c) {
      var pct = Math.round(c.count / total * 1000) / 10;
      html += '<div class="rank-bar" data-type="' + c.name + '" style="cursor:pointer">' +
        '<div class="rk" style="color:' + c.color + '">' + UI.icon({ alt: 'edit', inter: 'link', sub: 'boxes', kit: 'dash', fit: 'scan' }[c.key], 12) + '</div>' +
        '<div style="width:70px;font-size:12px">' + c.name + '</div>' +
        '<div class="rb"><i style="width:' + Math.round(c.count / max * 100) + '%;background:linear-gradient(90deg,' + c.color + 'aa,' + c.color + ')"></i></div>' +
        '<div class="rv">' + c.count + ' 条 · ' + pct + '%</div></div>';
    });
    html += '<div style="height:130px;margin-top:10px">' + UI.sparkline(D.TRENDS.growth, 420, 110, '#a78bfa') + '</div>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">关系总量近 12 月增长趋势（' + D.TRENDS.growth[0] + ' → ' + D.TRENDS.growth[11] + '）</div></div>';

    /* 详情 */
    html += '<div class="card"><div class="card-title">' + UI.icon('filter', 14) + ' 「' + sel.name + '」明细 <span class="badge violet">' + sel.count + ' 条</span>' +
      '<span class="more" data-go="m03">查看全部</span></div><div style="max-height:300px;overflow-y:auto">';
    if (!selEntries.length) html += UI.empty('该类型暂无条目');
    selEntries.forEach(function (e) {
      var sb = e.status === '认证通过' ? 'green' : e.status === '待认证' ? 'amber' : 'red';
      html += '<div class="issue-row" data-go="m03" style="cursor:pointer">' +
        '<div style="flex:1;min-width:0"><div class="mono" style="font-size:11.5px">' + UI.esc(e.fromCode) + ' <span style="color:var(--text3)">↔</span> ' + UI.esc(e.toCode) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(e.source) + ' · ' + UI.relTime(e.time) + '</div></div>' +
        '<span class="badge ' + sb + '">' + e.status + '</span></div>';
    });
    html += '</div></div>';
    html += '</div>';

    /* 类型标签云 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('link', 14) + ' 类型速览</div><div style="display:flex;gap:10px;flex-wrap:wrap">';
    counts.forEach(function (c) {
      html += '<button class="filter-chip ' + (sel.name === c.name ? 'on' : '') + '" data-pick="' + c.name + '">' +
        '<span style="width:9px;height:9px;border-radius:2px;background:' + c.color + '"></span>' + c.name + ' ' + c.count + '</button>';
    });
    html += '</div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-type]').forEach(function (r) {
      r.addEventListener('click', function () { st.sel = r.getAttribute('data-type'); rerender(); });
    });
    root.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () { st.sel = b.getAttribute('data-pick'); rerender(); });
    });
    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelector('[data-sort]').addEventListener('click', function () {
      st.sort = st.sort === 'count' ? 'name' : 'count'; rerender();
    });

    function rerender() { window.REL_MODS.m06.render(document.getElementById('content')); }
  });
})();
