/* 成均AI · 对话式配件查询 — M01 对话总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;
  var E = window.CHAT_ENGINE;

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var hitRate = '96.1%';
    var html = '<div class="page-head"><div><div class="page-title">对话总览<span class="tag">LIVE OVERVIEW</span></div>' +
      '<div class="page-desc">今日会话 · 转化漏斗 · 推荐命中率 · 多渠道实时汇总</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">今日会话</div><div class="v" id="k-sessions">' + UI.fmtNum(E.live.todaySessions) + '</div><div class="d">5 渠道合计 · 实时</div></div>' +
      '<div class="kpi"><div class="k">今日成交</div><div class="v" id="k-conv">' + UI.fmtNum(E.live.todayConv) + '</div><div class="d">转化率 ' + (E.live.todayConv / E.live.todaySessions * 100).toFixed(1) + '%</div></div>' +
      '<div class="kpi"><div class="k">推荐命中率</div><div class="v">' + hitRate + '</div><div class="d">目标 95% 以上</div></div>' +
      '<div class="kpi"><div class="k">转人工排队</div><div class="v">' + D.HANDOFF.filter(function (h) { return h.status === '排队中'; }).length + '</div><div class="d">待接管会话</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 转化漏斗 <span class="sub" style="font-weight:400;color:var(--text3)">（点击阶段查看明细）</span></div>' +
      '<div class="funnel" id="funnel-box"></div></div>';
    html += '<div><div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 快捷入口</div><div id="quick-box"></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('bot', 14) + ' 最新会话</div><div id="latest-sessions" style="max-height:260px;overflow-y:auto"></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderFunnel(root);
    renderQuick(root);
    renderLatest(root);

    E.on('sessions', function () {
      var k = root.querySelector('#k-sessions'); if (k) k.textContent = UI.fmtNum(E.live.todaySessions);
    });
    E.on('conv', function () {
      var k = root.querySelector('#k-conv'); if (k) k.textContent = UI.fmtNum(E.live.todayConv);
    });
  });

  function renderFunnel(root) {
    var box = root.querySelector('#funnel-box');
    var max = D.FUNNEL[0].v;
    box.innerHTML = D.FUNNEL.map(function (f, i) {
      var pct = f.v / max * 100;
      var drop = i > 0 ? '（较上阶段 -' + Math.round((1 - f.v / D.FUNNEL[i - 1].v) * 100) + '%）' : '';
      return '<div class="funnel-row" data-stage="' + f.stage + '"><div class="fl">' + f.stage + '</div>' +
        '<div class="fb"><i style="width:' + pct + '%"></i><span>' + UI.fmtNum(f.v) + '</span></div>' +
        '<div class="fv">' + drop + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-stage]').forEach(function (row) {
      row.addEventListener('click', function () {
        UI.toast('阶段：' + row.getAttribute('data-stage') + ' · 已跳转转化分析');
        location.hash = '#/m08';
      });
    });
  }

  function renderQuick(root) {
    var box = root.querySelector('#quick-box');
    var items = [
      { go: 'm02', icon: 'send', t: '对话工作台', d: '手机壳内实时对话' },
      { go: 'm03', icon: 'search', t: '适配搜索', d: '车型 → 适配件' },
      { go: 'm06', icon: 'edit', t: '意图与话术', d: '意图库 + 测试台' },
      { go: 'm10', icon: 'bot', t: '人工接管', d: '转人工队列' }
    ];
    box.innerHTML = '<div class="grid" style="grid-template-columns:repeat(2,1fr)">' + items.map(function (q) {
      return '<div class="quick-card" data-go="' + q.go + '"><div class="qi">' + UI.icon(q.icon, 17) + '</div><div class="qn">' + q.t + '</div><div class="qd">' + q.d + '</div><span class="arr">' + UI.icon('chev', 14) + '</span></div>';
    }).join('') + '</div>';
    box.querySelectorAll('[data-go]').forEach(function (c) {
      c.addEventListener('click', function () { location.hash = '#/' + c.getAttribute('data-go'); });
    });
  }

  function renderLatest(root) {
    var box = root.querySelector('#latest-sessions');
    box.innerHTML = D.SESSIONS.slice(0, 8).map(function (s) {
      return '<div class="issue-row" data-go="m05" style="cursor:pointer"><span class="mono" style="color:var(--accent);flex:none">' + s.id + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(s.customer) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(s.intent) + ' · ' + UI.relTime(s.time) + '</div></div>' +
        '<span class="badge ' + (s.status === '已成交' ? 'green' : s.status === '已转人工' ? 'amber' : 'blue') + '"><i class="dot"></i>' + s.status + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-go]').forEach(function (c) {
      c.addEventListener('click', function () { location.hash = '#/' + c.getAttribute('data-go'); });
    });
  }
})();
