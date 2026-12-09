/* 成均AI · 对话式配件查询 — M08 转化分析 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { metric: 'conv', word: null };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  page('m08', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">转化分析<span class="tag">CONVERSION</span></div>' +
      '<div class="page-desc">转化漏斗 · 会话时长趋势 · 热门词 · 点击词条下钻会话</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-export>' + UI.icon('upload', 12) + ' 导出转化报告</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">整体转化率</div><div class="v">' + (D.FUNNEL[5].v / D.FUNNEL[0].v * 100).toFixed(1) + '%</div><div class="d">进入会话 → 成交</div></div>' +
      '<div class="kpi"><div class="k">推荐命中率</div><div class="v">96.1%</div><div class="d">推荐配件被采纳</div></div>' +
      '<div class="kpi"><div class="k">平均会话时长</div><div class="v">112 <small>s</small></div><div class="d">目标 90s 内</div></div>' +
      '<div class="kpi"><div class="k">询价转化率</div><div class="v">' + (D.FUNNEL[4].v / D.FUNNEL[3].v * 100).toFixed(0) + '%</div><div class="d">点击询价 → 提交</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div><div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 转化漏斗 <span class="sub" style="font-weight:400;color:var(--text3)">（点击阶段）</span></div><div class="funnel">' +
      D.FUNNEL.map(function (f, i) {
        var pct = f.v / D.FUNNEL[0].v * 100;
        var drop = i > 0 ? '（- ' + Math.round((1 - f.v / D.FUNNEL[i - 1].v) * 100) + '%）' : '';
        return '<div class="funnel-row" data-stage="' + f.stage + '" style="cursor:pointer"><div class="fl">' + f.stage + '</div><div class="fb"><i style="width:' + pct + '%"></i><span>' + UI.fmtNum(f.v) + '</span></div><div class="fv">' + drop + '</div></div>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 趋势 <span class="sub" style="font-weight:400;color:var(--text3)">（点击指标切换）</span></div>' +
      '<div class="toolbar" style="margin-bottom:8px">' +
      [['conv', '转化率(%)'], ['hit', '推荐命中率(%)'], ['dur', '会话时长(s)']].map(function (m) { return '<button class="filter-chip ' + (st.metric === m[0] ? 'on' : '') + '" data-metric="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<svg id="conv-svg" width="100%" height="180" viewBox="0 0 480 180"></svg></div></div>';
    html += '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('search', 14) + ' 热门词 <span class="sub" style="font-weight:400;color:var(--text3)">（点击词条查看相关会话）</span></div>' +
      '<div id="word-box"></div><div id="word-sessions" style="margin-top:10px"></div></div>';

    root.innerHTML = html;
    renderWords(root);
    drawTrend(root);
    root.querySelectorAll('[data-metric]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-metric'); window.CHAT_MODS.m08.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-stage]').forEach(function (r) {
      r.addEventListener('click', function () {
        UI.toast('阶段：' + r.getAttribute('data-stage') + ' · 已跳转会话记录');
        location.hash = '#/m05';
      });
    });
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('转化分析.csv', ['阶段', '数量'], D.FUNNEL.map(function (f) { return [f.stage, f.v]; }));
      UI.toast('转化报告已导出');
    });
  });

  function drawTrend(root) {
    var svg = root.querySelector('#conv-svg');
    var vals = D.TRENDS[st.metric];
    var W = 480, H = 180, pad = 26;
    var max = Math.max.apply(null, vals) * 1.1, min = Math.min.apply(null, vals) * 0.85;
    var pts = vals.map(function (v, i) { return (pad + (W - pad * 2) * i / (vals.length - 1)) + ',' + (H - pad - (H - pad * 2) * (v - min) / (max - min)); });
    var g = '<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".26"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></linearGradient></defs>';
    g += '<polygon points="' + pad + ',' + (H - pad) + ' ' + pts.join(' ') + ' ' + (W - pad) + ',' + (H - pad) + '" fill="url(#cg)"/>';
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#2dd4bf" stroke-width="2"/>';
    svg.innerHTML = g;
  }

  function renderWords(root) {
    var box = root.querySelector('#word-box');
    var max = D.HOT_WORDS[0].v;
    box.innerHTML = D.HOT_WORDS.map(function (w) {
      var size = 11 + Math.round(w.v / max * 6);
      return '<span class="word-chip" data-word="' + w.w + '" style="font-size:' + size + 'px">' + UI.esc(w.w) + ' <span class="num" style="color:var(--text3);font-size:10px">' + w.v + '</span></span>';
    }).join('');
    box.querySelectorAll('[data-word]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.word = c.getAttribute('data-word');
        renderWordSessions(root);
      });
    });
  }

  function renderWordSessions(root) {
    var box = root.querySelector('#word-sessions');
    if (!st.word) { box.innerHTML = ''; return; }
    var arr = D.SESSIONS.filter(function (s) { return (s.intent + s.partName + s.customer).indexOf(st.word.replace(/[吗的多少]/g, '')) >= 0; }).slice(0, 5);
    box.innerHTML = '<div class="sec-title">包含「' + UI.esc(st.word) + '」的会话（' + arr.length + ' 条示例）</div>' +
      arr.map(function (s) {
        return '<div class="issue-row" data-go="m05" style="cursor:pointer"><span class="mono" style="color:var(--accent)">' + s.id + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(s.customer) + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(s.intent) + ' · ' + UI.relTime(s.time) + '</div></div>' +
          '<span class="badge ' + (s.status === '已成交' ? 'green' : 'blue') + '">' + s.status + '</span></div>';
      }).join('');
    box.querySelectorAll('[data-go]').forEach(function (c) {
      c.addEventListener('click', function () { location.hash = '#/' + c.getAttribute('data-go'); });
    });
  }
})();
