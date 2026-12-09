/* 成均AI · 对话式配件查询 — M12 数据与洞察 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  var st = { tab: 'trend', metric: 'conv', page: 1, size: 10 };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  page('m12', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据与洞察<span class="tag">INSIGHTS</span></div>' +
      '<div class="page-desc">趋势 · 客户反馈 · 审计日志 · 系统设置</div></div></div>';

    html += '<div class="tabs" style="margin-bottom:12px">' +
      [['trend', '趋势分析'], ['feedback', '客户反馈'], ['audit', '审计日志'], ['setting', '系统设置']].map(function (t) {
        return '<div class="tab ' + (st.tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</div>';
      }).join('') + '</div><div id="insight-body"></div>';

    root.innerHTML = html;
    renderBody(root);
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); window.CHAT_MODS.m12.render(document.getElementById('content')); });
    });
  });

  function renderBody(root) {
    var box = root.querySelector('#insight-body');
    if (st.tab === 'trend') renderTrend(box);
    else if (st.tab === 'feedback') renderFeedback(box);
    else if (st.tab === 'audit') renderAudit(box);
    else renderSetting(box);
  }

  function renderTrend(box) {
    var metrics = { conv: '转化率(%)', hit: '推荐命中率(%)', dur: '会话时长(s)' };
    box.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 近 12 月趋势</div>' +
      '<div class="toolbar" style="margin-bottom:8px">' + Object.keys(metrics).map(function (k) {
        return '<button class="filter-chip ' + (st.metric === k ? 'on' : '') + '" data-metric="' + k + '">' + metrics[k] + '</button>';
      }).join('') + '</div><svg id="trend-svg" width="100%" height="200" viewBox="0 0 720 200"></svg></div>';
    box.querySelectorAll('[data-metric]').forEach(function (c) {
      c.addEventListener('click', function () { st.metric = c.getAttribute('data-metric'); window.CHAT_MODS.m12.render(document.getElementById('content')); });
    });
    var vals = D.TRENDS[st.metric];
    var svg = box.querySelector('#trend-svg');
    var W = 720, H = 200, pad = 30;
    var max = Math.max.apply(null, vals) * 1.1, min = Math.min.apply(null, vals) * 0.85;
    var pts = vals.map(function (v, i) { return (pad + (W - pad * 2) * i / (vals.length - 1)) + ',' + (H - pad - (H - pad * 2) * (v - min) / (max - min)); });
    var g = '<defs><linearGradient id="tg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".26"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></linearGradient></defs>';
    g += '<polygon points="' + pad + ',' + (H - pad) + ' ' + pts.join(' ') + ' ' + (W - pad) + ',' + (H - pad) + '" fill="url(#tg2)"/>';
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#2dd4bf" stroke-width="2"/>';
    vals.forEach(function (v, i) { g += '<circle cx="' + (pad + (W - pad * 2) * i / (vals.length - 1)) + '" cy="' + (H - pad - (H - pad * 2) * (v - min) / (max - min)) + '" r="3" fill="#2dd4bf"/>'; });
    svg.innerHTML = g;
  }

  function renderFeedback(box) {
    var total = D.FEEDBACK.reduce(function (a, f) { return a + f.v; }, 0);
    box.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('okc', 14) + ' 客户正向反馈词</div>' +
      D.FEEDBACK.map(function (f) {
        return '<div class="rank-bar"><div class="rk">' + f.v + '</div><div class="rb"><i style="width:' + (f.v / D.FEEDBACK[0].v * 100) + '%"></i></div><div class="rv">' + UI.esc(f.f) + ' · 占比 ' + (f.v / total * 100).toFixed(0) + '%</div></div>';
      }).join('') + '</div>';
    box.innerHTML += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 洞察结论</div>' +
      '<div class="kv"><div class="kk">TOP 反馈</div><div class="kv-v">' + D.FEEDBACK[0].f + '（' + D.FEEDBACK[0].v + ' 条）</div>' +
      '<div class="kk">待改进</div><div class="kv-v">会话时长偏高，建议优化话术缩短响应</div></div></div>';
  }

  function renderAudit(box) {
    var total = Math.max(1, Math.ceil(D.AUDITS.length / st.size));
    var pageItems = D.AUDITS.slice((st.page - 1) * st.size, st.page * st.size);
    box.innerHTML = '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 审计日志 <span class="sub" style="font-weight:400;color:var(--text3)">（共 ' + D.AUDITS.length + ' 条）</span>' +
      '<button class="btn sm" data-export style="margin-left:auto">' + UI.icon('upload', 12) + ' 导出</button></div>' +
      pageItems.map(function (a) {
        return '<div class="audit-row"><span class="at">' + UI.relTime(a.time) + '</span><span class="am">' + UI.esc(a.who) + '</span><span class="aa">' + UI.esc(a.act) + ' <span class="mono" style="color:var(--accent)">' + UI.esc(a.obj) + '</span></span><span class="sub" style="flex:none">' + UI.esc(a.mod) + '</span></div>';
      }).join('') + '<div class="pager"><span>第 ' + st.page + ' / ' + total + ' 页</span><div class="btns" id="audit-pager"></div></div></div>';
    box.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('审计日志.csv', ['时间', '操作人', '动作', '对象', '模块'], D.AUDITS.map(function (a) { return [UI.fmtDT(a.time), a.who, a.act, a.obj, a.mod]; }));
      UI.toast('审计日志已导出');
    });
    var pg = box.querySelector('#audit-pager');
    var h = '';
    for (var i = 1; i <= total; i++) h += '<button class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + i + '</button>';
    pg.innerHTML = h;
    pg.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = +b.getAttribute('data-pg'); window.CHAT_MODS.m12.render(document.getElementById('content')); });
    });
  }

  function renderSetting(box) {
    box.innerHTML = '<div class="grid" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="card"><div class="card-title">' + UI.icon('refresh', 14) + ' 消息引擎</div>' +
      settingsRow('会话心跳', '每 6 秒', true) +
      settingsRow('转化计数', '每 9 秒', true) +
      settingsRow('流式回复间隔', '14ms/次', true) +
      settingsRow('推荐卡片数', 'Top 3', true) + '</div>' +
      '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 阈值与规则</div>' +
      settingsRow('推荐命中率告警', '95%', false) +
      settingsRow('转人工响应 SLA', '60s', false) +
      settingsRow('配件库存告警', '100 件', false) +
      settingsRow('渠道离线告警', '立即', false) + '</div></div>';
    box.innerHTML += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 关于系统</div>' +
      '<div class="kv"><div class="kk">系统版本</div><div class="kv-v mono">PT-CHAT v2.0.0</div>' +
      '<div class="kk">数据引擎</div><div class="kv-v">流式消息 · 全静态零依赖</div>' +
      '<div class="kk">模块数量</div><div class="kv-v">12 个业务模块</div>' +
      '<div class="kk">数据规模</div><div class="kv-v num">会话 40 · 配件 20 · 意图 16 · 话术 30 · FAQ 25 · 渠道 5</div></div></div>';
    box.querySelectorAll('[data-toggle]').forEach(function (t) {
      t.addEventListener('click', function () {
        t.classList.toggle('off');
        UI.toast(t.classList.contains('off') ? '已关闭：' + t.getAttribute('data-name') : '已开启：' + t.getAttribute('data-name'));
      });
    });
  }

  function settingsRow(name, val, isToggle) {
    return '<div class="issue-row" style="cursor:default"><div style="flex:1"><div style="font-size:12.5px">' + name + '</div><div class="sub" style="font-size:10.5px;color:var(--text3)">' + val + '</div></div>' +
      '<button class="btn sm" data-toggle="1" data-name="' + name + '">' + (isToggle ? '<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#34d399"></span> 已开启' : '编辑') + '</button></div>';
  }
})();
