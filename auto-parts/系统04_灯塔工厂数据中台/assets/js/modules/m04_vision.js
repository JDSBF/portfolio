/* 成均AI · 灯塔工厂数据中台 — M04 AI 视觉工位 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;
  var st = { st: '全部' };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m04', function (root) {
    var total = D.VISION_STATIONS.reduce(function (a, s) { return a + s.today; }, 0);
    var html = '<div class="page-head"><div><div class="page-title">AI 视觉工位<span class="tag">AI VISION</span></div>' +
      '<div class="page-desc">检出率 / 检出流 / 误报复核 · 4 个视觉工位全检</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>今日检出 ' + UI.fmtNum(total) + ' 件</span></div></div>';

    html += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">' +
      D.VISION_STATIONS.map(function (s) {
        return '<div class="model-card" data-v="' + s.id + '"><div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div style="font-size:12px;font-weight:600">' + UI.esc(s.name) + '</div><span class="badge green"><i class="dot"></i>运行中</span></div>' +
          '<div class="mc-acc" style="margin-top:8px">' + s.detect + '%</div>' +
          '<div class="sub" style="font-size:10px;color:var(--text3)">检出率 · 误报率 ' + s.false + '%</div>' +
          '<div class="metric-row" style="margin-top:8px"><span class="mk">今日检出</span><span class="mbar"><i style="width:' + Math.min(100, s.today / 50) + '%;background:#38bdf8"></i></span><span class="mv">' + s.today + '</span></div></div>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:12px">' +
      '<div class="card"><div class="card-title">' + UI.icon('eye', 14) + ' 检出流（实时）' +
      '<span class="spacer" style="flex:1"></span>' +
      ['全部'].concat(D.VISION_STATIONS.map(function (s) { return s.id; })).map(function (v) {
        return '<button class="filter-chip ' + (st.st === v ? 'on' : '') + '" data-fv="' + v + '">' + (v === '全部' ? '全部工位' : v) + '</button>';
      }).join('') + '</div><div id="vision-flow" style="max-height:420px;overflow-y:auto"></div></div>' +
      '<div class="card"><div class="card-title">' + UI.icon('scan', 14) + ' 误报复核 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（确认误报后下调误报率）</span></div>' +
      '<div id="false-review"></div></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-v]').forEach(function (c) {
      c.addEventListener('click', function () { openVision(c.getAttribute('data-v')); });
    });
    root.querySelectorAll('[data-fv]').forEach(function (c) {
      c.addEventListener('click', function () { st.st = c.getAttribute('data-fv'); renderFlow(root); });
    });
    renderFlow(root);
    renderFalse(root);

    E.on('vision', function () { renderFlow(root); });
  });

  function renderFlow(root) {
    var box = root.querySelector('#vision-flow');
    if (!box) return;
    var list = D.VISION_FLOW.filter(function (v) { return st.st === '全部' || v.st === st.st; }).slice(0, 30);
    box.innerHTML = list.map(function (v) {
      return '<div class="vision-row" style="cursor:default">' +
        '<div class="thumb' + (v.ok ? '' : ' def') + '">' + (v.ok ? 'OK' : 'NG') + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(v.item) + '</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">' + UI.esc(v.st) + ' · ' + UI.relTime(v.time) + '</div></div>' +
        '<span class="conf-badge">' + v.conf + '%</span></div>';
    }).join('');
  }

  function renderFalse(root) {
    var box = root.querySelector('#false-review');
    var falses = D.VISION_FLOW.filter(function (v) { return !v.ok && v.conf < 85; }).slice(0, 5);
    if (!falses.length) { box.innerHTML = UI.empty('暂无待复核误报'); return; }
    box.innerHTML = falses.map(function (v) {
      return '<div class="issue-row"><div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(v.item) + ' · 置信度 ' + v.conf + '%</div>' +
        '<div class="sub" style="font-size:10px;color:var(--text3)">' + UI.esc(v.st) + '</div></div>' +
        '<button class="btn sm primary" data-false="' + v.conf + '">确认误报</button></div>';
    }).join('');
    box.querySelectorAll('[data-false]').forEach(function (b) {
      b.addEventListener('click', function () {
        var stn = D.VISION_STATIONS[Math.floor(Math.random() * D.VISION_STATIONS.length)];
        stn.false = +Math.max(0.2, stn.false - 0.1).toFixed(1);
        window.LTH_LOG('视觉', '确认视觉误报', stn.id);
        UI.toast(stn.id + ' 误报率下调至 ' + stn.false + '%');
        window.LTH_MODS.m04.render(document.getElementById('content'));
      });
    });
  }

  function openVision(id) {
    var s = D.VISION_STATIONS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var model = D.MODELS.filter(function (m) { return m.st === s.id; })[0];
    var body = '<div class="kv"><div class="kk">工位</div><div class="kv-v">' + UI.esc(s.name) + '</div>' +
      '<div class="kk">检出率</div><div class="kv-v"><span class="count-chip count-ok">' + s.detect + '%</span></div>' +
      '<div class="kk">误报率</div><div class="kv-v num">' + s.false + '%</div>' +
      '<div class="kk">今日检出</div><div class="kv-v num">' + s.today + ' 件</div>' +
      '<div class="kk">部署模型</div><div class="kv-v mono">' + (model ? UI.esc(model.id + ' ' + model.name + ' ' + model.ver) : '—') + '</div></div>';
    body += '<div class="sec-title">近 24 小时检出趋势</div>';
    var trend = [];
    for (var i = 0; i < 24; i++) trend.push(s.detect - (Math.random() * 0.5));
    body += '<div style="background:#060d15;border:1px solid var(--line2);border-radius:9px;padding:10px">' + UI.sparkline(trend, 460, 60, '#38bdf8') + '</div>';
    UI.drawer(s.name + ' · 视觉工位', body, '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
