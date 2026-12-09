/* 成均AI · AI-FDE 驻场工场 — M02 驻场项目（四阶看板） */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__WKS__;

  function page(id, render) {
    window.WKS_MODS = window.WKS_MODS || {};
    window.WKS_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">驻场项目<span class="tag">PROJECT</span></div>' +
      '<div class="page-desc">四阶看板：需求拆解 → 场景验证 → 数据治理 → 交付验收 · 卡片可推进</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建项目</button></div></div>';

    html += '<div id="kanban">';
    D.STAGES.forEach(function (sg, si) {
      var list = D.PROJECTS.filter(function (p) { return p.stageIdx === si; });
      html += '<div class="kanban-col"><div class="kc-head"><span class="dot"></span><b style="font-size:12.5px">' + UI.esc(sg) + '</b><span class="cnt" style="margin-left:auto">' + list.length + ' 项</span></div>' +
        list.map(function (p) {
          return '<div class="kan-card" data-pj="' + p.id + '">' +
            '<div class="pj-id">' + UI.esc(p.id) + ' · ' + UI.esc(p.customer) + '</div>' +
            '<div class="pj-t">' + UI.esc(p.name) + '</div>' +
            '<div class="pj-meta"><span>' + UI.esc(p.owner) + '</span><span class="num">' + p.progress + '%</span></div>' +
            '<div style="margin-top:6px"><div class="progress"><i style="width:' + p.progress + '%"></i></div></div>' +
            '<div style="margin-top:8px;display:flex;gap:6px">' +
            '<button class="btn sm primary adv-btn" data-adv="' + p.id + '"' + (si === 3 ? ' disabled' : '') + '>' + UI.icon('chev', 12) + (si === 3 ? ' 已交付' : ' 推进') + '</button>' +
            '<button class="btn sm" data-detail="' + p.id + '">详情</button></div></div>';
        }).join('') + '</div>';
    });
    html += '</div>';

    root.innerHTML = html;

    root.querySelector('[data-new]').addEventListener('click', newProject);
    root.querySelectorAll('[data-adv]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        advance(b.getAttribute('data-adv'));
      });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-pj]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openDetail(el.getAttribute('data-pj')); });
    });
  });

  function advance(id) {
    var p = D.PROJECTS.filter(function (x) { return x.id === id; })[0];
    if (p.stageIdx < 3) {
      p.stageIdx++;
      p.stage = D.STAGES[p.stageIdx];
      p.progress = p.stageIdx * 25 + 10;
      D.STREAMS.unshift({ who: D.PEOPLE[0], project: p.name, act: '推进项目到「' + p.stage + '」阶段', time: Date.now() });
      D.NOTIFS.unshift({ t: '项目', msg: '项目 ' + p.id + ' 已推进至「' + p.stage + '」', time: Date.now() });
      window.WKS_LOG('驻场项目', '推进项目阶段', p.id + '/' + p.stage);
      UI.toast(p.id + ' 已推进至「' + p.stage + '」');
      window.WKS_MODS.m02.render(document.getElementById('content'));
      window.WKS_REFRESH_BADGES();
    }
  }

  function openDetail(id) {
    var p = D.PROJECTS.filter(function (x) { return x.id === id; })[0];
    var cust = D.CUSTOMERS.filter(function (c) { return c.id === p.customer; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">项目编号</div><div class="kv-v mono">' + UI.esc(p.id) + '</div>' +
      '<div class="kk">客户</div><div class="kv-v">' + UI.esc(cust.name) + ' · ' + UI.esc(cust.industry) + '</div>' +
      '<div class="kk">目标</div><div class="kv-v">' + UI.esc(p.goal) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(p.owner) + '</div>' +
      '<div class="kk">当前阶段</div><div class="kv-v">' + UI.esc(p.stage) + '（' + p.progress + '%）</div>' +
      '<div class="kk">交付期限</div><div class="kv-v num">' + UI.fmtDT(p.due) + '</div>' +
      '<div class="kk">客户评分/收益</div><div class="kv-v num">' + p.score + ' 分 · ' + p.benefit + ' 万</div></div>' +
      '<div class="sec-title">四阶进度</div><div class="d8-steps" style="grid-template-columns:repeat(4,1fr)">' +
      D.STAGES.map(function (sg, i) {
        return '<div class="d8-step' + (i < p.stageIdx ? ' done' : i === p.stageIdx ? ' on' : ' todo') + '"><div class="dn">' + (i + 1) + '</div><div class="dt">' + UI.esc(sg) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="sec-title">九式覆盖</div><div class="m-tags" style="display:flex;flex-wrap:wrap;gap:4px">' +
      D.METHODS.map(function (m, mi) {
        return '<span class="m-tag" style="' + (p.methods[mi] ? '' : 'opacity:.4') + '">' + UI.esc(m.no) + ' ' + UI.esc(m.name) + '</span>';
      }).join('') + '</div>';
    UI.drawer(p.name, body, '<button class="btn" data-c="1">关闭</button><button class="btn primary" data-go="1">' + UI.icon('check', 14) + ' 进入作业台</button>', 540);
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
    document.querySelector('.drawer [data-go]').addEventListener('click', function () { UI.closeDrawer(); location.hash = '#/m04'; });
  }

  function newProject() {
    var md = UI.modal('新建驻场项目',
      '<div class="form-row"><div class="label">项目名称</div><input class="input" id="np-name" placeholder="如：装配线缺陷初判智能体驻场"></div>' +
      '<div class="form-row c2"><div><div class="label">客户</div><select class="select" id="np-cust">' + D.CUSTOMERS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">负责人</div><select class="select" id="np-owner">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="form-row"><div class="label">效果目标</div><textarea class="input" rows="2" id="np-goal" placeholder="描述可验证的效果目标…"></textarea></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var name = document.getElementById('np-name').value.trim();
      if (!name) { UI.toast('请填写项目名称', 'warn'); return; }
      D.PROJECTS.push({
        id: 'PJ-' + (2410 + D.PROJECTS.length), name: name, customer: document.getElementById('np-cust').value,
        goal: document.getElementById('np-goal').value.trim() || '待补充', stage: '需求拆解', stageIdx: 0, progress: 8,
        owner: document.getElementById('np-owner').value, start: Date.now(), due: Date.now() + 60 * 86400e3,
        score: 4.5, benefit: 0, methods: D.METHODS.map(function () { return false; })
      });
      window.WKS_LOG('驻场项目', '新建项目', name);
      UI.closeModal();
      UI.toast('驻场项目已创建');
      window.WKS_MODS.m02.render(document.getElementById('content'));
    });
  }
})();
