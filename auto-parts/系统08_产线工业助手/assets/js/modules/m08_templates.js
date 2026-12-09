/* 成均AI · 产线工业助手 — M08 提示词模板 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__COP__;
  var E = window.COP_ENGINE;

  var st = { scene: '全部', sort: 'usage', desc: true };

  function page(id, render) {
    window.COP_MODS = window.COP_MODS || {};
    window.COP_MODS[id] = { render: render };
  }

  var SCENES = ['代码生成', '故障诊断', '知识问答', '代码修改', '报告生成', '工艺评审'];

  page('m08', function (root) {
    var arr = D.TEMPLATES.filter(function (t) { return st.scene === '全部' || t.scene === st.scene; });
    arr.sort(function (a, b) { return st.desc ? (b.usage - a.usage) : (a.usage - b.usage); });
    var html = '<div class="page-head"><div><div class="page-title">提示词模板<span class="tag">TEMPLATES</span></div>' +
      '<div class="page-desc">12 个场景模板库 · 使用统计 · 一键套用</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new>' + UI.icon('plus', 14) + ' 新建模板</button></div></div>';

    html += '<div class="toolbar">' + ['全部'].concat(SCENES).map(function (s) { return '<button class="filter-chip ' + (st.scene === s ? 'on' : '') + '" data-scene="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm" data-sort>按使用量排序 ' + (st.desc ? '▼' : '▲') + '</button></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    arr.forEach(function (t) {
      html += '<div class="agent-card" data-tp="' + t.id + '">' +
        '<div class="ac-head"><span class="ac-ic" style="width:36px;height:36px;border-radius:10px;background:rgba(74,222,128,.12);color:var(--accent);display:flex;align-items:center;justify-content:center;border:1px solid rgba(74,222,128,.3)">' + UI.icon('copy', 16) + '</span>' +
        '<div style="flex:1;min-width:0"><div class="ac-name">' + UI.esc(t.name) + '</div><div class="ac-domain">' + UI.esc(t.scene) + ' · ' + UI.esc(t.owner) + '</div></div>' +
        UI.statusBadge(t.status) + '</div>' +
        '<div class="code-box" style="font-size:11px;max-height:72px;overflow:hidden">' + UI.esc(t.content) + '</div>' +
        '<div class="ac-stats" style="margin-top:10px"><div><div class="v">' + t.usage + '</div><div class="k">使用次数</div></div>' +
        '<div><div class="v">' + (t.usage * 0.9).toFixed(0) + '</div><div class="k">节省分钟</div></div></div>' +
        '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm primary" data-use="' + t.id + '">' + UI.icon('send', 12) + ' 套用</button>' +
        '<button class="btn sm" data-tog="' + t.id + '">' + (t.status === '启用' ? '停用' : '启用') + '</button></div></div>';
    });
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-scene]').forEach(function (c) { c.addEventListener('click', function () { st.scene = c.getAttribute('data-scene'); renderSelf(); }); });
    root.querySelector('[data-sort]').addEventListener('click', function () { st.desc = !st.desc; renderSelf(); });
    root.querySelectorAll('[data-tp]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openTemplate(el.getAttribute('data-tp')); });
    });
    root.querySelectorAll('[data-use]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TEMPLATES.filter(function (x) { return x.id === b.getAttribute('data-use'); })[0];
        t.usage++;
        var id = 'SS-' + (2300 + D.SESSIONS.length);
        D.SESSIONS.unshift({ id: id, title: '套用模板 · ' + t.name, type: t.scene, agent: '知识问答智能体', status: '进行中', star: false, msgs: 2, time: Date.now(), owner: D.PEOPLE[0] });
        window.COP_LOG('模板', '套用提示词模板', t.id);
        UI.toast('模板已套用，新会话 ' + id + ' 已建立');
        renderSelf();
      });
    });
    root.querySelectorAll('[data-tog]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TEMPLATES.filter(function (x) { return x.id === b.getAttribute('data-tog'); })[0];
        t.status = t.status === '启用' ? '停用' : '启用';
        window.COP_LOG('模板', '启停模板', t.id);
        UI.toast('模板已' + t.status);
        renderSelf();
      });
    });
    root.querySelector('[data-new]').addEventListener('click', function () {
      var md = UI.modal('新建提示词模板',
        '<div class="form-row"><div class="label">模板名称</div><input class="input" id="tp-name" placeholder="例如：代码生成·模板 13"></div>' +
        '<div class="form-row"><div class="label">场景</div><select class="select" id="tp-scene">' + SCENES.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row"><div class="label">模板内容</div><textarea class="input" id="tp-body" rows="3" placeholder="请基于工位「…」的工艺约束…"></textarea></div>',
        '<button class="btn" data-c>取消</button><button class="btn primary" data-ok>保存</button>');
      document.querySelector('.modal [data-c]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-ok]').addEventListener('click', function () {
        var name = document.getElementById('tp-name').value.trim() || '未命名模板';
        D.TEMPLATES.push({ id: 'TP-' + (700 + D.TEMPLATES.length), name: name, scene: document.getElementById('tp-scene').value, usage: 0, status: '启用', content: document.getElementById('tp-body').value || '—', owner: D.PEOPLE[0] });
        window.COP_LOG('模板', '新建提示词模板', name);
        UI.closeModal();
        UI.toast('模板已创建');
        renderSelf();
      });
    });

    function renderSelf() { window.COP_MODS.m08.render(document.getElementById('content')); }
  });

  function openTemplate(id) {
    var t = D.TEMPLATES.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    UI.drawer('模板详情 · ' + t.name,
      '<div class="kv"><div class="kk">模板</div><div class="kv-v">' + UI.esc(t.name) + '</div>' +
      '<div class="kk">场景</div><div class="kv-v">' + UI.esc(t.scene) + '</div>' +
      '<div class="kk">使用次数</div><div class="kv-v num">' + t.usage + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(t.owner) + '</div></div>' +
      '<div class="sec-title">模板内容</div><div class="code-box">' + UI.esc(t.content) + '</div>',
      '<button class="btn" data-c>关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
