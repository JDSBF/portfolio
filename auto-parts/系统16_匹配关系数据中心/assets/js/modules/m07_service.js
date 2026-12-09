/* 成均AI · 匹配关系数据中心 — M07 调用服务 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  var st = { page: 1, app: '全部', q: '' };
  var PER = 12;

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  function appStats(app) {
    var cs = D.CALLS.filter(function (c) { return c.app === app; });
    var ok = cs.filter(function (c) { return c.status === '成功'; }).length;
    var fail = cs.filter(function (c) { return c.status === '失败'; }).length;
    var lim = cs.filter(function (c) { return c.status === '限流'; }).length;
    return { app: app, total: cs.length, rate: cs.length ? Math.round(ok / cs.length * 100) : 0, ok: ok, fail: fail, lim: lim };
  }

  page('m07', function (root) {
    var subCount = D.PRODUCTS.filter(function (p) { return p.sub; }).length;
    var list = D.CALLS.filter(function (c) {
      if (st.app !== '全部' && c.app !== st.app) return false;
      if (st.q && (c.id + c.app + c.api + c.param).toUpperCase().indexOf(st.q.toUpperCase()) < 0) return false;
      return true;
    });
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">调用服务<span class="tag">API SERVICE</span></div>' +
      '<div class="page-desc">' + D.CALLS.length + ' 条调用日志 · 下游应用接入 · 配额可配 · 当前订阅数据产品 ' + subCount + ' 个</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>服务运行中</span></div></div>';

    /* 下游应用卡片 */
    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.DOWNSTREAM_APPS.forEach(function (a) {
      var s = appStats(a);
      var col = s.rate >= 95 ? 'var(--green)' : s.rate >= 85 ? 'var(--amber)' : 'var(--red)';
      html += '<div class="card" style="margin-top:0"><div style="display:flex;align-items:center;gap:9px;margin-bottom:8px">' +
        '<span style="width:34px;height:34px;border-radius:9px;background:rgba(167,139,250,.12);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(167,139,250,.25)">' + UI.icon('send', 15) + '</span>' +
        '<div style="flex:1"><div class="mono" style="font-size:12.5px;font-weight:600">' + UI.esc(a) + '</div><div style="font-size:10.5px;color:var(--text3)">成功率 <b class="num" style="color:' + col + '">' + s.rate + '%</b></div></div>' +
        '<button class="btn sm" data-quota="' + UI.esc(a) + '">' + UI.icon('edit', 11) + ' 配额</button></div>' +
        '<div style="display:flex;gap:10px;font-size:11px;color:var(--text2)"><span>调用 <b class="num">' + s.total + '</b></span><span style="color:var(--green)">成功 ' + s.ok + '</span>' +
        '<span style="color:var(--amber)">限流 ' + s.lim + '</span><span style="color:var(--red)">失败 ' + s.fail + '</span></div></div>';
    });
    html += '</div>';

    /* 调用日志 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' API 调用日志（实时）</div>' +
      '<div class="toolbar">' +
      ['全部'].concat(D.DOWNSTREAM_APPS).map(function (a) {
        return '<button class="filter-chip ' + (st.app === a ? 'on' : '') + '" data-app="' + UI.esc(a) + '">' + a + '</button>';
      }).join('') +
      '<span class="spacer"></span><input class="input" id="svc-q" placeholder="搜索调用号 / 接口 / 参数" value="' + UI.esc(st.q) + '" style="width:220px"></div>' +
      '<div class="call-stream" id="svc-stream" style="max-height:360px">';
    rows.forEach(function (c) { html += svcRow(c); });
    html += '</div>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 共 ' + list.length + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-app]').forEach(function (c) {
      c.addEventListener('click', function () { st.app = c.getAttribute('data-app'); st.page = 1; rerender(); });
    });
    root.querySelector('#svc-q').addEventListener('input', function (e) {
      st.q = e.target.value; st.page = 1;
      var v = e.target.value;
      rerender();
      var inp = document.getElementById('svc-q');
      if (inp) { inp.focus(); try { inp.setSelectionRange(v.length, v.length); } catch (err) {} }
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); rerender(); });
    });
    root.querySelectorAll('[data-quota]').forEach(function (b) {
      b.addEventListener('click', function () { editQuota(b.getAttribute('data-quota')); });
    });

    /* 订阅：新调用日志插入头部 */
    E.on('calls', function (call) {
      var box = root.querySelector('#svc-stream');
      if (!box) return;
      if (st.app !== '全部' && call.app !== st.app) return;
      if (st.q && (call.id + call.app + call.api + call.param).toUpperCase().indexOf(st.q.toUpperCase()) < 0) return;
      var div = document.createElement('div');
      div.innerHTML = svcRow(call);
      box.insertBefore(div.firstChild, box.firstChild);
      while (box.children.length > 14) box.removeChild(box.lastChild);
    });

    function rerender() { window.REL_MODS.m07.render(document.getElementById('content')); }
  });

  function svcRow(c) {
    var stCls = c.status === '成功' ? 'green' : c.status === '限流' ? 'amber' : 'red';
    return '<div class="call-row' + (c.status === '失败' ? ' fail' : '') + '">' +
      '<span class="mono" style="font-size:10px;color:var(--text3);flex:none;width:56px">' + UI.relTime(c.time) + '</span>' +
      '<span class="mono" style="font-size:10.5px;color:var(--text2);flex:none">' + UI.esc(c.id) + '</span>' +
      '<span class="badge ' + stCls + '" style="flex:none">' + c.status + '</span>' +
      '<div style="flex:1;min-width:0"><div style="font-size:12px"><span class="mono">' + UI.esc(c.app) + '</span> · ' + UI.esc(c.method) + ' ' + UI.esc(c.api) + '</div>' +
      '<div style="font-size:10.5px;color:var(--text3)">参数：' + UI.esc(c.param) + '</div></div>' +
      '<span class="lat">' + (c.status === '失败' ? '超时' : c.latency + 'ms') + '</span></div>';
  }

  function editQuota(app) {
    var body = '<div class="form-row"><div class="label">下游应用</div><input class="input" value="' + UI.esc(app) + '" disabled></div>' +
      '<div class="form-row"><div class="label">每秒配额（QPS）</div><input class="input num" type="number" id="q-qps" value="' + (200 + Math.floor(Math.random() * 300)) + '"></div>' +
      '<div class="form-row"><div class="label">每日配额上限（万次）</div><input class="input num" type="number" id="q-day" value="' + (5 + Math.floor(Math.random() * 10)) + '"></div>';
    var md = UI.modal('配额设置 · ' + app, body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存配额</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var qps = md.querySelector('#q-qps').value, day = md.querySelector('#q-day').value;
      window.REL_LOG('调用', '设置调用配额', app + ' QPS ' + qps + ' / 日 ' + day + ' 万');
      UI.closeModal();
      UI.toast(app + ' 配额已生效，调用日志将按新配额限流');
      window.REL_MODS.m07.render(document.getElementById('content'));
    });
  }
})();
