/* 成均AI · 灯塔工厂数据中台 — M01 数据中台总览 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m01', function (root) {
    var online = D.DEVICES.filter(function (d) { return d.online; }).length;
    var rate = +(online / D.DEVICES.length * 100).toFixed(1);
    var pipeOk = D.PIPES.filter(function (p) { return p.status === '运行中'; }).length;
    var activeAlarms = D.ALARMS.filter(function (a) { return a.status !== '已闭环'; }).length;
    var storm = D.ALARMS.filter(function (a) { return a.level === '严重' && a.status !== '已闭环'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">数据中台总览<span class="tag">OVERVIEW</span></div>' +
      '<div class="page-desc">设备在线率 / 边缘节点 / 数据管道健康 / 告警风暴 · 质量异常发现从天级到分钟级</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>数据引擎运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi" style="cursor:pointer" data-go="m02"><div class="k">设备在线率</div><div class="v">' + rate + ' <small>%</small></div><div class="d">' + online + '/' + D.DEVICES.length + ' 台在线</div></div>' +
      '<div class="kpi" style="cursor:pointer" data-go="m09"><div class="k">边缘节点</div><div class="v">' + D.EDGE_NODES.length + ' <small>个</small></div><div class="d">8/8 在线 · 心跳正常</div></div>' +
      '<div class="kpi" style="cursor:pointer" data-go="m09"><div class="k">数据管道健康</div><div class="v">' + pipeOk + ' <small>/' + D.PIPES.length + '</small></div><div class="d">2 条需关注</div></div>' +
      '<div class="kpi" style="cursor:pointer" data-go="m05"><div class="k">告警风暴</div><div class="v" style="color:' + (storm > 3 ? '#f87171' : '') + '">' + storm + ' <small>严重</small></div><div class="d">未闭环告警 ' + activeAlarms + ' 条</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">';
    /* 点位雨预览 */
    html += '<div class="point-rain" style="padding:14px"><div class="card-title">' + UI.icon('graph', 14) + ' 数采点位流（每秒刷新）' +
      '<span class="badge green" style="margin-left:4px"><i class="dot"></i>LIVE</span><span class="more" data-go="m03">进入点位流 →</span></div>' +
      '<div id="rain-host" style="max-height:300px;overflow-y:auto"></div></div>';
    /* 管道健康 */
    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 数据管道健康 <span class="more" data-go="m09">全部 →</span></div><div id="pipe-mini"></div>' +
      '<div class="card-title" style="margin-top:14px">' + UI.icon('bell', 14) + ' 实时告警风暴 <span class="more" data-go="m05">全部 →</span></div><div id="alarm-mini"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderRain(root);
    renderPipeMini(root);
    renderAlarmMini(root);

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });

    E.on('points', function () { renderRain(root); });
    E.on('alarm', function () { renderAlarmMini(root); });
  });

  function renderRain(root) {
    var box = root.querySelector('#rain-host');
    if (!box) return;
    var pts = D.POINTS.slice(0, 24);
    box.innerHTML = pts.map(function (p) {
      var v = E.live.points[p.id];
      var pct = (v - p.min) / (p.max - p.min) * 100;
      return '<div class="pt-row" data-p="' + p.id + '"><span class="pt-id">' + p.id + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:11px">' + UI.esc(p.name) + ' <span class="sub">· ' + UI.esc(p.devName) + '</span></div>' +
        '<div class="pipe-meter" style="height:4px;margin-top:3px"><i style="width:' + Math.max(4, pct) + '%"></i></div></div>' +
        '<span class="pt-val pt-tick">' + v + ' ' + p.unit + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-p]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m03'; });
    });
  }

  function renderPipeMini(root) {
    var box = root.querySelector('#pipe-mini');
    box.innerHTML = D.PIPES.map(function (p) {
      var cls = p.status === '运行中' ? 'count-ok' : p.status === '积压' ? 'count-warn' : 'count-err';
      return '<div class="metric-row"><span class="mk" style="width:120px">' + UI.esc(p.name) + '</span>' +
        '<span class="mbar"><i style="width:' + (p.status === '运行中' ? 100 : p.status === '积压' ? 55 : 30) + '%;background:' + (p.status === '运行中' ? '#34d399' : p.status === '积压' ? '#f5b03c' : '#f87171') + '"></i></span>' +
        '<span class="mv count-chip ' + cls + '">' + p.status + '</span></div>';
    }).join('');
  }

  function renderAlarmMini(root) {
    var box = root.querySelector('#alarm-mini');
    var list = D.ALARMS.filter(function (a) { return a.status !== '已闭环'; }).slice(0, 6);
    if (!list.length) { box.innerHTML = UI.empty('暂无未闭环告警'); return; }
    box.innerHTML = list.map(function (a) {
      return '<div class="alarm-row' + (a.level === '严重' ? ' crit' : '') + '" data-a="' + a.id + '">' +
        '<span class="badge ' + (a.level === '严重' ? 'red' : a.level === '一般' ? 'amber' : 'blue') + '">' + a.level + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(a.devName) + ' · ' + UI.esc(a.desc) + '</div>' +
        '<div class="mono sub" style="font-size:10px">' + UI.esc(a.id) + ' · ' + UI.relTime(a.time) + '</div></div>' + UI.statusBadge(a.status) + '</div>';
    }).join('');
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m05'; });
    });
  }
})();
