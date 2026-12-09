/* 成均AI · 对话式配件查询 — M02 对话工作台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;
  var E = window.CHAT_ENGINE;

  var st = { sel: 'CS-5000', msgs: {}, filter: '' };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  function seedMsg(sid) {
    if (st.msgs[sid]) return st.msgs[sid];
    var s = D.SESSIONS.filter(function (x) { return x.id === sid; })[0];
    var cards = E.recommend(s.intent, s.vehicle).map(function (p) { return p.id; });
    st.msgs[sid] = [
      { who: 'user', text: s.intent === '适配确认' ? '我的车是 ' + s.vehicle + '，想查适配配件' : '我想查询' + s.intent.replace('查询', '') },
      { who: 'bot', text: '已识别到「' + s.intent + '」，为您推荐以下高匹配配件：', cards: cards }
    ];
    return st.msgs[sid];
  }

  function sessions() {
    if (!st.filter) return D.SESSIONS;
    return D.SESSIONS.filter(function (s) { return s.channel === st.filter || s.status === st.filter; });
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">对话工作台<span class="tag">CONSOLE</span></div>' +
      '<div class="page-desc">手机壳内流式回复 · 配件推荐卡点击询价 · 左侧会话列表切换</div></div>' +
      '<div class="page-actions"><button class="btn sm" data-new>' + UI.icon('plus', 12) + ' 新建会话</button></div></div>';

    html += '<div id="chat-layout">' +
      '<div class="session-list"><div style="padding:12px 13px;border-bottom:1px solid var(--line)"><input class="input" id="sess-filter" placeholder="筛选会话 / 渠道 / 状态"></div>' +
      '<div id="sess-list" style="flex:1;overflow-y:auto"></div></div>' +
      '<div class="phone-shell"><div class="phone-notch"></div><div class="phone-screen">' +
      '<div class="phone-status"><span>09:41</span><span id="phone-title">对话式配件查询</span><span>▲ 5G</span></div>' +
      '<div class="phone-body" id="phone-body"></div>' +
      '<div class="phone-quick" id="phone-quick"></div>' +
      '<div class="phone-input-row"><input class="input" id="phone-input" placeholder="描述车型或配件需求…"><button class="btn primary" id="phone-send">' + UI.icon('send', 13) + '</button></div>' +
      '</div></div></div>';

    root.innerHTML = html;
    renderSessions(root);
    renderChat(root);

    root.querySelector('#sess-filter').addEventListener('input', function () {
      st.filter = this.value.trim();
      renderSessions(root);
    });
    root.querySelector('[data-new]').addEventListener('click', function () {
      var nid = 'CS-' + (9999 + Object.keys(st.msgs).length);
      D.SESSIONS.unshift({ id: nid, channel: '网页', customer: '车主 · 尾号 ' + (1000 + Math.floor(Math.random() * 9000)), intent: '车型识别', partId: null, partName: '', status: '询价中', msgCount: 0, time: Date.now(), tags: [], vehicle: 'PL-08A', agent: D.PEOPLE[0] });
      st.sel = nid; st.msgs[nid] = [{ who: 'bot', text: '您好，请描述您的车辆平台或配件需求，我将为您精准适配。', cards: [] }];
      renderSessions(root); renderChat(root);
      UI.toast('已新建会话 ' + nid);
    });
    root.querySelector('#phone-send').addEventListener('click', function () { send(root); });
    root.querySelector('#phone-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(root); });
  });

  function renderSessions(root) {
    var box = root.querySelector('#sess-list');
    box.innerHTML = sessions().map(function (s) {
      return '<div class="session-item' + (st.sel === s.id ? ' on' : '') + '" data-sid="' + s.id + '">' +
        '<div class="t">' + UI.esc(s.customer) + '</div>' +
        '<div class="s">' + UI.esc(s.intent) + ' · ' + UI.esc(s.channel) + ' · ' + UI.relTime(s.time) + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-sid]').forEach(function (el) {
      el.addEventListener('click', function () { st.sel = el.getAttribute('data-sid'); renderSessions(root); renderChat(root); });
    });
  }

  function renderChat(root) {
    var body = root.querySelector('#phone-body');
    var msgs = seedMsg(st.sel);
    body.innerHTML = msgs.map(function (m, i) {
      var html = '';
      if (m.who === 'user') {
        html += '<div class="chat-bubble user">' + UI.esc(m.text) + '</div>';
      } else {
        html += '<div class="chat-bubble bot">' + UI.esc(m.text) + '</div>';
        (m.cards || []).forEach(function (cid) {
          var p = D.PARTS.filter(function (x) { return x.id === cid; })[0];
          if (p) html += partMini(p);
        });
      }
      return html;
    }).join('');
    body.innerHTML = msgs.length ? '' : '';
    body.innerHTML = msgs.map(function (m) {
      var h = m.who === 'user'
        ? '<div class="chat-bubble user">' + UI.esc(m.text) + '</div>'
        : '<div class="chat-bubble bot">' + UI.esc(m.text) + '</div>' + (m.cards || []).map(function (cid) {
          var p = D.PARTS.filter(function (x) { return x.id === cid; })[0];
          return p ? partMini(p) : '';
        }).join('');
      return h;
    }).join('');
    body.scrollTop = body.scrollHeight;

    /* 快捷词 */
    var quick = ['刹车片', '机油机滤', '火花塞', '雨刮', '电瓶', '适配确认', '转人工'];
    root.querySelector('#phone-quick').innerHTML = quick.map(function (q) {
      return '<span class="prompt-chip" data-q="' + q + '">' + q + '</span>';
    }).join('');
    root.querySelectorAll('#phone-quick [data-q]').forEach(function (c) {
      c.addEventListener('click', function () { sendText(root, c.getAttribute('data-q')); });
    });

    /* 询价按钮 */
    body.querySelectorAll('[data-inq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pid = b.getAttribute('data-inq');
        var p = D.PARTS.filter(function (x) { return x.id === pid; })[0];
        var s = D.SESSIONS.filter(function (x) { return x.id === st.sel; })[0];
        if (s) { s.status = '询价中'; s.partId = pid; s.partName = p.name; }
        window.CHAT_LOG('对话工作台', '回复客户询价', s.id + ' · ' + p.name);
        UI.toast('已发起询价：' + p.name + ' ¥' + p.price);
        window.CHAT_REFRESH_BADGES();
      });
    });
  }

  function partMini(p) {
    return '<div class="part-mini"><div class="pt">' + UI.icon('boxes', 12) + ' ' + UI.esc(p.name) + ' <span class="badge blue" style="margin-left:auto">匹配 ' + p.fitRate + '%</span></div>' +
      '<div class="pd">' + UI.esc(p.oe) + ' · ' + UI.esc(p.cat) + ' · 库存 ' + p.stock + '</div>' +
      '<div class="pr"><b>¥' + p.price + '</b><span>' + UI.esc(p.desc) + '</span>' +
      '<button class="btn sm primary" data-inq="' + p.id + '" style="margin-left:auto">' + UI.icon('send', 11) + ' 询价</button></div></div>';
  }

  function send(root) {
    var inp = root.querySelector('#phone-input');
    var t = inp.value.trim();
    if (!t) return;
    inp.value = '';
    sendText(root, t);
  }

  function sendText(root, t) {
    var msgs = seedMsg(st.sel);
    msgs.push({ who: 'user', text: t });
    var rep = E.reply(t);
    /* 流式回复容器 */
    msgs.push({ who: 'bot', text: '', cards: [], streaming: true });
    renderChat(root);
    var body = root.querySelector('#phone-body');
    var last = body.querySelector('.chat-bubble.bot:last-child');
    var idx = msgs.length - 1;
    E.stream(last, rep.head, function () {
      msgs[idx].streaming = false;
      msgs[idx].text = rep.head;
      msgs[idx].cards = rep.cards.map(function (p) { return p.id; });
      renderChat(root);
      var s = D.SESSIONS.filter(function (x) { return x.id === st.sel; })[0];
      if (s) { s.msgCount += 2; s.intent = rep.intent; }
    });
  }
})();
