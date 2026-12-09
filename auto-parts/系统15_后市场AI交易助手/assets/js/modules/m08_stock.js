/* 成均AI · 后市场 AI 交易助手 — M08 库存联动 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { wh: '全部', state: '全部', kw: '' };
  var STATES = ['全部', '正常', '紧缺', '预警'];

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function skuState(s) {
    if (s.stock < s.min) return '预警';
    if (s.stock < s.min * 1.5) return '紧缺';
    return '正常';
  }
  function stateBadge(stt) {
    var map = { '正常': 'green', '紧缺': 'amber', '预警': 'red' };
    return '<span class="badge ' + map[stt] + '"><i class="dot"></i>' + stt + '</span>';
  }

  function filtered() {
    return D.SKUS.filter(function (s) {
      if (st.wh !== '全部' && s.wh !== st.wh) return false;
      if (st.state !== '全部' && skuState(s) !== st.state) return false;
      if (st.kw) {
        if ((s.id + s.name + s.oe + s.cat).toUpperCase().indexOf(st.kw.toUpperCase()) < 0) return false;
      }
      return true;
    });
  }

  function warns() {
    return D.SKUS.filter(function (s) { return s.stock < s.min; });
  }

  page('m08', function (root) {
    var list = filtered();
    var warnList = warns();
    var html = '<div class="page-head"><div><div class="page-title">库存联动<span class="tag">STOCK LINK</span></div>' +
      '<div class="page-desc">库存查询 · 仓位定位 · 预警高亮 · 缺货替换推荐 · 采纳联动询价</div></div>' +
      '<div class="page-actions"><span class="badge red"><i class="dot"></i>' + warnList.length + ' 个预警 SKU</span></div></div>';

    /* 预警卡片条 */
    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">';
    warnList.forEach(function (s) {
      var sub = D.SUBSTITUTES.filter(function (x) { return x.from === s.id; })[0];
      html += '<div class="order-card stock-warn" data-sku="' + s.id + '">' +
        '<div class="oc-id">' + UI.esc(s.id) + ' · 预警</div>' +
        '<div class="oc-title">' + UI.esc(s.name) + '</div>' +
        '<div class="oc-meta"><span class="mono" style="color:var(--red)">库存 ' + s.stock + ' / ' + s.min + '</span>' +
        (sub ? '<button class="btn sm primary" data-adopt="' + sub.from + '" style="height:24px">采纳替换</button>' : '') + '</div></div>';
    });
    html += '</div>';

    html += '<div class="toolbar">' +
      ['全部'].concat(D.WAREHOUSES).map(function (w) {
        return '<button class="filter-chip ' + (st.wh === w ? 'on' : '') + '" data-wh="' + w + '">' + w + '</button>';
      }).join('') +
      '<span style="width:8px"></span>' +
      STATES.map(function (s) {
        return '<button class="filter-chip ' + (st.state === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<input class="input" id="s-search" placeholder="搜索 SKU / 名称 / OE 码…" value="' + UI.esc(st.kw) + '" style="width:230px"></div>';

    html += '<div class="card"><table class="tbl"><thead><tr>' +
      '<th>SKU</th><th>配件名称</th><th>OE 码</th><th>品类</th><th>价格</th><th>库存</th><th>仓位</th><th>仓库</th><th>状态</th><th>操作</th></tr></thead><tbody>';
    if (!list.length) html += '<tr><td colspan="10">' + UI.empty('无匹配库存') + '</td></tr>';
    list.forEach(function (s) {
      var stt = skuState(s);
      var cls = stt === '预警' ? 'stock-warn' : stt === '紧缺' ? 'stock-low' : '';
      var ratio = Math.min(100, Math.round(s.stock / (s.min * 2) * 100));
      html += '<tr class="' + cls + '" data-sku="' + s.id + '"><td class="mono">' + UI.esc(s.id) + '</td>' +
        '<td>' + UI.esc(s.name) + '</td><td><span class="oem-tag">' + UI.esc(s.oe) + '</span></td>' +
        '<td>' + UI.esc(s.cat) + '</td><td><span class="amt">' + UI.fmtMoney(s.price) + '</span></td>' +
        '<td><div style="display:flex;align-items:center;gap:6px"><span class="num" style="width:52px">' + s.stock + ' / ' + s.min + '</span>' +
        '<span class="stock-bar" style="flex:1;width:50px"><i style="width:' + ratio + '%;background:' + (stt === '预警' ? 'var(--red)' : stt === '紧缺' ? 'var(--amber)' : 'var(--green)') + '"></i></span></div></td>' +
        '<td class="mono">' + UI.esc(s.loc) + '</td><td>' + UI.esc(s.wh) + '</td>' +
        '<td>' + stateBadge(stt) + '</td>' +
        '<td><button class="btn sm" data-detail="' + s.id + '">详情</button></td></tr>';
    });
    html += '</tbody></table></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-wh]').forEach(function (c) {
      c.addEventListener('click', function () { st.wh = c.getAttribute('data-wh'); window.TX_MODS.m08.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-st]').forEach(function (c) {
      c.addEventListener('click', function () { st.state = c.getAttribute('data-st'); window.TX_MODS.m08.render(document.getElementById('content')); });
    });
    root.querySelector('#s-search').addEventListener('input', function () { st.kw = this.value; });
    root.querySelector('#s-search').addEventListener('keydown', function (e) { if (e.key === 'Enter') window.TX_MODS.m08.render(document.getElementById('content')); });
    root.querySelectorAll('[data-sku]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (e.target.closest('button')) return; openDetail(tr.getAttribute('data-sku')); });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-adopt]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); adoptSub(b.getAttribute('data-adopt')); });
    });
  });

  function openDetail(id) {
    var s = D.SKUS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var stt = skuState(s);
    var hist = D.PRICE_HISTORY[s.id] || [];
    var sub = D.SUBSTITUTES.filter(function (x) { return x.from === s.id; })[0];
    var body = '<div class="sec-title" style="margin-top:0">SKU 详情</div>' +
      '<div class="kv"><div class="kk">SKU</div><div class="kv-v mono">' + UI.esc(s.id) + '</div>' +
      '<div class="kk">配件名称</div><div class="kv-v" style="font-weight:600">' + UI.esc(s.name) + '</div>' +
      '<div class="kk">OE 码</div><div class="kv-v"><span class="oem-tag">' + UI.esc(s.oe) + '</span></div>' +
      '<div class="kk">品类</div><div class="kv-v">' + UI.esc(s.cat) + '</div>' +
      '<div class="kk">参考价格</div><div class="kv-v"><span class="amt big">' + UI.fmtMoney(s.price) + '</span></div>' +
      '<div class="kk">库存</div><div class="kv-v">' + s.stock + ' 件（警戒线 ' + s.min + '）' + stateBadge(stt) + '</div>' +
      '<div class="kk">仓位 / 仓库</div><div class="kv-v">' + UI.esc(s.loc) + ' · ' + UI.esc(s.wh) + '</div></div>';

    body += '<div class="sec-title">近 12 月价格走势</div>' + UI.sparkline(hist, 420, 80, '#fbbf24');
    body += '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">最新参考价 <b class="amt">' + UI.fmtMoney(hist[hist.length - 1]) + '</b></div>';

    if (sub) {
      var to = D.SKUS.filter(function (x) { return x.id === sub.to; })[0];
      body += '<div class="sec-title">缺货替换推荐</div>' +
        '<div class="review-card low"><div class="rv-head"><span class="badge amber">推荐替换</span><span style="font-size:12px;font-weight:600">' + UI.esc(to ? to.name : sub.to) + '</span></div>' +
        '<div style="font-size:11.5px;color:var(--text2)">' + UI.esc(sub.note) + ' · ' + (to ? UI.fmtMoney(to.price) + ' · 库存 ' + to.stock : '') + '</div>' +
        '<div style="margin-top:8px"><button class="btn sm primary" data-adopt="' + sub.from + '">' + UI.icon('check', 12) + ' 采纳替换</button></div></div>';
    }
    UI.drawer('SKU 详情 · ' + s.id, body, '<button class="btn" data-f="c">关闭</button>', 520);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelector('[data-adopt]') && d.querySelector('[data-adopt]').addEventListener('click', function () { UI.closeDrawer(); adoptSub(sub.from); });
  }

  function adoptSub(fromId) {
    var sub = D.SUBSTITUTES.filter(function (x) { return x.from === fromId; })[0];
    if (!sub) return;
    var to = D.SKUS.filter(function (x) { return x.id === sub.to; })[0];
    var from = D.SKUS.filter(function (x) { return x.id === sub.from; })[0];
    if (!to || !from) return;
    /* 库存变化：替代件扣减，缺货件需求消化 */
    to.stock = Math.max(0, to.stock - 1);
    from.stock = Math.max(0, from.stock - 1);
    /* 联动询价 */
    var cust = D.CUSTOMERS[0];
    D.INQUIRIES.unshift({
      id: 'RT-' + (6400 + Math.floor(Math.random() * 90)), custId: cust.id, cust: cust.name,
      part: to.name, sku: to.id, oe: to.oe, qty: 1, target: Math.round(to.price * 0.94), budget: Math.round(to.price * 0.94),
      status: '待处理', priority: '高', time: Date.now(), owner: D.PEOPLE[0], note: '替换件采纳', quoteId: null, orderId: null
    });
    window.TX_LOG('库存', '采纳缺货替换件', sub.from + ' → ' + sub.to);
    window.TX_REFRESH_BADGES();
    UI.toast('已采纳替换，库存已更新并生成询价');
    window.TX_MODS.m08.render(document.getElementById('content'));
  }
})();
