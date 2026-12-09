/* 成均AI · 灯塔工厂数据中台 — M03 数采点位流 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LTH__;
  var E = window.LTH_ENGINE;
  var st = { tab: 'live', group: '全部', page: 0, size: 12 };

  function page(id, render) {
    window.LTH_MODS = window.LTH_MODS || {};
    window.LTH_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var lostTotal = D.POINTS.filter(function (p) { return p.lost >= 0.3; }).length;
    var html = '<div class="page-head"><div><div class="page-title">数采点位流<span class="tag">DATA STREAM</span></div>' +
      '<div class="page-desc">实时滚动采集值 / 点位配置 / 丢包率 · 点位值每秒刷新</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>每秒刷新</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">点位总数</div><div class="v">' + D.POINTS.length + ' <small>个</small></div><div class="d">8 分组</div></div>' +
      '<div class="kpi"><div class="k">采集频率</div><div class="v">1 <small>Hz</small></div><div class="d">秒级实时</div></div>' +
      '<div class="kpi"><div class="k">平均丢包率</div><div class="v">0.2 <small>%</small></div><div class="d">目标 &lt; 0.5%</div></div>' +
      '<div class="kpi"><div class="k">丢包超阈值点位</div><div class="v">' + lostTotal + ' <small>个</small></div><div class="d">需关注</div></div></div>';

    html += '<div class="tabs" style="margin-top:12px">' +
      '<div class="tab' + (st.tab === 'live' ? ' on' : '') + '" data-tab="live">点位流（实时）</div>' +
      '<div class="tab' + (st.tab === 'config' ? ' on' : '') + '" data-tab="config">点位配置</div></div>';
    html += '<div id="m03-body" style="margin-top:12px"></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () { st.tab = t.getAttribute('data-tab'); window.LTH_MODS.m03.render(document.getElementById('content')); });
    });
    if (st.tab === 'live') renderLive(root); else renderConfig(root);
  });

  function groupChips(root) {
    return '<div class="toolbar">' +
      ['全部'].concat(D.POINT_GROUPS.map(function (g) { return g.g; })).map(function (g) {
        return '<button class="filter-chip ' + (st.group === g ? 'on' : '') + '" data-g="' + g + '">' + g + '</button>';
      }).join('') + '</div>';
  }

  function renderLive(root) {
    var box = root.querySelector('#m03-body');
    box.innerHTML = '<div class="card">' + groupChips(root) + '<div class="point-rain" style="padding:10px"><div id="rain" style="max-height:480px;overflow-y:auto"></div></div></div>';
    box.querySelectorAll('[data-g]').forEach(function (c) {
      c.addEventListener('click', function () { st.group = c.getAttribute('data-g'); renderLive(root); });
    });
    function rain() {
      var list = D.POINTS.filter(function (p) { return st.group === '全部' || p.group === st.group; }).slice(0, 60);
      var host = root.querySelector('#rain');
      if (!host) return;
      host.innerHTML = list.map(function (p) {
        var v = E.live.points[p.id];
        return '<div class="pt-row" data-p="' + p.id + '"><span class="pt-id">' + p.id + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:11px">' + UI.esc(p.name) + ' <span class="sub">· ' + UI.esc(p.devName) + '</span></div>' +
          '<div class="sub" style="font-size:9.5px;color:var(--text3)">量程 ' + p.min + ' ~ ' + p.max + ' ' + p.unit + '</div></div>' +
          '<span class="pt-val pt-tick">' + v + ' ' + p.unit + '</span>' +
          (p.lost >= 0.3 ? '<span class="badge amber">丢包 ' + p.lost + '%</span>' : '') + '</div>';
      }).join('');
      host.querySelectorAll('[data-p]').forEach(function (el) {
        el.addEventListener('click', function () { openPoint(el.getAttribute('data-p')); });
      });
    }
    rain();
    E.on('points', rain);
  }

  function renderConfig(root) {
    var box = root.querySelector('#m03-body');
    var list = D.POINTS.filter(function (p) { return st.group === '全部' || p.group === st.group; });
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    box.innerHTML = '<div class="card">' + groupChips(root) +
      '<span class="spacer" style="flex:1"></span><button class="btn sm" data-csv>导出点位清单</button></div>' +
      '<table class="tbl"><thead><tr><th>点位</th><th>名称</th><th>分组</th><th>设备</th><th>量程</th><th>当前值</th><th>丢包率</th><th>操作</th></tr></thead><tbody>' +
      slice.map(function (p) {
        return '<tr><td class="mono sub">' + UI.esc(p.id) + '</td><td>' + UI.esc(p.name) + '</td><td>' + UI.esc(p.group) + '</td><td class="sub">' + UI.esc(p.devName) + '</td>' +
          '<td class="mono sub">' + p.min + '~' + p.max + ' ' + p.unit + '</td><td class="pt-val num">' + E.live.points[p.id] + '</td>' +
          '<td class="num ' + (p.lost >= 0.3 ? 'count-warn' : 'count-ok') + '">' + p.lost + '%</td>' +
          '<td><button class="btn sm" data-edit="' + p.id + '">配置</button></td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>共 ' + list.length + ' 个</span><div class="btns">';
    for (var i = 0; i < pages; i++) box.innerHTML += '<span class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    box.innerHTML += '</div></div>';
    box.querySelectorAll('[data-g]').forEach(function (c) {
      c.addEventListener('click', function () { st.group = c.getAttribute('data-g'); st.page = 0; renderConfig(root); });
    });
    box.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('点位清单.csv', ['点位', '名称', '分组', '设备', '量程', '丢包率'],
        list.map(function (p) { return [p.id, p.name, p.group, p.devName, p.min + '~' + p.max + p.unit, p.lost]; }));
      UI.toast('点位清单已导出');
    });
    box.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openEdit(b.getAttribute('data-edit'), root); });
    });
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderConfig(root); });
    });
    E.on('points', function () {
      list.slice(st.page * st.size, st.page * st.size + st.size).forEach(function (p, i) {
        var rows = root.querySelectorAll('#m03-body tbody tr');
        var cell = rows[i] ? rows[i].querySelector('.pt-val') : null;
        if (cell) cell.textContent = E.live.points[p.id];
      });
    });
  }

  function openPoint(id) {
    var p = D.POINTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    UI.drawer(p.id + ' · 点位详情', '<div class="kv"><div class="kk">点位</div><div class="kv-v mono">' + UI.esc(p.id) + '</div>' +
      '<div class="kk">名称</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">分组 / 单位</div><div class="kv-v">' + UI.esc(p.group) + ' · ' + p.unit + '</div>' +
      '<div class="kk">设备</div><div class="kv-v">' + UI.esc(p.devName) + '</div>' +
      '<div class="kk">量程</div><div class="kv-v mono">' + p.min + ' ~ ' + p.max + ' ' + p.unit + '</div>' +
      '<div class="kk">当前值</div><div class="kv-v"><span class="pt-val">' + E.live.points[p.id] + ' ' + p.unit + '</span></div>' +
      '<div class="kk">丢包率</div><div class="kv-v num">' + p.lost + '%</div></div>', '<button class="btn" data-f="c">关闭</button>', 500);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function openEdit(id, root) {
    var p = D.POINTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    UI.modal('点位配置 · ' + p.id, '<div class="kv"><div class="kk">点位</div><div class="kv-v">' + UI.esc(p.name) + ' · ' + UI.esc(p.group) + '</div></div>' +
      '<div class="form-row"><label class="label">采集频率</label><select class="select" id="pt-freq"><option>1 秒</option><option>2 秒</option><option>5 秒</option><option>10 秒</option></select></div>' +
      '<div class="form-row c2"><div><label class="label">量程下限</label><input class="input" id="pt-min" type="number" value="' + p.min + '"></div>' +
      '<div><label class="label">量程上限</label><input class="input" id="pt-max" type="number" value="' + p.max + '"></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">保存</button>');
    var m = document.querySelector('.modal');
    m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-f="ok"]').addEventListener('click', function () {
      p.min = +m.querySelector('#pt-min').value; p.max = +m.querySelector('#pt-max').value;
      window.LTH_LOG('点位', '调整点位采集配置', p.id);
      UI.closeModal(); UI.toast(p.id + ' 配置已保存');
      renderConfig(root);
    });
  }
})();
