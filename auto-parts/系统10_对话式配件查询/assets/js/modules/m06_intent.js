/* 成均AI · 对话式配件查询 — M06 意图与话术 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CHAT__;
  var E = window.CHAT_ENGINE;

  var st = { sel: null };

  function page(id, render) {
    window.CHAT_MODS = window.CHAT_MODS || {};
    window.CHAT_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">意图与话术<span class="tag">INTENT &amp; SCRIPT</span></div>' +
      '<div class="page-desc">16 类意图 · 30 条话术配置 · 测试台实时验证识别效果</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr;gap:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 意图库 <span class="sub" style="font-weight:400;color:var(--text3)">（' + D.INTENTS.length + ' 类）</span></div>' +
      '<div id="intent-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px"></div></div>';
    html += '<div><div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 话术测试台 <span class="sub" style="font-weight:400;color:var(--text3)">（输入客户话术验证识别）</span></div>' +
      '<div class="form-row"><input class="input" id="test-input" placeholder="例如：我的车刹车有异响"></div>' +
      '<button class="btn primary" id="test-go" style="width:100%">' + UI.icon('send', 12) + ' 运行识别</button>' +
      '<div id="test-result" style="margin-top:12px"></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('send', 14) + ' 话术配置 <span class="sub" style="font-weight:400;color:var(--text3)">（点击意图查看）</span></div><div id="script-list" style="max-height:260px;overflow-y:auto"></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderIntents(root);
    renderScripts(root, null);

    root.querySelectorAll('[data-intent]').forEach(function (c) {
      c.addEventListener('click', function () { st.sel = c.getAttribute('data-intent'); renderIntents(root); renderScripts(root, st.sel); });
    });
    root.querySelector('#test-go').addEventListener('click', function () {
      var t = root.querySelector('#test-input').value.trim();
      if (!t) { UI.toast('请输入测试话术', 'warn'); return; }
      var intent = E.detectIntent(t);
      var rep = E.reply(t);
      root.querySelector('#test-result').innerHTML = '<div class="kv"><div class="kk">识别意图</div><div class="kv-v"><span class="badge blue">' + intent + '</span></div>' +
        '<div class="kk">推荐配件</div><div class="kv-v">' + rep.cards.map(function (p) { return p.name; }).join('、') + '</div>' +
        '<div class="kk">回复预览</div><div class="kv-v">' + UI.esc(rep.head) + '</div></div>';
    });
  });

  function renderIntents(root) {
    var box = root.querySelector('#intent-grid');
    box.innerHTML = D.INTENTS.map(function (i) {
      return '<div class="intent-card' + (st.sel === i.name ? '" style="border-color:rgba(45,212,191,.5)' : '"') + '" data-intent="' + i.name + '">' +
        '<div class="ic-head"><span class="mono" style="color:var(--accent)">' + i.id + '</span><b style="font-size:12px;flex:1">' + UI.esc(i.name) + '</b>' +
        '<span class="badge ' + (i.status === '启用' ? 'green' : 'gray') + '">' + i.status + '</span></div>' +
        '<div class="sub" style="font-size:10.5px;color:var(--text3)">' + UI.esc(i.sample) + '</div>' +
        '<div style="font-size:10px;color:var(--text3);margin-top:5px">命中 ' + UI.fmtNum(i.hits) + ' 次</div></div>';
    }).join('');
    box.querySelectorAll('[data-intent]').forEach(function (c) {
      c.addEventListener('click', function () { st.sel = c.getAttribute('data-intent'); renderIntents(root); renderScripts(root, st.sel); });
    });
  }

  function renderScripts(root, intentName) {
    var box = root.querySelector('#script-list');
    var arr = intentName ? D.SCRIPTS.filter(function (s) { return s.intent === intentName; }) : D.SCRIPTS.slice(0, 8);
    if (!arr.length) { box.innerHTML = UI.empty('该意图暂无话术，点击下方新增'); }
    else {
      box.innerHTML = arr.map(function (s) {
        return '<div class="issue-row" data-script="' + s.id + '" style="cursor:pointer"><span class="badge ' + (s.status === '启用' ? 'green' : 'gray') + '" style="flex:none">' + s.type + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(s.content) + '</div><div class="sub" style="font-size:10px;color:var(--text3)">' + UI.esc(s.id) + ' · ' + UI.esc(s.channel) + '</div></div>' +
          '<button class="btn sm" data-edit="' + s.id + '">' + UI.icon('edit', 11) + '</button></div>';
      }).join('');
    }
    box.innerHTML += '<button class="btn sm" id="add-script" style="margin-top:6px">' + UI.icon('plus', 12) + ' 新增话术</button>';
    box.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openScript(b.getAttribute('data-edit')); });
    });
    box.querySelectorAll('[data-script]').forEach(function (row) {
      row.addEventListener('click', function () { openScript(row.getAttribute('data-script')); });
    });
    box.querySelector('#add-script').addEventListener('click', function () { openScript(null); });
  }

  function openScript(id) {
    var s = id ? D.SCRIPTS.filter(function (x) { return x.id === id; })[0] : { id: 'SP-NEW', intent: st.sel || '刹车片查询', type: '开场白', content: '', channel: '微信', status: '启用' };
    var body = '<div class="form-row c2"><div><div class="label">意图</div><select class="select" id="s-intent">' + D.INTENTS.map(function (i) { return '<option' + (i.name === s.intent ? ' selected' : '') + '>' + i.name + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">类型</div><select class="select" id="s-type">' + ['开场白', '配件推荐', '询价引导', '适配确认', '转人工', '结束语'].map(function (t) { return '<option' + (t === s.type ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="label">话术内容</div><div class="form-row"><textarea class="input" id="s-content" rows="3">' + UI.esc(s.content) + '</textarea></div>' +
      '<div class="form-row c2"><div><div class="label">渠道</div><select class="select" id="s-channel">' + ['微信', '小程序', '网页', 'API', '工单'].map(function (c) { return '<option' + (c === s.channel ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">状态</div><select class="select" id="s-status"><option>启用</option><option>停用</option></select></div></div>';
    var d = UI.modal(id ? '编辑话术 · ' + s.id : '新增话术', body, '<button class="btn primary" data-save>' + UI.icon('check', 12) + ' 保存</button><button class="btn" data-c>取消</button>', 520);
    d.querySelector('[data-c]').addEventListener('click', UI.closeModal);
    d.querySelector('[data-save]').addEventListener('click', function () {
      if (!id) {
        D.SCRIPTS.push({ id: 'SP-' + (200 + D.SCRIPTS.length), intent: d.querySelector('#s-intent').value, type: d.querySelector('#s-type').value, content: d.querySelector('#s-content').value, channel: d.querySelector('#s-channel').value, status: d.querySelector('#s-status').value });
      } else {
        s.intent = d.querySelector('#s-intent').value; s.type = d.querySelector('#s-type').value; s.content = d.querySelector('#s-content').value; s.channel = d.querySelector('#s-channel').value; s.status = d.querySelector('#s-status').value;
      }
      window.CHAT_LOG('意图与话术', '编辑意图话术', id || 'SP-NEW');
      UI.toast('话术已保存');
      UI.closeModal();
      window.CHAT_MODS.m06.render(document.getElementById('content'));
    });
  }
})();
