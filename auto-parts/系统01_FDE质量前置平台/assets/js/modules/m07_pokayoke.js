/* 成均AI · FDE 质量前置平台 — M07 防错措施库 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__FDE__;
  var E = window.FDE_ENGINE;

  var st = { fs: '全部' };
  var FLOW = {
    '提案': [{ to: '审批中', label: '提交审批', op: 'sub' }],
    '审批中': [{ to: '实施中', label: '审批通过', op: 'appr' }, { to: '提案', label: '驳回', op: 'rej' }],
    '实施中': [{ to: '验证中', label: '开始验证', op: 'trial' }],
    '验证中': [{ to: '生效', label: '验证通过', op: 'live' }],
    '生效': [{ to: '失效', label: '停用', op: 'off' }],
    '失效': []
  };

  function page(id, render) {
    window.FDE_MODS = window.FDE_MODS || {};
    window.FDE_MODS[id] = { render: render };
  }

  page('m07', function (root) {
    var list = st.fs === '全部' ? D.POKAYOKES : D.POKAYOKES.filter(function (p) { return p.status === st.fs; });
    var html = '<div class="page-head"><div><div class="page-title">防错措施库<span class="tag">POKA-YOKE</span></div>' +
      '<div class="page-desc">缺陷防再发固化 · 全生命周期管理 · 停用必须给出替代措施</div></div>' +
      '<div class="page-actions"><button class="btn" data-exp="1">' + UI.icon('down', 14) + ' 导出清单</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">生效措施</div><div class="v">' + D.POKAYOKES.filter(function (p) { return p.status === '生效'; }).length + '</div><div class="d">覆盖 ' + D.STATIONS.filter(function (s) { return s.pk; }).length + ' 个工位</div></div>' +
      '<div class="kpi"><div class="k">累计拦截</div><div class="v">' + D.POKAYOKES.reduce(function (s, p) { return s + p.intercept; }, 0) + '</div><div class="d">缺陷在源头被拦截</div></div>' +
      '<div class="kpi"><div class="k">验证中</div><div class="v">' + D.POKAYOKES.filter(function (p) { return p.status === '验证中'; }).length + '</div><div class="d">试运行记录拦截数据</div></div>' +
      '<div class="kpi"><div class="k">待审批 / 提案</div><div class="v">' + D.POKAYOKES.filter(function (p) { return p.status === '审批中' || p.status === '提案'; }).length + '</div><div class="d">来自根因分析提案</div></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('shield', 14) + ' 措施清单' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '提案', '审批中', '实施中', '验证中', '生效', '失效'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<table class="tbl"><thead><tr><th>措施号</th><th>措施名称</th><th>工位</th><th>类型</th><th>状态</th><th>累计拦截</th><th>负责人</th><th style="width:200px">操作</th></tr></thead><tbody>';
    list.forEach(function (p) {
      html += '<tr data-pk="' + p.id + '"><td class="mono" style="color:#9fd8f5">' + UI.esc(p.id) + '</td>' +
        '<td>' + UI.esc(p.name) + '</td><td class="sub">' + UI.esc(p.st) + '</td><td class="sub">' + UI.esc(p.type) + '</td>' +
        '<td>' + UI.statusBadge(p.status) + '</td>' +
        '<td class="num">' + UI.fmtNum(p.intercept) + '</td><td class="sub">' + UI.esc(p.owner) + '</td>' +
        '<td>' + flowBtns(p) + '</td></tr>';
    });
    html += '</tbody></table></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.FDE_MODS.m07.render(document.getElementById('content')); });
    });
    root.querySelector('[data-exp]').addEventListener('click', function () {
      UI.exportCSV('防错措施清单_' + UI.fmtDT(Date.now()).slice(0, 10) + '.csv',
        ['措施号', '名称', '工位', '类型', '状态', '累计拦截', '负责人'],
        D.POKAYOKES.map(function (p) { return [p.id, p.name, p.st, p.type, p.status, p.intercept, p.owner]; }));
      UI.toast('已导出 ' + D.POKAYOKES.length + ' 条措施');
    });
    root.querySelectorAll('tr[data-pk]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openDetail(tr.getAttribute('data-pk'));
      });
    });
    bindFlow(root);
  });

  function flowBtns(p) {
    var fl = FLOW[p.status] || [];
    var h = '';
    fl.forEach(function (f) {
      h += '<button class="btn sm ' + (f.op === 'appr' || f.op === 'live' || f.op === 'sub' ? 'primary' : f.op === 'off' || f.op === 'rej' ? 'danger' : '') + '" data-fl="' + p.id + '" data-op="' + f.op + '">' + f.label + '</button> ';
    });
    if (!h) h = '<span class="sub">已停用</span>';
    return h;
  }

  function bindFlow(root) {
    root.querySelectorAll('[data-fl]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = D.POKAYOKES.filter(function (x) { return x.id === b.getAttribute('data-fl'); })[0];
        var op = b.getAttribute('data-op');
        if (op === 'sub') {
          p.status = '审批中';
          window.FDE_LOG('防错', '措施提交审批', p.id);
          UI.toast(p.id + ' 已提交审批');
        }
        if (op === 'appr') {
          var md = UI.modal('审批 · ' + p.id, '<div class="form-row"><div class="label">审批意见</div><textarea class="input" rows="2" id="ap-note" placeholder="审批意见（写入审计日志）"></textarea></div>',
            '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 通过</button>');
          document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
          document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
            p.status = '实施中';
            p.note = document.getElementById('ap-note').value;
            window.FDE_LOG('防错', '审批通过防错措施', p.id);
            UI.closeModal();
            UI.toast(p.id + ' 审批通过，进入实施');
            window.FDE_MODS.m07.render(document.getElementById('content'));
            window.FDE_REFRESH_BADGES();
          });
          return;
        }
        if (op === 'rej') {
          var md2 = UI.modal('驳回 · ' + p.id, '<div class="form-row"><div class="label">驳回意见（必填）</div><textarea class="input" rows="2" id="rj-note"></textarea></div>',
            '<button class="btn" data-f="c">取消</button><button class="btn danger" data-f="ok">驳回</button>');
          document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
          document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
            if (!document.getElementById('rj-note').value.trim()) { UI.toast('请填写驳回意见', 'warn'); return; }
            p.status = '提案';
            window.FDE_LOG('防错', '驳回措施提案', p.id);
            UI.closeModal();
            UI.toast(p.id + ' 已驳回', 'warn');
            window.FDE_MODS.m07.render(document.getElementById('content'));
          });
          return;
        }
        if (op === 'trial') {
          p.status = '验证中';
          p.trial = { days: 1, hit: 0, false: 0 };
          window.FDE_LOG('防错', '措施进入试运行验证', p.id);
          UI.toast(p.id + ' 进入验证期，开始记录拦截数据');
        }
        if (op === 'live') {
          p.status = '生效';
          p.intercept += (p.trial ? p.trial.hit : 0);
          var stn = D.STATIONS.filter(function (s) { return s.name === p.st; })[0];
          if (stn) stn.pk = true;
          window.FDE_LOG('防错', '措施验证通过生效', p.id);
          UI.toast(p.id + ' 已生效，对应工位防错标记点亮');
        }
        if (op === 'off') {
          var md3 = UI.modal('停用措施 · ' + p.id,
            '<div class="form-row"><div class="label">停用原因（必填）</div><textarea class="input" rows="2" id="of-why"></textarea></div>' +
            '<div class="form-row"><div class="label">替代措施（必填，否则禁止停用）</div><input class="input" id="of-alt" placeholder="如：升级为激光位移互锁"></div>',
            '<button class="btn" data-f="c">取消</button><button class="btn danger" data-f="ok">确认停用</button>');
          document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
          document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
            var why = document.getElementById('of-why').value.trim();
            var alt = document.getElementById('of-alt').value.trim();
            if (!why || !alt) { UI.toast('停用原因与替代措施均为必填，否则禁止停用', 'warn'); return; }
            p.status = '失效';
            var stn2 = D.STATIONS.filter(function (s) { return s.name === p.st; })[0];
            if (stn2) stn2.pk = false;
            window.FDE_LOG('防错', '措施停用', p.id + ' · 替代：' + alt);
            UI.closeModal();
            UI.toast(p.id + ' 已停用，替代措施已登记', 'warn');
            window.FDE_MODS.m07.render(document.getElementById('content'));
          });
          return;
        }
        window.FDE_MODS.m07.render(document.getElementById('content'));
        window.FDE_REFRESH_BADGES();
      });
    });
  }

  function openDetail(id) {
    var p = D.POKAYOKES.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var evs = D.EVENTS.filter(function (e) { return e.type.indexOf(p.name.split('（')[0].replace('到位光电检测', '') ) >= 0 && e.status === '已闭环'; }).slice(0, 4);
    var body = '<div class="kv"><div class="kk">措施号</div><div class="kv-v mono">' + UI.esc(p.id) + '</div>' +
      '<div class="kk">名称</div><div class="kv-v">' + UI.esc(p.name) + '</div>' +
      '<div class="kk">工位 / 类型</div><div class="kv-v">' + UI.esc(p.st) + ' · ' + UI.esc(p.type) + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(p.status) + '</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(p.owner) + ' · 建档 ' + UI.fmtDT(p.since) + '</div>' +
      '<div class="kk">累计拦截</div><div class="kv-v num">' + UI.fmtNum(p.intercept) + ' 次</div></div>';
    if (p.trial) {
      body += '<div class="sec-title">试运行验证记录</div><div class="kv">' +
        '<div class="kk">已运行</div><div class="kv-v num">' + p.trial.days + ' 天</div>' +
        '<div class="kk">拦截缺陷</div><div class="kv-v num">' + p.trial.hit + ' 次</div>' +
        '<div class="kk">误报</div><div class="kv-v num">' + p.trial.false + ' 次</div></div>';
    }
    if (p.note) {
      body += '<div class="sec-title">审批意见</div><div style="font-size:12.5px;color:var(--text2);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:10px">' + UI.esc(p.note) + '</div>';
    }
    body += '<div class="sec-title">拦截证据（已闭环关联事件）</div><div style="max-height:180px;overflow-y:auto">';
    if (!evs.length) body += '<div style="font-size:11.5px;color:var(--text3)">暂无直接关联事件（拦截计数来自产线防错日志）</div>';
    evs.forEach(function (e) {
      body += '<div class="issue-row" style="cursor:default"><span class="mono num" style="font-size:10px;color:var(--text3)">' + UI.esc(e.id) + '</span>' +
        '<div style="flex:1"><div style="font-size:12px">' + UI.esc(e.type) + '</div></div><span class="badge green">已拦截</span></div>';
    });
    body += '</div>';
    UI.drawer(p.id + ' · 措施详情', body, '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer [data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
