/* 成均AI · 灯塔工厂数据中台 — M05 分钟级告警中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;
  var st = { tab: 'list', level: '全部', status: '全部', page: 0, size: 10 };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  function lvlBadge(l) { return l === '严重' ? 'red' : l === '一般' ? 'amber' : 'blue'; }

  page('m05', function (root) {
    var open = D.ALARMS.filter(function (a) { return a.status !== '已闭环'; }).length;
    var crit = D.ALARMS.filter(function (a) { return a.level === '严重' && a.status !== '已闭环'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">分钟级告警中心<span class="tag">MINUTE-LEVEL</span></div>' +
      '<div class="page-desc">告警时间线 / 响应 SLA / 处置流转 · 质量异常发现从天级压缩到分钟级</div></div>' +
      '<div class="page-actions"><span class="badge ' + (open ? 'amber' : 'green') + '"><i class="dot"></i>未闭环 ' + open + ' 条</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">今日告警</div><div class="v">' + D.ALARMS.filter(function (a) { return Date.now() - a.time < 86400e3; }).length + ' <small>条</small></div><div class="d">累计 ' + D.ALARMS.length + ' 条</div></div>' +
      '<div class="kpi"><div class="k">严重告警（未闭环）</div><div class="v" style="color:' + (crit ? '#f87171' : '') + '">' + crit + ' <small>条</small></div><div class="d">告警风暴 ' + crit + ' 起</div></div>' +
      '<div class="kpi"><div class="k">平均响应时长</div><div class="v">4 <small>分钟</small></div><div class="d">目标 5 分钟</div></div>' +
      '<div class="kpi"><div class="k">SLA 达标率</div><div class="v">96.8 <small>%</small></div><div class="d">近 24 小时</div></div></div>';

    html += '<div class="tabs" style="margin-top:12px">' +
      '<div class="tab' + (st.tab === 'list' ? ' on' : '') + '" data-tab="list">告警列表</div>' +
      '<div class="tab' + (st.tab === 'timeline' ? ' on' : '') + '" data-tab="timeline">告警时间线</div></div>';
    html += '<div id="m05-body" style="margin-top:12px"></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); window.LTH_MODS.m05.render(document.getElementById('content')); });
    });
    if (st.tab === 'list') renderList(root); else renderTimeline(root);
    E.on('alarm', function () { if (st.tab === 'list') renderList(root); else renderTimeline(root); });
  });

  function renderList(root) {
    var box = root.querySelector('#m05-body');
    var list = D.ALARMS.filter(function (a) {
      var ok = true;
      if (st.level !== '全部') ok = ok && a.level === st.level;
      if (st.status !== '全部') ok = ok && a.status === st.status;
      return ok;
    });
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    box.innerHTML = '<div class="card"><div class="toolbar">' +
      ['全部', '严重', '一般', '提示'].map(function (l) { return '<button class="filter-chip ' + (st.level === l ? 'on' : '') + '" data-l="' + l + '">' + l + '</button>'; }).join('') +
      '<span style="width:1px;height:20px;background:var(--line)"></span>' +
      ['全部', '新告警', '响应中', '处置中', '已闭环'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '</div><table class="tbl"><thead><tr><th>编号</th><th>级别</th><th>设备 / 点位</th><th>描述</th><th>值</th><th>状态</th><th>响应 SLA</th></tr></thead><tbody>' +
      slice.map(function (a) {
        var left = E.slaLeft(a);
        return '<tr data-a="' + a.id + '"><td class="mono sub">' + UI.esc(a.id) + '</td><td><span class="badge ' + lvlBadge(a.level) + '">' + a.level + '</span></td>' +
          '<td>' + UI.esc(a.devName) + '<div class="mono sub" style="font-size:10px">' + UI.esc(a.ptId || a.pt) + '</div></td>' +
          '<td>' + UI.esc(a.desc) + '</td><td class="num mono">' + a.value + ' ' + a.unit + '</td>' +
          '<td>' + UI.statusBadge(a.status) + '</td>' +
          '<td class="sw ' + (left === null ? '' : left === 0 ? 'sw-err' : left < 120 ? 'sw-warn' : 'sw-ok') + '" data-sw="' + a.id + '">' + (left === null ? '—' : Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>共 ' + list.length + ' 条</span><div class="btns">';
    for (var i = 0; i < pages; i++) box.innerHTML += '<span class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    box.innerHTML += '</div></div></div>';
    box.querySelectorAll('[data-l]').forEach(function (c) {
      c.addEventListener('click', function () { st.level = c.getAttribute('data-l'); st.page = 0; renderList(root); });
    });
    box.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-s'); st.page = 0; renderList(root); });
    });
    box.querySelectorAll('[data-a]').forEach(function (tr) {
      tr.addEventListener('click', function () { openAlarm(tr.getAttribute('data-a'), root); });
    });
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderList(root); });
    });
    E.on('sec', function () {
      list.slice(st.page * st.size, st.page * st.size + st.size).forEach(function (a, i) {
        var rows = root.querySelectorAll('#m05-body tbody tr');
        var cell = rows[i] ? rows[i].querySelector('[data-sw]') : null;
        if (cell) {
          var left = E.slaLeft(a);
          cell.textContent = left === null ? '—' : Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
          cell.className = 'sw ' + (left === null ? '' : left === 0 ? 'sw-err' : left < 120 ? 'sw-warn' : 'sw-ok');
        }
      });
    });
  }

  function renderTimeline(root) {
    var box = root.querySelector('#m05-body');
    var list = D.ALARMS.slice(0, 30);
    box.innerHTML = '<div class="card">' + list.map(function (a, i) {
      return '<div class="alarm-row' + (a.level === '严重' && a.status !== '已闭环' ? ' crit' : '') + '" data-a="' + a.id + '">' +
        '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:70px">' + UI.relTime(a.time) + '</span>' +
        '<span class="badge ' + lvlBadge(a.level) + '">' + a.level + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(a.devName) + ' · ' + UI.esc(a.desc) + '</div>' +
        '<div class="mono sub" style="font-size:10px">' + UI.esc(a.id) + '</div></div>' +
        '<span class="sub" style="font-size:10px">' + UI.esc(a.owner) + '</span>' + UI.statusBadge(a.status) + '</div>';
    }).join('') + '</div>';
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () { openAlarm(el.getAttribute('data-a'), root); });
    });
  }

  function openAlarm(id, root) {
    var a = D.ALARMS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var left = E.slaLeft(a);
    var body = '<div class="kv"><div class="kk">告警</div><div class="kv-v mono">' + UI.esc(a.id) + ' · <span class="badge ' + lvlBadge(a.level) + '">' + a.level + '</span></div>' +
      '<div class="kk">设备 / 点位</div><div class="kv-v">' + UI.esc(a.devName) + ' · ' + UI.esc(a.pt) + '</div>' +
      '<div class="kk">描述</div><div class="kv-v">' + UI.esc(a.desc) + '</div>' +
      '<div class="kk">当前值</div><div class="kv-v mono">' + a.value + ' ' + a.unit + '</div>' +
      '<div class="kk">响应 SLA</div><div class="kv-v"><span class="sw ' + (left === null ? '' : left === 0 ? 'sw-err' : 'sw-ok') + '">' + (left === null ? '已闭环' : Math.floor(left / 60) + ' 分 ' + (left % 60) + ' 秒') + '</span></div></div>';
    body += '<div class="sec-title">处置流转</div>';
    var order = ['新告警', '响应中', '处置中', '已闭环'];
    body += '<div class="d8-steps">' + order.map(function (s, i) {
      var idx = order.indexOf(a.status);
      var cls = i < idx ? ' done' : i === idx ? ' on' : ' todo';
      return '<div class="d8-step' + cls + '"><div class="dn">' + s.replace('告警', '').replace('中', '') + '</div><div class="dt">' + s + '</div></div>';
    }).join('') + '</div>';
    body += '<div class="sec-title">处置时间线</div>';
    (a.timeline || []).forEach(function (t) {
      body += '<div class="issue-row" style="cursor:default"><span>' + UI.icon('history', 13) + '</span><div>' + UI.esc(t.k) + ' · ' + UI.esc(t.by) + '</div><span class="sub" style="margin-left:auto">' + UI.relTime(t.at) + '</span></div>';
    });
    UI.drawer(a.id + ' · 告警详情', body,
      (a.status !== '已闭环' ? '<button class="btn primary" data-f="adv">推进处置</button>' : '') + '<button class="btn" data-f="c">关闭</button>', 580);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var adv = d.querySelector('[data-f="adv"]');
    if (adv) adv.addEventListener('click', function () {
      var idx = order.indexOf(a.status);
      a.status = order[Math.min(idx + 1, order.length - 1)];
      a.timeline.push({ k: a.status, by: D.PEOPLE[0], at: Date.now() });
      if (a.status === '已闭环') {
        a.owner = D.PEOPLE[0];
        var dev = D.DEVICES.filter(function (x) { return x.id === a.dev; })[0];
        if (dev && dev.state === '告警') dev.state = '运行';
        window.LTH_LOG('告警', '告警闭环', a.id);
        UI.toast(a.id + ' 已闭环，设备 ' + a.dev + ' 状态联动恢复');
      } else {
        window.LTH_LOG('告警', '推进告警处置', a.id);
      }
      if (window.LTH_REFRESH_BADGES) window.LTH_REFRESH_BADGES();
      UI.closeDrawer();
      if (st.tab === 'list') renderList(root); else renderTimeline(root);
    });
  }
})();
