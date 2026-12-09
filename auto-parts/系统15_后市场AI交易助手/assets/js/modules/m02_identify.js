/* 成均AI · 后市场 AI 交易助手 — M02 配件识别 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { result: null, scanning: false, timer: null };
  var rcCounter = 0;

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">配件识别<span class="tag">PART IDENTIFY</span></div>' +
      '<div class="page-desc">标签拍照 · AI 识别 · OE 码匹配 · 置信度评估 · 一键加入询价</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>识别智能体运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.2fr">';

    /* 左侧：上传 + 结果卡 */
    html += '<div>';
    html += '<div class="ident-drop" id="ident-drop">' +
      '<div class="big-ic">' + UI.icon('upload', 30) + '</div>' +
      '<div style="font-size:13.5px;font-weight:600">点击上传配件标签照片</div>' +
      '<div style="font-size:11px;color:var(--text3);margin-top:4px">支持 OE 标签 / 铭牌 / 条码 · 识别后自动匹配 SKU</div>' +
      '<div class="scan-line"></div></div>';

    html += '<div id="ident-result" style="margin-top:12px"></div>';
    html += '</div>';

    /* 右侧：历史识别记录 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 历史识别记录' +
      '<span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400;margin-left:4px">（点击载入结果）</span></div>' +
      '<div style="max-height:520px;overflow-y:auto">';
    D.RECOGNITIONS.forEach(function (r) {
      var sku = D.SKUS.filter(function (s) { return s.id === r.sku; })[0];
      html += '<div class="issue-row" data-rc="' + r.id + '">' +
        '<span class="conf-badge" style="flex:none;background:rgba(251,191,36,.08);border-color:rgba(251,191,36,.2);color:var(--accent)">' + r.conf + '%</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.part) + '</div>' +
        '<div class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(r.oe) + ' · ' + UI.esc(r.sku) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        (sku && sku.stock < sku.min ? '<span class="badge red">库存预警</span>' : '<span class="badge green">' + (sku ? '库存 ' + sku.stock : '—') + '</span>') + '</div>';
    });
    html += '</div></div>';
    html += '</div>';

    root.innerHTML = html;

    if (st.result) renderResult(root);

    var drop = root.querySelector('#ident-drop');
    drop.addEventListener('click', function () { startScan(root); });

    root.querySelectorAll('[data-rc]').forEach(function (r) {
      r.addEventListener('click', function () {
        var rec = D.RECOGNITIONS.filter(function (x) { return x.id === r.getAttribute('data-rc'); })[0];
        if (rec) { st.result = rec; renderResult(root); }
      });
    });
  });

  function startScan(root) {
    if (st.scanning) return;
    st.scanning = true;
    var drop = root.querySelector('#ident-drop');
    drop.classList.add('scanning');
    drop.querySelector('.big-ic').innerHTML = UI.icon('scan', 30);
    drop.querySelector('div:nth-child(2)').textContent = '识别中，正在扫描标签特征…';
    st.timer = setTimeout(function () {
      if (!root.isConnected) return;
      var sku = D.SKUS[Math.floor(Math.random() * D.SKUS.length)];
      rcCounter++;
      var rec = {
        id: 'RC-' + (4000 + rcCounter), sku: sku.id, part: sku.name, oe: sku.oe,
        conf: 93 + Math.floor(Math.random() * 6), price: sku.price, stock: sku.stock,
        time: Date.now(), owner: D.PEOPLE[0], imgLabel: '实时识别'
      };
      D.RECOGNITIONS.unshift(rec);
      st.result = rec;
      st.scanning = false;
      window.TX_LOG('识别', '识别配件', rec.id + ' ' + rec.oe);
      renderResult(root);
      UI.toast('识别完成 · ' + rec.part + ' · 置信度 ' + rec.conf + '%');
      window.TX_REFRESH_BADGES();
    }, 1300);
  }

  function renderResult(root) {
    var box = root.querySelector('#ident-result');
    if (!box || !st.result) { box.innerHTML = ''; return; }
    var r = st.result;
    var sku = D.SKUS.filter(function (s) { return s.id === r.sku; })[0];
    var low = sku && sku.stock < sku.min;
    box.innerHTML = '<div class="ident-result">' +
      '<div class="conf-ring"><div class="conf-num">' + r.conf + '%</div><div style="font-size:9.5px;color:var(--text3)">置信度</div></div>' +
      '<div class="sec-title" style="margin-top:0">识别结果</div>' +
      '<div class="kv"><div class="kk">配件名称</div><div class="kv-v" style="font-weight:600">' + UI.esc(r.part) + '</div>' +
      '<div class="kk">OE 码</div><div class="kv-v"><span class="oem-tag">' + UI.esc(r.oe) + '</span></div>' +
      '<div class="kk">SKU</div><div class="kv-v mono">' + UI.esc(r.sku) + '</div>' +
      '<div class="kk">库存 / 仓位</div><div class="kv-v">' + r.stock + ' 件 · ' + UI.esc(sku ? sku.loc : '—') + (low ? ' <span class="badge red">低于警戒线</span>' : '') + '</div>' +
      '<div class="kk">参考价格</div><div class="kv-v"><span class="amt big">' + UI.fmtMoney(r.price) + '</span></div>' +
      '<div class="kk">识别人</div><div class="kv-v">' + UI.esc(r.owner) + ' · ' + UI.relTime(r.time) + '</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">' +
      '<button class="btn primary" data-act="inquire">' + UI.icon('send', 14) + ' 加入询价</button>' +
      '<button class="btn" data-act="stock">' + UI.icon('boxes', 14) + ' 查看库存</button>' +
      '<button class="btn ghost" data-act="rescan">' + UI.icon('refresh', 14) + ' 重新识别</button></div></div>';

    box.querySelector('[data-act="inquire"]').addEventListener('click', function () {
      var cust = D.CUSTOMERS[0];
      var iq = {
        id: 'RT-' + (6200 + Math.floor(Math.random() * 90)), custId: cust.id, cust: cust.name,
        part: r.part, sku: r.sku, oe: r.oe, qty: 1, target: Math.round(r.price * 0.94), budget: Math.round(r.price * 0.94),
        status: '待处理', priority: '中', time: Date.now(), owner: D.PEOPLE[0], note: '来自识别', quoteId: null, orderId: null
      };
      D.INQUIRIES.unshift(iq);
      window.TX_LOG('识别', '识别结果加入询价', iq.id);
      window.TX_REFRESH_BADGES();
      UI.toast('已生成询价 ' + iq.id);
    });
    box.querySelector('[data-act="stock"]').addEventListener('click', function () {
      location.hash = '#/m08';
    });
    box.querySelector('[data-act="rescan"]').addEventListener('click', function () {
      st.result = null;
      renderResult(root);
      startScan(root);
    });
  }
})();
