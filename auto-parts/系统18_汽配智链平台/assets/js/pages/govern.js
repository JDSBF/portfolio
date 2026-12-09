/* ============================================================
   成均AI · 汽配智链平台 — 数据治理
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var st = { fs: '全部', fp: '全部' };

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('govern', '数据治理', '映射审计 · 异常单闭环 · 覆盖度监测，让每一码都有来源', function (root) {
    var list = D.ISSUES.filter(function (i) {
      var okS = st.fs === '全部' || i.status === st.fs;
      var okP = st.fp === '全部' || i.pri === st.fp;
      return okS && okP;
    });
    var open = D.ISSUES.filter(function (i) { return i.status === '待处理' || i.status === '处理中'; });
    var avgConf = Math.round(D.MASTER.reduce(function (s, m) { return s + m.confidence; }, 0) / D.MASTER.length * 10) / 10;
    var S = D.STATS;

    var html = '';
    html += '<div class="page-head"><div><div class="page-title">数据治理<span class="tag">GOVERNANCE</span></div>' +
      '<div class="page-desc">规则：无来源不映射 · 有冲突不入库 · 发布前必校验</div></div>' +
      '<div class="page-actions"><button class="btn" data-exp="1">' + UI.icon('down', 14) + ' 导出异常单</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">' + UI.icon('shield', 13) + ' 映射覆盖率</div><div class="v">' + S.mapCoverage + '%</div><div class="d">' + UI.sparkline(S.trend, 130, 28, '#22d3ee') + '</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('check', 13) + ' 主数据平均置信度</div><div class="v">' + avgConf + '%</div><div class="d">目标 ≥ 95% · ' + (avgConf >= 95 ? '已达标' : '差 ' + (95 - avgConf).toFixed(1) + ' 个百分点') + '</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('warn', 13) + ' 待处理异常单</div><div class="v" style="color:' + (open.length > 4 ? 'var(--amber)' : 'var(--green)') + '">' + open.length + '</div><div class="d">高优先级 ' + open.filter(function (i) { return i.pri === '高'; }).length + ' 张 · 平均闭环 ' + UI.fmtNum(19) + ' 小时</div></div>' +
      '</div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:12px">';
    /* 异常单 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 异常单队列</div>' +
      '<div class="toolbar">';
    ['全部', '待处理', '处理中', '已采纳', '已驳回'].forEach(function (f) {
      html += '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '">' + f + '</button>';
    });
    html += '<select class="select" style="width:110px" data-fp><option value="全部">全部优先级</option><option value="高"' + (st.fp === '高' ? ' selected' : '') + '>高</option><option value="中"' + (st.fp === '中' ? ' selected' : '') + '>中</option><option value="低"' + (st.fp === '低' ? ' selected' : '') + '>低</option></select>' +
      '</div><div style="max-height:480px;overflow-y:auto">';
    if (!list.length) html += UI.empty('该筛选条件下暂无异常单');
    list.forEach(function (i) {
      var priCls = i.pri === '高' ? 'red' : i.pri === '中' ? 'amber' : 'blue';
      html += '<div class="issue-row" data-iid="' + i.id + '">' +
        '<span class="badge ' + priCls + '" style="flex:none">' + i.pri + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(i.type) + ' · <span class="mono" style="color:#9fd8f5">' + UI.esc(i.item.split(' ')[0]) + '</span></div>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:2px">' + UI.esc(i.detail) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3);margin-top:3px">' + UI.esc(i.id) + ' · 来源：' + UI.esc(i.src) + ' · ' + UI.esc(i.by) + ' · ' + UI.relTime(i.time) + '</div></div>' +
        '<div style="flex:none">' + UI.statusBadge(i.status) + '</div></div>';
    });
    html += '</div></div>';

    /* 覆盖度 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 分类映射覆盖度</div>';
    S.catDist.forEach(function (c, idx) {
      var pct = Math.round(88 + ((c.k.length * 13) % 11));
      var col = pct >= 96 ? '#34d399' : pct >= 92 ? '#22d3ee' : '#f5b03c';
      html += '<div class="metric-row"><div class="mk">' + UI.esc(c.k) + '</div><div class="mbar"><i style="width:' + pct + '%;background:' + col + '"></i></div><div class="mv">' + pct + '%</div></div>';
    });
    html += '</div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 治理规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:9px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>OE 码映射必须挂来源佐证（ECN / EPC / 供应商证明）</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>冲突编码冻结入库，待 EPC 比对裁决</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>发布前自动校验：属性 / 图片 / 适配 / 编码唯一性</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>置信度 < 85% 的产品禁止进入售后目录</div>' +
      '</div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); render(root); });
    });
    root.querySelector('[data-fp]').addEventListener('change', function (e) { st.fp = e.target.value; render(root); });
    root.querySelector('[data-exp]').addEventListener('click', exportIssues);
    root.querySelectorAll('[data-iid]').forEach(function (row) {
      row.addEventListener('click', function () { openIssue(row.getAttribute('data-iid')); });
    });
  });

  function openIssue(id) {
    var i = D.ISSUES.filter(function (x) { return x.id === id; })[0];
    if (!i) return;
    var done = i.status === '已采纳' || i.status === '已驳回';
    var body = '<div class="kv">' +
      '<div class="kk">单号</div><div class="kv-v mono">' + UI.esc(i.id) + '</div>' +
      '<div class="kk">类型</div><div class="kv-v">' + UI.esc(i.type) + '</div>' +
      '<div class="kk">优先级</div><div class="kv-v"><span class="badge ' + (i.pri === '高' ? 'red' : i.pri === '中' ? 'amber' : 'blue') + '">' + i.pri + '</span></div>' +
      '<div class="kk">涉及物料</div><div class="kv-v mono">' + UI.esc(i.item) + '</div>' +
      '<div class="kk">当前状态</div><div class="kv-v">' + UI.statusBadge(i.status) + '</div>' +
      '<div class="kk">来源</div><div class="kv-v">' + UI.esc(i.src) + ' · ' + UI.esc(i.by) + ' · ' + UI.fmtDT(i.time) + '</div>' +
      '</div>' +
      '<div class="sec-title">问题描述</div><div style="font-size:12.5px;color:var(--text2);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:11px">' + UI.esc(i.detail) + '</div>';
    if (done) {
      body += '<div class="sec-title">处理结论</div><div style="font-size:12.5px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:11px;color:var(--text2)">' + UI.esc(i.result || '已归档') + '</div>';
    } else {
      body += '<div class="sec-title">处理意见</div><textarea class="input" rows="3" id="i-result" placeholder="记录处理结论，将同步至主数据审计日志"></textarea>';
    }
    var foot = '<button class="btn" data-f="close">关闭</button>';
    if (!done) {
      foot += '<button class="btn danger" data-f="reject">' + UI.icon('x', 14) + ' 驳回</button>' +
        '<button class="btn primary" data-f="accept">' + UI.icon('check', 14) + ' 采纳并更新主数据</button>';
    }
    var md = UI.modal('异常单 · ' + i.id, body, foot, 560);
    md.querySelector('[data-f="close"]').addEventListener('click', UI.closeModal);
    var acc = md.querySelector('[data-f="accept"]');
    var rej = md.querySelector('[data-f="reject"]');
    if (acc) acc.addEventListener('click', function () {
      var r = md.querySelector('#i-result').value.trim();
      if (!r) { UI.toast('请填写处理意见后归档', 'warn'); return; }
      i.status = '已采纳'; i.result = r;
      D.ACTIVITIES.unshift({ who: D.USER.name, act: '采纳异常单 ' + i.id + '（' + i.type + '），映射已更新并入审计日志', time: Date.now() });
      UI.closeModal();
      UI.toast(i.id + ' 已采纳，主数据同步完成');
      window.PAGES.govern.render(document.getElementById('content'));
      window.CJ.refreshBadges && window.CJ.refreshBadges();
    });
    if (rej) rej.addEventListener('click', function () {
      var r = md.querySelector('#i-result').value.trim();
      i.status = '已驳回'; i.result = r || '经复核与事实不符，驳回';
      D.ACTIVITIES.unshift({ who: D.USER.name, act: '驳回异常单 ' + i.id + '：' + (r || '经复核与事实不符'), time: Date.now() });
      UI.closeModal();
      UI.toast(i.id + ' 已驳回并归档');
      window.PAGES.govern.render(document.getElementById('content'));
      window.CJ.refreshBadges && window.CJ.refreshBadges();
    });
  }

  function exportIssues() {
    var rows = D.ISSUES.map(function (i) {
      return [i.id, i.type, i.item, i.pri, i.status, i.src, i.by, UI.fmtDT(i.time), i.detail, i.result || ''];
    });
    UI.exportCSV('数据治理异常单_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv',
      ['单号', '类型', '涉及物料', '优先级', '状态', '来源', '提交人', '时间', '描述', '结论'], rows);
    UI.toast('已导出 ' + rows.length + ' 张异常单');
  }
})();
