/* 成均AI · FDE 质量前置平台 — M06 整改任务 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { fs: '全部' };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var list = st.fs === '全部' ? D.ACTIONS : D.ACTIONS.filter(function (a) { return a.status === st.fs; });
    var html = '<div class="page-head"><div><div class="page-title">整改任务<span class="tag">CORRECTIVE ACTION</span></div>' +
      '<div class="page-desc">由根因分析派生 · 指派实施 · 进度更新 · 验收联动事件验证</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-new="1">' + UI.icon('plus', 14) + ' 新建整改任务</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">进行中任务</div><div class="v">' + D.ACTIONS.filter(function (a) { return a.status !== '已验收'; }).length + '</div><div class="d">待实施 ' + D.ACTIONS.filter(function (a) { return a.status === '待实施'; }).length + '</div></div>' +
      '<div class="kpi"><div class="k">待验收</div><div class="v">' + D.ACTIONS.filter(function (a) { return a.status === '待验收'; }).length + '</div><div class="d">验收通过联动事件验证</div></div>' +
      '<div class="kpi"><div class="k">逾期任务</div><div class="v" style="color:var(--red)">' + D.ACTIONS.filter(function (a) { return a.status === '逾期'; }).length + '</div><div class="d">需立即催办</div></div>' +
      '<div class="kpi"><div class="k">按期验收率</div><div class="v">91%</div><div class="d">近 30 天</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('check', 14) + ' 整改任务清单' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '待实施', '实施中', '待验收', '已验收', '逾期'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<table class="tbl"><thead><tr><th>任务号</th><th>来源事件</th><th>整改内容</th><th>实施人</th><th style="width:170px">进度</th><th>状态</th><th>时限</th><th style="width:190px">操作</th></tr></thead><tbody>';
    list.forEach(function (a) {
      var ov = a.status === '逾期';
      html += '<tr' + (ov ? ' style="background:rgba(248,113,113,.07)"' : '') + ' data-act="' + a.id + '">' +
        '<td class="mono" style="color:#9fd8f5">' + UI.esc(a.id) + '</td>' +
        '<td class="mono" style="font-size:11px">' + UI.esc(a.evId) + '</td>' +
        '<td>' + UI.esc(a.content) + '</td><td class="sub">' + UI.esc(a.owner) + '</td>' +
        '<td><div style="display:flex;align-items:center;gap:8px"><div class="progress" style="flex:1"><i style="width:' + a.progress + '%"></i></div><span class="num" style="width:32px;font-size:11px">' + a.progress + '%</span></div></td>' +
        '<td>' + UI.statusBadge(a.status) + (ov ? ' <span class="badge red">逾期</span>' : '') + '</td>' +
        '<td class="sub num">' + UI.fmtDT(a.due).slice(5) + '</td>' +
        '<td>' + actBtns(a) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.FDE_MODS.m06.render(document.getElementById('content')); });
    });
    root.querySelector('[data-new]').addEventListener('click', newTask);
    bindBtns(root);
  });

  function actBtns(a) {
    var h = '';
    if (a.status === '待实施') h += '<button class="btn sm primary" data-start="' + a.id + '">开始实施</button>';
    if (a.status === '实施中') h += '<button class="btn sm" data-upd="' + a.id + '">更新进度</button> <button class="btn sm" data-done="' + a.id + '">完成</button>';
    if (a.status === '待验收') h += '<button class="btn sm primary" data-pass="' + a.id + '">验收通过</button> <button class="btn sm danger" data-back="' + a.id + '">退回</button>';
    if (a.status === '逾期') h += '<button class="btn sm" data-upd="' + a.id + '">更新进度</button> <button class="btn sm" data-done="' + a.id + '">完成</button> <button class="btn sm danger" data-urge="' + a.id + '">催办</button>';
    if (a.status === '已验收') h += '<span class="badge green">已验收</span>';
    return h;
  }

  function bindBtns(root) {
    root.querySelectorAll('[data-start]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.ACTIONS.filter(function (x) { return x.id === b.getAttribute('data-start'); })[0];
        a.status = '实施中';
        window.FDE_LOG('整改', '任务开始实施', a.id);
        window.FDE_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-upd]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.ACTIONS.filter(function (x) { return x.id === b.getAttribute('data-upd'); })[0];
        var md = UI.modal('更新进度 · ' + a.id,
          '<div class="form-row"><div class="label">完成进度：<b class="num" id="up-v">' + a.progress + '%</b></div>' +
          '<input type="range" min="0" max="100" step="5" value="' + a.progress + '" id="up-r" style="width:100%;accent-color:#0ea5e9"></div>' +
          '<div class="form-row"><div class="label">进度说明</div><textarea class="input" rows="2" id="up-n" placeholder="记录已完成的工作与验证情况"></textarea></div>',
          '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal #up-r').addEventListener('input', function () {
          document.querySelector('.modal #up-v').textContent = this.value + '%';
        });
        document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
          a.progress = parseInt(document.getElementById('up-r').value, 10);
          if (a.status === '逾期') a.status = '实施中';
          window.FDE_LOG('整改', '更新任务进度', a.id);
          UI.closeModal();
          UI.toast(a.id + ' 进度已更新至 ' + a.progress + '%');
          window.FDE_MODS.m06.render(document.getElementById('content'));
        });
      });
    });
    root.querySelectorAll('[data-done]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.ACTIONS.filter(function (x) { return x.id === b.getAttribute('data-done'); })[0];
        a.status = '待验收'; a.progress = 100;
        window.FDE_LOG('整改', '任务完成待验收', a.id);
        UI.toast(a.id + ' 已提交验收');
        window.FDE_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pass]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.ACTIONS.filter(function (x) { return x.id === b.getAttribute('data-pass'); })[0];
        a.status = '已验收';
        var ev = D.EVENTS.filter(function (x) { return x.id === a.evId; })[0];
        if (ev) {
          ev.status = '待验证';
          ev.timeline.push({ k: '整改验收', by: D.PEOPLE[0], at: Date.now() });
        }
        window.FDE_LOG('整改', '提交整改任务验收', a.id);
        UI.toast('验收通过，关联事件进入待验证');
        window.FDE_MODS.m06.render(document.getElementById('content'));
        window.FDE_REFRESH_BADGES();
      });
    });
    root.querySelectorAll('[data-back]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.ACTIONS.filter(function (x) { return x.id === b.getAttribute('data-back'); })[0];
        a.status = '实施中'; a.progress = Math.max(0, a.progress - 20);
        window.FDE_LOG('整改', '验收退回', a.id);
        UI.toast(a.id + ' 已退回实施', 'warn');
        window.FDE_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-urge]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var a = D.ACTIONS.filter(function (x) { return x.id === b.getAttribute('data-urge'); })[0];
        D.NOTIFS.unshift({ t: '催办', msg: '整改任务 ' + a.id + ' 已逾期，请 ' + a.owner + ' 立即处理', time: Date.now() });
        window.FDE_LOG('整改', '逾期任务催办', a.id);
        UI.toast('已向 ' + a.owner + ' 发送催办通知');
      });
    });
  }

  function newTask() {
    var md = UI.modal('新建整改任务',
      '<div class="form-row"><div class="label">来源事件号</div><input class="input mono" id="nt-ev" placeholder="DE-2601"></div>' +
      '<div class="form-row"><div class="label">整改内容</div><textarea class="input" rows="2" id="nt-content" placeholder="描述整改措施…"></textarea></div>' +
      '<div class="form-row c2"><div><div class="label">实施人</div><select class="select" id="nt-who">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div><div class="label">时限（小时）</div><input class="input num" type="number" value="24" id="nt-due"></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 创建</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var content = document.getElementById('nt-content').value.trim();
      if (!content) { UI.toast('请填写整改内容', 'warn'); return; }
      D.ACTIONS.unshift({
        id: 'CT-' + (950 + D.ACTIONS.length), rootId: '', evId: document.getElementById('nt-ev').value.trim() || '—',
        content: content, owner: document.getElementById('nt-who').value, progress: 0, status: '待实施',
        due: Date.now() + parseInt(document.getElementById('nt-due').value, 10) * 3600e3
      });
      window.FDE_LOG('整改', '新建整改任务', 'CT-' + (949 + D.ACTIONS.length));
      UI.closeModal();
      UI.toast('整改任务已创建');
      window.FDE_MODS.m06.render(document.getElementById('content'));
    });
  }
})();
