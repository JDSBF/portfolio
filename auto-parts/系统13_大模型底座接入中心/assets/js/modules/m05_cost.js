/* 成均AI · 大模型底座接入中心 — M05 成本中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;
  var E = window.LLM_ENGINE;

  var st = { period: '周', sel: null };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m05', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">成本中心<span class="tag">COST</span></div>' +
      '<div class="page-desc">消耗曲线 · 成本分摊 · 预算进度</div></div>' +
      '<div class="page-actions">' +
      ['周', '月'].map(function (p) {
        return '<button class="filter-chip ' + (st.period === p ? 'on' : '') + '" data-p="' + p + '">近 12 ' + p + '</button>';
      }).join('') +
      '<button class="btn" id="c-export">' + UI.icon('copy', 13) + ' 导出成本报告</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">本月消耗</div><div class="v live-num" id="c-cur">' + E.live.todayCost.toFixed(1) + ' <small>万元</small></div><div class="d">今日实时累计</div></div>' +
      '<div class="kpi"><div class="k">年度预算已用</div><div class="v">' + D.BUDGET.used + ' <small>万元</small></div><div class="d">总额 ' + D.BUDGET.year + ' 万元</div></div>' +
      '<div class="kpi"><div class="k">预算进度</div><div class="v">' + D.BUDGET.progress + '%</div><div class="d">Q' + D.BUDGET.q + ' 季度</div></div>' +
      '<div class="kpi"><div class="k">预估年化</div><div class="v">' + Math.round(D.BUDGET.used / D.BUDGET.q * 4) + ' <small>万元</small></div><div class="d">按已过季度线性外推</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 消耗曲线（近 12 ' + st.period + '）<span class="sub" style="color:var(--text3);font-weight:400">（点击节点查看明细）</span></div>' +
      '<div id="cost-chart"><svg id="cost-svg" width="100%" height="240" viewBox="0 0 560 240"></svg></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('filter', 14) + ' 成本分摊（按部门）</div><div id="share-list"></div></div>';
    html += '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('cal', 14) + ' 预算执行进度' +
      '<span class="more" id="b-edit">调整预算</span></div>' +
      '<div class="progress" style="height:12px"><i style="width:' + D.BUDGET.progress + '%"></i></div>' +
      '<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--text3)"><span>0</span><span>' + D.BUDGET.used + ' / ' + D.BUDGET.year + ' 万元（' + D.BUDGET.progress + '%）</span><span>' + D.BUDGET.year + '</span></div></div>';

    root.innerHTML = html;
    drawChart(root);
    renderShare(root);

    root.querySelectorAll('[data-p]').forEach(function (c) {
      c.addEventListener('click', function () { st.period = c.getAttribute('data-p'); drawChart(root); });
    });
    root.querySelector('#c-export').addEventListener('click', function () {
      UI.exportCSV('成本报告.csv', ['部门', '消耗成本(万元)', '占比%'], D.COST_SHARE.map(function (c) { return [c.name, c.cost, c.pct]; }));
      window.LLM_LOG('成本中心', '导出成本报告', '—');
      UI.toast('成本报告已导出');
    });
    root.querySelector('#b-edit').addEventListener('click', function () { editBudget(root); });
    E.on('consume', function () {
      var el = root.querySelector('#c-cur');
      if (el) { el.textContent = E.live.todayCost.toFixed(1) + ' 万元'; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    });
  });

  function data() {
    return st.period === '周' ? D.COST_CURVE : D.TRENDS.cost.map(function (v) { return v * 4; });
  }

  function drawChart(root) {
    var svg = root.querySelector('#cost-svg');
    if (!svg) return;
    var vals = data();
    var W = 560, H = 240, padL = 46, padB = 26, padT = 16, padR = 16;
    var max = Math.max.apply(null, vals) * 1.15;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    function px(i) { return padL + innerW * i / (vals.length - 1); }
    function py(v) { return padT + innerH * (1 - v / max); }
    var g = '';
    for (var i = 0; i < vals.length; i += 2) {
      g += '<text x="' + px(i) + '" y="' + (H - 8) + '" font-size="9" fill="#5f7284" text-anchor="middle">' + (vals.length - i) + '</text>';
    }
    for (var j = 0; j <= 4; j++) {
      var vv = max * j / 4;
      g += '<line x1="' + padL + '" y1="' + py(vv) + '" x2="' + (W - padR) + '" y2="' + py(vv) + '" stroke="#172a45" stroke-width="1"/>';
      g += '<text x="' + (padL - 6) + '" y="' + (py(vv) + 3) + '" font-size="9" fill="#5f7284" text-anchor="end">' + Math.round(vv) + '</text>';
    }
    var pts = vals.map(function (v, i) { return px(i) + ',' + py(v); });
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#60a5fa" stroke-width="2"/>';
    var areaPts = pts.join(' ') + ' ' + px(vals.length - 1) + ',' + (H - padB) + ' ' + px(0) + ',' + (H - padB);
    g += '<polygon points="' + areaPts + '" fill="rgba(96,165,250,.08)"/>';
    vals.forEach(function (v, i) {
      g += '<circle class="cost-pt" data-i="' + i + '" cx="' + px(i) + '" cy="' + py(v) + '" r="4" fill="#0b1526" stroke="#60a5fa" stroke-width="1.6" style="cursor:pointer"/>';
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-i]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.getAttribute('data-i');
        UI.toast('第 ' + (vals.length - i) + ' ' + st.period + '：' + vals[i] + ' 万元', 'info');
      });
    });
  }

  function renderShare(root) {
    var box = root.querySelector('#share-list');
    if (!box) return;
    var total = D.COST_SHARE.reduce(function (a, c) { return a + c.cost; }, 0);
    box.innerHTML = D.COST_SHARE.map(function (c) {
      return '<div class="quota-bar" style="cursor:pointer" data-dept="' + c.dept + '">' +
        '<span class="qk">' + UI.esc(c.name) + '</span>' +
        '<span class="qb"><i style="width:' + c.pct + '%"></i></span>' +
        '<span class="qv">' + c.cost + ' 万元 · ' + c.pct + '%</span></div>';
    }).join('');
    box.querySelectorAll('[data-dept]').forEach(function (el) {
      el.addEventListener('click', function () {
        var c = D.COST_SHARE.filter(function (x) { return x.dept === el.getAttribute('data-dept'); })[0];
        deptDetail(c);
      });
    });
  }

  function deptDetail(c) {
    var d = D.DEPARTMENTS.filter(function (x) { return x.id === c.dept; })[0];
    var body = '<div class="kv"><div class="kk">部门</div><div class="kv-v">' + UI.esc(c.name) + '（' + UI.esc(c.dept) + '）</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(d.head) + '</div>' +
      '<div class="kk">本月成本</div><div class="kv-v num">' + c.cost + ' 万元（' + c.pct + '%）</div>' +
      '<div class="kk">Token 消耗</div><div class="kv-v num">' + UI.fmtNum(d.used) + '</div>' +
      '<div class="kk">月度配额</div><div class="kv-v num">' + UI.fmtNum(d.quota) + '</div></div>';
    UI.drawer(c.name + ' · 成本明细', body, '<button class="btn" data-f="c">关闭</button>', 460).querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function editBudget(root) {
    var body = '<div class="form-row"><label class="label">年度预算（万元）</label><input class="input" id="b-year" type="number" value="' + D.BUDGET.year + '"></div>' +
      '<div class="form-row"><label class="label">已用（万元）</label><input class="input" id="b-used" type="number" value="' + D.BUDGET.used + '"></div>';
    var m = UI.modal('调整年度预算', body, '<button class="btn" data-a="c">取消</button><button class="btn primary" data-a="s">保存</button>', 440);
    m.querySelector('[data-a="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-a="s"]').addEventListener('click', function () {
      D.BUDGET.year = +m.querySelector('#b-year').value || D.BUDGET.year;
      D.BUDGET.used = +m.querySelector('#b-used').value || D.BUDGET.used;
      D.BUDGET.progress = Math.round(D.BUDGET.used / D.BUDGET.year * 100);
      window.LLM_LOG('成本中心', '调整年度预算', '—');
      UI.toast('预算已更新');
      UI.closeModal();
      window.LLM_MODS.m05.render(document.getElementById('content'));
    });
  }
})();
