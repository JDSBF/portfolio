/* 成均AI · 对话式配件查询 — M09 渠道管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var total = D.CHANNELS.reduce(function (a, c) { return a + c.msgCount; }, 0);
    var html = '<div class="page-head"><div><div class="page-title">渠道管理<span class="tag">CHANNELS</span></div>' +
      '<div class="page-desc">5 个渠道接入 · 在线状态 · 消息量 · 点击卡片管理</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">接入渠道</div><div class="v">' + D.CHANNELS.length + '</div><div class="d">在线 ' + D.CHANNELS.filter(function (c) { return c.online; }).length + ' 个</div></div>' +
      '<div class="kpi"><div class="k">累计消息量</div><div class="v">' + UI.fmtNum(total) + '</div><div class="d">全部渠道</div></div>' +
      '<div class="kpi"><div class="k">今日消息</div><div class="v">' + D.CHANNELS.reduce(function (a, c) { return a + c.today; }, 0) + '</div><div class="d">实时</div></div>' +
      '<div class="kpi"><div class="k">离线渠道</div><div class="v">' + D.CHANNELS.filter(function (c) { return !c.online; }).length + '</div><div class="d">需关注</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(5,1fr);margin-top:12px" id="channel-grid"></div>';
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('globe', 14) + ' 渠道消息量分布</div><div id="channel-bars"></div></div>';

    root.innerHTML = html;
    renderChannels(root);
    renderBars(root);
  });

  function renderChannels(root) {
    var box = root.querySelector('#channel-grid');
    box.innerHTML = D.CHANNELS.map(function (c) {
      return '<div class="part-card" data-ch="' + c.id + '"><div class="pc-head"><span class="mono" style="color:var(--accent)">' + c.id + '</span>' +
        '<b style="font-size:12.5px;flex:1">' + UI.esc(c.name) + '</b></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3);margin-bottom:6px">' + UI.esc(c.type) + '</div>' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:8px"><span class="num" style="color:#d1faf1">' + UI.fmtNum(c.today) + '</span><span class="sub" style="font-size:10px;color:var(--text3)">今日消息</span></div>' +
        '<button class="btn sm ' + (c.online ? 'primary' : '') + '" data-toggle="' + c.id + '" style="width:100%">' + (c.online ? '● 在线' : '○ 离线') + '</button></div>';
    }).join('');
    box.querySelectorAll('[data-toggle]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-toggle');
        var c = D.CHANNELS.filter(function (x) { return x.id === id; })[0];
        c.online = !c.online;
        window.CHAT_LOG('渠道管理', '配置渠道在线状态', c.id + ' → ' + (c.online ? '在线' : '离线'));
        UI.toast(c.name + ' 已' + (c.online ? '上线' : '离线'));
        window.CHAT_REFRESH_BADGES();
        renderChannels(root);
        renderBars(root);
      });
    });
    box.querySelectorAll('[data-ch]').forEach(function (c) {
      c.addEventListener('click', function () { openChannel(c.getAttribute('data-ch')); });
    });
  }

  function renderBars(root) {
    var box = root.querySelector('#channel-bars');
    var max = Math.max.apply(null, D.CHANNELS.map(function (c) { return c.msgCount; }));
    box.innerHTML = D.CHANNELS.map(function (c) {
      return '<div class="metric-row"><div class="mk">' + UI.esc(c.name) + '</div>' +
        '<div class="mbar"><i style="width:' + (c.msgCount / max * 100) + '%;background:linear-gradient(90deg,#0d9488,#2dd4bf)"></i></div>' +
        '<div class="mv">' + UI.fmtNum(c.msgCount) + '</div></div>';
    }).join('');
  }

  function openChannel(id) {
    var c = D.CHANNELS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var body = '<div class="kv"><div class="kk">渠道</div><div class="kv-v">' + UI.esc(c.name) + ' · ' + UI.esc(c.type) + '</div>' +
      '<div class="kk">在线状态</div><div class="kv-v">' + (c.online ? '<span class="badge green">在线</span>' : '<span class="badge gray">离线</span>') + '</div>' +
      '<div class="kk">累计 / 今日消息</div><div class="kv-v num">' + UI.fmtNum(c.msgCount) + ' / ' + c.today + '</div>' +
      '<div class="kk">负责客服</div><div class="kv-v">' + UI.esc(c.agent) + '</div></div>';
    body += '<div class="sec-title">接入配置</div><div class="kv"><div class="kk">接入方式</div><div class="kv-v mono">' + (c.type === 'API' ? 'Webhook 回调' : '扫码 / 嵌入脚本') + '</div>' +
      '<div class="kk">鉴权</div><div class="kv-v mono">AppSecret · 已配置</div></div>';
    UI.drawer(c.id + ' · 渠道详情', body, '<button class="btn" data-c>关闭</button>', 480);
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
