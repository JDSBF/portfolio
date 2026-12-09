/* 成均AI · 产线工业助手 — M01 助手工作台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  var CAPS = [
    { id: 'm02', name: '代码生成', desc: '自然语言生成产线控制代码', icon: 'edit' },
    { id: 'm04', name: '故障诊断', desc: '报警码 → 排查路径步骤卡', icon: 'warn' },
    { id: 'm05', name: '知识问答', desc: '工艺文档 RAG 检索问答', icon: 'ai' },
    { id: 'm03', name: '代码修改', desc: 'diff 视图 · 采纳 / 回滚', icon: 'graph' }
  ];
  var QUICK = ['生成 ST-06 拧紧扭矩补偿代码', '诊断 E301 扭矩离散超限', '密封圈压装公差标准是多少', '把气密测试判定阈值改为 6.0 Pa/s'];

  page('m01', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">助手工作台<span class="tag">COPILOT DESK</span></div>' +
      '<div class="page-desc">产线生成式 AI 助手 · 自然语言驱动控制代码 / 故障诊断 / 工艺问答 · 知识底座 = 产品数据 + 工程文档</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>4 个智能体在线</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">' + UI.icon('send', 13) + ' 今日处理量</div><div class="v num" id="k-today">' + UI.fmtNum(E.live.today) + '</div><div class="d">实时跳动</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('edit', 13) + ' 今日生成代码</div><div class="v num">' + E.live.gen + ' <small>段</small></div><div class="d">复用率 72%</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('ai', 13) + ' 问答命中率</div><div class="v">94.6%</div><div class="d">引用溯源正常</div></div>' +
      '<div class="kpi"><div class="k">' + UI.icon('warn', 13) + ' 诊断中故障</div><div class="v">' + D.FAULTS.filter(function (f) { return f.status === '处理中'; }).length + '</div><div class="d">实时排查</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('bot', 14) + ' 快速开始（输入一句话）</div>' +
      '<div class="chat-input-row"><input class="input" id="quick-input" placeholder="描述你的需求，例如：生成气密测试判定代码…">' +
      '<button class="btn primary" id="quick-go">' + UI.icon('send', 14) + ' 发送</button></div>' +
      '<div class="quick-prompts">' + QUICK.map(function (q) { return '<span class="prompt-chip" data-q="' + q + '">' + UI.esc(q) + '</span>'; }).join('') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div><div class="cap-grid">' + CAPS.map(function (c) {
      return '<div class="cap-card" data-cap="' + c.id + '"><span class="qi">' + UI.icon(c.icon, 18) + '</span>' +
        '<div class="qn">' + c.name + '</div><div class="qd">' + c.desc + '</div><span class="arr">' + UI.icon('chev', 16) + '</span></div>';
    }).join('') + '</div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 最近会话 <span class="more" data-all>查看全部</span></div>' +
      '<div>' + D.SESSIONS.slice(0, 5).map(function (s) {
        return '<div class="todo-item" data-ss="' + s.id + '"><span class="ti-ic" style="background:rgba(74,222,128,.12);color:var(--accent)">' + UI.icon(s.type === '代码生成' ? 'edit' : s.type === '故障诊断' ? 'warn' : 'ai', 15) + '</span>' +
          '<div style="flex:1;min-width:0"><div class="t">' + UI.esc(s.title) + '</div><div class="s">' + UI.esc(s.type) + ' · ' + UI.esc(s.agent) + '</div></div>' +
          '<div class="r">' + UI.relTime(s.time) + '</div></div>';
      }).join('') + '</div></div></div>';

    html += '<div><div class="card"><div class="card-title">' + UI.icon('bot', 14) + ' 智能体状态</div>' +
      '<div style="display:flex;flex-direction:column;gap:9px">' + D.AGENTS.map(function (a) {
        return '<div class="issue-row" data-ag="' + a.id + '" style="cursor:pointer"><span class="ac-ic" style="width:32px;height:32px;border-radius:8px;background:rgba(74,222,128,.12);color:var(--accent);display:flex;align-items:center;justify-content:center">' + UI.icon('bot', 15) + '</span>' +
          '<div style="flex:1"><div style="font-size:12.5px">' + UI.esc(a.name) + '</div><div class="sub">' + UI.esc(a.scope) + ' · 今日 ' + a.today + '</div></div>' + UI.statusBadge(a.status) + '</div>';
      }).join('') + '</div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 安全提示</div>' +
      '<div style="font-size:12px;color:var(--text2);line-height:1.8">敏感工艺参数默认保护 · 生成代码需人工审查后上线 · 引用溯源可追溯至知识文档</div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-cap]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-cap'); });
    });
    root.querySelectorAll('[data-q]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var q = chip.getAttribute('data-q');
        var input = root.querySelector('#quick-input');
        input.value = q;
        UI.toast('已填入：' + q);
      });
    });
    root.querySelector('#quick-go').addEventListener('click', function () {
      var q = root.querySelector('#quick-input').value.trim();
      if (!q) { UI.toast('请先输入需求', 'warn'); return; }
      var cap = q.indexOf('诊断') >= 0 ? 'm04' : (q.indexOf('公差') >= 0 || q.indexOf('标准') >= 0 || q.indexOf('规范') >= 0 ? 'm05' : 'm02');
      location.hash = '#/' + cap;
    });
    root.querySelectorAll('[data-ss]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m07'; });
    });
    root.querySelector('[data-all]').addEventListener('click', function () { location.hash = '#/m07'; });
    root.querySelectorAll('[data-ag]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/m11'; });
    });

    E.on('counts', function () {
      var k = root.querySelector('#k-today');
      if (k) k.textContent = UI.fmtNum(E.live.today);
    });
  });
})();
