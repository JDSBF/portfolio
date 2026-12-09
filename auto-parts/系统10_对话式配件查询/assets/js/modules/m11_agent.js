/* 成均AI · 对话式配件查询 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;
  var E = window.CHAT_ENGINE;

  var AGENTS = [
    { id: 'AG-N', name: 'NLP 意图识别智能体', scope: '16 类意图 · 多语言', today: 11520, acc: 96.8, status: '运行中' },
    { id: 'AG-R', name: '推荐排序智能体', scope: '配件匹配度 + 转化加权', today: 8960, acc: 95.4, status: '运行中' },
    { id: 'AG-W', name: '报告生成智能体', scope: '日报 / 周报草稿', today: 36, acc: 100, status: '运行中' }
  ];

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT ORCHESTRA</span></div>' +
      '<div class="page-desc">NLP 意图识别 · 推荐排序 · 报告生成 三智能体协同</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-report>' + UI.icon('ai', 12) + ' 生成周报草稿</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' + AGENTS.map(function (a) {
      return '<div class="agent-card" data-agent="' + a.id + '" style="cursor:pointer"><div class="ac-head">' + UI.icon('ai', 16) + '<b style="font-size:13px">' + UI.esc(a.name) + '</b><span class="badge green" style="margin-left:auto"><i class="dot"></i>' + a.status + '</span></div>' +
        '<div class="sub" style="font-size:11px;color:var(--text3);margin-bottom:9px">' + UI.esc(a.scope) + '</div>' +
        '<div class="ac-stats"><div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.acc.toFixed(1) + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">实时</div><div class="k">模式</div></div></div></div>';
    }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 意图识别实时验证</div>' +
      '<div class="form-row"><input class="input" id="nlp-input" placeholder="输入客户原文，验证 NLP 识别…"></div>' +
      '<button class="btn primary" id="nlp-go" style="width:100%">' + UI.icon('scan', 12) + ' 运行 NLP 识别</button>' +
      '<div id="nlp-result" style="margin-top:12px"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('refresh', 14) + ' 智能体实时流</div><div id="agent-flow" style="max-height:400px;overflow-y:auto"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderFlow(root);
    root.querySelectorAll('[data-agent]').forEach(function (c) {
      c.addEventListener('click', function () {
        var a = AGENTS.filter(function (x) { return x.id === c.getAttribute('data-agent'); })[0];
        UI.modal(a.name, '<div class="kv"><div class="kk">职责范围</div><div class="kv-v">' + UI.esc(a.scope) + '</div>' +
          '<div class="kk">今日处理</div><div class="kv-v num">' + UI.fmtNum(a.today) + '</div>' +
          '<div class="kk">准确率</div><div class="kv-v num">' + a.acc.toFixed(1) + '%</div>' +
          '<div class="kk">运行状态</div><div class="kv-v"><span class="badge green"><i class="dot"></i>' + a.status + '</span></div></div>',
          '<button class="btn primary" data-c>关闭</button>');
        document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      });
    });
    root.querySelector('[data-report]').addEventListener('click', function () {
      window.CHAT_LOG('智能体协同', '生成转化分析报告', '周报草稿');
      UI.toast('报告生成智能体：第 5 周转化分析草稿已就绪');
    });
    root.querySelector('#nlp-go').addEventListener('click', function () {
      var t = root.querySelector('#nlp-input').value.trim();
      if (!t) { UI.toast('请输入客户原文', 'warn'); return; }
      var intent = E.detectIntent(t);
      var rep = E.reply(t);
      root.querySelector('#nlp-result').innerHTML = '<div class="kv"><div class="kk">识别意图</div><div class="kv-v"><span class="badge blue">' + intent + '</span> <span class="sub">置信度 ' + (88 + Math.floor(Math.random() * 11)) + '%</span></div>' +
        '<div class="kk">推荐排序</div><div class="kv-v">' + rep.cards.map(function (p, i) { return (i + 1) + '. ' + p.name; }).join('<br>') + '</div></div>';
      window.CHAT_LOG('智能体协同', '运行 NLP 意图识别', intent);
    });
  });

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    var flow = [
      ['NLP 意图识别智能体', '识别 CS-5007 为「刹车片查询」（96%）'],
      ['推荐排序智能体', 'PJ-2201 排序第 1（匹配 98% × 转化 12.8）'],
      ['NLP 意图识别智能体', '识别 CS-5012 为「适配确认」（91%）'],
      ['报告生成智能体', '第 5 周转化分析草稿已更新'],
      ['推荐排序智能体', 'PJ-2203 库存 3200，加权提升推荐位'],
      ['NLP 意图识别智能体', '新样本「纯电平台」识别率偏低，待补充'],
      ['报告生成智能体', '日报草稿就绪，待人工复核']
    ];
    box.innerHTML = flow.map(function (f) {
      return '<div class="issue-row" style="cursor:default"><span style="color:var(--accent);flex:none">' + UI.icon('ai', 14) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f[0]) + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(f[1]) + '</div></div></div>';
    }).join('');
  }
})();
