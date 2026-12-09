/* 成均AI · 星枢智能体平台 — M04 任务路由 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { status: '全部' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function routes() {
    return D.ROUTES.filter(function (r) { return st.status === '全部' || r.status === st.status; });
  }

  page('m04', function (root) {
    var totalQps = D.ROUTES.reduce(function (s, r) { return s + r.qps; }, 0);
    var html = '<div class="page-head"><div><div class="page-title">任务路由<span class="tag">TASK ROUTING</span></div>' +
      '<div class="page-desc">10 条路由规则 · 流量分配可调 · 路由日志实时滚动 · 失败自动降级</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + totalQps + ' QPS 总吞吐</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">生效规则</div><div class="v">' + D.ROUTES.filter(function (r) { return r.status === '生效'; }).length + ' <small>/ 10</small></div><div class="d">灰度 ' + D.ROUTES.filter(function (r) { return r.status === '灰度'; }).length + ' · 停用 ' + D.ROUTES.filter(function (r) { return r.status === '停用'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">平均命中延迟</div><div class="v">412 <small>ms</small></div><div class="d">P99 798ms</div></div>' +
      '<div class="kpi"><div class="k">今日降级次数</div><div class="v">8</div><div class="d">失败 3 · 已自动兜底</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.3fr 1fr;margin-top:12px">';

    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 路由规则与流量分配' +
      '<span class="more" data-add>' + UI.icon('plus', 12) + ' 新增规则</span></div>' +
      '<div class="toolbar">' + ['全部', '生效', '灰度', '停用'].map(function (s) {
        return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>';
      }).join('') + '</div>';
    routes().forEach(function (r) {
      html += '<div class="issue-row" data-rt="' + r.id + '" style="padding:10px 6px">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.name) + ' <span class="mono sub" style="color:var(--accent)">' + UI.esc(r.id) + '</span></div>' +
        '<div class="sub" style="font-size:10.5px">' + UI.esc(r.match) + ' → <b style="color:var(--text)">' + UI.esc(r.targetName) + '</b></div>' +
        '<div class="wbar-row" style="margin-top:7px"><div class="wk">流量占比</div><div class="wb"><i style="width:' + r.weight + '%"></i></div><div class="wv">' + r.weight + '%</div></div></div>' +
        UI.statusBadge(r.status) +
        '<button class="btn sm" data-tog="' + r.id + '">' + (r.status === '停用' ? '启用' : '停用') + '</button>' +
        '<button class="btn sm" data-wt="' + r.id + '">权重</button></div>';
    });
    html += '</div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 路由日志实时流 <span class="badge green"><i class="dot"></i>LIVE</span></div>' +
      '<div id="route-stream"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderStream(root);

    root.querySelectorAll('[data-st]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); renderSelf(); });
    });
    root.querySelector('[data-add]').addEventListener('click', function () {
      UI.toast('已打开新增规则草稿（示例匹配条件：来源 + 意图）', 'warn');
      window.STAR_LOG('路由', '新增路由规则草稿', 'RT-NEW');
    });
    root.querySelectorAll('[data-rt]').forEach(function (row) {
      row.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        var r = D.ROUTES.filter(function (x) { return x.id === row.getAttribute('data-rt'); })[0];
        UI.drawer(r.name,
          '<div class="kv"><div class="kk">规则 ID</div><div class="kv-v mono">' + UI.esc(r.id) + '</div>' +
          '<div class="kk">匹配条件</div><div class="kv-v">' + UI.esc(r.match) + '</div>' +
          '<div class="kk">目标智能体</div><div class="kv-v">' + UI.esc(r.targetName) + '</div>' +
          '<div class="kk">兜底智能体</div><div class="kv-v">' + UI.esc(D.agentName(r.fallback)) + '</div>' +
          '<div class="kk">当前 QPS</div><div class="kv-v num">' + r.qps + '</div></div>' +
          '<div class="sec-title">命中分布</div><div class="wbar-row"><div class="wk">权重</div><div class="wb"><i style="width:' + r.weight + '%"></i></div><div class="wv">' + r.weight + '%</div></div>',
          '<button class="btn" data-c>关闭</button>');
        document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
      });
    });
    root.querySelectorAll('[data-tog]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = D.ROUTES.filter(function (x) { return x.id === b.getAttribute('data-tog'); })[0];
        r.status = r.status === '停用' ? '生效' : '停用';
        window.STAR_LOG('路由', '启停路由规则', r.id);
        window.STAR_NOTIFY('路由', '路由 ' + r.name + ' 已' + (r.status === '停用' ? '停用' : '生效'));
        UI.toast(r.name + ' 已' + r.status);
        renderSelf();
      });
    });
    root.querySelectorAll('[data-wt]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = D.ROUTES.filter(function (x) { return x.id === b.getAttribute('data-wt'); })[0];
        var md = UI.modal('调整流量权重 · ' + r.name,
          '<div class="form-row"><div class="label">流量占比（%）：<b class="num" id="wt-val">' + r.weight + '</b></div>' +
          '<input type="range" min="0" max="100" step="5" value="' + r.weight + '" id="wt-range" style="width:100%"></div>',
          '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>应用</button>');
        var range = document.getElementById('wt-range');
        range.addEventListener('input', function () { document.getElementById('wt-val').textContent = range.value; });
        document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-ok]').addEventListener('click', function () {
          r.weight = parseInt(range.value, 10);
          window.STAR_LOG('路由', '调整路由权重', r.id + ' → ' + r.weight + '%');
          UI.closeModal();
          UI.toast('流量权重已应用');
          renderSelf();
        });
      });
    });

    E.on('route', function () { renderStream(root); });

    function renderSelf() { window.STAR_MODS.m04.render(document.getElementById('content')); }
  });

  function renderStream(root) {
    var box = root.querySelector('#route-stream');
    if (!box) return;
    box.innerHTML = D.ROUTE_STREAM.slice(0, 16).map(function (r, i) {
      return '<div class="route-line' + (i === 0 ? ' flash' : '') + '"><span class="rt-t">' + UI.relTime(r.time) + '</span>' +
        '<span class="rt-a">' + UI.esc(r.route) + '</span><span class="rt-m">' + UI.esc(r.msg) + '</span>' +
        '<span class="rt-s badge ' + (r.status === '成功' ? 'green' : r.status === '降级' ? 'amber' : 'red') + '">' + r.status + '</span></div>';
    }).join('');
  }
})();
