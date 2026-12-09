/* 成均AI · 垂域大模型工作台 — M03 提示词工作区（流式打字机） */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { scene: 'SC-01', hist: [], timer: null, gen: null };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  function buildAnswer(q, sc) {
    var head = { 'SC-01': '研发辅助结论', 'SC-02': '营销文案建议', 'SC-03': '制造工艺回复', 'SC-04': '售后诊断建议', 'SC-05': '数据解读', 'SC-06': '合规审查意见' }[sc] || '生成结果';
    return head + '：针对「' + q + '」，结合垂域知识库检索，给出以下建议。\n' +
      '① 关键参数与约束已核对，符合现行工艺规范 [1]；\n' +
      '② 建议采用方案 A，兼顾成本与良率 [2]；\n' +
      '③ 需注意风险点：批次一致性波动，建议加严抽检 [3]。\n' +
      '以上结论由 CJ-LM 垂域模型生成，供业务侧采纳复核。';
  }

  function citations() {
    return [
      { tag: '[1]', src: '研发知识库 · 产品设计规范 2024 · 第 3.2 节' },
      { tag: '[2]', src: '制造工艺库 · 工艺参数卡 · 良率归因' },
      { tag: '[3]', src: '合规知识库 · 风险清单 · 批次一致性' }
    ];
  }

  page('m03', function (root) {
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    var quick = ['生成该零件工艺参数优化建议', '撰写制动片卖点文案', '诊断冷却液异常温升', '解读本月良率波动原因'];
    var html = '<div class="page-head"><div><div class="page-title">提示词工作区<span class="tag">PROMPT STUDIO</span></div>' +
      '<div class="page-desc">输入 → 流式生成 → 引用溯源 → 采纳 / 重新生成</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-clear">' + UI.icon('x', 13) + ' 清空会话</button></div></div>';

    html += '<div id="prompt-layout">';
    /* 左：会话 */
    html += '<div class="prompt-panel"><div class="pp-head">' + UI.icon('ai', 15) + ' 生成会话' +
      '<span class="badge green" style="margin-left:auto"><i class="dot"></i>流式引擎就绪</span></div>' +
      '<div class="pp-body" id="prompt-body"></div>' +
      '<div class="pp-input"><div class="quick-prompts" style="padding:0;border:none;margin-bottom:8px">' +
      quick.map(function (q) { return '<span class="prompt-chip" data-q="' + UI.esc(q) + '">' + q + '</span>'; }).join('') + '</div>' +
      '<div class="chat-input-row" style="padding:0;border:none"><textarea class="input" id="prompt-input" placeholder="输入业务问题，回车发送（Ctrl+Enter）"></textarea>' +
      '<button class="btn primary" id="btn-send">' + UI.icon('send', 13) + ' 发送</button></div></div></div>';
    /* 右：场景 + 引用溯源 */
    html += '<div style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 目标场景</div>' +
      D.SCENARIOS.map(function (s) {
        return '<button class="filter-chip ' + (st.scene === s.id ? 'on' : '') + '" data-sc="' + s.id + '" style="margin:3px 4px 0 0">' + UI.esc(s.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 引用溯源</div>' +
      '<div id="cite-list">' + citations().map(function (c) {
        return '<div class="cite-tag" data-c="' + UI.esc(c.tag) + '" style="display:inline-block;margin:3px 5px 0 0">' + c.tag + '</div>';
      }).join('') + '<p style="font-size:11px;color:var(--text3);margin-top:10px">点击引用标签查看知识来源</p></div>' +
      '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 本轮生成</div>' +
      '<div id="gen-meta" style="font-size:11px;color:var(--text3)">等待输入…</div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    renderHist(root);

    root.querySelector('#btn-send').addEventListener('click', send);
    root.querySelector('#prompt-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send();
    });
    root.querySelector('#btn-clear').addEventListener('click', function () {
      st.hist = [];
      renderHist(root);
      UI.toast('会话已清空');
    });
    root.querySelectorAll('[data-sc]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.scene = el.getAttribute('data-sc');
        var s = D.SCENARIOS.filter(function (x) { return x.id === st.scene; })[0];
        UI.toast('已切换场景：' + s.name);
      });
    });
    root.querySelectorAll('[data-q]').forEach(function (el) {
      el.addEventListener('click', function () { root.querySelector('#prompt-input').value = el.getAttribute('data-q'); send(); });
    });
    root.querySelectorAll('[data-c]').forEach(function (el) {
      el.addEventListener('click', function () {
        var c = citations().filter(function (x) { return x.tag === el.getAttribute('data-c'); })[0];
        UI.modal('引用溯源 · ' + c.tag, '<div class="kv"><div class="kk">引用</div><div class="kv-v mono">' + UI.esc(c.tag) + '</div>' +
          '<div class="kk">知识来源</div><div class="kv-v">' + UI.esc(c.src) + '</div>' +
          '<div class="kk">可信度</div><div class="kv-v"><span class="badge green"><i class="dot"></i>已向量化 · 高可信</span></div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });

    function send() {
      var input = root.querySelector('#prompt-input');
      var q = input.value.trim();
      if (!q) { UI.toast('请输入业务问题', 'warn'); return; }
      input.value = '';
      st.hist.push({ role: 'user', text: q });
      var sc = D.SCENARIOS.filter(function (x) { return x.id === st.scene; })[0];
      var answer = buildAnswer(q, st.scene);
      st.gen = { q: q, sc: sc, answer: answer, full: answer, done: false, chars: 0 };
      st.hist.push({ role: 'bot', text: '' });
      renderHist(root);
      var botIdx = st.hist.length - 1;
      var box = root.querySelector('#prompt-body');
      var meta = root.querySelector('#gen-meta');
      var start = Date.now();
      meta.textContent = '场景 ' + sc.name + ' · 生成中…';
      st.timer = setInterval(function () {
        if (!box.isConnected) { clearInterval(st.timer); st.timer = null; return; }
        var idx = st.hist[botIdx];
        var chunk = st.gen.answer.slice(0, st.gen.chars + 2);
        st.gen.chars += 2;
        idx.text = chunk;
        var typing = st.gen.chars < st.gen.answer.length;
        var msgs = box.querySelectorAll('.msg-gen');
        var last = msgs[msgs.length - 1];
        if (last) {
          last.querySelector('.bubble').innerHTML = UI.esc(idx.text).replace(/\n/g, '<br>') + (typing ? '<span class="type-cursor"></span>' : '');
        }
        if (!typing) {
          clearInterval(st.timer); st.timer = null;
          st.gen.done = true;
          meta.innerHTML = '场景 ' + UI.esc(sc.name) + ' · 完成 · ' + Math.round(st.gen.answer.length) + ' 字符 · ' + (Date.now() - start) + 'ms' +
            '<div style="margin-top:6px;display:flex;gap:8px"><button class="btn sm primary" data-adopt="' + botIdx + '">采纳</button><button class="btn sm" data-regen="' + botIdx + '">重新生成</button></div>';
          var meta2 = meta.querySelector('[data-adopt]');
          if (meta2) meta2.addEventListener('click', function () { adopt(botIdx, root); });
          var meta3 = meta.querySelector('[data-regen]');
          if (meta3) meta3.addEventListener('click', function () { regen(botIdx, root); });
        }
      }, 24);
    }

    function adopt(idx, root) {
      var item = st.hist[idx];
      var sc = st.gen && st.gen.sc;
      var na = {
        id: 'GA-' + String(1240 + D.ASSETS.length), scene: sc ? sc.name : '提示词工作区', sceneId: sc ? sc.id : 'SC-01',
        title: item.text.split('\n')[0].slice(0, 24), content: item.text,
        status: '待审核', by: D.PEOPLE[0], time: Date.now(), tokens: Math.round(item.text.length * 1.8), cites: 3, model: 'CJ-LM 通用底座'
      };
      D.ASSETS.unshift(na);
      window.VLW_LOG('提示词', '采纳生成内容', na.id);
      UI.toast('已采纳为生成资产 ' + na.id + '，待审核');
      window.VLW_REFRESH_BADGES();
    }
    function regen(idx, root) {
      var q = st.hist[idx - 1] ? st.hist[idx - 1].text : '';
      st.hist[idx].text = '';
      st.gen = { q: q, sc: st.gen && st.gen.sc, answer: buildAnswer(q + '（修订版）', st.scene), full: '', done: false, chars: 0 };
      var meta = root.querySelector('#gen-meta');
      meta.textContent = '重新生成中…';
      var box = root.querySelector('#prompt-body');
      var botIdx = idx;
      st.timer = setInterval(function () {
        if (!box.isConnected) { clearInterval(st.timer); st.timer = null; return; }
        var item = st.hist[botIdx];
        var chunk = st.gen.answer.slice(0, st.gen.chars + 2);
        st.gen.chars += 2;
        item.text = chunk;
        var typing = st.gen.chars < st.gen.answer.length;
        var msgs = box.querySelectorAll('.msg-gen');
        var last = msgs[msgs.length - 1];
        if (last) last.querySelector('.bubble').innerHTML = UI.esc(item.text).replace(/\n/g, '<br>') + (typing ? '<span class="type-cursor"></span>' : '');
        if (!typing) { clearInterval(st.timer); st.timer = null; }
      }, 24);
    }
  });

  function renderHist(root) {
    var box = root.querySelector('#prompt-body');
    if (!box) return;
    if (!st.hist.length) {
      box.innerHTML = '<div class="empty"><div class="big">✦</div>输入业务问题开始流式生成</div>';
      return;
    }
    box.innerHTML = st.hist.map(function (h) {
      var isUser = h.role === 'user';
      return '<div class="msg-gen ' + (isUser ? 'user' : 'bot') + '">' +
        '<div class="m-avatar">' + (isUser ? '成' : 'AI') + '</div>' +
        '<div class="bubble">' + UI.esc(h.text).replace(/\n/g, '<br>') + (h.role === 'bot' && st.gen && !st.gen.done && h === st.hist[st.hist.length - 1] ? '<span class="type-cursor"></span>' : '') + '</div></div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
})();
