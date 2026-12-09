/* 成均AI · 星枢智能体平台 — M06 提示词与知识 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__STAR__;
  var E = window.STAR_ENGINE;

  var st = { status: '全部', kw: '' };

  function page(id, render) {
    window.STAR_MODS = window.STAR_MODS || {};
    window.STAR_MODS[id] = { render: render };
  }

  function prompts() {
    return D.PROMPTS.filter(function (p) {
      var okS = st.status === '全部' || p.status === st.status;
      var okK = !st.kw || (p.id + p.name + p.agentName).toUpperCase().indexOf(st.kw.toUpperCase()) >= 0;
      return okS && okK;
    });
  }

  page('m06', function (root) {
    var arr = prompts();
    var html = '<div class="page-head"><div><div class="page-title">提示词与知识<span class="tag">PROMPT &amp; KNOWLEDGE</span></div>' +
      '<div class="page-desc">20 条提示词 · 版本化管理 · 知识库绑定与向量化 · 发布即热生效</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new>' + UI.icon('plus', 14) + ' 新建提示词</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;gap:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 提示词库</div>' +
      '<div class="toolbar"><input class="input" style="max-width:220px" placeholder="搜索提示词…" data-kw value="' + UI.esc(st.kw) + '">' +
      ['全部', '已发布', '灰度', '草稿'].map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-st="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><span class="badge gray">' + arr.length + ' 条</span></div>' +
      '<table class="tbl"><thead><tr><th>提示词</th><th>绑定智能体</th><th>版本</th><th>状态</th><th>操作</th></tr></thead><tbody>';
    arr.forEach(function (p) {
      html += '<tr data-p="' + p.id + '"><td><b>' + UI.esc(p.name) + '</b><div class="mono sub">' + UI.esc(p.id) + '</div></td>' +
        '<td>' + UI.esc(p.agentName) + '</td><td class="mono">' + UI.esc(p.version) + '</td><td>' + UI.statusBadge(p.status) + '</td>' +
        '<td><button class="btn sm" data-ver="' + p.id + '">版本</button>' +
        (p.status === '草稿' ? '<button class="btn sm primary" data-pub="' + p.id + '" style="margin-left:4px">发布</button>' : '') + '</td></tr>';
    });
    html += '</tbody></table></div>';

    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 知识库绑定</div>' +
      '<div style="display:flex;flex-direction:column;gap:9px">';
    D.KBINDS.forEach(function (k) {
      html += '<div class="issue-row" data-kb="' + k.id + '" style="cursor:pointer"><span class="ac-ic" style="width:32px;height:32px;border-radius:8px;background:rgba(232,121,249,.12);color:var(--accent);display:flex;align-items:center;justify-content:center">' + UI.icon('boxes', 15) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(k.name) + '</div><div class="sub">' + UI.fmtNum(k.docs) + ' 份文档</div></div>' +
        UI.statusBadge(k.vec) + '</div>';
    });
    html += '</div><div class="sec-title">向量化概览</div>' +
      '<div style="font-size:12px;color:var(--text2)">已向量化 ' + D.KBINDS.filter(function (k) { return k.vec === '已向量化'; }).length + ' / ' + D.KBINDS.length + ' 个知识库 · RAG 检索平均 320ms</div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelector('[data-kw]').addEventListener('input', function (e) { st.kw = e.target.value; renderSelf(); });
    root.querySelectorAll('[data-st]').forEach(function (c) { c.addEventListener('click', function () { st.status = c.getAttribute('data-st'); renderSelf(); }); });
    root.querySelectorAll('[data-p]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openPrompt(tr.getAttribute('data-p')); });
    });
    root.querySelectorAll('[data-ver]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openVersions(b.getAttribute('data-ver')); });
    });
    root.querySelectorAll('[data-pub]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = D.PROMPTS.filter(function (x) { return x.id === b.getAttribute('data-pub'); })[0];
        p.status = '已发布';
        window.STAR_LOG('提示词', '发布提示词版本', p.id);
        window.STAR_NOTIFY('提示词', '提示词 ' + p.name + ' 已发布');
        UI.toast('提示词已发布并热生效');
        renderSelf();
      });
    });
    root.querySelectorAll('[data-kb]').forEach(function (el) {
      el.addEventListener('click', function () {
        var k = D.KBINDS.filter(function (x) { return x.id === el.getAttribute('data-kb'); })[0];
        UI.toast('知识库 ' + k.name + ' · ' + UI.fmtNum(k.docs) + ' 份文档 · ' + k.vec, 'warn');
      });
    });
    root.querySelector('[data-new]').addEventListener('click', function () {
      var md = UI.modal('新建提示词',
        '<div class="form-row"><div class="label">提示词名称</div><input class="input" id="pr-name" placeholder="例如：设计校核·提示词模板 11"></div>' +
        '<div class="form-row"><div class="label">绑定智能体</div><select class="select" id="pr-ag">' + D.AGENTS.map(function (a) { return '<option value="' + a.id + '">' + a.name + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row"><div class="label">正文</div><textarea class="input" id="pr-body" rows="4" placeholder="你是……请基于给定上下文完成……"></textarea></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>保存草稿</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        var name = document.getElementById('pr-name').value.trim() || '未命名提示词';
        var ag = document.getElementById('pr-ag').value;
        D.PROMPTS.push({ id: 'PM-' + (700 + D.PROMPTS.length), name: name, agent: ag, agentName: D.agentName(ag), version: 'v1.0', status: '草稿', updated: Date.now(), tokens: 300, kb: 'KB-90', owner: D.PEOPLE[0], history: [] });
        window.STAR_LOG('提示词', '新建提示词草稿', name);
        UI.closeModal();
        UI.toast('草稿已保存');
        renderSelf();
      });
    });

    function renderSelf() { window.STAR_MODS.m06.render(document.getElementById('content')); }
  });

  function openPrompt(id) {
    var p = D.PROMPTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var body = '<div class="kv"><div class="kk">提示词</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">绑定智能体</div><div class="kv-v">' + UI.esc(p.agentName) + '</div>' +
      '<div class="kk">当前版本</div><div class="kv-v mono">' + UI.esc(p.version) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(p.status) + '</div>' +
      '<div class="kk">知识库</div><div class="kv-v mono">' + UI.esc(p.kb) + '</div></div>' +
      '<div class="sec-title">提示词正文预览</div><div class="code-box"><span class="cm"># 系统角色</span>\n你是「' + UI.esc(p.agentName) + '」的底层指令，负责在该能力域内完成任务的解析、检索与输出生成，并严格遵守数据主权边界。</div>';
    UI.drawer('提示词详情 · ' + p.name, body, '<button class="btn" data-c>关闭</button>', 520);
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }

  function openVersions(id) {
    var p = D.PROMPTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var body = '<div class="page-desc" style="margin-bottom:10px">版本历史（点击可回滚）</div>';
    var hist = p.history.length ? p.history : [{ ver: p.version, at: p.updated, by: p.owner }];
    body += hist.map(function (h, i) {
      return '<div class="issue-row" data-rb="' + h.ver + '"><span class="mono num" style="color:var(--accent);flex:none">' + UI.esc(h.ver) + '</span>' +
        '<div style="flex:1"><div style="font-size:12px">' + (i === 0 ? '当前版本' : '历史版本') + '</div><div class="sub">' + UI.esc(h.by) + ' · ' + UI.relTime(h.at) + '</div></div>' +
        (i === 0 ? '' : '<button class="btn sm" data-rollback="' + h.ver + '">回滚</button>') + '</div>';
    }).join('');
    var d = UI.drawer('版本管理 · ' + p.name, body, '<button class="btn" data-c>关闭</button>', 480);
    d.querySelector('[data-c]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-rollback]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-rollback');
        p.version = v;
        window.STAR_LOG('提示词', '回滚提示词版本', p.id + ' → ' + v);
        UI.toast('已回滚至 ' + v);
        UI.closeDrawer();
        window.STAR_MODS.m06.render(document.getElementById('content'));
      });
    });
  }
})();
