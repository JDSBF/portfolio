/* 成均AI · 大模型底座接入中心 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;
  var E = window.LLM_ENGINE;

  var AGENTS = [
    { id: 'AG-R', name: '路由优化智能体', scope: '6 底座 · 10 场景', today: 128, status: '运行中', conf: 94 },
    { id: 'AG-A', name: '异常检测智能体', scope: '延迟 / 成功率 / 成本', today: 46, status: '运行中', conf: 91 },
    { id: 'AG-W', name: '报告生成智能体', scope: '成本 / 性能 / 审计', today: 8, status: '运行中', conf: 98 }
  ];

  var st = { filter: 'ALL' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var nSug = D.SUGGESTS.filter(function (s) { return s.status === '待采纳'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENTS</span></div>' +
      '<div class="page-desc">路由优化建议 · 异常检测 · 报告生成</div></div>' +
      '<div class="page-actions"><button class="btn primary" id="ag-report">' + UI.icon('ai', 13) + ' 生成周报</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">' +
      AGENTS.map(function (ag) {
        return '<div class="agent-card"><div class="ac-head"><div class="bc-ico">' + UI.icon('bot', 16) + '</div>' +
          '<div style="flex:1"><div style="font-size:13px;font-weight:600">' + UI.esc(ag.name) + '</div>' +
          '<div class="sub">' + UI.esc(ag.scope) + '</div></div>' +
          '<span class="badge green"><i class="dot"></i>' + ag.status + '</span></div>' +
          '<div class="ac-stats"><div><div class="v">' + ag.today + '</div><div class="k">今日任务</div></div>' +
          '<div><div class="v">' + ag.conf + '%</div><div class="k">置信度</div></div>' +
          '<div><div class="v">' + UI.esc(ag.id) + '</div><div class="k">编号</div></div></div></div>';
      }).join('') + '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('ai', 14) + ' 协同建议（' + D.SUGGESTS.length + ' 条，' + nSug + ' 条待采纳）' +
      ['ALL', '路由优化', '异常检测', '成本优化', '配额调度'].map(function (f) {
        return '<span class="filter-chip ' + (st.filter === f ? 'on' : '') + '" style="margin-left:5px" data-f="' + f + '">' + (f === 'ALL' ? '全部' : f) + '</span>';
      }).join('') + '</div><div id="sug-list"></div></div>';

    root.innerHTML = html;
    renderSug(root);
    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); renderSug(root); });
    });
    root.querySelector('#ag-report').addEventListener('click', function () {
      window.LLM_LOG('智能体协同', '生成周报', '—');
      D.NOTIFS.unshift({ t: '智能体', msg: '报告生成智能体：本周路由与成本周报已生成', time: Date.now() });
      UI.toast('周报已生成，可在「数据与洞察」查看');
    });
  });

  function renderSug(root) {
    var box = root.querySelector('#sug-list');
    if (!box) return;
    var arr = D.SUGGESTS.filter(function (s) { return st.filter === 'ALL' || s.type === st.filter; });
    box.innerHTML = arr.map(function (s) {
      var typeCls = s.type === '路由优化' ? 'blue' : s.type === '异常检测' ? 'red' : s.type === '成本优化' ? 'green' : 'amber';
      return '<div class="sim-row">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(s.title) + '</div>' +
        '<div class="sub" style="margin-top:2px">' + UI.esc(s.detail) + '</div>' +
        '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' +
        '<span class="badge ' + typeCls + '">' + UI.esc(s.type) + '</span>' +
        '<span class="badge gray">' + UI.esc(s.base) + ' × ' + UI.esc(s.scene) + '</span>' +
        '<span class="badge ' + (s.status === '待采纳' ? 'amber' : s.status === '已采纳' ? 'green' : 'gray') + '">' + s.status + '</span></div></div>' +
        (s.status === '待采纳'
          ? '<button class="btn sm primary" data-sg="' + s.id + '" data-a="adopt">采纳</button><button class="btn sm" data-sg="' + s.id + '" data-a="ignore">忽略</button>'
          : '<span class="sub">已处置</span>') + '</div>';
    }).join('');
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () {
        var s = D.SUGGESTS.filter(function (x) { return x.id === el.getAttribute('data-sg'); })[0];
        var act = el.getAttribute('data-a');
        if (act === 'adopt') {
          s.status = '已采纳';
          D.ROUTING_RULES = D.ROUTING_RULES || [];
          D.ROUTING_RULES.push({
            id: 'RULE-0' + (7 + D.ROUTING_RULES.length), name: s.title.slice(0, 12),
            desc: s.detail.slice(0, 20), target: '智能体建议', on: true, hits: 0
          });
          window.LLM_LOG('智能体协同', '采纳智能体建议', s.id);
          D.NOTIFS.unshift({ t: '智能体', msg: '已采纳建议，路由规则 ' + s.title.slice(0, 12) + ' 已生效', time: Date.now() });
          UI.toast('建议已采纳并写入路由策略');
        } else {
          s.status = '已忽略';
          window.LLM_LOG('智能体协同', '忽略智能体建议', s.id);
          UI.toast('建议已忽略');
        }
        renderSug(root);
        window.LLM_REFRESH_BADGES();
      });
    });
  }
})();
