/* 成均AI · 产线工业助手 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { tab: 'trend', page: 1, size: 8 };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var pg = D.paginate(D.AUDITS, st.page, st.size);
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">使用趋势 · 效率提升 · 审计日志（20 条）· 系统设置</div></div>' +
      '<div class="page-actions"><button class="btn" data-export>' + UI.icon('copy', 14) + ' 导出审计</button></div></div>';

    html += '<div class="tabs"><div class="tab' + (st.tab === 'trend' ? ' on' : '') + '" data-t="trend">使用趋势</div>' +
      '<div class="tab' + (st.tab === 'audit' ? ' on' : '') + '" data-t="audit">审计日志</div>' +
      '<div class="tab' + (st.tab === 'settings' ? ' on' : '') + '" data-t="settings">系统设置</div></div>';

    if (st.tab === 'trend') {
      html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:12px">' +
        '<div class="kpi"><div class="k">月度处理量</div><div class="v num">' + D.TRENDS.usage[11] + '</div><div class="d"><span class="up">▲ 5.3%</span> 环比</div></div>' +
        '<div class="kpi"><div class="k">效率提升</div><div class="v">' + D.TRENDS.eff[11] + '%</div><div class="d">较人工节省工时</div></div>' +
        '<div class="kpi"><div class="k">问答命中率</div><div class="v">' + D.TRENDS.hit[11] + '%</div><div class="d">RAG 检索</div></div>' +
        '<div class="kpi"><div class="k">累计代码资产</div><div class="v num">' + D.TRENDS.gen[11] + '</div><div class="d">段 · 持续增长</div></div></div>';
      html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
      html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 处理量 / 效率趋势</div>' +
        '<div style="display:flex;gap:16px">' +
        '<div>' + UI.sparkline(D.TRENDS.usage, 300, 90, '#4ade80') + '<div class="sub" style="font-size:10.5px;margin-top:4px">处理量</div></div>' +
        '<div>' + UI.sparkline(D.TRENDS.eff, 300, 90, '#22d3ee') + '<div class="sub" style="font-size:10.5px;margin-top:4px">效率（%）</div></div></div></div>';
      html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 问答命中率 / 代码资产趋势</div>' +
        '<div style="display:flex;gap:16px">' +
        '<div>' + UI.sparkline(D.TRENDS.hit, 300, 90, '#f5b03c') + '<div class="sub" style="font-size:10.5px;margin-top:4px">命中率（%）</div></div>' +
        '<div>' + UI.sparkline(D.TRENDS.gen, 300, 90, '#c084fc') + '<div class="sub" style="font-size:10.5px;margin-top:4px">代码资产</div></div></div></div>';
      html += '</div>';
      html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 会话类型分布</div>' +
        '<div style="display:flex;gap:22px;flex-wrap:wrap">' + D.TYPE_DIST.map(function (d) {
          return '<div style="flex:1;min-width:120px"><div style="font-size:11px;color:var(--text3);margin-bottom:4px">' + UI.esc(d.t) + '</div><div class="rank-bar"><div class="rb"><i style="width:' + (d.v / 400 * 100) + '%"></i></div><div class="rv">' + d.v + '</div></div></div>';
        }).join('') + '</div></div>';
    } else if (st.tab === 'audit') {
      html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('eye', 14) + ' 审计日志 <span class="badge gray">' + pg.total + ' 条</span></div>' +
        '<div style="max-height:420px;overflow-y:auto">';
      pg.items.forEach(function (a) {
        html += '<div class="audit-row"><span class="at">' + UI.relTime(a.time) + '</span><span class="am">' + UI.esc(a.mod) + '</span>' +
          '<span class="aa">' + UI.esc(a.act) + ' <span class="mono sub" style="color:var(--accent)">' + UI.esc(a.obj) + '</span></span>' +
          '<span style="color:var(--text3)">' + UI.esc(a.who) + '</span></div>';
      });
      html += '</div>' + D.pagerBar(pg) + '</div>';
    } else {
      html += '<div class="card" style="margin-top:12px;max-width:640px"><div class="card-title">' + UI.icon('edit', 14) + ' 系统设置</div>' +
        '<div class="form-row"><div class="label">RAG 检索返回文档数</div><input class="input" value="5" id="st-topk"></div>' +
        '<div class="form-row"><div class="label">代码生成默认语言</div><select class="select" id="st-lang"><option>结构化文本(ST)</option><option>梯形图(LD)</option><option>Python</option></select></div>' +
        '<div class="form-row"><div class="label">诊断报告自动生成开关</div><select class="select" id="st-rep"><option>开启</option><option>关闭</option></select></div>' +
        '<div class="form-row" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="st-protect" checked style="accent-color:#4ade80"><span style="font-size:12.5px">启用敏感工艺保护（默认开启）</span></div>' +
        '<button class="btn primary" data-save style="margin-top:4px">' + UI.icon('check', 14) + ' 保存设置</button></div>';
    }

    root.innerHTML = html;

    root.querySelectorAll('[data-t]').forEach(function (t) { t.addEventListener('click', function () { st.tab = t.getAttribute('data-t'); renderSelf(); }); });
    root.querySelectorAll('[data-pg]').forEach(function (b) { b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); renderSelf(); }); });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'], D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj]; }));
      window.COP_LOG('洞察', '导出审计报告', '—');
      UI.toast('审计日志已导出');
    });
    var saveBtn = root.querySelector('[data-save]');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        window.COP_LOG('洞察', '保存系统设置', '—');
        UI.toast('系统设置已保存并热生效');
      });
    }

    function renderSelf() { window.COP_MODS.m12.render(document.getElementById('content')); }
  });
})();
