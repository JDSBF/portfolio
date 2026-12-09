/* 成均AI · 后市场 AI 交易助手 — M03 智能询价 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { sessionId: D.SESSIONS[0].id, msgs: D.SESSIONS[0].msgs.slice(), matrix: null, matrixSel: {} };

  var PROMPTS = ['涡轮增压器总成', '前制动片套装', '铱金火花塞 40 支', '最优价比对', '批量询价'];

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function curSession() {
    return D.SESSIONS.filter(function (s) { return s.id === st.sessionId; })[0];
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能询价<span class="tag">SMART INQUIRY</span></div>' +
      '<div class="page-desc">聊天式询价 · 快捷提示词 · 批量比价矩阵 · 一键生成报价单</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-batch="1">' + UI.icon('boxes', 14) + ' 批量询价</button></div></div>';

    html += '<div id="agent-layout">';
    /* 左侧会话列表 */
    html += '<div class="session-list"><div class="card-title" style="padding:12px 13px;margin:0">' + UI.icon('history', 14) + ' 询价会话</div>';
    D.SESSIONS.forEach(function (s) {
      html += '<div class="session-item' + (st.sessionId === s.id ? ' on' : '') + '" data-ses="' + s.id + '">' +
        '<div class="t">' + UI.esc(s.title) + '</div><div class="s">' + UI.esc(s.msgs[s.msgs.length - 1].text) + ' · ' + UI.relTime(s.time) + '</div></div>';
    });
    html += '<div class="session-item" data-new="1" style="color:var(--accent)">' + UI.icon('plus', 13) + ' 新建询价会话</div></div>';

    /* 右侧聊天 + 矩阵 */
    html += '<div>';
    html += '<div class="chat-panel" style="height:auto;min-height:340px">' +
      '<div class="chat-head">' + UI.icon('bot', 16) + '<span style="font-weight:600">智能询价智能体</span>' +
      '<span class="agent-tag" style="color:var(--accent);background:rgba(251,191,36,.08);border-color:rgba(251,191,36,.25)">AG-IQ</span>' +
      '<span class="badge green" style="margin-left:auto"><i class="dot"></i>在线</span></div>' +
      '<div class="chat-body" id="inq-chat" style="max-height:340px;overflow-y:auto"></div>' +
      '<div class="quick-prompts">' +
      PROMPTS.map(function (p) { return '<span class="prompt-chip" data-p="' + p + '">' + p + '</span>'; }).join('') + '</div>' +
      '<div class="chat-input-row"><input class="input" id="inq-input" placeholder="输入配件名 / OE 码 / 数量…">' +
      '<button class="btn primary" id="inq-send">' + UI.icon('send', 14) + ' 发送</button></div></div>';

    /* 比价矩阵 */
    html += '<div class="card" id="matrix-panel" style="margin-top:12px;display:' + (st.matrix ? 'block' : 'none') + '">' +
      '<div class="card-title">' + UI.icon('graph', 14) + ' 比价矩阵 <span class="sub" style="font-size:10.5px;color:var(--text3);font-weight:400">（点击单元格选价 · 绿色为最优）</span></div>' +
      '<div id="matrix-box"></div>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:10px"><span style="font-size:12px;color:var(--text2)" id="matrix-hint">尚未选价</span>' +
      '<button class="btn primary" id="matrix-submit" style="margin-left:auto">' + UI.icon('edit', 14) + ' 生成报价单</button></div></div>';
    html += '</div></div>';

    root.innerHTML = html;

    renderChat(root);
    if (st.matrix) renderMatrix(root);

    /* 会话切换 */
    root.querySelectorAll('[data-ses]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.sessionId = el.getAttribute('data-ses');
        var s = curSession();
        st.msgs = s.msgs.slice();
        window.TX_MODS.m03.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-new]').addEventListener('click', function () {
      var s = { id: 'CS-' + (100 + D.SESSIONS.length), title: '新询价会话', time: Date.now(), msgs: [{ role: 'bot', text: '您好，我是智能询价智能体，请描述您要询价的配件。' }] };
      D.SESSIONS.unshift(s);
      st.sessionId = s.id; st.msgs = s.msgs.slice();
      window.TX_MODS.m03.render(document.getElementById('content'));
    });

    /* 快捷提示词 */
    root.querySelectorAll('[data-p]').forEach(function (c) {
      c.addEventListener('click', function () { send(root, c.getAttribute('data-p')); });
    });
    root.querySelector('#inq-send').addEventListener('click', function () {
      var v = root.querySelector('#inq-input').value.trim();
      if (v) send(root, v);
    });
    root.querySelector('#inq-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var v = this.value.trim(); if (v) send(root, v); }
    });

    /* 批量询价 */
    root.querySelector('[data-batch]').addEventListener('click', openBatch);
    root.querySelector('#matrix-submit').addEventListener('click', submitMatrix);
  });

  function send(root, text) {
    var s = curSession();
    if (!s) return;
    s.msgs.push({ role: 'user', text: text });
    st.msgs = s.msgs.slice();
    var reply = buildReply(text);
    s.msgs.push({ role: 'bot', text: reply });
    st.msgs = s.msgs.slice();
    /* 生成询价记录联动 */
    var iq = makeInquiryFromText(text);
    if (iq) {
      D.INQUIRIES.unshift(iq);
      window.TX_LOG('询价', '提交新询价', iq.id);
      window.TX_REFRESH_BADGES();
    }
    renderChat(root);
  }

  function buildReply(text) {
    if (text.indexOf('批量') >= 0) return '已进入批量询价模式，请点击右上角"批量询价"勾选 SKU 后生成比价矩阵。';
    if (text.indexOf('火花塞') >= 0 || text.indexOf('铱金') >= 0) return '铱金火花塞 OE-SP-06H905 匹配 SP-1004，库存 240 件，批量价 ¥91/支。';
    if (text.indexOf('制动') >= 0) return '前制动片套装 OE-BP-8K001 匹配 SP-1002，库存 68 件，CP-B2 报价最优 ¥365/套。';
    if (text.indexOf('增压') >= 0 || text.indexOf('涡轮') >= 0) return '涡轮增压器总成 OE-TG-7H145 匹配 SP-1001，库存 12 件，建议发起比价。';
    return '已记录询价需求，正在拉取 5 家供应站报价，稍后可在报价单模块确认。';
  }

  function makeInquiryFromText(text) {
    var sku = null;
    if (text.indexOf('增压') >= 0 || text.indexOf('涡轮') >= 0) sku = D.SKUS[0];
    else if (text.indexOf('制动片') >= 0) sku = D.SKUS[1];
    else if (text.indexOf('火花塞') >= 0) sku = D.SKUS[3];
    else if (text.indexOf('滤清') >= 0) sku = D.SKUS[4];
    else sku = D.SKUS[Math.floor(Math.random() * D.SKUS.length)];
    var cust = D.CUSTOMERS[0];
    var qty = 1;
    var m = text.match(/(\d+)\s*(件|支|套|个)/);
    if (m) qty = parseInt(m[1], 10) || 1;
    return {
      id: 'RT-' + (6300 + Math.floor(Math.random() * 90)), custId: cust.id, cust: cust.name,
      part: sku.name, sku: sku.id, oe: sku.oe, qty: qty, target: Math.round(sku.price * 0.94), budget: Math.round(sku.price * 0.94) * qty,
      status: '待处理', priority: '中', time: Date.now(), owner: D.PEOPLE[0], note: '会话询价', quoteId: null, orderId: null
    };
  }

  function renderChat(root) {
    var box = root.querySelector('#inq-chat');
    if (!box) return;
    box.innerHTML = st.msgs.map(function (m) {
      var isUser = m.role === 'user';
      return '<div class="msg ' + (isUser ? 'user' : 'bot') + '">' +
        '<div class="m-avatar">' + (isUser ? '我' : 'AI') + '</div>' +
        '<div><div class="bubble">' + UI.esc(m.text) + '</div>' +
        '<div class="m-meta"><span class="m-time">' + (isUser ? D.PEOPLE[0] : '智能询价智能体') + '</span></div></div></div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function openBatch() {
    var body = '<div style="font-size:11.5px;color:var(--text3);margin-bottom:8px">勾选需要比价的 SKU（默认全选前 10 个）</div>';
    body += '<div style="max-height:340px;overflow-y:auto">';
    D.SKUS.slice(0, 10).forEach(function (s, i) {
      body += '<label class="chk-item" style="display:flex;align-items:center;gap:9px;padding:7px 8px;border-radius:8px;cursor:pointer">' +
        '<input type="checkbox" class="bchk" data-sku="' + s.id + '" checked style="accent-color:#d97706">' +
        '<span style="flex:1;font-size:12.5px">' + UI.esc(s.name) + '</span>' +
        '<span class="mono" style="font-size:10px;color:var(--text3)">' + UI.esc(s.oe) + '</span></label>';
    });
    body += '</div>';
    UI.modal('批量询价 · 选择 SKU', body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('graph', 14) + ' 生成比价矩阵</button>', 520);
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var ids = [];
      document.querySelectorAll('.modal .bchk').forEach(function (c) { if (c.checked) ids.push(c.getAttribute('data-sku')); });
      if (ids.length < 2) { UI.toast('请至少选择 2 个 SKU', 'warn'); return; }
      var matrix = [];
      ids.forEach(function (skuId) {
        var sku = D.SKUS.filter(function (x) { return x.id === skuId; })[0];
        D.SUPPLIERS.forEach(function (sup) {
          matrix.push({ sku: sku.id, part: sku.name, supplier: sup.id, supName: sup.name, price: Math.round(sku.price * sup.factor) });
        });
      });
      st.matrix = { skus: ids, cells: matrix };
      st.matrixSel = {};
      window.TX_LOG('询价', '批量询价生成比价矩阵', ids.length + ' SKU');
      UI.closeModal();
      UI.toast('已生成比价矩阵（' + ids.length + ' SKU × ' + D.SUPPLIERS.length + ' 供应站）');
      window.TX_MODS.m03.render(document.getElementById('content'));
    });
  }

  function renderMatrix(root) {
    var box = root.querySelector('#matrix-box');
    var panel = root.querySelector('#matrix-panel');
    if (panel) panel.style.display = 'block';
    if (!box || !st.matrix) return;
    var skus = st.matrix.skus.map(function (id) { return D.SKUS.filter(function (x) { return x.id === id; })[0]; });
    /* 计算每 SKU 最优价 */
    var best = {};
    skus.forEach(function (s) {
      var cells = st.matrix.cells.filter(function (c) { return c.sku === s.id; });
      var mn = Math.min.apply(null, cells.map(function (c) { return c.price; }));
      best[s.id] = mn;
    });
    var html = '<div class="matrix-wrap"><table class="matrix"><thead><tr><th>SKU / 配件</th>' +
      D.SUPPLIERS.map(function (sup) { return '<th>' + UI.esc(sup.name) + '<div style="font-weight:400;font-size:9px">' + sup.delivery + '</div></th>'; }).join('') + '</tr></thead><tbody>';
    skus.forEach(function (s) {
      html += '<tr><td style="white-space:nowrap"><div style="font-size:12px">' + UI.esc(s.name) + '</div><div class="mono" style="font-size:9.5px;color:var(--text3)">' + s.oe + '</div></td>';
      D.SUPPLIERS.forEach(function (sup) {
        var c = st.matrix.cells.filter(function (x) { return x.sku === s.id && x.supplier === sup.id; })[0];
        var key = c.sku + '|' + c.supplier;
        var sel = st.matrixSel[key];
        var isBest = c.price === best[s.id];
        html += '<td><span class="cell' + (sel ? ' on' : '') + (isBest ? ' best' : '') + '" data-key="' + key + '" data-sku="' + c.sku + '" data-sup="' + c.supplier + '" data-price="' + c.price + '">' +
          '<span class="cp">' + UI.fmtMoney(c.price) + '</span><span class="cd">' + sup.delivery + '</span></span></td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    box.innerHTML = html;
    box.querySelectorAll('[data-key]').forEach(function (cell) {
      cell.addEventListener('click', function () {
        var key = cell.getAttribute('data-key');
        if (st.matrixSel[key]) { delete st.matrixSel[key]; cell.classList.remove('on'); }
        else {
          var sku = cell.getAttribute('data-sku');
          Object.keys(st.matrixSel).forEach(function (k) { if (k.indexOf(sku + '|') === 0) delete st.matrixSel[k]; });
          st.matrixSel[key] = { sku: cell.getAttribute('data-sku'), sup: cell.getAttribute('data-sup'), price: parseInt(cell.getAttribute('data-price'), 10) };
          renderMatrix(root);
          return;
        }
        updateHint(root);
      });
    });
    updateHint(root);
  }

  function updateHint(root) {
    var n = Object.keys(st.matrixSel).length;
    var hint = root.querySelector('#matrix-hint');
    if (hint) hint.textContent = n ? ('已选 ' + n + ' 项报价') : '尚未选价';
  }

  function submitMatrix() {
    var keys = Object.keys(st.matrixSel);
    if (!keys.length) { UI.toast('请先点击单元格选择报价', 'warn'); return; }
    var cust = D.CUSTOMERS[0];
    var n = 0;
    keys.forEach(function (k) {
      var sel = st.matrixSel[k];
      var sku = D.SKUS.filter(function (x) { return x.id === sel.sku; })[0];
      var sup = D.SUPPLIERS.filter(function (x) { return x.id === sel.sup; })[0];
      D.QUOTES.unshift({
        id: 'QT-' + (7300 + n), inquiry: 'RT-' + (6300 + n),
        cust: cust.name, part: sku.name, sku: sku.id, qty: 2, price: sel.price, total: sel.price * 2,
        supplier: sup.name, supplierId: sup.id, status: '待确认', time: Date.now(), owner: D.PEOPLE[0], orderId: null
      });
      n++;
    });
    window.TX_LOG('询价', '比价矩阵生成报价单', n + ' 张');
    window.TX_REFRESH_BADGES();
    st.matrix = null; st.matrixSel = {};
    UI.toast('已生成 ' + n + ' 张待确认报价单');
    window.TX_MODS.m03.render(document.getElementById('content'));
  }
})();
