/* 成均AI · NPI 质量同步导入平台 — M05 验证与试产 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var st = { ft: '全部' };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }
  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m05', function (root) {
    var p = curProj();
    var tests = D.TESTS.filter(function (t) { return t.proj === p.id; });
    if (st.ft !== '全部') tests = tests.filter(function (t) { return t.status === st.ft || t.kind === st.ft; });
    var batches = D.PILOT_BATCHES.filter(function (b) { return b.proj === p.id; });
    var defects = D.PILOT_DEFECTS.filter(function (d) { return d.proj === p.id; });
    var closeRate = defects.length ? Math.round(defects.filter(function (d) { return d.status === '关闭'; }).length / defects.length * 100) : 100;

    var html = '<div class="page-head"><div><div class="page-title">验证与试产<span class="tag">VALIDATION &amp; PILOT</span></div>' +
      '<div class="page-desc">DV/PV 试验矩阵 · 试产批次 · 试产缺陷登记与闭环（放行标准：合格率 ≥ 98% · 关闭率 100%）</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-newdef="1">' + UI.icon('plus', 14) + ' 登记试产缺陷</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">DV/PV 试验</div><div class="v">' + tests.filter(function (t) { return t.status === '通过'; }).length + ' / ' + tests.length + '</div><div class="d">当前项目矩阵</div></div>' +
      '<div class="kpi"><div class="k">试产批次</div><div class="v">' + batches.length + '</div><div class="d">最新 ' + (batches[0] ? UI.esc(batches[0].id) : '—') + ' 合格率 ' + (batches[0] ? batches[0].pass : '—') + '%</div></div>' +
      '<div class="kpi"><div class="k">试产缺陷</div><div class="v">' + defects.length + '</div><div class="d">打开 ' + defects.filter(function (d) { return d.status !== '关闭'; }).length + ' 条</div></div>' +
      '<div class="kpi"><div class="k">缺陷关闭率</div><div class="v" style="color:' + (closeRate === 100 ? 'var(--green)' : 'var(--amber)') + '">' + closeRate + '%</div><div class="d">放行标准 100%</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr;margin-top:12px">';
    /* 试验矩阵 */
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' DV / PV 试验矩阵' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', 'dv', 'pv', '未开始', '进行中', '通过', '失败'].map(function (f) {
        return '<button class="filter-chip ' + (st.ft === f ? 'on' : '') + '" data-ft="' + f + '" style="height:24px;font-size:10.5px">' + (f === 'dv' ? 'DV' : f === 'pv' ? 'PV' : f) + '</button>';
      }).join('') + '</div></div>' +
      '<div style="max-height:420px;overflow-y:auto">';
    tests.forEach(function (t) {
      var stCls = t.status === '通过' ? 'green' : t.status === '失败' ? 'red' : t.status === '进行中' ? 'blue' : 'amber';
      html += '<div class="issue-row" data-test="' + t.id + '">' +
        '<span class="mono num" style="font-size:10px;color:var(--text3);flex:none;width:64px">' + UI.esc(t.id) + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(t.name) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(t.owner) + ' · 节点 ' + UI.fmtDT(t.due).slice(5, 10) + '</div></div>' +
        '<span class="badge ' + stCls + '" style="flex:none">' + t.status + '</span>' +
        (t.status === '未开始' ? '<button class="btn sm" data-ts="' + t.id + '" data-to="进行中">开始</button>' : '') +
        (t.status === '进行中' ? '<button class="btn sm" data-ts="' + t.id + '" data-to="通过">通过</button> <button class="btn sm danger" data-ts="' + t.id + '" data-to="失败">失败</button>' : '') +
        (t.status === '失败' ? '<button class="btn sm primary" data-ts="' + t.id + '" data-to="通过">复测通过</button>' : '') + '</div>';
    });
    html += '</div></div>';

    /* 试产批次 + 缺陷 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' 试产批次 <span class="more" data-newbatch="1" style="color:var(--accent)">+ 新建试产批</span></div>' +
      '<div style="max-height:190px;overflow-y:auto">' +
      '<table class="tbl"><thead><tr><th>批次</th><th>数量</th><th>合格率</th><th>缺陷</th><th>关闭率</th><th>状态</th></tr></thead><tbody>' +
      batches.map(function (b) {
        return '<tr><td class="mono" style="color:#a5b4fc">' + UI.esc(b.id) + '</td><td class="num">' + b.qty + '</td>' +
          '<td class="num" style="color:' + (b.pass >= 98 ? 'var(--green)' : 'var(--amber)') + '">' + b.pass + '%</td>' +
          '<td class="num">' + b.def + '</td><td class="num">' + b.close + '%</td>' +
          '<td>' + UI.statusBadge(b.status) + '</td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('warn', 14) + ' 试产缺陷清单</div>' +
      '<div style="max-height:220px;overflow-y:auto">';
    defects.forEach(function (d) {
      html += '<div class="issue-row" data-def="' + d.id + '">' +
        '<span class="badge ' + (d.sev === '高' ? 'red' : 'amber') + '" style="flex:none">' + d.sev + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(d.type) + ' <span class="sub">· ' + UI.esc(d.st) + ' · ' + UI.esc(d.batch) + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(d.id) + ' · ' + UI.esc(d.owner) + ' · ' + UI.relTime(d.time) + '</div></div>' +
        '<div style="flex:none;display:flex;gap:5px;align-items:center">' + UI.statusBadge(d.status) +
        defBtns(d) + '</div></div>';
    });
    html += '</div></div></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-ft]').forEach(function (c) {
      c.addEventListener('click', function () { st.ft = c.getAttribute('data-ft'); window.NPI_MODS.m05.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-defnext]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var d = D.PILOT_DEFECTS.filter(function (x) { return x.id === b.getAttribute('data-defnext'); })[0];
        var flow = ['打开', '分析中', '改进中', '再验证', '关闭'];
        var i = flow.indexOf(d.status);
        if (i >= 0 && i < flow.length - 1) {
          d.status = flow[i + 1];
          window.NPI_LOG('试产', '试产缺陷流转', d.id + ' → ' + d.status);
          UI.toast(d.id + ' → ' + d.status);
          window.NPI_MODS.m05.render(document.getElementById('content'));
        }
      });
    });
    root.querySelectorAll('[data-ts]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TESTS.filter(function (x) { return x.id === b.getAttribute('data-ts'); })[0];
        t.status = b.getAttribute('data-to');
        window.NPI_LOG('试产', '试验项状态更新', t.id + ' → ' + t.status);
        UI.toast(t.id + ' 状态更新为 ' + t.status);
        window.NPI_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-def]').forEach(function (row) {
      row.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        var d = D.PILOT_DEFECTS.filter(function (x) { return x.id === row.getAttribute('data-def'); })[0];
        var flow = ['打开', '分析中', '改进中', '再验证', '关闭'];
        var i = flow.indexOf(d.status);
        if (i >= 0 && i < flow.length - 1) {
          d.status = flow[i + 1];
          window.NPI_LOG('试产', '试产缺陷流转', d.id + ' → ' + d.status);
          UI.toast(d.id + ' → ' + d.status);
          window.NPI_MODS.m05.render(document.getElementById('content'));
        } else {
          UI.toast(d.id + ' 已关闭');
        }
      });
    });
    root.querySelector('[data-newdef]').addEventListener('click', function () {
      var md = UI.modal('登记试产缺陷',
        '<div class="form-row"><div class="label">缺陷描述</div><input class="input" id="nd-type" placeholder="如：端子位置偏移"></div>' +
        '<div class="form-row c2"><div><div class="label">工位</div><input class="input" id="nd-st" placeholder="ST-03"></div>' +
        '<div><div class="label">严重度</div><select class="select" id="nd-sev"><option>高</option><option>中</option><option>低</option></select></div></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 登记</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        var t = document.getElementById('nd-type').value.trim();
        if (!t) { UI.toast('请填写缺陷描述', 'warn'); return; }
        var p = curProj();
        D.PILOT_DEFECTS.unshift({
          id: 'PD-' + (300 + D.PILOT_DEFECTS.length), proj: p.id, type: t,
          st: document.getElementById('nd-st').value || 'ST-03',
          batch: D.PILOT_BATCHES.filter(function (b) { return b.proj === p.id; })[0].id,
          status: '打开', sev: document.getElementById('nd-sev').value, owner: D.PEOPLE[0], time: Date.now()
        });
        window.NPI_LOG('试产', '试产缺陷登记', 'PD-' + (299 + D.PILOT_DEFECTS.length));
        UI.closeModal();
        UI.toast('缺陷已登记，进入关闭流程');
        window.NPI_MODS.m05.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-newbatch]').addEventListener('click', function () {
      var p = curProj();
      D.PILOT_BATCHES.unshift({
        id: 'PP-' + (1 + Math.floor(Math.random() * 3)) + '-' + (300 + D.PILOT_BATCHES.length), proj: p.id,
        qty: 60, pass: 0, def: 0, close: 0, status: '进行中', date: Date.now()
      });
      window.NPI_LOG('试产', '新建试产批次', 'PP');
      UI.toast('试产批次已创建，试产进行中');
      window.NPI_MODS.m05.render(document.getElementById('content'));
    });
  });

  function defBtns(d) {
    var flow = ['打开', '分析中', '改进中', '再验证', '关闭'];
    var i = flow.indexOf(d.status);
    if (i >= 0 && i < flow.length - 1) return '<button class="btn sm" data-defnext="' + d.id + '">推进 →</button>';
    return '';
  }
})();
