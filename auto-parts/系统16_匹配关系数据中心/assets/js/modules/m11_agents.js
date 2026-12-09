/* 成均AI · 匹配关系数据中心 — M11 智能体协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__REL__;
  var E = window.REL_ENGINE;

  function page(id, render) {
    window.REL_MODS = window.REL_MODS || {};
    window.REL_MODS[id] = { render: render };
  }

  page('m11', function (root) {
    var running = D.AGENTS.filter(function (a) { return a.status === '运行中'; }).length;

    var html = '<div class="page-head"><div><div class="page-title">智能体协同<span class="tag">AGENT COLLABORATION</span></div>' +
      '<div class="page-desc">关系挖掘 · 冲突检测 · 报告生成 · 开关 / 配置 / 任务流 / 报告查看</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>' + running + ' 个智能体运行中</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.AGENTS.forEach(function (a) {
      var icon = a.id === 'AG-RM' ? 'search' : a.id === 'AG-CD' ? 'warn' : 'edit';
      var on = a.status === '运行中';
      html += '<div class="agent-card">' +
        '<div class="ac-head"><span style="width:36px;height:36px;border-radius:10px;background:rgba(167,139,250,.12);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(167,139,250,.25)">' + UI.icon(icon, 16) + '</span>' +
        '<div style="flex:1"><div style="font-weight:700;font-size:13px">' + UI.esc(a.name) + '</div><div style="font-size:10.5px;color:var(--text3)">' + UI.esc(a.scope) + '</div></div>' +
        '<span class="badge ' + (on ? 'green' : 'gray') + '"><i class="dot"></i>' + a.status + '</span></div>' +
        '<div class="ac-stats">' +
        '<div><div class="v">' + UI.fmtNum(a.today) + '</div><div class="k">今日处理</div></div>' +
        '<div><div class="v">' + a.conf + '%</div><div class="k">置信阈值</div></div>' +
        '<div><div class="v">' + a.today + '</div><div class="k">候选产出</div></div></div>' +
        '<div style="font-size:11px;color:var(--text2);margin:9px 0">' + UI.esc(a.desc) + '</div>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
        '<div class="switch ' + (on ? 'on' : '') + '" data-ag="' + a.id + '" title="开关"></div><span style="font-size:11.5px;color:var(--text2)">运行</span>' +
        '<span class="spacer" style="flex:1"></span>' +
        '<button class="btn sm" data-cfg="' + a.id + '">' + UI.icon('edit', 11) + ' 配置</button>' +
        (a.id === 'AG-CD' ? '<button class="btn sm primary" data-runcd="1">' + UI.icon('scan', 11) + ' 冲突检测</button>' : '') +
        (a.id === 'AG-RP' ? '<button class="btn sm" data-report="1">' + UI.icon('eye', 11) + ' 报告</button>' : '') + '</div></div>';
    });
    html += '</div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    /* 任务流 */
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 智能体任务流（实时滚动）</div>' +
      '<div id="ag-flow" style="max-height:340px;overflow-y:auto">';
    D.AGENT_FLOW.forEach(function (f) {
      html += agRow(f);
    });
    html += '</div></div>';

    /* 协同规则 */
    html += '<div class="card"><div class="card-title">' + UI.icon('shield', 14) + ' 协同规则</div>' +
      '<div style="display:flex;flex-direction:column;gap:9px;font-size:12px;color:var(--text2)">' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>挖掘候选关系一律进入待认证，由人工认证流转</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--green)">' + UI.icon('okc', 14) + '</span>冲突检测结果仅作处置建议，不自动改写主数据</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>报告草稿必须人工复核后发布</div>' +
      '<div style="display:flex;gap:8px"><span style="color:var(--amber)">' + UI.icon('warn', 14) + '</span>低置信关系自动进入复核队列</div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-ag]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var a = D.AGENTS.filter(function (x) { return x.id === sw.getAttribute('data-ag'); })[0];
        a.status = a.status === '运行中' ? '已暂停' : '运行中';
        window.REL_LOG('智能体', a.status === '运行中' ? '启动智能体' : '暂停智能体', a.id);
        UI.toast(a.name + ' 已' + (a.status === '运行中' ? '启动' : '暂停'));
        rerender();
      });
    });
    root.querySelectorAll('[data-cfg]').forEach(function (b) {
      b.addEventListener('click', function () { cfg(b.getAttribute('data-cfg')); });
    });
    root.querySelector('[data-runcd]').addEventListener('click', runConflict);
    root.querySelector('[data-report]').addEventListener('click', report);

    E.on('calls', function () {
      var box = root.querySelector('#ag-flow');
      if (!box) return;
      if (Math.random() < 0.3) {
        var f = { time: Date.now(), agent: '关系挖掘智能体', task: '关联调用数据增量挖掘完成，候选关系已入队', need: 0 };
        D.AGENT_FLOW.unshift(f);
        box.insertAdjacentHTML('afterbegin', agRow(f));
        while (box.children.length > 18) box.removeChild(box.lastChild);
      }
    });

    function rerender() { window.REL_MODS.m11.render(document.getElementById('content')); }
  });

  function agRow(f) {
    return '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:52px">' + UI.relTime(f.time) + '</span>' +
      '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(f.agent) + '</div>' +
      '<div style="font-size:11px;color:var(--text3)">' + UI.esc(f.task) + '</div></div>' +
      (f.need ? '<span class="badge amber">待复核</span>' : '<span class="badge green">已归档</span>') + '</div>';
  }

  function cfg(id) {
    var a = D.AGENTS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="form-row"><div class="label">置信度阈值（%）</div><input class="input num" type="number" id="ag-th" value="' + a.conf + '"></div>' +
      '<div class="form-row"><div class="label">接管范围</div><input class="input" id="ag-scope" value="' + UI.esc(a.scope) + '"></div>';
    var md = UI.modal('智能体配置 · ' + a.name, body,
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      a.conf = parseInt(md.querySelector('#ag-th').value, 10) || 90;
      a.scope = md.querySelector('#ag-scope').value || a.scope;
      window.REL_LOG('智能体', '编辑智能体配置', a.id + ' 阈值 ' + a.conf + '%');
      UI.closeModal();
      UI.toast('配置已保存并热生效');
      window.REL_MODS.m11.render(document.getElementById('content'));
    });
  }

  function runConflict() {
    var a = D.NODES[Math.floor(Math.random() * D.NODES.length)];
    var b = D.NODES[Math.floor(Math.random() * D.NODES.length)];
    if (a.id === b.id) b = D.NODES[(D.NODES.indexOf(b) + 5) % D.NODES.length];
    D.ENTRIES.unshift({
      id: 'RL-' + String(8660 + D.ENTRIES.length), fromCode: a.code, toCode: b.code, fromName: a.name, toName: b.name,
      type: '互换', source: '智能体挖掘', conf: 81, status: '待认证', owner: D.PEOPLE[0], time: Date.now(),
      note: '冲突检测智能体发现的低置信候选，待复核', weight: 1
    });
    D.AGENT_FLOW.unshift({ time: Date.now(), agent: '冲突检测智能体', task: '发现低置信候选关系，已进入待认证队列', need: 1 });
    window.REL_LOG('智能体', '智能体冲突检测', a.code + ' ↔ ' + b.code);
    UI.toast('冲突检测完成，1 条候选进入待认证');
    window.REL_REFRESH_BADGES();
    window.REL_MODS.m11.render(document.getElementById('content'));
  }

  function report() {
    var total = D.ENTRIES.length;
    var pending = D.ENTRIES.filter(function (e) { return e.status === '待认证'; }).length;
    var body = '<div class="sec-title">关系数据周报（草稿 · 待人工复核）</div>' +
      '<div style="font-size:12.8px;line-height:2;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:14px">' +
      '1. 关系总量：累计 772 条，当前管理条目 ' + total + ' 条。<br>' +
      '2. 覆盖情况：关系覆盖率 92.8%，健康度 93.8 分。<br>' +
      '3. 认证流转：待认证 ' + pending + ' 条，冲突率 4.1%。<br>' +
      '4. 生态：' + D.PARTNERS.length + ' 家伙伴，待签署协议 ' + D.PARTNERS.filter(function (p) { return p.agreement === '未签署'; }).length + ' 家。<br>' +
      '5. 智能体：本周挖掘候选 1284 条，报告由报告生成智能体起草。</div>';
    var md = UI.modal('报告查看', body,
      '<button class="btn" data-f="c">关闭</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 复核通过</button>');
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      window.REL_LOG('智能体', '复核通过周报草稿', '关系数据周报');
      UI.closeModal();
      UI.toast('周报已复核通过');
    });
  }
})();
