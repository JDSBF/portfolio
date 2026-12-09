/* ============================================================
   成均AI · 汽配智链平台 — 目录发布
   TecDoc / ACES / PIES / GB-T 32007 / 电商渠道
   ============================================================ */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CJ__;

  var st = { filter: '全部', timer: null };

  var CHECKS = [
    { id: 'CK-01', item: 'CJ-WP-0188A 电子水泵总成', rule: 'TecDoc 属性完整性', level: 'pass', msg: '22 项属性齐备，适配 7 车型' },
    { id: 'CK-02', item: 'CJ-BP-1102A 前制动片套装', rule: 'OE 码 ↔ 车型交叉校验', level: 'pass', msg: '5Q0 698 451 B 适配范围与 EPC 一致' },
    { id: 'CK-03', item: 'CJ-OF-2001A 机油滤清器', rule: '图片规范', level: 'pass', msg: '主图 / 包装图 / 45° 图齐备' },
    { id: 'CK-04', item: 'CJ-AL-4001A 发电机总成', rule: 'OE 码唯一性', level: 'warn', msg: '06F 903 023 G 与停用档案存在历史映射，建议复核' },
    { id: 'CK-05', item: 'CJ-SH-5001A 前减震器总成', rule: '参数完整性', level: 'warn', msg: '缺少阻尼特性参数，发布后目录展示不全' },
    { id: 'CK-06', item: 'CJ-TS-7620A 电子节温器 B48', rule: '适配年份覆盖', level: 'warn', msg: '2018 款前 F35 平台适配缺失（ACES 报错）' },
    { id: 'CK-07', item: 'CJ-EG-7101A EGR 阀总成', rule: '图片规范', level: 'err', msg: '缺少安装面与 45° 标准图，TecDoc 校验拦截' },
    { id: 'CK-08', item: 'CJ-WP-0391A 电子水泵 DM-i', rule: 'OE 码来源佐证', level: 'err', msg: 'OE 码仅有口头记录，无 EPC 截图佐证，不予发布' }
  ];

  function page(id, title, desc, render) {
    window.PAGES = window.PAGES || {};
    window.PAGES[id] = { title: title, desc: desc, render: render };
  }

  page('publish', '目录发布', '一个数据源，多头发布：TecDoc · ACES/PIES · GB/T 32007 · 电商', function (root) {
    var list = st.filter === '全部' ? D.PUBLISH : D.PUBLISH.filter(function (p) { return p.status === st.filter; });
    var html = '';
    html += '<div class="page-head"><div><div class="page-title">目录发布<span class="tag">PUBLISH</span></div>' +
      '<div class="page-desc">近 30 天发布 ' + D.PUBLISH.filter(function (p) { return p.status === '已发布'; }).length + ' 个批次 · 覆盖 ' + UI.fmtNum(D.PUBLISH.reduce(function (s, p) { return s + (p.status === '已发布' ? p.sku : 0); }, 0)) + ' SKU</div></div>' +
      '<div class="page-actions"><button class="btn" data-exp="1">' + UI.icon('down', 14) + ' 导出任务清单</button>' +
      '<button class="btn primary" data-act="new">' + UI.icon('plus', 14) + ' 新建发布任务</button></div></div>';

    html += '<div class="card"><div class="toolbar">';
    ['全部', '校验中', '待审核', '已发布', '校验失败'].forEach(function (f) {
      html += '<button class="filter-chip ' + (st.filter === f ? 'on' : '') + '" data-f="' + f + '">' + f + ' <span class="num">' + (f === '全部' ? D.PUBLISH.length : D.PUBLISH.filter(function (p) { return p.status === f; }).length) + '</span></button>';
    });
    html += '<span class="spacer"></span><span style="font-size:11.5px;color:var(--text3)">' + list.length + ' 个批次</span></div>';

    html += '<table class="tbl"><thead><tr><th>批次号</th><th>发布渠道</th><th style="width:150px">批次</th><th>SKU</th><th style="width:190px">校验结果</th><th style="width:120px">状态</th><th style="width:150px">进度</th><th>负责人</th><th style="width:90px">时间</th><th style="width:110px">操作</th></tr></thead><tbody>';
    list.forEach(function (p) {
      html += '<tr data-pid="' + p.id + '">' +
        '<td class="mono" style="color:#9fd8f5">' + UI.esc(p.id) + '</td>' +
        '<td><span class="badge violet">' + UI.esc(p.channel) + '</span></td>' +
        '<td class="sub">' + UI.esc(p.batch) + '</td>' +
        '<td class="num">' + p.sku + '</td>' +
        '<td><span class="badge green">' + p.pass + '</span> <span class="badge amber">' + p.warn + '</span> <span class="badge red">' + p.err + '</span>' +
        '<span class="sub" style="margin-left:4px">通过/警告/错误</span></td>' +
        '<td>' + UI.statusBadge(p.status) + '</td>' +
        '<td><div class="progress ' + (p.status === '校验中' ? 'striped' : '') + '"><i style="width:' + p.progress + '%"></i></div><div style="font-size:10px;color:var(--text3);margin-top:2px" class="num">' + p.progress + '%</div></td>' +
        '<td class="sub">' + UI.esc(p.owner) + '</td>' +
        '<td class="sub">' + UI.relTime(p.time) + '</td>' +
        '<td>' + rowBtns(p) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-f]').forEach(function (c) {
      c.addEventListener('click', function () { st.filter = c.getAttribute('data-f'); render(root); });
    });
    root.querySelector('[data-exp]').addEventListener('click', exportList);
    root.querySelector('[data-act="new"]').addEventListener('click', newTask);
    root.querySelectorAll('tr[data-pid]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openDetail(tr.getAttribute('data-pid'));
      });
    });
    bindRowBtns(root);

    startTick(root, list);
  });

  function rowBtns(p) {
    var h = '';
    if (p.status === '待审核') h += '<button class="btn sm primary" data-audit="' + p.id + '">审核发布</button>';
    else if (p.status === '校验失败') h += '<button class="btn sm danger" data-err="' + p.id + '">整改</button>';
    else if (p.status === '校验中') h += '<span class="sub">自动校验中</span>';
    else h += '<button class="btn sm" data-view="' + p.id + '">详情</button>';
    return h;
  }

  function bindRowBtns(root) {
    root.querySelectorAll('[data-audit]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openAudit(b.getAttribute('data-audit')); });
    });
    root.querySelectorAll('[data-err]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-err'), true); });
    });
    root.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-view')); });
    });
  }

  /* 校验中的任务自动推进 */
  function startTick(root, list) {
    if (st.timer) clearInterval(st.timer);
    var running = list.filter(function (p) { return p.status === '校验中'; });
    if (!running.length) return;
    st.timer = setInterval(function () {
      var changed = false;
      running.forEach(function (p) {
        p.progress = Math.min(100, p.progress + 7);
        if (p.progress >= 100) {
          p.status = '待审核';
          UI.toast(p.id + ' 校验完成，进入待审核队列');
          D.ACTIVITIES.unshift({ who: '系统', act: p.channel + ' 批次 ' + p.id + ' 校验完成，等待审核', time: Date.now() });
          changed = true;
        }
      });
      if (changed) {
        clearInterval(st.timer);
        render(root);
        return;
      }
      root.querySelectorAll('.progress i').forEach(function (bar) {
        var tr = bar.closest('tr');
        if (tr) {
          var id = tr.getAttribute('data-pid');
          var p = D.PUBLISH.filter(function (x) { return x.id === id; })[0];
          if (p && p.status === '校验中') { bar.style.width = p.progress + '%'; var lab = tr.querySelector('.progress + div'); if (lab) lab.textContent = p.progress + '%'; }
        }
      });
    }, 1200);
  }

  /* ---------- 详情 ---------- */
  function openDetail(id, focusErr) {
    var p = D.PUBLISH.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var body = '<div class="kv"><div class="kk">批次号</div><div class="kv-v mono">' + UI.esc(p.id) + '</div>' +
      '<div class="kk">发布渠道</div><div class="kv-v">' + UI.esc(p.channel) + ' · ' + UI.esc(p.batch) + '</div>' +
      '<div class="kk">当前状态</div><div class="kv-v">' + UI.statusBadge(p.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(p.owner) + ' · ' + UI.fmtDT(p.time) + '</div>' +
      '<div class="kk">说明</div><div class="kv-v">' + UI.esc(p.note) + '</div></div>';
    body += '<div class="sec-title">校验明细（抽样 ' + CHECKS.length + ' 项）</div>';
    CHECKS.forEach(function (c) {
      var ic = c.level === 'pass' ? '<span class="ic" style="color:var(--green)">' + UI.icon('okc', 15) + '</span>' :
        c.level === 'warn' ? '<span class="ic" style="color:var(--amber)">' + UI.icon('warn', 15) + '</span>' :
          '<span class="ic" style="color:var(--red)">' + UI.icon('warn', 15) + '</span>';
      body += '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:6px;background:var(--panel2)">' + ic +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(c.item) + '</div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + UI.esc(c.rule) + ' · ' + UI.esc(c.msg) + '</div></div>' +
        (c.level === 'err' ? '<span class="badge red">拦截</span>' : c.level === 'warn' ? '<span class="badge amber">警告</span>' : '<span class="badge green">通过</span>') +
        '</div>';
    });
    if (p.status === '已发布') {
      body += '<div class="sec-title">渠道回执</div><div class="kv">' +
        '<div class="kk">TecDoc</div><div class="kv-v">已入库 · Article ID 分配完成</div>' +
        '<div class="kk">回执时间</div><div class="kv-v">' + UI.fmtDT(p.time + 18 * 60e3) + '</div></div>';
    }
    var foot = '<button class="btn" data-f="close">关闭</button>';
    if (p.status === '待审核') foot += '<button class="btn primary" data-f="audit">' + UI.icon('check', 14) + ' 审核通过并发布</button>';
    var md = UI.modal(p.id + ' · ' + p.channel + ' 批次详情', body, foot, 600);
    md.querySelector('[data-f="close"]').addEventListener('click', UI.closeModal);
    var ab = md.querySelector('[data-f="audit"]');
    if (ab) ab.addEventListener('click', function () {
      p.status = '已发布'; p.progress = 100; p.time = Date.now(); p.owner = D.USER.name;
      D.ACTIVITIES.unshift({ who: D.USER.name, act: '审核发布 ' + p.channel + ' 批次 ' + p.id + '（' + p.sku + ' SKU）', time: Date.now() });
      UI.closeModal();
      UI.toast(p.id + ' 已发布至 ' + p.channel);
      window.PAGES.publish.render(document.getElementById('content'));
    });
  }

  function openAudit(id) {
    openDetail(id);
  }

  function newTask() {
    var body = '<div class="form-row"><div class="label">发布渠道</div><select class="select" id="t-ch">' +
      ['TecDoc 目录', 'ACES（北美）', 'PIES（北美）', 'GB/T 32007 溯源码', '1688 电商店铺', '企业官网配件目录'].map(function (c) { return '<option>' + c + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="form-row"><div class="label">发布范围（按产品线）</div><select class="select" id="t-scope"><option>全部在用量产产品（42）</option><option>仅冷却系统（10）</option><option>仅制动系统（4）</option><option>仅滤清系统（5）</option></select></div>' +
      '<div class="form-row"><div class="label">备注</div><textarea class="input" rows="2" id="t-note" placeholder="如：配合 12 月海外订单目录更新"></textarea></div>';
    var md = UI.modal('新建发布任务', body,
      '<button class="btn" data-f="cancel">取消</button>' +
      '<button class="btn primary" data-f="ok">' + UI.icon('upload', 14) + ' 提交校验</button>');
    md.querySelector('[data-f="cancel"]').addEventListener('click', UI.closeModal);
    md.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var ch = md.querySelector('#t-ch').value;
      var scope = md.querySelector('#t-scope').value;
      var skuN = parseInt(scope.match(/\d+/)[0], 10) || 42;
      var id = 'PB-2026-1205-' + String.fromCharCode(65 + Math.floor(Math.random() * 6));
      D.PUBLISH.unshift({
        id: id, channel: ch, batch: '2026年12月·第2批', sku: skuN, pass: 0, warn: 0, err: 0,
        status: '校验中', progress: 8, owner: D.USER.name, time: Date.now(), note: md.querySelector('#t-note').value.trim() || '常规批次'
      });
      D.ACTIVITIES.unshift({ who: D.USER.name, act: '提交 ' + ch + ' 批次 ' + id + '（' + skuN + ' SKU）进入校验', time: Date.now() });
      UI.closeModal();
      UI.toast('发布任务已提交，开始自动校验');
      window.PAGES.publish.render(document.getElementById('content'));
    });
  }

  function exportList() {
    var rows = D.PUBLISH.map(function (p) {
      return [p.id, p.channel, p.batch, p.sku, p.pass, p.warn, p.err, p.status, p.owner, UI.fmtDT(p.time), p.note];
    });
    UI.exportCSV('目录发布任务_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv',
      ['批次号', '渠道', '批次', 'SKU数', '通过', '警告', '错误', '状态', '负责人', '提交时间', '说明'], rows);
    UI.toast('已导出 ' + rows.length + ' 条任务');
  }
})();
