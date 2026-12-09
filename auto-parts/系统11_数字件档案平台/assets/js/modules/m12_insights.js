/* 成均AI · 数字件档案平台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { trend: 'cloud', setting: { threshold: 70, sync: 5 } };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var cats = D.ARCHIVES.map(function (a) { return a.cat; }).filter(function (v, i, s) { return s.indexOf(v) === i; });
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">档案统计 · 趋势 · 审计 · 设置</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-exp">' + UI.icon('copy', 13) + ' 导出审计</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">档案总数</div><div class="v">' + D.ARCHIVES.length + '</div><div class="d">覆盖 ' + cats.length + ' 类别</div></div>' +
      '<div class="kpi"><div class="k">今日上云</div><div class="v" id="k-cloud">' + E.live.todayCloud + '</div><div class="d">趋势上升</div></div>' +
      '<div class="kpi"><div class="k">平均完整度</div><div class="v">' + Math.round(D.ARCHIVES.reduce(function (s, a) { return s + a.complete; }, 0) / D.ARCHIVES.length) + '<em>%</em></div><div class="d">治理持续提升</div></div>' +
      '<div class="kpi"><div class="k">同步成功率</div><div class="v">99.1<em>%</em></div><div class="d">近 30 日</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
    /* 趋势 */
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 趋势 <span class="more">近 12 月</span></div>' +
      '<div class="toolbar">' +
      '<button class="filter-chip ' + (st.trend === 'cloud' ? 'on' : '') + '" data-t="cloud">上云件数</button>' +
      '<button class="filter-chip ' + (st.trend === 'complete' ? 'on' : '') + '" data-t="complete">完整度</button>' +
      '<button class="filter-chip ' + (st.trend === 'sync' ? 'on' : '') + '" data-t="sync">同步成功率</button></div>' +
      '<div id="trend-box"></div></div>';
    /* 类别分布 */
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 档案类别分布</div>' +
      '<div id="cat-dist"></div></div>';
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计日志（20）</div>' +
      '<div id="audit-list" style="max-height:320px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 治理设置</div>' +
      '<div class="form-row"><label class="label">完整度治理阈值：<b style="color:var(--cyan)">' + st.setting.threshold + '%</b></label>' +
      '<input type="range" min="50" max="95" value="' + st.setting.threshold + '" id="set-th" style="width:100%"></div>' +
      '<div class="form-row"><label class="label">上云同步间隔：<b style="color:var(--cyan)">' + st.setting.sync + 's</b></label>' +
      '<input type="range" min="3" max="15" value="' + st.setting.sync + '" id="set-sync" style="width:100%"></div>' +
      '<button class="btn primary" id="btn-save">' + UI.icon('check', 13) + ' 保存设置</button></div>';
    html += '</div>';

    root.innerHTML = html;

    renderTrend(root);
    renderDist(root);
    renderAudit(root);

    root.querySelectorAll('[data-t]').forEach(function (el) {
      el.addEventListener('click', function () { st.trend = el.getAttribute('data-t'); renderTrend(root); });
    });
    root.querySelector('#btn-exp').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'], D.AUDITS.map(function (a) {
        return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj];
      }));
      UI.toast('审计日志已导出');
    });
    root.querySelector('#btn-save').addEventListener('click', function () {
      window.DPA_LOG('洞察', '更新治理设置', '阈值 ' + st.setting.threshold + '%');
      UI.toast('治理设置已保存');
    });
    root.querySelector('#set-th').addEventListener('input', function () {
      st.setting.threshold = +this.value;
      root.querySelector('#set-th').closest('.form-row').querySelector('b').textContent = this.value + '%';
    });
    root.querySelector('#set-sync').addEventListener('input', function () {
      st.setting.sync = +this.value;
      root.querySelector('#set-sync').closest('.form-row').querySelector('b').textContent = this.value + 's';
    });

    E.on('counts', function () { var k = root.querySelector('#k-cloud'); if (k) k.textContent = E.live.todayCloud; });
  });

  function renderTrend(root) {
    var box = root.querySelector('#trend-box');
    var data = D.TRENDS[st.trend];
    var label = { cloud: '上云件数', complete: '完整度 %', sync: '同步成功率 %' }[st.trend];
    var color = st.trend === 'cloud' ? '#cbd5e1' : '#94a3b8';
    box.innerHTML = '<div style="font-size:11px;color:var(--text3);margin-bottom:8px">' + label + ' · 近 12 月</div>' + UI.sparkline(data, 460, 90, color);
  }

  function renderDist(root) {
    var box = root.querySelector('#cat-dist');
    var cats = D.ARCHIVES.map(function (a) { return a.cat; }).filter(function (v, i, s) { return s.indexOf(v) === i; });
    var max = 0;
    var counts = cats.map(function (c) {
      var n = D.ARCHIVES.filter(function (a) { return a.cat === c; }).length;
      if (n > max) max = n;
      return { c: c, n: n };
    });
    box.innerHTML = counts.map(function (x) {
      return '<div class="metric-row"><div class="mk">' + UI.esc(x.c) + '</div>' +
        '<div class="mbar"><i style="width:' + (x.n / max * 100) + '%;background:linear-gradient(90deg,#64748b,#cbd5e1)"></i></div>' +
        '<div class="mv">' + x.n + ' 件</div></div>';
    }).join('');
  }

  function renderAudit(root) {
    var box = root.querySelector('#audit-list');
    box.innerHTML = D.AUDITS.map(function (a) {
      return '<div class="audit-row" data-obj="' + UI.esc(a.obj) + '" style="cursor:pointer"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span>' +
        '<span class="am">' + UI.esc(a.mod) + '</span><span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:var(--cyan)">' + UI.esc(a.obj) + '</span></span>' +
        '<span style="color:var(--text3);font-size:11px">' + UI.esc(a.who) + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-obj]').forEach(function (el) {
      el.addEventListener('click', function () {
        var obj = el.getAttribute('data-obj');
        if (obj.indexOf('DA-') === 0) window.DPA_OPEN_ARCH(obj);
        else UI.toast('审计对象：' + obj);
      });
    });
  }
})();
