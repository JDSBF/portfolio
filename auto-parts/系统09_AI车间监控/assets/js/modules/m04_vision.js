/* 成均AI · AI 车间监控 — M04 AI 视觉工位 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;
  var E = window.AIWS_ENGINE;

  var st = { vs: 'ALL', page: 1, size: 15, mode: 'all' };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  function list() {
    var arr = D.VISION.filter(function (v) { return st.vs === 'ALL' || v.st === st.vs; });
    if (st.mode === 'def') arr = arr.filter(function (v) { return !v.ok; });
    if (st.mode === 'false') arr = arr.filter(function (v) { return v.falseReview; });
    return arr;
  }

  page('m04', function (root) {
    var defRate = (D.VISION.filter(function (v) { return !v.ok; }).length / D.VISION.length * 100).toFixed(1);
    var falseCount = D.VISION.filter(function (v) { return v.falseReview; }).length;
    var html = '<div class="page-head"><div><div class="page-title">AI 视觉工位<span class="tag">VISION STATION</span></div>' +
      '<div class="page-desc">4 个视觉工位 · 检出流实时滚动 · 检出率 / 误报复核</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-review-all>' + UI.icon('check', 12) + ' 批量复核完成</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">今日检出数</div><div class="v" id="k-vision">' + UI.fmtNum(E.live.visionCount) + '</div><div class="d">4 工位合计 · 实时</div></div>' +
      '<div class="kpi"><div class="k">检出率</div><div class="v">99.2%</div><div class="d">改造前 85%</div></div>' +
      '<div class="kpi"><div class="k">误报率</div><div class="v">0.4%</div><div class="d">目标 0.5% 以内</div></div>' +
      '<div class="kpi"><div class="k">待复核误报</div><div class="v">' + falseCount + '</div><div class="d">低置信度样本</div></div></div>';

    html += '<div class="toolbar" style="margin-top:12px">' +
      '<button class="filter-chip ' + (st.vs === 'ALL' ? 'on' : '') + '" data-vs="ALL">全部工位</button>' +
      D.VISION_STATIONS.map(function (v) { return '<button class="filter-chip ' + (st.vs === v.id ? 'on' : '') + '" data-vs="' + v.id + '">' + v.id + ' · ' + UI.esc(v.name.replace(/^ST-\d+ /, '')) + '</button>'; }).join('') +
      '<span style="width:1px;height:20px;background:var(--line);margin:0 4px"></span>' +
      ['all', 'def', 'false'].map(function (m) { return '<button class="filter-chip ' + (st.mode === m ? 'on' : '') + '" data-m="' + m + '">' + (m === 'all' ? '全部' : m === 'def' ? '仅缺陷' : '仅待复核') + '</button>'; }).join('') + '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('eye', 14) + ' 检出流 <span class="sub" style="font-weight:400;color:var(--text3)">（共 ' + list().length + ' 条 · 实时滚动）</span>' +
      '<span class="badge green" style="margin-left:auto"><i class="dot"></i>实时滚动中</span></div>' +
      '<div id="vision-list" style="max-height:430px;overflow-y:auto"></div>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + Math.max(1, Math.ceil(list().length / st.size)) + ' 页</span><div class="btns" id="vision-pager"></div></div></div>';

    root.innerHTML = html;
    renderList(root);

    root.querySelectorAll('[data-vs]').forEach(function (c) {
      c.addEventListener('click', function () { st.vs = c.getAttribute('data-vs'); st.page = 1; window.AIWS_MODS.m04.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-m]').forEach(function (c) {
      c.addEventListener('click', function () { st.mode = c.getAttribute('data-m'); st.page = 1; window.AIWS_MODS.m04.render(document.getElementById('content')); });
    });
    root.querySelector('[data-review-all]').addEventListener('click', function () {
      var n = D.VISION.filter(function (v) { return !v.ok && !v.falseReview; }).length;
      D.VISION.forEach(function (v) { if (!v.ok) v.falseReview = true; });
      window.AIWS_LOG('AI 视觉', '批量误报复核完成', n + ' 条');
      UI.toast('已批量复核 ' + n + ' 条误报样本');
      renderList(root);
    });

    E.on('vision', function () { renderList(root); refreshCount(root); });
  });

  function renderList(root) {
    var box = root.querySelector('#vision-list');
    var arr = list();
    var total = Math.max(1, Math.ceil(arr.length / st.size));
    if (st.page > total) st.page = total;
    var pageItems = arr.slice((st.page - 1) * st.size, st.page * st.size);
    box.innerHTML = pageItems.map(function (v) {
      var stName = v.st;
      var confCls = v.ok ? 'conf-badge' : 'conf-badge';
      return '<div class="vision-row" data-v="' + v.time + '"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none">' + UI.relTime(v.time) + '</span>' +
        '<div class="thumb' + (v.ok ? '' : ' def') + '">' + (v.ok ? 'OK' : 'NG') + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + (v.ok ? '合格' : UI.esc(v.item)) + ' <span class="sub" style="font-size:10.5px">· ' + stName + '</span></div>' +
        '<div style="font-size:10px;color:var(--text3)">置信度 ' + v.conf + '%' + (v.falseReview ? ' · 已复核误报' : '') + '</div></div>' +
        (v.ok ? '<span class="badge green"><i class="dot"></i>合格</span>' : (v.falseReview ? '<span class="badge gray"><i class="dot"></i>已复核</span>' : '<button class="btn sm" data-review="' + v.time + '">复核误报</button>')) +
        '</div>';
    }).join('');
    box.querySelectorAll('[data-review]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = +b.getAttribute('data-review');
        var v = D.VISION.filter(function (x) { return x.time === t; })[0];
        if (v) { v.falseReview = true; }
        window.AIWS_LOG('AI 视觉', '复核单条误报', v ? v.item : '');
        UI.toast('已标记误报并复核');
        renderList(root);
      });
    });
    /* 分页 */
    var pg = root.querySelector('#vision-pager');
    var html = '';
    for (var i = 1; i <= total; i++) {
      html += '<button class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    }
    pg.innerHTML = html;
    pg.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = +b.getAttribute('data-pg'); renderList(root); });
    });
  }

  function refreshCount(root) {
    var k = root.querySelector('#k-vision');
    if (k) k.textContent = UI.fmtNum(E.live.visionCount);
  }
})();
