/* 成均AI · 质量人才认证平台 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { chat: [] };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT</span></div>' +
      '<div class="page-desc">学习辅导 · 考题生成 · 认证审查 · 运行记录</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      html += '<div class="agent-card"><div class="ac-head">' + UI.icon('bot', 18) + '<div><div style="font-size:13px;font-weight:600">' + UI.esc(a.name) + '</div><div class="sub">' + UI.esc(a.scope) + '</div></div>' +
        '<span class="badge green" style="margin-left:auto"><i class="dot"></i>' + a.status + '</span></div>' +
        '<div class="ac-stats"><div><div class="v num">' + a.today + '</div><div class="k">今日任务</div></div>' +
        '<div><div class="v num">' + a.acc + '%</div><div class="k">准确率</div></div>' +
        '<div><div class="v">' + UI.icon('okc', 16) + '</div><div class="k">健康</div></div></div>' +
        '<div style="margin-top:10px;display:flex;gap:6px">' +
        (a.id === 'AG-TUTOR' ? '<button class="btn sm primary" data-chat="1" style="flex:1">' + UI.icon('send', 12) + ' 发起辅导</button>' : '') +
        (a.id === 'AG-QUIZ' ? '<button class="btn sm primary" data-quizgen="1" style="flex:1">' + UI.icon('plus', 12) + ' 生成考题</button>' : '') +
        (a.id === 'AG-AUDIT' ? '<button class="btn sm primary" data-audit="1" style="flex:1">' + UI.icon('check', 12) + ' 执行审查</button>' : '') +
        '</div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('send', 14) + ' 学习辅导助手</div>' +
      '<div id="chat-box" style="height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:6px"></div>' +
      '<div class="chat-input-row"><input class="input" id="chat-inp" placeholder="输入质量知识疑问，如：什么是 CPK？"><button class="btn primary" id="chat-send">' + UI.icon('send', 14) + ' 发送</button></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能体运行记录</div><div id="agent-flow"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderChat(root);
    renderFlow(root);

    root.querySelector('[data-chat]').addEventListener('click', function () { root.querySelector('#chat-inp').focus(); });
    root.querySelector('#chat-send').addEventListener('click', sendChat);
    root.querySelector('#chat-inp').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendChat(); });
    var bQ = root.querySelector('[data-quizgen]');
    if (bQ) bQ.addEventListener('click', genQuiz);
    var bA = root.querySelector('[data-audit]');
    if (bA) bA.addEventListener('click', runAudit);
  });

  function renderChat(root) {
    var box = root.querySelector('#chat-box');
    if (!st.chat.length) {
      box.innerHTML = '<div class="empty">向学习辅导助手提问，获取知识点讲解</div>';
      return;
    }
    box.innerHTML = st.chat.map(function (m) {
      return '<div class="msg ' + m.role + '"><div class="m-avatar">' + (m.role === 'user' ? '我' : 'AI') + '</div>' +
        '<div><div class="bubble">' + UI.esc(m.text) + '</div><div class="m-meta"><span class="m-time">' + UI.relTime(m.time) + '</span></div></div></div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function sendChat() {
    var inp = document.getElementById('chat-inp');
    var q = inp.value.trim();
    if (!q) { UI.toast('请输入问题', 'warn'); return; }
    st.chat.push({ role: 'user', text: q, time: Date.now() });
    var reply = '关于「' + q + '」：建议先理解其判定标准与控制限的差别，再结合现场测量数据验证过程能力。完整课程可到「课程中心」学习相关章节。';
    setTimeout(function () {
      st.chat.push({ role: 'bot', text: reply, time: Date.now() });
      renderChat(document.getElementById('content'));
    }, 400);
    inp.value = '';
    renderChat(document.getElementById('content'));
    window.CERT_LOG('智能体协同', '学习辅导提问', q);
  }

  function genQuiz() {
    var topics = ['现场质量分析', '0km 缺陷', '市场反馈', '8D', 'SPC'];
    var tp = topics[Math.floor(Math.random() * topics.length)];
    D.QUESTIONS.push({
      id: 'Q-' + String(D.QUESTIONS.length + 1).padStart(2, '0'), topic: tp, diff: '进阶', pts: 15,
      stem: tp + ' 的现场执行关键要点是？',
      opts: ['以数据与标准为依据落地', '依赖个人经验判断', '无需记录追溯', '只关注产量'],
      ans: 0, course: 0
    });
    D.AGENT_FLOW.unshift({ time: Date.now(), agent: '考题生成智能体', task: '生成 1 道「' + tp + '」考题', need: 0 });
    D.NOTIFS.unshift({ t: '智能体', msg: '考题生成智能体：新增 1 道考题，题库共 ' + D.QUESTIONS.length + ' 题', time: Date.now() });
    window.CERT_LOG('智能体协同', '生成考题', tp);
    UI.toast('已生成 1 道「' + tp + '」考题，题库共 ' + D.QUESTIONS.length + ' 题');
    window.CERT_MODS.m11.render(document.getElementById('content'));
  }

  function runAudit() {
    var item = D.AGENT_FLOW.filter(function (f) { return f.need; })[0] || D.AGENT_FLOW[0];
    if (item) item.need = 0;
    D.AGENT_FLOW.unshift({ time: Date.now(), agent: '认证审查智能体', task: '完成 1 份认证申请材料审查（通过）', need: 0 });
    window.CERT_LOG('智能体协同', '认证审查', '通过');
    UI.toast('认证审查智能体已执行 1 次材料审查');
    window.CERT_MODS.m11.render(document.getElementById('content'));
    window.CERT_REFRESH_BADGES();
  }

  function renderFlow(root) {
    var box = root.querySelector('#agent-flow');
    box.innerHTML = D.AGENT_FLOW.slice(0, 9).map(function (f) {
      return '<div class="act-item"><span class="tm">' + UI.relTime(f.time) + '</span><div style="flex:1"><div style="font-size:12px">' + UI.esc(f.agent) + '</div><div class="sub">' + UI.esc(f.task) + '</div></div>' +
        (f.need ? '<span class="badge amber">待处理</span>' : '') + '</div>';
    }).join('');
  }
})();
