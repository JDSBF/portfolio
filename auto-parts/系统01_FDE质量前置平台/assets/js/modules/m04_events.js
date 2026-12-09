/* 成均AI · FDE 质量前置平台 — M04 缺陷事件台 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { q: '', fs: '全部', fsev: '全部', fline: '全部', page: 1, sel: new Set(), sort: null, dir: -1 };
  var PER = 12;

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  function filtered() {
    var list = D.EVENTS.slice();
    if (st.fs !== '全部') list = list.filter(function (e) { return e.status === st.fs; });
    if (st.fsev !== '全部') list = list.filter(function (e) { return e.sev === st.fsev; });
    if (st.fline !== '全部') list = list.filter(function (e) { return e.st.charAt(0) === st.fline; });
    if (st.q) {
      var q = st.q.toUpperCase();
      list = list.filter(function (e) { return (e.id + e.type + e.batch + e.stName).toUpperCase().indexOf(q) >= 0; });
    }
    if (st.sort) {
      var k = st.sort;
      list.sort(function (a, b) {
        if (k === 'time') return (a.time - b.time) * st.dir;
        if (k === 'sev') return String(a.sev).localeCompare(String(b.sev)) * st.dir;
        return String(a[k] || '').localeCompare(String(b[k] || '')) * st.dir;
      });
    } else {
      list.sort(function (a, b) { return b.time - a.time; });
    }
    return list;
  }

  page('m04', function (root) {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = list.slice((st.page - 1) * PER, st.page * PER);

    var html = '<div class="page-head"><div><div class="page-title">缺陷事件台<span class="tag">EVENT DISPATCH</span></div>' +
      '<div class="page-desc">' + D.EVENTS.length + ' 条事件 · 实时插入 · 全状态闭环 · 超时自动升级</div></div>' +
      '<div class="page-actions">' +
      '<button class="btn" data-act="assign">' + UI.icon('check', 14) + ' 批量分派</button>' +
      '<button class="btn" data-act="rush">' + UI.icon('warn', 14) + ' 批量加急</button>' +
      '<button class="btn" data-act="export">' + UI.icon('down', 14) + ' 导出</button></div></div>';

    html += '<div class="card"><div class="toolbar">' +
      '<div style="position:relative;width:260px"><span style="position:absolute;left:10px;top:8px;color:var(--text3)">' + UI.icon('search', 14) + '</span>' +
      '<input class="input" style="padding-left:32px" id="ev-q" placeholder="搜索 事件号 / 批次 / 类型…" value="' + UI.esc(st.q) + '"></div>' +
      '<select class="select" style="width:110px" id="ev-fs"><option value="全部">全部状态</option>' + D.EV_STAT.map(function (s) { return '<option' + (st.fs === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<select class="select" style="width:100px" id="ev-fsev"><option value="全部">全部严重度</option>' + ['高', '中', '低'].map(function (s) { return '<option' + (st.fsev === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<select class="select" style="width:100px" id="ev-fline"><option value="全部">全部产线</option>' + ['A', 'B', 'C'].map(function (l) { return '<option' + (st.fline === l ? ' selected' : '') + '>' + l + ' 线</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:11.5px;color:var(--text3)">' + list.length + ' 条 · 已选 ' + st.sel.size + ' 条</span></div>' +
      '<table class="tbl"><thead><tr>' +
      '<th style="width:34px"><input type="checkbox" id="ev-all"></th>' +
      '<th class="sortable" data-s="id">事件号</th><th class="sortable" data-s="time">时间</th><th>工位</th><th>缺陷类型</th><th>检测方式</th>' +
      '<th>批次</th><th class="sortable" data-s="sev">严重度</th><th>状态</th><th style="width:90px">SLA</th><th>责任人</th></tr></thead><tbody>';
    rows.forEach(function (e) {
      var left = E.slaLeft(e);
      var swCls = left === 0 ? 'sw-err' : left !== null && left < 300 ? 'sw-warn' : 'sw-ok';
      var ov = left === 0 && e.status !== '已闭环';
      html += '<tr' + (ov ? ' style="background:rgba(248,113,113,.07)"' : '') + ' data-ev="' + e.id + '">' +
        '<td><input type="checkbox" class="ev-ck" data-ck="' + e.id + '"' + (st.sel.has(e.id) ? ' checked' : '') + '></td>' +
        '<td class="mono" style="color:#9fd8f5">' + UI.esc(e.id) + '</td>' +
        '<td class="sub num" style="font-size:11px">' + UI.relTime(e.time) + '</td>' +
        '<td class="sub">' + UI.esc(e.stName) + '</td>' +
        '<td>' + UI.esc(e.type) + '</td><td class="sub">' + UI.esc(e.detect) + '</td>' +
        '<td class="mono" style="font-size:11px">' + UI.esc(e.batch) + '</td>' +
        '<td><span class="badge ' + (e.sev === '高' ? 'red' : e.sev === '中' ? 'amber' : 'blue') + '">' + e.sev + '</span></td>' +
        '<td>' + UI.statusBadge(e.status) + (ov ? ' <span class="badge red">超时</span>' : '') + '</td>' +
        '<td>' + (left === null ? '<span class="sub">—</span>' : '<span class="stopwatch ' + swCls + '">' + fmtSW(left) + '</span>') + '</td>' +
        '<td class="sub">' + UI.esc(e.owner) + '</td></tr>';
    });
    html += '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页 · 每页 ' + PER + ' 条</span><div class="btns">' +
      (function () { var b = ''; for (var i = 1; i <= pages; i++) b += '<button class="pg ' + (i === st.page ? 'on' : '') + '" data-pg="' + i + '">' + i + '</button>'; return b; })() +
      '</div></div></div>';

    root.innerHTML = html;

    var qTimer = null;
    root.querySelector('#ev-q').addEventListener('input', function (e) {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { st.q = e.target.value; st.page = 1; window.FDE_MODS.m04.render(document.getElementById('content')); }, 240);
    });
    root.querySelector('#ev-fs').addEventListener('change', function (e) { st.fs = e.target.value; st.page = 1; window.FDE_MODS.m04.render(document.getElementById('content')); });
    root.querySelector('#ev-fsev').addEventListener('change', function (e) { st.fsev = e.target.value; st.page = 1; window.FDE_MODS.m04.render(document.getElementById('content')); });
    root.querySelector('#ev-fline').addEventListener('change', function (e) { st.fline = e.target.value; st.page = 1; window.FDE_MODS.m04.render(document.getElementById('content')); });
    root.querySelectorAll('th.sortable').forEach(function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-s');
        if (st.sort === k) st.dir = -st.dir; else { st.sort = k; st.dir = 1; }
        window.FDE_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () { st.page = parseInt(b.getAttribute('data-pg'), 10); window.FDE_MODS.m04.render(document.getElementById('content')); });
    });
    root.querySelector('#ev-all').addEventListener('change', function (e) {
      rows.forEach(function (r) {
        if (e.target.checked) st.sel.add(r.id); else st.sel.delete(r.id);
      });
      window.FDE_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelectorAll('.ev-ck').forEach(function (c) {
      c.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = c.getAttribute('data-ck');
        if (c.checked) st.sel.add(id); else st.sel.delete(id);
        window.FDE_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('tr[data-ev]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('.ev-ck')) return;
        openEvent(tr.getAttribute('data-ev'));
      });
    });
    root.querySelector('[data-act="assign"]').addEventListener('click', batchAssign);
    root.querySelector('[data-act="rush"]').addEventListener('click', function () {
      if (!st.sel.size) { UI.toast('请先勾选事件', 'warn'); return; }
      st.sel.forEach(function (id) {
        var e = D.EVENTS.filter(function (x) { return x.id === id; })[0];
        if (e) { e.rush = 1; e.sla = 8; }
      });
      window.FDE_LOG('事件台', '批量标记加急', st.sel.size + ' 条');
      UI.toast(st.sel.size + ' 条事件已加急，SLA 调整为 8 分钟');
      st.sel = new Set();
      window.FDE_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelector('[data-act="export"]').addEventListener('click', function () {
      var rows2 = filtered().map(function (e) {
        return [e.id, UI.fmtDT(e.time), e.stName, e.type, e.detect, e.batch, e.qty, e.sev, e.status, e.owner];
      });
      UI.exportCSV('缺陷事件_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv',
        ['事件号', '时间', '工位', '缺陷类型', '检测方式', '批次', '数量', '严重度', '状态', '责任人'], rows2);
      UI.toast('已导出 ' + rows2.length + ' 条事件');
    });

    E.on('defect', function () { window.FDE_MODS.m04.render(document.getElementById('content')); });
    E.on('sec', function () {
      root.querySelectorAll('tr[data-ev] .stopwatch').forEach(function (sw) {
        var id = sw.closest('tr').getAttribute('data-ev');
        var e = D.EVENTS.filter(function (x) { return x.id === id; })[0];
        if (!e) return;
        var left = E.slaLeft(e);
        if (left === null) return;
        sw.textContent = fmtSW(left);
        sw.className = 'stopwatch ' + (left === 0 ? 'sw-err' : left < 300 ? 'sw-warn' : 'sw-ok');
      });
    });
  });

  function fmtSW(s) {
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function batchAssign() {
    if (!st.sel.size) { UI.toast('请先勾选事件', 'warn'); return; }
    var opts = D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('');
    var md = UI.modal('批量分派（' + st.sel.size + ' 条）', '<div class="form-row"><div class="label">分派给</div><select class="select" id="ba-who">' + opts + '</select></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 确认分派</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var who = document.getElementById('ba-who').value;
      st.sel.forEach(function (id) {
        var e = D.EVENTS.filter(function (x) { return x.id === id; })[0];
        if (e && e.status !== '已闭环') {
          e.owner = who;
          if (e.status === '新发生') e.status = '响应中';
          e.timeline.push({ k: '分派', by: who, at: Date.now() });
        }
      });
      window.FDE_LOG('事件台', '批量分派', st.sel.size + ' 条 → ' + who);
      UI.closeModal();
      UI.toast('已分派给 ' + who);
      st.sel = new Set();
      window.FDE_MODS.m04.render(document.getElementById('content'));
      window.FDE_REFRESH_BADGES();
    });
  }

  /* ---------- 事件详情 ---------- */
  function openEvent(id) {
    var e = D.EVENTS.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var left = E.slaLeft(e);
    var body = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<span class="mono" style="color:#9fd8f5;font-weight:700">' + UI.esc(e.id) + '</span>' +
      '<span class="badge ' + (e.sev === '高' ? 'red' : e.sev === '中' ? 'amber' : 'blue') + '">' + e.sev + '</span>' +
      UI.statusBadge(e.status) +
      (left !== null && left < 600 ? '<span class="badge ' + (left === 0 ? 'red' : 'amber') + '">SLA 剩余 ' + fmtSW(left) + '</span>' : '') +
      '</div>' +
      '<div class="kv">' +
      '<div class="kk">工位</div><div class="kv-v">' + UI.esc(e.stName) + ' · ' + UI.esc(e.detect) + '</div>' +
      '<div class="kk">缺陷类型</div><div class="kv-v">' + UI.esc(e.type) + '</div>' +
      '<div class="kk">批次 / 数量</div><div class="kv-v mono">' + UI.esc(e.batch) + ' · ' + e.qty + ' 件</div>' +
      '<div class="kk">责任人</div><div class="kv-v">' + UI.esc(e.owner) + '</div>' +
      '<div class="kk">发现时间</div><div class="kv-v">' + UI.fmtDT(e.time) + '</div></div>';
    if (e.measure) {
      body += '<div class="sec-title">测量值 vs 规格限</div>' +
        '<div style="display:flex;align-items:center;gap:12px;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:12px">' +
        '<div style="flex:1"><div style="font-size:10.5px;color:var(--text3);margin-bottom:4px">规格 ' + UI.esc(e.measure.spec) + ' ' + UI.esc(e.measure.unit) + '</div>' +
        '<div class="progress" style="height:8px"><i style="width:82%;background:linear-gradient(90deg,#0284c7,#f87171)"></i></div></div>' +
        '<div style="text-align:right"><div class="num" style="font-size:16px;font-weight:800;color:var(--red)">' + e.measure.val + '</div>' +
        '<div style="font-size:10px;color:var(--text3)">实测值</div></div></div>';
    }
    body += '<div class="sec-title">处置时间轴</div><div style="max-height:160px;overflow-y:auto">';
    e.timeline.forEach(function (t, i) {
      body += '<div class="tl-item' + (i === e.timeline.length - 1 ? '' : '') + '"><span class="tld" style="border-color:#22d3ee;background:rgba(34,211,238,.2)"></span>' +
        '<div style="flex:1"><div style="font-size:12.5px">' + UI.esc(t.k) + ' <span class="sub">· ' + UI.esc(t.by) + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.fmtDT(t.at) + '</div></div></div>';
    });
    body += '</div>';
    var rootTask = D.ROOTS.filter(function (r) { return r.evId === e.id; })[0];
    var actTask = D.ACTIONS.filter(function (a) { return a.evId === e.id; })[0];
    if (rootTask || actTask) {
      body += '<div class="sec-title">关联对象</div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
        (rootTask ? '<span class="badge violet">根因 ' + rootTask.id + '</span>' : '') +
        (actTask ? '<span class="badge blue">整改 ' + actTask.id + ' · ' + actTask.status + '</span>' : '') +
        '</div>';
    }

    var foot = '<button class="btn" data-f="c">关闭</button>' + statusBtns(e);
    var d = UI.drawer(e.id + ' · 缺陷事件', body, foot, 560);
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    d.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () { doOp(e, b.getAttribute('data-op')); });
    });
  }

  function statusBtns(e) {
    var map = {
      '新发生': '<button class="btn primary" data-op="resp">' + UI.icon('check', 13) + ' 开始响应</button>',
      '响应中': '<button class="btn primary" data-op="ana">' + UI.icon('edit', 13) + ' 开始分析（生成根因任务）</button>',
      '分析中': '<button class="btn primary" data-op="act">' + UI.icon('check', 13) + ' 分析完成，生成整改任务</button>',
      '整改中': '<button class="btn primary" data-op="verify">' + UI.icon('shield', 13) + ' 整改完成，请求验证</button>',
      '待验证': '<button class="btn primary" data-op="close">' + UI.icon('okc', 13) + ' 验证通过，闭环</button>',
      '已闭环': ''
    };
    return map[e.status] || '';
  }

  function doOp(e, op) {
    var t = { k: '', by: D.PEOPLE[0], at: Date.now() };
    if (op === 'resp') {
      e.status = '响应中'; e.owner = D.PEOPLE[0]; t.k = '响应';
      e.timeline.push(t);
      window.FDE_LOG('事件台', '标记事件开始响应', e.id);
      UI.toast(e.id + ' 已响应');
    }
    if (op === 'ana') {
      e.status = '分析中'; t.k = '分派分析';
      e.timeline.push(t);
      D.ROOTS.unshift({
        id: 'RT-' + (1200 + D.ROOTS.length), evId: e.id, evType: e.type, st: e.stName, step: 0,
        steps: [{ name: '发生机理', done: 0, text: '' }, { name: '流出原因', done: 0, text: '' }, { name: '横向展开', done: 0, text: '' }, { name: '防再发', done: 0, text: '' }],
        why: [{ q: '为什么产生该缺陷？', a: '' }, { q: '为什么参数会偏移？', a: '' }, { q: '为什么未纳入管控？', a: '' }],
        assign: '工艺', due: Date.now() + 24 * 3600e3, owner: D.PEOPLE[0], similar: 0
      });
      window.FDE_LOG('根因', '生成根因任务', 'RT-' + (1199 + D.ROOTS.length));
      UI.toast('根因任务已生成，进入根因工作台');
      UI.closeDrawer();
      location.hash = '#/m05';
      window.FDE_REFRESH_BADGES();
      return;
    }
    if (op === 'act') {
      e.status = '整改中'; t.k = '进入整改';
      e.timeline.push(t);
      D.ACTIONS.unshift({
        id: 'CT-' + (950 + D.ACTIONS.length), rootId: '', evId: e.id,
        content: '针对「' + e.type + '」的整改措施（待填写）',
        owner: D.PEOPLE[0], progress: 0, status: '待实施', due: Date.now() + 12 * 3600e3
      });
      window.FDE_LOG('整改', '生成整改任务', 'CT-' + (949 + D.ACTIONS.length));
      UI.toast('整改任务已生成');
    }
    if (op === 'verify') {
      e.status = '待验证'; t.k = '请求验证';
      e.timeline.push(t);
      window.FDE_LOG('事件台', '事件进入待验证', e.id);
      UI.toast(e.id + ' 已提交验证');
    }
    if (op === 'close') {
      e.status = '已闭环'; e.sla = 0; t.k = '闭环';
      e.timeline.push(t);
      E.live.todayIntercept++;
      window.FDE_LOG('事件台', '事件闭环', e.id);
      UI.toast(e.id + ' 已闭环，拦截计数 +1');
    }
    UI.closeDrawer();
    window.FDE_MODS.m04.render(document.getElementById('content'));
    window.FDE_REFRESH_BADGES();
  }
})();
