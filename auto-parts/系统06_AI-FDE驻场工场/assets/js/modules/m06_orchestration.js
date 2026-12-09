/* 成均AI · AI-FDE 驻场工场 — M06 智能体编排驻场 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  var NODES = [
    { id: 'AG-DETECT', name: '缺陷初判', x: 30, y: 90, st: '运行中' },
    { id: 'AG-DATA', name: '数据接入', x: 30, y: 210, st: '运行中' },
    { id: 'AG-ORCH', name: '编排调度', x: 210, y: 150, st: '运行中' },
    { id: 'AG-REVIEW', name: '作业审查', x: 400, y: 90, st: '运行中' },
    { id: 'AG-RISK', name: '风险提示', x: 400, y: 210, st: '运行中' },
    { id: 'AG-REPORT', name: '报告生成', x: 580, y: 150, st: '运行中' }
  ];
  var EDGES = [
    ['AG-DETECT', 'AG-ORCH'], ['AG-DATA', 'AG-ORCH'], ['AG-ORCH', 'AG-REVIEW'], ['AG-ORCH', 'AG-RISK'], ['AG-ORCH', 'AG-REPORT']
  ];

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体编排驻场<span class="tag">ORCHESTRATION</span></div>' +
      '<div class="page-desc">编排画布 · Agent 配置 · 运行记录</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.6fr 1fr">';
    html += '<div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 编排画布（点击节点查看配置）</div><div id="orch-canvas"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 运行记录</div><div id="run-log" style="max-height:340px;overflow-y:auto"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawCanvas(root);
    renderRuns(root);
  });

  function drawCanvas(root) {
    var box = root.querySelector('#orch-canvas');
    var svg = '<svg width="100%" height="320" viewBox="0 0 660 320">';
    EDGES.forEach(function (e) {
      var a = NODES.filter(function (n) { return n.id === e[0]; })[0];
      var b = NODES.filter(function (n) { return n.id === e[1]; })[0];
      svg += '<line class="orch-edge" x1="' + (a.x + 70) + '" y1="' + (a.y + 24) + '" x2="' + b.x + '" y2="' + (b.y + 24) + '"/>';
    });
    svg += '</svg>';
    box.innerHTML = svg;
    NODES.forEach(function (n) {
      var el = document.createElement('div');
      el.className = 'agent-node';
      el.style.left = n.x + 'px';
      el.style.top = n.y + 'px';
      el.setAttribute('data-node', n.id);
      el.innerHTML = '<div class="an-name">' + UI.esc(n.name) + '</div><div class="an-st">' + n.st + ' · 点击配置</div>';
      el.addEventListener('click', function () { nodeCfg(n); });
      box.appendChild(el);
    });
  }

  function nodeCfg(n) {
    var md = UI.modal('Agent 配置 · ' + n.name,
      '<div class="form-row"><div class="label">智能体名称</div><input class="input" id="cfg-name" value="' + UI.esc(n.name) + '"></div>' +
      '<div class="form-row c2"><div><div class="label">置信度阈值（%）</div><input class="input num" id="cfg-conf" value="' + (n.id === 'AG-DETECT' ? 90 : 85) + '"></div>' +
      '<div><div class="label">运行模式</div><select class="select" id="cfg-mode"><option>自动</option><option>人工复核</option></select></div></div>' +
      '<div class="form-row"><div class="label">接入通道</div><select class="select" id="cfg-ch"><option>产线数据总线</option><option>质量事件台</option><option>驻场作业台</option></select></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存并重启</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      window.WKS_LOG('智能体编排', '更新编排配置', n.id);
      D.AGENT_FLOW.unshift({ time: Date.now(), agent: n.name + '（编排）', task: '配置更新并重启', need: 0 });
      UI.closeModal();
      UI.toast(n.id + ' 配置已更新');
      window.WKS_MODS.m06.render(document.getElementById('content'));
    });
  }

  function renderRuns(root) {
    var box = root.querySelector('#run-log');
    box.innerHTML = D.AGENT_FLOW.slice(0, 9).map(function (f) {
      return '<div class="act-item"><span class="tm">' + UI.relTime(f.time) + '</span><div style="flex:1"><div style="font-size:12px">' + UI.esc(f.agent) + '</div><div class="sub">' + UI.esc(f.task) + '</div></div>' +
        (f.need ? '<span class="badge amber">待处理</span>' : '') + '</div>';
    }).join('');
  }
})();
