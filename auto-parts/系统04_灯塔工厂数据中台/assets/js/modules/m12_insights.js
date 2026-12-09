/* 成均AI · 灯塔工厂数据中台 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var st = { auditMod: '全部', stat: '级别', settings: { alarmSla: 5, stormThr: 3, lostThr: 0.5 } };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 / 告警统计 / 审计日志 / 设置</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-csv>导出审计日志</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1fr">' +
      '<div class="card"><div class="card-title">' + UI.icon('bell', 14) + ' 告警统计' +
      '<span class="spacer" style="flex:1"></span>' +
      '<button class="filter-chip ' + (st.stat === '级别' ? 'on' : '') + '" data-stat="级别">按级别</button>' +
      '<button class="filter-chip ' + (st.stat === '状态' ? 'on' : '') + '" data-stat="状态">按状态</button></div>' +
      '<div id="alarm-stat"></div></div>' +
      '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 数据完整率趋势</div>' +
      '<div style="background:#060d15;border:1px solid var(--line2);border-radius:9px;padding:10px">' + UI.sparkline(D.DQ.trend, 460, 80, '#38bdf8') + '</div>' +
      '<div class="sec-title">设置（保存后联动）</div>' +
      '<div class="form-row c3"><div><label class="label">告警 SLA(分钟)</label><input class="input" id="set-sla" type="number" value="' + st.settings.alarmSla + '"></div>' +
      '<div><label class="label">风暴阈值(条)</label><input class="input" id="set-storm" type="number" value="' + st.settings.stormThr + '"></div>' +
      '<div><label class="label">丢包阈值(%)</label><input class="input" id="set-lost" type="number" value="' + st.settings.lostThr + '"></div></div>' +
      '<button class="btn primary sm" id="btn-save-set">保存设置</button></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 操作审计日志 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（' + D.AUDITS.length + ' 条）</span>' +
      '<span class="spacer" style="flex:1"></span><select class="select" id="audit-mod" style="width:130px"><option>全部</option></select></div>' +
      '<div id="audit-list" style="max-height:320px;overflow-y:auto"></div></div>';

    root.innerHTML = html;

    var mods = ['全部'];
    D.AUDITS.forEach(function (a) { if (mods.indexOf(a.mod) < 0) mods.push(a.mod); });
    var sel = root.querySelector('#audit-mod');
    sel.innerHTML = mods.map(function (m) { return '<option' + (st.auditMod === m ? ' selected' : '') + '>' + m + '</option>'; }).join('');
    sel.addEventListener('change', function () { st.auditMod = sel.value; renderAudit(root); });

    root.querySelectorAll('[data-stat]').forEach(function (c) {
      c.addEventListener('click', function () { st.stat = c.getAttribute('data-stat'); renderStat(root); });
    });
    root.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '模块', '动作', '对象'],
        D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.mod, a.act, a.obj]; }));
      UI.toast('审计日志已导出');
    });
    root.querySelector('#btn-save-set').addEventListener('click', function () {
      st.settings.alarmSla = +root.querySelector('#set-sla').value;
      st.settings.stormThr = +root.querySelector('#set-storm').value;
      st.settings.lostThr = +root.querySelector('#set-lost').value;
      window.LTH_LOG('洞察', '更新告警与数据阈值', 'SETTINGS');
      UI.toast('阈值设置已保存');
    });

    renderStat(root);
    renderAudit(root);
  });

  function renderStat(root) {
    var box = root.querySelector('#alarm-stat');
    var map = {};
    D.ALARMS.forEach(function (a) {
      var k = st.stat === '级别' ? a.level : a.status;
      map[k] = (map[k] || 0) + 1;
    });
    var total = D.ALARMS.length;
    var keys = st.stat === '级别' ? ['严重', '一般', '提示'] : ['新告警', '响应中', '处置中', '已闭环'];
    var colors = { '严重': '#f87171', '一般': '#f5b03c', '提示': '#38bdf8', '新告警': '#f87171', '响应中': '#f5b03c', '处置中': '#38bdf8', '已闭环': '#34d399' };
    box.innerHTML = keys.map(function (k) {
      var v = map[k] || 0;
      return '<div class="metric-row"><span class="mk">' + k + '</span>' +
        '<span class="mbar"><i style="width:' + (v / total * 100) + '%;background:' + colors[k] + '"></i></span>' +
        '<span class="mv">' + v + ' 条</span></div>';
    }).join('') + '<div class="sub" style="font-size:10.5px;color:var(--text3);margin-top:8px">共 ' + total + ' 条告警记录</div>';
  }

  function renderAudit(root) {
    var box = root.querySelector('#audit-list');
    var list = D.AUDITS.filter(function (a) { return st.auditMod === '全部' || a.mod === st.auditMod; });
    box.innerHTML = list.map(function (a) {
      return '<div class="audit-row"><span class="at">' + UI.fmtDT(a.time).slice(5) + '</span>' +
        '<span class="am">' + UI.esc(a.who) + '</span><span class="am">' + UI.esc(a.mod) + '</span>' +
        '<span class="aa">' + UI.esc(a.act) + (a.obj ? ' <span class="mono" style="color:var(--text3)">' + UI.esc(a.obj) + '</span>' : '') + '</span></div>';
    }).join('');
  }
})();
