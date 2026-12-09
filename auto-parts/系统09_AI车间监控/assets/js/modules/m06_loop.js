/* 成均AI · AI 车间监控 — M06 数据闭环看板 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__AIWS__;

  var st = { sel: null };

  function page(id, render) {
    window.AIWS_MODS = window.AIWS_MODS || {};
    window.AIWS_MODS[id] = { render: render };
  }

  var NODES = [
    { id: 'collect', label: '工位数据采集', sub: '30 工位 · 秒级' },
    { id: 'label', label: '样本标注', sub: '缺陷 + 误报复核' },
    { id: 'train', label: '模型训练', sub: '边缘推理引擎' },
    { id: 'deploy', label: '灰度部署', sub: '4 视觉工位' },
    { id: 'infer', label: '线上推理', sub: '实时检出' },
    { id: 'feedback', label: '反馈回流', sub: '误报 / 漏检回流' }
  ];

  page('m06', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据闭环看板<span class="tag">DATA LOOP</span></div>' +
      '<div class="page-desc">从工位数据到模型更新的完整闭环链路 · 点击节点查看详情</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">日均采集样本</div><div class="v">' + UI.fmtNum(42120) + '</div><div class="d">4 视觉工位合计</div></div>' +
      '<div class="kpi"><div class="k">已标注样本</div><div class="v">' + UI.fmtNum(8620) + '</div><div class="d">含误报复核</div></div>' +
      '<div class="kpi"><div class="k">模型迭代次数</div><div class="v">' + D.TUNINGS.length + '</div><div class="d">近 30 天调参</div></div>' +
      '<div class="kpi"><div class="k">闭环周期</div><div class="v">2.4 <small>天</small></div><div class="d">目标 3 天内</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 数据闭环链路图 <span class="sub" style="font-weight:400;color:var(--text3)">（点击节点下钻）</span></div>' +
      '<div style="background:radial-gradient(500px 260px at 50% 0%,rgba(147,197,253,.05),transparent 70%)"><svg id="loop-svg" viewBox="0 0 700 300"></svg></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('scan', 14) + ' 数据采集覆盖矩阵 <span class="sub" style="font-weight:400;color:var(--text3)">（质量点 × 工位 · 60 格）</span></div>' +
      '<div id="matrix-box"></div><div style="display:flex;gap:10px;margin-top:10px;font-size:10px;color:var(--text3)"><span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#60a5fa"></i> 全覆盖</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#f5b03c"></i> 抽检</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#33485c"></i> 未覆盖</span></div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawLoop(root);
    drawMatrix(root);
  });

  function drawLoop(root) {
    var svg = root.querySelector('#loop-svg');
    var pos = {
      collect: [90, 150], label: [235, 80], train: [400, 80], deploy: [540, 150], infer: [540, 230], feedback: [340, 250]
    };
    var order = ['collect', 'label', 'train', 'deploy', 'infer', 'feedback'];
    var g = '<defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9z" fill="#2b3d4f"/></marker></defs>';
    for (var i = 0; i < order.length; i++) {
      var a = pos[order[i]], b = pos[order[(i + 1) % order.length]];
      g += '<path class="loop-edge" d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '"/>';
    }
    order.forEach(function (n) {
      var p = pos[n];
      var node = NODES.filter(function (x) { return x.id === n; })[0];
      g += '<g class="loop-node' + (st.sel === n ? ' hl' : '') + '" data-node="' + n + '" transform="translate(' + (p[0] - 55) + ',' + (p[1] - 26) + ')">' +
        '<rect x="0" y="0" width="110" height="52"/>' +
        '<text x="55" y="21" text-anchor="middle">' + node.label + '</text>' +
        '<text x="55" y="38" text-anchor="middle" font-size="9" fill="#8fa0b0">' + node.sub + '</text></g>';
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-node]').forEach(function (el) {
      el.addEventListener('click', function () { openNode(el.getAttribute('data-node')); });
    });
  }

  function openNode(id) {
    var node = NODES.filter(function (n) { return n.id === id; })[0];
    var desc = {
      collect: '30 工位参数 + 4 视觉工位图像秒级采集，覆盖 6 类质量点，日均 4.2 万样本进入数据湖。',
      label: '缺陷样本自动标注 + 低置信度人工复核，误报样本回流用于负样本增强。',
      train: '边缘推理引擎按质量点训练，采用迁移学习，单类模型 10 分钟内完成一轮增量训练。',
      deploy: '灰度工位先发布，A/B 对比新旧版本，误报率与召回达标后转线上。',
      infer: '线上实时推理，检出缺陷即拦截，置信度与工位参数联动写入数据闭环。',
      feedback: '误报 / 漏检样本自动回流标注队列，触发下一轮模型更新。'
    };
    UI.modal(node.label, '<div style="font-size:13px;line-height:1.7">' + desc[id] + '</div>' +
      '<div class="sec-title">关联指标</div><div class="kv"><div class="kk">覆盖工位</div><div class="kv-v">' + (id === 'infer' || id === 'deploy' ? 'A04 / B04 / C04 / C08' : '全车间 30 工位') + '</div>' +
      '<div class="kk">当前状态</div><div class="kv-v"><span class="badge green"><i class="dot"></i>运行中</span></div></div>',
      '<button class="btn" data-jump>' + UI.icon('ai', 12) + ' 模型与调参</button><button class="btn primary" data-c>关闭</button>');
    document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-jump]').addEventListener('click', function () { UI.closeModal(); location.hash = '#/m10'; });
  }

  function drawMatrix(root) {
    var box = root.querySelector('#matrix-box');
    var m = D.MATRIX;
    var html = '<div style="display:grid;grid-template-columns:' + (14 + m.cols.length * 26) + 'px auto;gap:1px">';
    html += '<div style="font-size:10px;color:var(--text3);padding:2px">QP</div>';
    m.cols.forEach(function (c) {
      html += '<div style="font-size:9px;color:var(--text3);text-align:center;writing-mode:vertical-rl;padding:2px 0" title="' + c + '">' + c + '</div>';
    });
    m.data.forEach(function (row) {
      html += '<div style="font-size:10px;color:var(--text2);padding:2px">' + row.qp + '</div>';
      row.cells.forEach(function (cell) {
        html += '<div class="matrix-cell c' + cell.cov + '" data-qp="' + row.qp + '" data-st="' + cell.st + '" title="' + row.qp + ' × ' + cell.st + '">' + (cell.cov === 2 ? '△' : cell.cov === 1 ? '●' : '○') + '</div>';
      });
    });
    html += '</div>';
    box.innerHTML = html;
    box.querySelectorAll('[data-qp]').forEach(function (cell) {
      cell.addEventListener('click', function () {
        var cov = cell.getAttribute('class').indexOf('c0') >= 0 ? '未覆盖' : (cell.getAttribute('class').indexOf('c1') >= 0 ? '全覆盖' : '抽检');
        UI.toast(cell.getAttribute('data-qp') + ' × ' + cell.getAttribute('data-st') + ' · ' + cov);
      });
    });
  }
})();
