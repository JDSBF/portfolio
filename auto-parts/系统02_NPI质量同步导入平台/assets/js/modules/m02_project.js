/* 成均AI · NPI 质量同步导入平台 — M02 NPI 项目中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;
  var E = window.NPI_ENGINE;

  var st = { q: '', fg: '全部', fs: '全部', page: 1 };
  var PER = 6;

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }

  function filtered() {
    var list = D.PROJECTS.slice();
    if (st.fg !== '全部') list = list.filter(function (p) { return p.gm.indexOf(st.fg) >= 0; });
    if (st.fs !== '全部') list = list.filter(function (p) { return p.site === st.fs; });
    if (st.q) {
      var q = st.q.toUpperCase();
      list = list.filter(function (p) { return (p.id + p.name + p.line + p.pm).toUpperCase().indexOf(q) >= 0; });
    }
    return list;
  }

  page('m02', function (root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">NPI 项目中心<span class="tag">PROJECT HUB</span></div>' +
      '<div class="page-desc">' + D.PROJECTS.length + ' 个电气化产品导入项目 · 新建向导三步立项 · 项目档案全维度</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建项目</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">进行中 / 已量产</div><div class="v">' + D.PROJECTS.filter(function (p) { return p.status !== '已量产'; }).length + ' / ' + D.PROJECTS.filter(function (p) { return p.status === '已量产'; }).length + '</div><div class="d">三基地分布</div></div>' +
      '<div class="kpi"><div class="k">高风险项目</div><div class="v" style="color:var(--red)">' + D.PROJECTS.filter(function (p) { return p.risk === '高'; }).length + '</div><div class="d">需重点关注</div></div>' +
      '<div class="kpi"><div class="k">平均导入周期</div><div class="v">43 <small>天</small></div><div class="d"><span class="up">▼ 12%</span> 同期</div></div>' +
      '<div class="kpi"><div class="k">门一次通过率</div><div class="v">88%</div><div class="d">近 8 场评审</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="toolbar">' +
      '<div style="position:relative;width:260px"><span style="position:absolute;left:10px;top:8px;color:var(--text3)">' + UI.icon('search', 14) + '</span>' +
      '<input class="input" style="padding-left:32px" id="pj-q" placeholder="搜索 项目号 / 名称 / 产品线…" value="' + UI.esc(st.q) + '"></div>' +
      '<select class="select" style="width:130px" id="pj-fg"><option value="全部">全部阶段门</option>' +
      D.GATES.map(function (g) { return '<option' + (st.fg === g.no ? ' selected' : '') + '>' + g.no + '</option>'; }).join('') + '</select>' +
      '<select class="select" style="width:120px" id="pj-fs"><option value="全部">全部基地</option>' +
      ['长春', '天津', '芜湖'].map(function (s) { return '<option' + (st.fs === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:11.5px;color:var(--text3)">' + list.length + ' 个项目</span></div>' +
      '<table class="tbl"><thead><tr><th>项目号</th><th>产品</th><th>产品线</th><th>基地</th><th>阶段门</th><th style="width:150px">进度</th><th>项目经理</th><th>风险</th><th>目标 SOP</th><th>状态</th></tr></thead><tbody>';
    rows.forEach(function (p) {
      html += '<tr data-pj="' + p.id + '"><td class="mono" style="color:#a5b4fc">' + UI.esc(p.id) + '</td>' +
        '<td>' + UI.esc(p.name) + '</td><td class="sub">' + UI.esc(p.line) + '</td><td class="sub">' + UI.esc(p.site) + '</td>' +
        '<td><span class="badge violet">' + UI.esc(p.gm) + '</span></td>' +
        '<td><div style="display:flex;align-items:center;gap:8px"><div class="progress" style="flex:1"><i style="width:' + p.progress + '%;background:linear-gradient(90deg,#4f46e5,#818cf8)"></i></div><span class="num" style="width:32px;font-size:10.5px">' + p.progress + '%</span></div></td>' +
        '<td class="sub">' + UI.esc(p.pm) + '</td>' +
        '<td><span class="badge ' + (p.risk === '高' ? 'red' : p.risk === '中' ? 'amber' : 'green') + '">' + p.risk + '</span></td>' +
        '<td class="sub num">' + (p.status === '已量产' ? '已达成' : (p.sop.getMonth() + 1) + '/' + p.sop.getDate()) + '</td>' +
        '<td>' + UI.statusBadge(p.status) + '</td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;
    var qTimer = null;
    root.querySelector('#pj-q').addEventListener('input', function (e) {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { st.q = e.target.value; st.page = 1; window.NPI_MODS.m02.render(document.getElementById('content')); }, 240);
    });
    root.querySelector('#pj-fg').addEventListener('change', function (e) { st.fg = e.target.value; st.page = 1; window.NPI_MODS.m02.render(document.getElementById('content')); });
    root.querySelector('#pj-fs').addEventListener('change', function (e) { st.fs = e.target.value; st.page = 1; window.NPI_MODS.m02.render(document.getElementById('content')); });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.NPI_MODS.m02.render(document.getElementById('content')); });
    });
    root.querySelectorAll('tr[data-pj]').forEach(function (tr) {
      tr.addEventListener('click', function () { openProject(tr.getAttribute('data-pj')); });
    });
    root.querySelector('[data-new]').addEventListener('click', newWizard);
  });

  function openProject(id) {
    var p = D.PROJECTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var gateKey = p.gm.split(' ')[0];
    var items = D.GATE_ITEMS[gateKey] || [];
    var gateDone = Math.round(p.progress % 25 / 25 * items.length);
    var body = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<span class="mono" style="color:#a5b4fc;font-weight:700">' + UI.esc(p.id) + '</span>' +
      '<span class="badge violet">' + UI.esc(p.line) + '</span>' +
      '<span class="badge blue">' + UI.esc(p.site) + '</span>' +
      UI.statusBadge(p.status) + '</div>' +
      '<div class="kv">' +
      '<div class="kk">产品</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">当前阶段门</div><div class="kv-v">' + UI.esc(p.gm) + ' · 进度 ' + p.progress + '%</div>' +
      '<div class="kk">项目经理</div><div class="kv-v">' + UI.esc(p.pm) + ' · 目标 SOP ' + (p.sop.getMonth() + 1) + '/' + p.sop.getDate() + '</div>' +
      '<div class="kk">风险等级</div><div class="kv-v"><span class="badge ' + (p.risk === '高' ? 'red' : p.risk === '中' ? 'amber' : 'green') + '">' + p.risk + '</span></div></div>' +
      '<div class="sec-title">各维度同步进度</div>' +
      '<div class="metric-row"><div class="mk" style="width:96px">检测方案</div><div class="mbar"><i style="width:' + p.dims.detect + '%;background:linear-gradient(90deg,#4f46e5,#818cf8)"></i></div><div class="mv">' + p.dims.detect + '%</div></div>' +
      '<div class="metric-row"><div class="mk" style="width:96px">过程控制</div><div class="mbar"><i style="width:' + p.dims.proc + '%;background:linear-gradient(90deg,#4f46e5,#818cf8)"></i></div><div class="mv">' + p.dims.proc + '%</div></div>' +
      '<div class="metric-row"><div class="mk" style="width:96px">供应商 PPAP</div><div class="mbar"><i style="width:' + p.dims.supp + '%;background:linear-gradient(90deg,#4f46e5,#818cf8)"></i></div><div class="mv">' + p.dims.supp + '%</div></div>' +
      '<div class="metric-row"><div class="mk" style="width:96px">基地复制</div><div class="mbar"><i style="width:' + p.dims.site + '%;background:linear-gradient(90deg,#4f46e5,#818cf8)"></i></div><div class="mv">' + p.dims.site + '%</div></div>' +
      '<div class="sec-title">项目团队</div><div class="oem-tags">' +
      p.team.map(function (t) { return '<span class="oem-tag" style="font-family:var(--sans)">' + UI.esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="sec-title">下一里程碑</div><div style="font-size:12.5px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:11px">' +
      UI.esc(p.ms.name) + ' · ' + UI.fmtDT(p.ms.at) + '（' + E.msText(E.msLeft(p)) + '）</div>';
    var d = UI.drawer(p.id + ' · 项目档案', body,
      '<button class="btn" data-f="ctx">' + UI.icon('check', 14) + ' 设为当前上下文</button>' +
      '<button class="btn primary" data-f="gate">' + UI.icon('shield', 14) + ' 进入阶段门评审</button>', 560);
    d.querySelector('[data-f="ctx"]').addEventListener('click', function () {
      window.NPI_SETCTX(p.id);
      UI.closeDrawer();
      UI.toast(p.id + ' 已设为全局项目上下文');
    });
    d.querySelector('[data-f="gate"]').addEventListener('click', function () {
      UI.closeDrawer();
      location.hash = '#/m04';
    });
  }

  /* 三步新建向导 */
  var wiz = { step: 1, name: '', line: 'BMS', site: '长春', pm: '王成均', sop: '2027-06-30' };
  function newWizard() {
    wiz = { step: 1, name: '', line: 'BMS', site: '长春', pm: '王成均', sop: '2027-06-30' };
    renderWiz();
  }
  function renderWiz() {
    var body = '';
    if (wiz.step === 1) {
      body = '<div class="form-row"><div class="label">产品名称</div><input class="input" id="wz-name" value="' + UI.esc(wiz.name) + '" placeholder="如：电池管理控制器 BMS 四代"></div>' +
        '<div class="form-row c2"><div><div class="label">产品线</div><select class="select" id="wz-line"><option' + (wiz.line === 'BMS' ? ' selected' : '') + '>BMS</option><option' + (wiz.line === '水泵' ? ' selected' : '') + '>水泵</option><option' + (wiz.line === '热管理' ? ' selected' : '') + '>热管理</option><option' + (wiz.line === '高压件' ? ' selected' : '') + '>高压件</option><option' + (wiz.line === '电控' ? ' selected' : '') + '>电控</option></select></div>' +
        '<div><div class="label">导入基地</div><select class="select" id="wz-site"><option>长春</option><option>天津</option><option>芜湖</option></select></div></div>';
    } else if (wiz.step === 2) {
      body = '<div class="label">项目团队（项目经理 + 质量角色自动带入）</div>' +
        D.PEOPLE.map(function (pp) {
          return '<div class="quiz-opt' + (wiz.pm === pp || ['陈曦', '李建平', '孙倩'].indexOf(pp) >= 0 ? ' on' : '') + '" data-wm="' + pp + '">' +
            '<span style="color:' + (wiz.pm === pp ? 'var(--accent)' : 'var(--text3)') + '">' + UI.icon(wiz.pm === pp ? 'okc' : 'info', 14) + '</span>' +
            '<span style="flex:1">' + pp + '</span>' +
            (wiz.pm === pp ? '<span class="badge green">项目经理</span>' : ['陈曦', '李建平', '孙倩'].indexOf(pp) >= 0 ? '<span class="badge blue">质量角色</span>' : '') + '</div>';
        }).join('') +
        '<div style="font-size:11px;color:var(--text3);margin-top:6px">点击选择项目经理；工艺/检测/SQE/FDE 角色由质量角色自动配置</div>';
    } else {
      body = '<div class="form-row"><div class="label">目标 SOP 日期</div><input class="input" id="wz-sop" value="' + wiz.sop + '" placeholder="2027-06-30"></div>' +
        '<div class="sec-title">立项后自动生成</div>' +
        '<div class="pt-list">' +
        '<div class="pt-item"><span class="pt-idx">1</span><span>G1 立项门检查清单（12 项）</span></div>' +
        '<div class="pt-item"><span class="pt-idx">2</span><span>质量同步设计器空模板（在线检测 + 上游过程控制）</span></div>' +
        '<div class="pt-item"><span class="pt-idx">3</span><span>项目团队角色矩阵与同步任务板</span></div></div>';
    }
    var foot = '<button class="btn" data-f="c">取消</button>' +
      (wiz.step > 1 ? '<button class="btn" data-f="prev">上一步</button>' : '') +
      '<button class="btn primary" data-f="ok">' + (wiz.step < 3 ? '下一步' : UI.icon('check', 14) + ' 创建项目') + '</button>';
    var md = UI.modal('新建项目向导（第 ' + wiz.step + ' / 3 步）', body, foot, 540);
    md.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    var prev = md.querySelector('[data-f="prev"]');
    if (prev) prev.addEventListener('click', function () { wiz.step--; UI.closeModal(); renderWiz(); });
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      if (wiz.step === 1) {
        var nm = md.querySelector('#wz-name').value.trim();
        if (!nm) { UI.toast('请填写产品名称', 'warn'); return; }
        wiz.name = nm;
        wiz.line = md.querySelector('#wz-line').value;
        wiz.site = md.querySelector('#wz-site').value;
        wiz.step = 2;
        UI.closeModal();
        renderWiz();
        return;
      }
      if (wiz.step === 2) { wiz.step = 3; UI.closeModal(); renderWiz(); return; }
      var sop = md.querySelector('#wz-sop').value;
      var id = 'NPI-' + (2610 + D.PROJECTS.length);
      var sopDate = new Date(sop + 'T00:00:00');
      D.PROJECTS.unshift({
        id: id, name: wiz.name, line: wiz.line, site: wiz.site, gate: 1, gm: 'G1 立项', progress: 5,
        pm: wiz.pm, sop: sopDate, risk: '低', status: '进行中',
        ms: { name: 'G1 立项评审', at: Date.now() + 7 * 86400e3 },
        dims: { detect: 0, proc: 0, supp: 0, site: 0 },
        team: [wiz.pm, '陈曦', '李建平', '孙倩', '赵海', '林晓芸']
      });
      window.NPI_LOG('项目', '新建 NPI 项目', id);
      UI.closeModal();
      UI.toast(id + ' 已创建，G1 门清单与同步设计器模板已生成');
      window.NPI_SETCTX(id);
      window.NPI_REFRESH_BADGES();
      window.NPI_MODS.m02.render(document.getElementById('content'));
    });
    md.querySelectorAll('[data-wm]').forEach(function (el) {
      el.addEventListener('click', function () { wiz.pm = el.getAttribute('data-wm'); UI.closeModal(); renderWiz(); });
    });
  }
})();
