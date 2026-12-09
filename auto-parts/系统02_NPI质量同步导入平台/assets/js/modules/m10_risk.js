/* 成均AI · NPI 质量同步导入平台 — M10 风险与问题中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var st = { fk: '全部', fi: '全部', sort: 'rpn' };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }
  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m10', function (root) {
    var p = curProj();
    var fmeas = D.FMEAS.filter(function (f) { return f.proj === p.id; });
    if (st.fk !== '全部') fmeas = fmeas.filter(function (f) { return f.kind === st.fk; });
    fmeas.sort(function (a, b) { return st.sort === 'rpn' ? b.rpn - a.rpn : a.rpn - b.rpn; });
    var issues = D.ISSUES.filter(function (i) { return i.proj === p.id; });
    if (st.fi !== '全部') issues = issues.filter(function (i) { return i.status === st.fi; });

    var html = '<div class="page-head"><div><div class="page-title">风险与问题中心<span class="tag">RISK &amp; ISSUE</span></div>' +
      '<div class="page-desc">DFMEA / PFMEA 风险清单（RPN 排序）· 问题跟踪状态流转 · 逾期升级</div></div>' +
      '<div class="page-actions"><span class="badge ' + (issues.some(function (i) { return i.status !== '关闭'; }) ? 'amber' : 'green') + '"><i class="dot"></i>' +
      issues.filter(function (i) { return i.status !== '关闭'; }).length + ' 个问题未关闭</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.2fr 1fr;margin-top:0">';
    /* FMEA */
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' FMEA 风险清单' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', 'DFMEA', 'PFMEA'].map(function (f) {
        return '<button class="filter-chip ' + (st.fk === f ? 'on' : '') + '" data-fk="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<table class="tbl"><thead><tr><th>编号</th><th>失效模式</th><th style="width:120px">S×O×D = RPN</th><th>等级</th><th>措施</th></tr></thead><tbody>';
    fmeas.forEach(function (f) {
      var col = f.rpn >= 100 ? '#f87171' : f.rpn >= 60 ? '#fbbf24' : '#34d399';
      html += '<tr data-fm="' + f.id + '"><td class="mono" style="color:#a5b4fc">' + UI.esc(f.id) + '</td>' +
        '<td>' + UI.esc(f.mode) + '<div class="sub">' + UI.esc(f.effect) + ' · ' + UI.esc(f.kind) + '</div></td>' +
        '<td class="num" style="color:' + col + ';font-weight:700">' + f.s + '×' + f.o + '×' + f.d + ' = ' + f.rpn + '</td>' +
        '<td><span class="badge" style="background:' + col + '22;color:' + col + '">' + (f.rpn >= 100 ? '高' : f.rpn >= 60 ? '中' : '低') + '</span></td>' +
        '<td>' + (f.act === '待制定措施' ? '<button class="btn sm" data-fact="' + f.id + '">制定措施</button>' : '<span class="badge green">已接受</span>') + '</td></tr>';
    });
    html += '</tbody></table><div class="pager" style="padding-top:8px"><span>RPN ≥ 100 需制定措施 · 点击行查看详情</span></div></div>';

    /* 问题 */
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 问题跟踪' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '打开', '分析中', '措施中', '验证中', '关闭'].map(function (f) {
        return '<button class="filter-chip ' + (st.fi === f ? 'on' : '') + '" data-fi="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<div style="max-height:460px;overflow-y:auto">';
    issues.forEach(function (i) {
      var ov = i.due < Date.now() && i.status !== '关闭';
      html += '<div class="issue-row' + (ov ? '" style="background:rgba(248,113,113,.06)' : '') + '" data-iss="' + i.id + '">' +
        '<span class="badge ' + (i.sev === '高' ? 'red' : 'amber') + '" style="flex:none">' + i.sev + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(i.title) + (ov ? ' <span class="badge red">逾期</span>' : '') + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3);margin-top:2px">' + UI.esc(i.id) + ' · 来源 ' + UI.esc(i.src) + ' · ' + UI.esc(i.owner) + ' · 节点 ' + UI.fmtDT(i.due).slice(5, 10) + '</div></div>' +
        '<div style="flex:none;display:flex;gap:5px;align-items:center">' + UI.statusBadge(i.status) +
        '<button class="btn sm" data-inext="' + i.id + '">推进 →</button>' +
        (ov ? '<button class="btn sm danger" data-urge="' + i.id + '">升级</button>' : '') + '</div></div>';
    });
    html += '</div></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fk]').forEach(function (c) {
      c.addEventListener('click', function () { st.fk = c.getAttribute('data-fk'); window.NPI_MODS.m10.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-fi]').forEach(function (c) {
      c.addEventListener('click', function () { st.fi = c.getAttribute('data-fi'); window.NPI_MODS.m10.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-fm]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        var f = D.FMEAS.filter(function (x) { return x.id === tr.getAttribute('data-fm'); })[0];
        UI.modal('FMEA · ' + f.id, '<div class="kv">' +
          '<div class="kk">失效模式</div><div class="kv-v">' + UI.esc(f.mode) + '</div>' +
          '<div class="kk">影响</div><div class="kv-v">' + UI.esc(f.effect) + '</div>' +
          '<div class="kk">S / O / D</div><div class="kv-v num">' + f.s + ' / ' + f.o + ' / ' + f.d + ' · RPN ' + f.rpn + '</div>' +
          '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(f.owner) + ' · ' + UI.esc(f.kind) + '</div></div>',
          '<button class="btn" data-f="c">关闭</button>');
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    root.querySelectorAll('[data-fact]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var f = D.FMEAS.filter(function (x) { return x.id === b.getAttribute('data-fact'); })[0];
        var md = UI.modal('制定措施 · ' + f.id, '<div class="form-row"><div class="label">措施描述</div><textarea class="input" rows="2" id="fm-act" placeholder="如：增加过程能力监控与防错互锁"></textarea></div>',
          '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 确认措施</button>');
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
          f.act = '已接受';
          f.rpn = Math.max(1, f.rpn - 40);
          window.NPI_LOG('风险', 'FMEA 措施制定', f.id);
          UI.closeModal();
          UI.toast(f.id + ' 措施已制定，RPN 更新为 ' + f.rpn);
          window.NPI_MODS.m10.render(document.getElementById('content'));
        });
      });
    });
    root.querySelectorAll('[data-inext]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = D.ISSUES.filter(function (x) { return x.id === b.getAttribute('data-inext'); })[0];
        var flow = ['打开', '分析中', '措施中', '验证中', '关闭'];
        var idx = flow.indexOf(i.status);
        if (idx >= 0 && idx < flow.length - 1) {
          i.status = flow[idx + 1];
          window.NPI_LOG('风险', '问题流转', i.id + ' → ' + i.status);
          UI.toast(i.id + ' → ' + i.status);
          window.NPI_MODS.m10.render(document.getElementById('content'));
          window.NPI_REFRESH_BADGES();
        }
      });
    });
    root.querySelectorAll('[data-urge]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = D.ISSUES.filter(function (x) { return x.id === b.getAttribute('data-urge'); })[0];
        D.NOTIFS.unshift({ t: '升级', msg: '问题 ' + i.id + ' 已逾期并升级至项目经理', time: Date.now() });
        window.NPI_LOG('风险', '问题升级', i.id);
        UI.toast(i.id + ' 已升级至项目经理', 'warn');
      });
    });
  });
})();
