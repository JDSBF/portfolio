/* 成均AI · 灯塔工厂数据中台 — M02 设备全连接 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var st = { ws: '全部', state: '全部', page: 0, size: 10 };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var online = D.DEVICES.filter(function (d) { return d.online; }).length;
    var alarm = D.DEVICES.filter(function (d) { return d.state === '告警'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">设备全连接<span class="tag">IOT CONNECT</span></div>' +
      '<div class="page-desc">设备拓扑 / 连接状态 / 边缘节点 · 物联网全连接</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + online + ' 台在线</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">设备总数</div><div class="v">' + D.DEVICES.length + ' <small>台</small></div><div class="d">4 车间</div></div>' +
      '<div class="kpi"><div class="k">在线设备</div><div class="v">' + online + ' <small>台</small></div><div class="d">在线率 ' + (online / D.DEVICES.length * 100).toFixed(0) + '%</div></div>' +
      '<div class="kpi"><div class="k">告警设备</div><div class="v">' + alarm + ' <small>台</small></div><div class="d">需关注</div></div>' +
      '<div class="kpi"><div class="k">边缘节点</div><div class="v">' + D.EDGE_NODES.length + ' <small>个</small></div><div class="d">全在线</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('boxes', 14) + ' 设备拓扑（点击设备下钻 · 颜色表示状态）</div>' +
      '<svg id="dev-svg" viewBox="0 0 920 360"></svg></div>';

    html += '<div class="card" style="margin-top:12px"><div class="toolbar">' +
      ['全部'].concat(D.WORKSHOPS).map(function (w) { return '<button class="filter-chip ' + (st.ws === w ? 'on' : '') + '" data-w="' + w + '">' + w + '</button>'; }).join('') +
      '<span style="width:1px;height:20px;background:var(--line)"></span>' +
      ['全部', '运行', '告警', '离线'].map(function (s) { return '<button class="filter-chip ' + (st.state === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><span class="sub" style="font-size:10.5px;color:var(--text3)">共 ' + D.DEVICES.length + ' 台</span></div>' +
      '<div id="dev-table"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-w]').forEach(function (c) {
      c.addEventListener('click', function () { st.ws = c.getAttribute('data-w'); st.page = 0; renderTable(root); });
    });
    root.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.state = c.getAttribute('data-s'); st.page = 0; renderTable(root); });
    });
    drawTopo(root);
    renderTable(root);
  });

  function drawTopo(root) {
    var svg = root.querySelector('#dev-svg');
    var g = '';
    var W = 920;
    D.WORKSHOPS.forEach(function (ws, wi) {
      var x = 20 + wi * 230;
      g += '<text x="' + (x + 60) + '" y="28" font-size="12" fill="#8fa9bd" font-weight="700">' + UI.esc(ws) + '</text>';
      g += '<rect x="' + x + '" y="40" width="210" height="120" rx="10" fill="#0c1824" stroke="#22445f"/>';
      var devs = D.DEVICES.filter(function (d) { return d.ws === ws; });
      devs.forEach(function (d, i) {
        var dx = x + 18 + (i % 5) * 40, dy = 56 + Math.floor(i / 5) * 48;
        var cls = !d.online ? 'dev-off' : d.state === '告警' ? 'dev-warn' : 'dev-on';
        g += '<g class="dev-node" data-d="' + d.id + '" transform="translate(' + dx + ',' + dy + ')">' +
          '<rect class="dv-box" x="0" y="0" width="34" height="34" rx="7"/>' +
          '<circle class="' + cls + '" cx="6" cy="6" r="3"/>' +
          '<text class="dv-id" x="6" y="18">' + d.id.split('-')[1] + '</text>' +
          '<text class="dv-label" x="6" y="29">' + d.type.slice(0, 4) + '</text></g>';
      });
      /* 边缘节点连接 */
      var en = D.EDGE_NODES[wi % D.EDGE_NODES.length];
      g += '<line class="dev-edge" x1="' + (x + 105) + '" y1="' + 160 + '" x2="' + (x + 105) + '" y2="' + 210 + '"/>';
      g += '<g class="dev-node" data-en="' + en.id + '" transform="translate(' + (x + 70) + ',210)">' +
        '<rect class="dv-box" x="0" y="0" width="70" height="40" rx="8"/>' +
        '<text class="dv-id" x="8" y="17">' + UI.esc(en.id) + '</text>' +
        '<text class="dv-label" x="8" y="31">' + UI.esc(en.protocol) + '</text></g>';
      g += '<text x="' + (x + 70) + '" y="272" font-size="9" fill="#5f7284">负载 ' + en.load + '%</text>';
    });
    svg.innerHTML = g;
    svg.querySelectorAll('[data-d]').forEach(function (el) {
      el.addEventListener('click', function () { openDevice(el.getAttribute('data-d')); });
    });
    svg.querySelectorAll('[data-en]').forEach(function (el) {
      el.addEventListener('click', function () { openEdge(el.getAttribute('data-en')); });
    });
  }

  function renderTable(root) {
    var box = root.querySelector('#dev-table');
    var list = D.DEVICES.filter(function (d) {
      var ok = true;
      if (st.ws !== '全部') ok = ok && d.ws === st.ws;
      if (st.state !== '全部') ok = ok && d.state === st.state;
      return ok;
    });
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    box.innerHTML = '<table class="tbl"><thead><tr><th>编号</th><th>设备名称</th><th>车间</th><th>类型</th><th>边缘节点</th><th>协议</th><th>状态</th><th>运行时长</th></tr></thead><tbody>' +
      slice.map(function (d) {
        return '<tr data-d="' + d.id + '"><td class="mono sub">' + UI.esc(d.id) + '</td><td>' + UI.esc(d.name) + '</td><td class="sub">' + UI.esc(d.ws) + '</td><td>' + UI.esc(d.type) + '</td>' +
          '<td class="mono sub">' + UI.esc(d.edge) + '</td><td class="sub">' + UI.esc(d.protocol) + '</td>' +
          '<td><span class="badge ' + (d.state === '运行' ? 'green' : d.state === '告警' ? 'amber' : 'gray') + '"><i class="dot"></i>' + d.state + '</span></td>' +
          '<td class="sub num">' + UI.relTime(d.since) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>共 ' + list.length + ' 台</span><div class="btns">';
    for (var i = 0; i < pages; i++) box.innerHTML += '<span class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    box.innerHTML += '</div></div>';
    box.querySelectorAll('[data-d]').forEach(function (tr) {
      tr.addEventListener('click', function () { openDevice(tr.getAttribute('data-d')); });
    });
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderTable(root); });
    });
  }

  function openDevice(id) {
    var d = D.DEVICES.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    var pts = D.POINTS.filter(function (p) { return p.dev === d.id; }).slice(0, 6);
    var body = '<div class="kv"><div class="kk">设备</div><div class="kv-v">' + UI.esc(d.name) + '</div>' +
      '<div class="kk">车间 / 类型</div><div class="kv-v">' + UI.esc(d.ws) + ' · ' + UI.esc(d.type) + '</div>' +
      '<div class="kk">边缘节点</div><div class="kv-v mono">' + UI.esc(d.edge) + ' · ' + UI.esc(d.protocol) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v"><span class="badge ' + (d.state === '运行' ? 'green' : d.state === '告警' ? 'amber' : 'gray') + '">' + d.state + '</span></div>' +
      '<div class="kk">IP / 点位</div><div class="kv-v mono">' + UI.esc(d.ip) + ' · ' + d.points + ' 点位</div></div>';
    body += '<div class="sec-title">关联点位（实时值）</div>';
    if (!pts.length) body += UI.empty('暂无关联点位');
    pts.forEach(function (p) {
      body += '<div class="pt-row"><span class="pt-id">' + p.id + '</span><div style="flex:1">' + UI.esc(p.name) + '</div><span class="pt-val">' + E.live.points[p.id] + ' ' + p.unit + '</span></div>';
    });
    UI.drawer(d.name + ' · 设备详情', body, '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function openEdge(id) {
    var en = D.EDGE_NODES.filter(function (x) { return x.id === id; })[0];
    if (!en) return;
    UI.drawer(en.name, '<div class="kv"><div class="kk">节点</div><div class="kv-v">' + UI.esc(en.name) + '</div>' +
      '<div class="kk">所属车间</div><div class="kv-v">' + UI.esc(en.ws) + '</div>' +
      '<div class="kk">接入设备</div><div class="kv-v num">' + en.devices + ' 台</div>' +
      '<div class="kk">IP / 协议</div><div class="kv-v mono">' + UI.esc(en.ip) + ' · ' + UI.esc(en.protocol) + '</div>' +
      '<div class="kk">负载</div><div class="kv-v num">' + en.load + '%</div></div>', '<button class="btn" data-f="c">关闭</button>', 500);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
