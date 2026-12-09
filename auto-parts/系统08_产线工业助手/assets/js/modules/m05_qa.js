/* 成均AI · 产线工业助手 — M05 工艺知识问答 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { cat: '全部', msgs: [], busy: false };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  var CATS = ['工艺规程', '设备手册', '标准规范', '维护指南', '设计图纸'];

  function answer(q) {
    return '根据知识库检索结果，「' + q + '」涉及的工艺约束如下：该参数应在标准窗口内运行，超出时触发过程互锁并记录 SPC 事件。建议优先核对工装定位与来料批次，并结合历史案例横向展开。相关规范见下方引用文档。';
  }

  function cites() {
    return D.KNOWLEDGE.filter(function (k) { return k.status === '已向量化'; }).slice(0, 3);
  }

  page('m05', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">工艺知识问答<span class="tag">KNOWLEDGE Q&amp;A</span></div>' +
      '<div class="page-desc">知识库树 · RAG 问答 · 引用溯源标注 · 命中率 94.6%</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>RAG 检索 320ms</span></div></div>';

    html += '<div style="display:grid;grid-template-columns:280px 1fr;gap:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 知识库树</div>' +
      '<div class="ktree"><div class="kn' + (st.cat === '全部' ? ' on' : '') + '" data-cat="全部">' + UI.icon('boxes', 14) + ' 全部文档 <span class="cnt">' + D.KNOWLEDGE.length + '</span></div>' +
      CATS.map(function (c) {
        var n = D.KNOWLEDGE.filter(function (k) { return k.category === c; }).length;
        return '<div class="kn' + (st.cat === c ? ' on' : '') + '" data-cat="' + c + '">' + UI.icon('chev', 12) + ' ' + c + ' <span class="cnt">' + n + '</span></div>';
      }).join('') + '</div></div>';

    html += '<div class="chat-panel" style="height:calc(100vh - 250px);min-height:480px"><div class="chat-head">' + UI.icon('ai', 15) + ' <b style="font-size:13px">知识问答智能体</b><span class="agent-tag">AG-K</span></div>' +
      '<div class="chat-body" id="qa-chat"></div>' +
      '<div class="chat-input-row"><input class="input" id="qa-input" placeholder="提问，例如：密封圈压装公差标准是多少？">' +
      '<button class="btn primary" id="qa-send">' + UI.icon('send', 14) + ' 提问</button></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderChat(root);

    root.querySelectorAll('[data-cat]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.cat = el.getAttribute('data-cat');
        st.msgs.push({ role: 'sys', text: '已切换知识域：' + st.cat });
        renderChat(root);
        window.COP_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelector('#qa-send').addEventListener('click', sendQa);
    root.querySelector('#qa-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendQa(); });

    function sendQa() {
      var input = root.querySelector('#qa-input');
      var q = input.value.trim();
      if (!q || st.busy) return;
      input.value = '';
      st.msgs.push({ role: 'user', text: q });
      st.msgs.push({ role: 'bot', typing: true, text: '' });
      renderChat(root);
      st.busy = true;
      var cs = cites();
      setTimeout(function () {
        st.msgs[st.msgs.length - 1] = { role: 'bot', typing: false, text: answer(q), cites: cs };
        renderChat(root);
        st.busy = false;
        window.COP_LOG('问答', '工艺知识问答', '—');
      }, 450);
    }

    function renderChat(root) {
      var box = root.querySelector('#qa-chat');
      if (!box) return;
      if (!st.msgs.length) {
        box.innerHTML = '<div class="empty" style="padding:80px 0"><div class="big">' + UI.icon('ai', 30) + '</div>基于产品数据 + 工程文档的 RAG 问答<br><span style="font-size:11px">回答附引用溯源标注</span></div>';
        return;
      }
      box.innerHTML = st.msgs.map(function (m) {
        if (m.role === 'user') return '<div class="msg user"><div class="m-avatar">我</div><div class="bubble">' + UI.esc(m.text) + '</div></div>';
        if (m.role === 'sys') return '<div style="text-align:center;font-size:11px;color:var(--text3)">' + UI.esc(m.text) + '</div>';
        if (m.typing) return '<div class="msg bot"><div class="m-avatar">AI</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>';
        var citeHtml = (m.cites || []).map(function (c) { return '<span class="cite-tag" data-cite="' + c.id + '">' + UI.esc(c.id) + '</span>'; }).join('');
        return '<div class="msg bot"><div class="m-avatar">AI</div><div class="bubble">' + UI.esc(m.text) +
          '<div class="m-meta"><span>引用溯源</span>' + citeHtml + '</div></div></div>';
      }).join('');
      box.scrollTop = box.scrollHeight;
      box.querySelectorAll('[data-cite]').forEach(function (el) {
        el.addEventListener('click', function () { openCite(el.getAttribute('data-cite')); });
      });
    }
  });

  function openCite(id) {
    var k = D.KNOWLEDGE.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    UI.drawer('引用文档 · ' + k.id,
      '<div class="kv"><div class="kk">文档名称</div><div class="kv-v">' + UI.esc(k.name) + '</div>' +
      '<div class="kk">分类</div><div class="kv-v">' + UI.esc(k.category) + '</div>' +
      '<div class="kk">所属工位</div><div class="kv-v">' + UI.esc(k.station) + '</div>' +
      '<div class="kk">向量化</div><div class="kv-v">' + UI.statusBadge(k.status) + '</div>' +
      '<div class="kk">页数</div><div class="kv-v num">' + k.pages + '</div></div>' +
      '<div class="sec-title">引用片段</div><div class="code-box">' + UI.esc('该文档相关章节的语义片段将在此展示，支持追溯至原始页码。') + '</div>',
      '<button class="btn" data-c>关闭</button><button class="btn primary" data-go>前往知识库</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
    document.querySelector('.drawer [data-go]').addEventListener('click', function () { location.hash = '#/m06'; });
  }
})();
