/* 成均AI · FDE 质量前置平台 — M08 0km 与市场投诉 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { fs: '全部' };
  var D8 = ['D1 成立小组', 'D2 问题描述', 'D3 临时措施', 'D4 根本原因', 'D5 永久措施', 'D6 措施验证', 'D7 预防再发', 'D8 总结关闭'];

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var list = st.fs === '全部' ? D.COMPLAINTS : D.COMPLAINTS.filter(function (c) { return c.status === st.fs || c.src === st.fs; });
    var html = '<div class="page-head"><div><div class="page-title">0km 与市场投诉<span class="tag">COMPLAINT &amp; 8D</span></div>' +
      '<div class="page-desc">0km / 市场投诉台账 · 8D 八步闭环 · 客户代表条款 · 全链追溯</div></div>' +
      '<div class="page-actions"><button class="btn" data-exp="1">' + UI.icon('down', 14) + ' 导出台账</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">0km 投诉率</div><div class="v">0.6 <small>ppm</small></div><div class="d">' + UI.sparkline(D.TRENDS.zero, 110, 26, '#34d399') + '</div></div>' +
      '<div class="kpi"><div class="k">市场投诉率</div><div class="v">2.1 <small>ppm</small></div><div class="d">' + UI.sparkline(D.TRENDS.market, 110, 26, '#f5b03c') + '</div></div>' +
      '<div class="kpi"><div class="k">处理中投诉</div><div class="v">' + D.COMPLAINTS.filter(function (c) { return c.status === '处理中'; }).length + '</div><div class="d">8D 平均推进至 D4</div></div>' +
      '<div class="kpi"><div class="k">累计退货金额</div><div class="v">¥' + UI.fmtNum(D.COMPLAINTS.reduce(function (s, c) { return s + c.amt; }, 0) / 1000) + 'k</div><div class="d">近 90 天</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.7fr 1fr;margin-top:12px">';
    /* 台账 */
    html += '<div class="card"><div class="card-title">' + UI.icon('car', 14) + ' 投诉台账' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '0km', '市场', '处理中', '已关闭'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<table class="tbl"><thead><tr><th>投诉号</th><th>来源</th><th>客户</th><th>产品</th><th>现象</th><th>8D 进度</th><th>状态</th><th>时限</th></tr></thead><tbody>';
    list.forEach(function (c) {
      html += '<tr data-cc="' + c.id + '"><td class="mono" style="color:#9fd8f5">' + UI.esc(c.id) + '</td>' +
        '<td><span class="badge ' + (c.src === '0km' ? 'red' : 'blue') + '">' + c.src + '</span></td>' +
        '<td class="sub">' + UI.esc(c.cust) + '</td><td>' + UI.esc(c.prod) + '</td><td class="sub">' + UI.esc(c.phen) + '</td>' +
        '<td><div style="display:flex;align-items:center;gap:7px"><div class="progress" style="flex:1;max-width:70px"><i style="width:' + c.d8 * 12.5 + '%"></i></div><span class="num" style="font-size:10.5px">D' + c.d8 + '</span></div></td>' +
        '<td>' + UI.statusBadge(c.status) + '</td>' +
        '<td class="sub num">' + UI.fmtDT(c.due).slice(5, 10) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    /* 客户代表条款 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 客户代表条款</div>' +
      '<div style="font-size:12px;color:var(--text2);line-height:1.8">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>驻厂客户代表：陈工（华东）、林工（华北）</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>近 30 天否决记录 2 条：<span class="more" data-veto="1" style="color:var(--accent)">查看</span></div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>上报记录 1 条：<span class="more" data-escal="1" style="color:var(--accent)">查看</span></div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--text3)">' + UI.icon('info', 14) + '</span>条款：客户代表对质量偏差拥有否决权与越级上报权，处理时限 48 小时</div></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('warn', 14) + ' 8D 超期提醒</div>' +
      '<div style="max-height:170px;overflow-y:auto">';
    D.COMPLAINTS.filter(function (c) { return c.status === '处理中'; }).slice(0, 4).forEach(function (c) {
      html += '<div class="issue-row" style="cursor:default"><span class="badge amber" style="flex:none">D' + c.d8 + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(c.id) + ' · ' + UI.esc(c.phen) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(c.prod) + ' · 剩余 ' + UI.relTime(c.due) + '</div></div></div>';
    });
    html += '</div></div></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.FDE_MODS.m08.render(document.getElementById('content')); });
    });
    root.querySelector('[data-exp]').addEventListener('click', function () {
      UI.exportCSV('投诉台账_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv',
        ['投诉号', '来源', '客户', '产品', '现象', '8D进度', '状态', '数量', '金额'],
        D.COMPLAINTS.map(function (c) { return [c.id, c.src, c.cust, c.prod, c.phen, 'D' + c.d8, c.status, c.qty, c.amt]; }));
      UI.toast('已导出 ' + D.COMPLAINTS.length + ' 条投诉');
    });
    root.querySelectorAll('tr[data-cc]').forEach(function (tr) {
      tr.addEventListener('click', function () { openComplaint(tr.getAttribute('data-cc')); });
    });
    root.querySelector('[data-veto]').addEventListener('click', function () {
      UI.modal('近 30 天否决记录', '<div class="tl-item"><span class="tld" style="border-color:var(--amber);background:rgba(245,176,60,.2)"></span><div><div style="font-size:12.5px">2026-12-02 · 陈工否决：CC-2026 临时措施未覆盖在途库存</div><div style="font-size:11px;color:var(--text3)">处置：追加在途批次拦截，24 小时内完成</div></div></div>' +
        '<div class="tl-item"><span class="tld" style="border-color:var(--amber);background:rgba(245,176,60,.2)"></span><div><div style="font-size:12.5px">2026-11-18 · 林工否决：CC-2021 根本原因分析证据不足</div><div style="font-size:11px;color:var(--text3)">处置：补充参数回放数据后重新提交 D4</div></div></div>',
        '<button class="btn" data-f="c">关闭</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    });
    root.querySelector('[data-escal]').addEventListener('click', function () {
      UI.modal('上报记录', '<div class="tl-item"><span class="tld" style="border-color:var(--red);background:rgba(248,113,113,.2)"></span><div><div style="font-size:12.5px">2026-11-20 · CC-2019 越级上报至质量总监</div><div style="font-size:11px;color:var(--text3)">事由：D3 临时措施超过 72 小时未执行，客户代表行使越级上报权</div></div></div>',
        '<button class="btn" data-f="c">关闭</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    });
  });

  function openComplaint(id) {
    var c = D.COMPLAINTS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var ev = D.EVENTS.filter(function (e) { return e.id === c.linkedEv; })[0];
    var body = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">' +
      '<span class="mono" style="color:#9fd8f5;font-weight:700">' + UI.esc(c.id) + '</span>' +
      '<span class="badge ' + (c.src === '0km' ? 'red' : 'blue') + '">' + c.src + '</span>' +
      UI.statusBadge(c.status) + '</div>' +
      '<div class="kv">' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(c.cust) + '</div>' +
      '<div class="kk">产品 / 批次</div><div class="kv-v mono">' + UI.esc(c.prod) + ' · ' + UI.esc(c.batch) + '</div>' +
      '<div class="kk">现象</div><div class="kv-v">' + UI.esc(c.phen) + '</div>' +
      '<div class="kk">数量 / 金额</div><div class="kv-v num">' + c.qty + ' 件 · ¥' + UI.fmtNum(c.amt) + '</div>' +
      '<div class="kk">负责人 / 时限</div><div class="kv-v">' + UI.esc(c.owner) + ' · ' + UI.fmtDT(c.due) + '</div></div>';

    body += '<div class="sec-title">8D 进度（点击推进）</div><div class="d8-steps">';
    D8.forEach(function (d, i) {
      var cls = i < c.d8 ? 'done' : i === c.d8 ? 'on' : 'todo';
      body += '<div class="d8-step ' + cls + '" data-d8="' + i + '"><div class="dn">' + (i + 1) + '</div><div class="dt">' + UI.esc(d.slice(3, 6)) + '</div></div>';
    });
    body += '</div><div id="d8-detail" style="font-size:12px;color:var(--text2);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:10px;line-height:1.8">' + d8Content(c, c.d8) + '</div>';

    body += '<div class="sec-title">全链追溯</div><div class="kv">' +
      '<div class="kk">关联缺陷事件</div><div class="kv-v mono">' + UI.esc(c.linkedEv) + (ev ? ' · ' + UI.esc(ev.type) : '') + '</div>' +
      '<div class="kk">关联根因</div><div class="kv-v mono">' + (D.ROOTS.filter(function (r) { return r.evId === c.linkedEv; })[0] ? D.ROOTS.filter(function (r) { return r.evId === c.linkedEv; })[0].id : '—') + '</div>' +
      '<div class="kk">关联措施</div><div class="kv-v">' + UI.esc(D.POKAYOKES[c.qty % D.POKAYOKES.length].name) + '</div></div>';

    var d = UI.drawer(c.id + ' · 投诉与 8D', body, '<button class="btn" data-f="c">关闭</button>', 560);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-d8]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(el.getAttribute('data-d8'), 10);
        if (i === c.d8) {
          if (i < 7) {
            c.d8++;
            if (i === 7) c.status = '已关闭';
            window.FDE_LOG('投诉', '8D 推进至 D' + (c.d8), c.id);
            UI.toast(c.id + ' 8D 已推进至 D' + c.d8 + (c.status === '已关闭' ? '，投诉闭环' : ''));
            UI.closeDrawer();
            window.FDE_MODS.m08.render(document.getElementById('content'));
          } else {
            UI.toast('已处于 D8，投诉已关闭');
          }
        } else {
          c.d8 = i;
          UI.toast('已定位到 ' + D8[i]);
          UI.closeDrawer();
          openComplaint(id);
        }
      });
    });
  }

  function d8Content(c, idx) {
    var texts = [
      '成立跨部门小组：FDE 主管牵头，工艺/设备/研发/质量参加',
      '问题描述：' + c.phen + '，涉及 ' + c.qty + ' 件，客户现场 0km 拦截',
      '临时措施：在途与库存批次全数隔离，48 小时内完成排查',
      '根本原因：设备定位精度漂移导致过程参数偏移（关联参数回放证据）',
      '永久措施：更换定位销、更新点检清单、升级 SPC 控制规则',
      '措施验证：连续 3 批次过程能力恢复 CPK ≥ 1.67',
      '预防再发：同步横向展开至同平台 2 条产线',
      '总结关闭：8D 报告归档，措施沉淀至知识库'
    ];
    return '<b style="color:var(--cyan)">' + D8[idx] + '</b> · ' + texts[idx] + (c.status === '已关闭' ? '（已完成）' : '（点击上方下一步推进）');
  }
})();
