/* 成均AI · 后市场 AI 交易助手 — M01 交易总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;
  var E = window.TX_ENGINE;

  var st = { range: '今日' };
  var RANGES = ['今日', '近 7 天', '近 30 天'];

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function rangeFactor() {
    if (st.range === '今日') return 1;
    if (st.range === '近 7 天') return 7;
    return 30;
  }

  page('m01', function (root) {
    var f = rangeFactor();
    var html = '<div class="page-head"><div><div class="page-title">交易总览<span class="tag">TRADE OVERVIEW</span></div>' +
      '<div class="page-desc">后市场交易实时看板 · 询价流滚动 · 比价成交 · 跨模块联动</div></div>' +
      '<div class="page-actions">' +
      RANGES.map(function (r) {
        return '<button class="filter-chip ' + (st.range === r ? 'on' : '') + '" data-range="' + r + '">' + r + '</button>';
      }).join('') +
      '<span class="badge green" style="margin-left:6px"><i class="dot"></i>实时引擎运行中</span></div></div>';

    /* 4 个 KPI */
    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" data-kpi="inquiry"><div class="k">' + UI.icon('send', 13) + ' 今日询价</div>' +
      '<div class="v" id="kpi-inquiry">' + UI.fmtNum(Math.round(E.live.todayInquiry * f)) + '</div>' +
      '<div class="d"><span class="up">▲ +12%</span> 较上一周期 · 点击下钻</div></div>' +
      '<div class="kpi" data-kpi="deal"><div class="k">' + UI.icon('check', 13) + ' 今日成交</div>' +
      '<div class="v" id="kpi-deal">' + UI.fmtNum(Math.round(E.live.todayDeal * f)) + '</div>' +
      '<div class="d"><span class="up">▲ +8%</span> 成交转化 · 点击下钻</div></div>' +
      '<div class="kpi" data-kpi="acc"><div class="k">' + UI.icon('eye', 13) + ' 识别准确率</div>' +
      '<div class="v" id="kpi-acc">' + E.live.todayAcc.toFixed(1) + '<small>%</small></div>' +
      '<div class="d">AI 识别 · 人工复核兜底</div></div>' +
      '<div class="kpi" data-kpi="time"><div class="k">' + UI.icon('history', 13) + ' 平均报价耗时</div>' +
      '<div class="v">' + E.live.avgQuoteTime + '<small>s</small></div>' +
      '<div class="d">5 家供应站并发比价</div></div></div>';

    /* 主体：实时询价流 + 待办 */
    html += '<div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:12px">';

    /* 实时询价流 */
    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 实时询价流' +
      '<span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400;margin-left:4px">（新询价自动置顶 · 点击跳报价）</span>' +
      '<span class="badge live" style="margin-left:auto">LIVE</span></div>' +
      '<div id="tx-stream" style="max-height:430px;overflow-y:auto"></div></div>';

    /* 待办 + 快捷入口 */
    html += '<div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 待办事项</div>' +
      '<div id="tx-todo" style="max-height:210px;overflow-y:auto"></div></div>';
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('dash', 14) + ' 快捷入口</div>' +
      '<div class="grid" style="grid-template-columns:1fr 1fr">' +
      '<div class="quick-card" data-go="m02"><div class="qi">' + UI.icon('scan', 16) + '</div><div class="qn">配件识别</div><div class="qd">标签拍照 · OE 匹配</div></div>' +
      '<div class="quick-card" data-go="m03"><div class="qi">' + UI.icon('send', 16) + '</div><div class="qn">发起询价</div><div class="qd">比价矩阵 · 批量询价</div></div>' +
      '<div class="quick-card" data-go="m04"><div class="qi">' + UI.icon('edit', 16) + '</div><div class="qn">报价单</div><div class="qd">状态流转 · 导出</div></div>' +
      '<div class="quick-card" data-go="m08"><div class="qi">' + UI.icon('boxes', 16) + '</div><div class="qn">库存查询</div><div class="qd">预警 · 替换推荐</div></div></div></div>';
    html += '</div></div>';

    root.innerHTML = html;

    renderStream(root);
    renderTodo(root);

    /* KPI 点击下钻 */
    root.querySelectorAll('[data-kpi]').forEach(function (k) {
      k.addEventListener('click', function () { openKpi(k.getAttribute('data-kpi')); });
    });
    /* 时间范围 chips */
    root.querySelectorAll('[data-range]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.range = c.getAttribute('data-range');
        window.TX_MODS.m01.render(document.getElementById('content'));
      });
    });
    /* 快捷入口 */
    root.querySelectorAll('[data-go]').forEach(function (c) {
      c.addEventListener('click', function () { location.hash = '#/' + c.getAttribute('data-go'); });
    });

    /* 订阅：询价流 + 计数 */
    E.on('inquiry', function () { renderStream(root); renderTodo(root); });
    E.on('counts', function () {
      var f2 = rangeFactor();
      var a = root.querySelector('#kpi-inquiry'); if (a) a.textContent = UI.fmtNum(Math.round(E.live.todayInquiry * f2));
      var b = root.querySelector('#kpi-deal'); if (b) b.textContent = UI.fmtNum(Math.round(E.live.todayDeal * f2));
    });
  });

  function renderStream(root) {
    var box = root.querySelector('#tx-stream');
    if (!box) return;
    var list = D.INQUIRIES.slice(0, 14);
    box.innerHTML = list.map(function (iq, i) {
      var sku = D.SKUS.filter(function (s) { return s.id === iq.sku; })[0];
      var price = sku ? sku.price : 0;
      var isNew = i === 0;
      return '<div class="tx-stream-item' + (isNew ? ' new' : '') + '" data-iq="' + iq.id + '">' +
        (isNew ? '<span class="pulse-dot"></span>' : '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:46px">' + UI.relTime(iq.time) + '</span>') +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(iq.part) + ' <span class="sub" style="color:var(--text3)">× ' + iq.qty + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(iq.id) + ' · ' + UI.esc(iq.cust) + '</div></div>' +
        '<div style="text-align:right;flex:none"><div class="amt">' + UI.fmtMoney(price) + '</div>' +
        '<span class="badge ' + (iq.status === '待处理' ? 'amber' : iq.status === '已成交' ? 'green' : 'gray') + '">' + iq.status + '</span></div></div>';
    }).join('');
    box.querySelectorAll('[data-iq]').forEach(function (r) {
      r.addEventListener('click', function () { location.hash = '#/m04'; });
    });
  }

  function renderTodo(root) {
    var box = root.querySelector('#tx-todo');
    if (!box) return;
    var pendingQuotes = D.QUOTES.filter(function (q) { return q.status === '待确认'; }).length;
    var reviews = D.REVIEWS.length;
    var warns = D.SKUS.filter(function (s) { return s.stock < s.min; }).length;
    var recs = D.AGENT_REVIEW.length;
    var todos = [
      { ic: 'edit', color: 'var(--accent)', t: '待确认报价单', s: pendingQuotes + ' 张等待确认', go: 'm04', b: pendingQuotes },
      { ic: 'shield', color: 'var(--red)', t: '待审核单据', s: reviews + ' 条高风险单据', go: 'm10', b: reviews },
      { ic: 'boxes', color: 'var(--amber)', t: '库存预警', s: warns + ' 个 SKU 低于警戒线', go: 'm08', b: warns },
      { ic: 'bot', color: 'var(--violet)', t: '待复核识别', s: recs + ' 条低置信度待复核', go: 'm11', b: recs }
    ];
    box.innerHTML = todos.map(function (t) {
      return '<div class="todo-item" data-go="' + t.go + '">' +
        '<span class="ti-ic" style="background:rgba(251,191,36,.1);color:' + t.color + ';border:1px solid rgba(251,191,36,.2)">' + UI.icon(t.ic, 15) + '</span>' +
        '<div style="flex:1"><div class="t">' + t.t + '</div><div class="s">' + t.s + '</div></div>' +
        '<span class="badge amber">' + t.b + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-go]').forEach(function (r) {
      r.addEventListener('click', function () { location.hash = '#/' + r.getAttribute('data-go'); });
    });
  }

  function openKpi(key) {
    var title, body = '';
    if (key === 'inquiry') {
      title = '今日询价下钻';
      body = '<div class="sec-title">最新询价明细（近 12 条）</div><div style="max-height:360px;overflow-y:auto">';
      D.INQUIRIES.slice(0, 12).forEach(function (iq) {
        body += '<div class="issue-row" style="cursor:default"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(iq.part) + '</div>' +
          '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(iq.id) + ' · ' + UI.esc(iq.cust) + ' · ' + UI.relTime(iq.time) + '</div></div>' +
          '<div style="text-align:right"><div class="amt">' + UI.fmtMoney(iq.budget) + '</div><span class="badge gray">' + iq.status + '</span></div></div>';
      });
      body += '</div>';
    } else if (key === 'deal') {
      title = '成交下钻';
      var deals = D.QUOTES.filter(function (q) { return q.status === '成交'; });
      body = '<div class="sec-title">已成交报价单（' + deals.length + ' 张）</div><div style="max-height:360px;overflow-y:auto">';
      deals.forEach(function (q) {
        body += '<div class="issue-row" style="cursor:default"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(q.part) + '</div>' +
          '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(q.id) + ' · ' + UI.esc(q.supplier) + '</div></div>' +
          '<div class="amt">' + UI.fmtMoney(q.total) + '</div></div>';
      });
      body += '</div>';
    } else if (key === 'acc') {
      title = '识别准确率下钻';
      body = '<div class="sec-title">识别质量统计</div>' +
        '<div class="kv"><div class="kk">今日识别</div><div class="kv-v num">328 次</div>' +
        '<div class="kk">准确率</div><div class="kv-v num">96.8%</div>' +
        '<div class="kk">低置信度</div><div class="kv-v num">6 条（进入人工复核）</div>' +
        '<div class="kk">误判修正</div><div class="kv-v num">3 条（已回流训练）</div></div>';
    } else {
      title = '平均报价耗时下钻';
      body = '<div class="sec-title">报价耗时分布</div>' +
        '<div class="kv"><div class="kk">中位数</div><div class="kv-v num">42s</div>' +
        '<div class="kk">P90</div><div class="kv-v num">58s</div>' +
        '<div class="kk">并发供应站</div><div class="kv-v num">5 家</div>' +
        '<div class="kk">超时阈值</div><div class="kv-v num">90s（超出自动升级）</div></div>';
    }
    UI.drawer(title, body, '<button class="btn" data-f="c">关闭</button>', 520);
    var d = document.querySelector('.drawer [data-f="c"]');
    if (d) d.addEventListener('click', UI.closeDrawer);
  }
})();
