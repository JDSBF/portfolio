/* 成均AI · 星枢智能体平台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { tab: 'trend', page: 1, size: 8 };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var pg = D.paginate(D.AUDITS, st.page, st.size);
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">平台指标 · 趋势分析 · 审计日志（25 条）· 系统设置</div></div>' +
      '<div class="page-actions"><button class="btn" data-export>' + UI.icon('copy', 14) + ' 导出审计</button></div></div>';

    html += '<div class="tabs"><div class="tab' + (st.tab === 'trend' ? ' on' : '') + '" data-t="trend">平台趋势</div>' +
      '<div class="tab' + (st.tab === 'audit' ? ' on' : '') + '" data-t="audit">审计日志</div>' +
      '<div class="tab' + (st.tab === 'settings' ? ' on' : '') + '" data-t="settings">系统设置</div></div>';

    if (st.tab === 'trend') {
      html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">' +
        '<div class="kpi"><div class="k">智能体规模</div><div class="v">' + D.AGENTS.length + '</div><div class="d">自研 · 数据主权自主</div></div>' +
        '<div class="kpi"><div class="k">累计调用</div><div class="v num">' + UI.fmtNum(D.TRENDS.calls[11]) + '</div><div class="d">近12时段</div></div>' +
        '<div class="kpi"><div class="k">Token 消耗</div><div class="v num">' + D.TRENDS.tokens[11] + 'M</div><div class="d">趋势上行</div></div>' +
        '<div class="kpi"><div class="k">平台成本</div><div class="v">¥' + D.TRENDS.cost[11] + 'K</div><div class="d">本月累计</div></div></div>';
      html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
      html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 调用 / Token 趋势</div>' +
        '<div style="display:flex;gap:16px">' +
        '<div>' + UI.sparkline(D.TRENDS.calls, 300, 90, '#e879f9') + '<div class="sub" style="font-size:10.5px;margin-top:4px">调用量</div></div>' +
        '<div>' + UI.sparkline(D.TRENDS.tokens, 300, 90, '#c084fc') + '<div class="sub" style="font-size:10.5px;margin-top:4px">Token（M）</div></div></div></div>';
      html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 成功率 / 成本趋势</div>' +
        '<div style="display:flex;gap:16px">' +
        '<div>' + UI.sparkline(D.TRENDS.success, 300, 90, '#4ade80') + '<div class="sub" style="font-size:10.5px;margin-top:4px">成功率（%）</div></div>' +
        '<div>' + UI.sparkline(D.TRENDS.cost, 300, 90, '#f5b03c') + '<div class="sub" style="font-size:10.5px;margin-top:4px">成本（K）</div></div></div></div>';
      html += '</div>';
    } else if (st.tab === 'audit') {
      html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('eye', 14) + ' 平台审计日志 <span class="badge gray">' + pg.total + ' 条</span></div>' +
        '<div style="max-height:420px;overflow-y:auto">';
      pg.items.forEach(function (a) {
        html += '<div class="audit-row"><span class="at">' + UI.relTime(a.time) + '</span><span class="am">' + UI.esc(a.mod) + '</span>' +
          '<span class="aa">' + UI.esc(a.act) + ' <span class="mono sub" style="color:var(--accent)">' + UI.esc(a.obj) + '</span></span>' +
          '<span style="color:var(--text3)">' + UI.esc(a.who) + '</span></div>';
      });
      html += '</div>' + D.pagerBar(pg) + '</div>';
    } else {
      html += '<div class="card" style="margin-top:12px;max-width:640px"><div class="card-title">' + UI.icon('edit', 14) + ' 平台设置</div>' +
        '<div class="form-row"><div class="label">默认复核置信度阈值（%）</div><input class="input" value="90" id="st-th"></div>' +
        '<div class="form-row"><div class="label">调用失败自动降级开关</div><select class="select" id="st-fb"><option>开启</option><option>关闭</option></select></div>' +
        '<div class="form-row"><div class="label">路由日志保留时长（天）</div><input class="input" value="30" id="st-keep"></div>' +
        '<div class="form-row" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="st-sovereign" checked style="accent-color:#e879f9"><span style="font-size:12.5px">启用数据主权策略强制锁定</span></div>' +
        '<button class="btn primary" data-save style="margin-top:4px">' + UI.icon('check', 14) + ' 保存设置</button></div>';
    }

    root.innerHTML = html;

    root.querySelectorAll('[data-t]').forEach(function (t) { t.addEventListener('click', function () { st.tab = t.getAttribute('data-t'); renderSelf(); }); });
    root.querySelectorAll('[data-pg]').forEach(function (b) { b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); renderSelf(); }); });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'], D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj]; }));
      window.STAR_LOG('洞察', '导出审计报告', '—');
      UI.toast('审计日志已导出');
    });
    var saveBtn = root.querySelector('[data-save]');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        window.STAR_LOG('洞察', '保存平台设置', '阈值 ' + (document.getElementById('st-th').value || '90') + '%');
        UI.toast('平台设置已保存并热生效');
      });
    }

    function renderSelf() { window.STAR_MODS.m12.render(document.getElementById('content')); }
  });
})();
