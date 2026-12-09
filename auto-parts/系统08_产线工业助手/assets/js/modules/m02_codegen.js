/* 成均AI · 产线工业助手 — M02 代码生成 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { lang: '结构化文本(ST)', hl: true, msgs: [], busy: false, params: { setpoint: 23.0, tol: 0.02 } };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  function genCode(lang, p) {
    if (lang === 'Python') {
      return '# 拧紧扭矩补偿采集\nimport time\n\nSETPOINT = ' + p.setpoint + '\nTOL = ' + p.tol + '\n\ndef compensate(actual):\n    err = SETPOINT - actual\n    if abs(err) > TOL:\n        return SETPOINT + err * 0.5\n    return actual';
    }
    if (lang === '梯形图(LD)') {
      return '// 拧紧扭矩补偿（LD 转写）\n|----[ 实际 < ' + (p.setpoint - p.tol) + ' ]----( 补偿输出 )----|\n|----[ 实际 > ' + (p.setpoint + p.tol) + ' ]----( 减补偿 )----|';
    }
    return '// 拧紧扭矩补偿控制块\nFUNCTION_BLOCK TorqueComp\nVAR_INPUT\n    Actual   : REAL;   // 实测扭矩\nEND_VAR\nVAR_OUTPUT\n    Out      : REAL;   // 补偿后目标\nEND_VAR\n\nOut := LIMIT(' + (p.setpoint - p.tol) + ', Actual, ' + (p.setpoint + p.tol) + ');';
  }

  function highlight(code, lang) {
    var esc = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (!st.hl) return esc;
    return esc
      .replace(/(\/\/[^\n]*|#[^\n]*)/g, '<span class="code-cm">$1</span>')
      .replace(/\b(FUNCTION_BLOCK|VAR_INPUT|VAR_OUTPUT|END_VAR|END_FUNCTION_BLOCK|IF|THEN|ELSE|END_IF|RETURN|import|def|return)\b/g, '<span class="code-kw">$1</span>')
      .replace(/\b(LIMIT|time|abs|Serial)\b/g, '<span class="code-fn">$1</span>')
      .replace(/\b(\d+\.?\d*)\b/g, '<span class="code-num">$1</span>');
  }

  function term(lang, code) {
    return '<div class="term"><div class="term-head"><span class="tdot" style="background:#f87171"></span><span class="tdot" style="background:#f5b03c"></span><span class="tdot" style="background:#4ade80"></span>' +
      '<span>codegen.' + (lang.indexOf('ST') >= 0 ? 'st' : lang === 'Python' ? 'py' : 'ld') + ' — ' + lang + '</span><span class="tpath">~/copilot/generated</span></div>' +
      '<div class="term-body">' + highlight(code, lang) + '</div>' +
      '<div class="copybar"><button class="btn sm" data-copy>' + UI.icon('copy', 12) + ' 复制代码</button>' +
      '<button class="btn sm" data-param>' + UI.icon('edit', 12) + ' 参数带入</button>' +
      '<button class="btn sm primary" data-adopt>' + UI.icon('check', 12) + ' 采纳到仓库</button></div></div>';
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">代码生成<span class="tag">CODE GENERATION</span></div>' +
      '<div class="page-desc">对话式生成产线控制代码 · 代码块渲染 / 复制 / 参数带入 / 语法标注</div></div>' +
      '<div class="page-actions"><label class="label" style="margin:0;display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--text2)"><input type="checkbox" data-hl checked style="accent-color:#4ade80"> 语法高亮</label>' +
      '<button class="btn" data-clear>' + UI.icon('x', 14) + ' 清空会话</button></div></div>';

    html += '<div id="gen-layout" style="display:grid;grid-template-columns:250px 1fr;gap:12px;height:calc(100vh - 230px);min-height:500px">';
    html += '<div class="session-list"><div class="chat-head"><span>生成会话</span></div><div style="flex:1;overflow-y:auto;padding:8px">' +
      D.SESSIONS.filter(function (s) { return s.type === '代码生成'; }).slice(0, 8).map(function (s) {
        return '<div class="session-item' + (D.SESSIONS.indexOf(s) === 0 ? ' on' : '') + '" data-ss="' + s.id + '"><div class="t">' + UI.esc(s.title) + '</div><div class="s">' + UI.esc(s.agent) + ' · ' + UI.relTime(s.time) + '</div></div>';
      }).join('') + '</div></div>';

    html += '<div class="chat-panel"><div class="chat-head">' + UI.icon('bot', 15) + ' <b style="font-size:13px">代码生成智能体</b><span class="agent-tag">AG-C</span></div>' +
      '<div class="chat-body" id="gen-chat"></div>' +
      '<div class="chat-input-row"><select class="select" style="max-width:150px" data-lang>' + ['结构化文本(ST)', '梯形图(LD)', 'Python'].map(function (l) { return '<option' + (st.lang === l ? ' selected' : '') + '>' + l + '</option>'; }).join('') + '</select>' +
      '<input class="input" id="gen-input" placeholder="描述要生成的控制代码…">' +
      '<button class="btn primary" id="gen-send">' + UI.icon('send', 14) + ' 生成</button></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderChat(root);

    root.querySelector('[data-lang]').addEventListener('change', function (e) { st.lang = e.target.value; });
    root.querySelector('[data-hl]').addEventListener('change', function (e) { st.hl = e.target.checked; renderChat(root); });
    root.querySelector('[data-clear]').addEventListener('click', function () { st.msgs = []; renderChat(root); UI.toast('会话已清空'); });
    root.querySelector('#gen-send').addEventListener('click', sendGen);
    root.querySelector('#gen-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendGen(); });
    root.querySelectorAll('[data-ss]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m07'; });
    });

    function sendGen() {
      var input = root.querySelector('#gen-input');
      var q = input.value.trim();
      if (!q || st.busy) return;
      input.value = '';
      st.msgs.push({ role: 'user', text: q });
      st.msgs.push({ role: 'bot', typing: true, code: null });
      renderChat(root);
      st.busy = true;
      var lang = st.lang;
      setTimeout(function () {
        var code = genCode(lang, st.params);
        st.msgs[st.msgs.length - 1] = { role: 'bot', typing: false, code: code, lang: lang };
        renderChat(root);
        st.busy = false;
        window.COP_LOG('代码生成', '生成控制代码', '—');
      }, 500);
    }

    function renderChat(root) {
      var box = root.querySelector('#gen-chat');
      if (!box) return;
      if (!st.msgs.length) {
        box.innerHTML = '<div class="empty" style="padding:70px 0"><div class="big">' + UI.icon('edit', 30) + '</div>输入需求开始生成产线控制代码<br><span style="font-size:11px">支持参数带入与语法标注</span></div>';
        return;
      }
      box.innerHTML = st.msgs.map(function (m) {
        if (m.role === 'user') return '<div class="msg user"><div class="m-avatar">我</div><div class="bubble">' + UI.esc(m.text) + '<div class="m-meta"><span class="m-time">' + UI.fmtDT(Date.now()) + '</span></div></div></div>';
        if (m.typing) return '<div class="msg bot"><div class="m-avatar">AI</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>';
        return '<div class="msg bot"><div class="m-avatar">AI</div><div class="bubble" style="max-width:none">' + UI.esc(m.text || '') + term(m.lang, m.code) + '<div class="m-meta"><span>已生成 · ' + m.lang + '</span></div></div></div>';
      }).join('');
      box.scrollTop = box.scrollHeight;

      box.querySelectorAll('[data-copy]').forEach(function (b) {
        b.addEventListener('click', function () {
          var msg = b.closest('.msg');
          var idx = Array.prototype.indexOf.call(box.querySelectorAll('.msg'), msg);
          var m = st.msgs.filter(function (x) { return x.role === 'bot' && x.code; })[idx];
          if (!m) return;
          navigator.clipboard && navigator.clipboard.writeText(m.code).then(function () { UI.toast('代码已复制到剪贴板'); }, function () { UI.toast('复制失败，请手动选择', 'warn'); });
        });
      });
      box.querySelectorAll('[data-param]').forEach(function (b) {
        b.addEventListener('click', function () { openParams(); });
      });
      box.querySelectorAll('[data-adopt]').forEach(function (b) {
        b.addEventListener('click', function () { adoptCode(b); });
      });
    }

    function openParams() {
      var md = UI.modal('参数带入',
        '<div class="form-row c2"><div><div class="label">目标扭矩设定值</div><input class="input" id="p-set" value="' + st.params.setpoint + '"></div>' +
        '<div><div class="label">容差 ±</div><input class="input" id="p-tol" value="' + st.params.tol + '"></div></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>' + UI.icon('check', 14) + ' 重新生成</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        st.params.setpoint = parseFloat(document.getElementById('p-set').value) || 23.0;
        st.params.tol = parseFloat(document.getElementById('p-tol').value) || 0.02;
        var code = genCode(st.lang, st.params);
        st.msgs.push({ role: 'bot', typing: false, code: code, lang: st.lang });
        UI.closeModal();
        UI.toast('已按新参数重新生成');
        renderChat(root);
      });
    }

    function adoptCode(b) {
      var id = 'CA-' + (400 + D.CODE_ASSETS.length);
      D.CODE_ASSETS.unshift({ id: id, name: '拧紧扭矩补偿 ' + (D.CODE_ASSETS.length + 1), lang: st.lang, device: 'ST-06 拧紧', version: 'v1.0', status: '草稿', created: Date.now(), author: D.PEOPLE[0], reused: 0, stars: 0, code: genCode(st.lang, st.params), history: [{ ver: 'v1.0', at: Date.now(), by: D.PEOPLE[0], note: '初始生成' }] });
      window.COP_LOG('代码生成', '采纳代码到仓库', id);
      window.COP_NOTIFY('代码', '代码资产 ' + id + ' 已采纳至仓库');
      UI.toast('已采纳到代码仓库（' + id + '）');
      window.COP_REFRESH_BADGES();
    }
  });
})();
