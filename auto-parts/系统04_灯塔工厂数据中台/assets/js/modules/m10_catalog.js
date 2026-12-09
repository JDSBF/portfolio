/* 成均AI · 灯塔工厂数据中台 — M10 数据服务目录 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var st = { tab: 'api', status: '全部' };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  function methodCls(m) { return m === 'REST' ? 'green' : m === 'WS' ? 'blue' : m === 'gRPC' ? 'violet' : 'gray'; }

  page('m10', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">数据服务目录<span class="tag">DATA CATALOG</span></div>' +
      '<div class="page-desc">数据 API / 主题 / 订阅 · 数据服务统一接入</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + D.DATA_APIS.length + ' 个服务</span></div></div>';

    html += '<div class="tabs">' +
      '<div class="tab' + (st.tab === 'api' ? ' on' : '') + '" data-tab="api">API 目录</div>' +
      '<div class="tab' + (st.tab === 'topic' ? ' on' : '') + '" data-tab="topic">数据主题</div>' +
      '<div class="tab' + (st.tab === 'sub' ? ' on' : '') + '" data-tab="sub">订阅方</div></div>';
    html += '<div id="m10-body" style="margin-top:12px"></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); window.LTH_MODS.m10.render(document.getElementById('content')); });
    });
    if (st.tab === 'api') renderApi(root); else if (st.tab === 'topic') renderTopic(root); else renderSub(root);
  });

  function renderApi(root) {
    var box = root.querySelector('#m10-body');
    var list = D.DATA_APIS.filter(function (a) { return st.status === '全部' || a.status === st.status; });
    box.innerHTML = '<div class="card"><div class="toolbar">' +
      ['全部', '已发布', '测试中', '开发中'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '</div>' + list.map(function (a) {
        return '<div class="api-row" data-a="' + a.id + '"><span class="api-method badge ' + methodCls(a.method) + '">' + a.method + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(a.name) + '</div>' +
          '<div class="mono sub" style="font-size:10px">' + UI.esc(a.path) + '</div></div>' +
          '<span class="sub">QPS ' + a.qps + '</span><span class="sub">订阅 ' + a.subs + '</span>' +
          '<span class="badge ' + (a.status === '已发布' ? 'green' : a.status === '测试中' ? 'amber' : 'gray') + '">' + a.status + '</span></div>';
      }).join('') + '</div>';
    box.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-s'); renderApi(root); });
    });
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () { openApi(el.getAttribute('data-a'), root); });
    });
  }

  function renderTopic(root) {
    var box = root.querySelector('#m10-body');
    box.innerHTML = '<div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      D.DATA_TOPICS.map(function (t, i) {
        return '<div class="api-row" style="cursor:default"><span class="badge blue">' + (i + 1) + '</span>' +
          '<div style="flex:1"><div style="font-size:13px;font-weight:600">' + UI.esc(t) + '</div>' +
          '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + (20 + i * 7) + ' 个订阅方 · ' + (i % 2 ? '消息队列' : '流式推送') + '</div></div></div>';
      }).join('') + '</div>';
  }

  function renderSub(root) {
    var box = root.querySelector('#m10-body');
    box.innerHTML = '<div class="card"><table class="tbl"><thead><tr><th>订阅方</th><th>订阅主题数</th><th>最近活跃</th><th>状态</th></tr></thead><tbody>' +
      D.SUBSCRIBERS.map(function (s, i) {
        return '<tr><td>' + UI.esc(s) + '</td><td class="num">' + (2 + i) + '</td><td class="sub num">' + UI.relTime(Date.now() - (i + 1) * 3600e3) + '</td>' +
          '<td><span class="badge ' + (i % 3 ? 'green' : 'blue') + '">' + (i % 3 ? '正常' : '活跃') + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function openApi(id, root) {
    var a = D.DATA_APIS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var body = '<div class="kv"><div class="kk">服务</div><div class="kv-v">' + UI.esc(a.name) + '</div>' +
      '<div class="kk">协议 / 路径</div><div class="kv-v mono">' + a.method + ' · ' + UI.esc(a.path) + '</div>' +
      '<div class="kk">QPS / 订阅</div><div class="kv-v num">' + a.qps + ' · ' + a.subs + ' 个</div>' +
      '<div class="kk">负责人 / 状态</div><div class="kv-v">' + UI.esc(a.owner) + ' · ' + a.status + '</div></div>';
    UI.drawer(a.name, body,
      '<button class="btn primary" data-f="sub">订阅此服务</button><button class="btn" data-f="c">关闭</button>', 520);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-f="sub"]').addEventListener('click', function () {
      a.subs++;
      window.LTH_LOG('目录', '订阅数据服务', a.id);
      UI.toast(a.id + ' 订阅成功，当前 ' + a.subs + ' 个订阅方');
      UI.closeDrawer();
      renderApi(root);
    });
  }
})();
