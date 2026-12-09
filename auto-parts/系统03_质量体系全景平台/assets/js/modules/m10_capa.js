/* 成均AI · 质量体系全景平台 — M10 纠正预防措施 CAPA */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var st = { status: '全部', page: 0, size: 8 };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function stIdx(s) { return D.CAPA_STEPS.indexOf(s); }

  page('m10', function (root) {
    var open = D.CAPAS.filter(function (c) { return c.status !== '已关闭'; }).length;
    var html = '<div class="page-head"><div><div class="page-title">纠正预防措施<span class="tag">CAPA</span></div>' +
      '<div class="page-desc">CAPA 台账 / 状态流转 · 六步闭环（待分析→原因分析→措施制定→实施中→验证中→已关闭）</div></div>' +
      '<div class="page-actions"><span class="badge ' + (open ? 'amber' : 'green') + '"><i class="dot"></i>未关闭 ' + open + ' 条</span></div></div>';

    html += '<div class="card"><div class="toolbar">' +
      ['全部'].concat(D.CAPA_STEPS).map(function (s) { return '<button class="filter-chip ' + (st.status === s ? 'on' : '') + '" data-s="' + s + '">' + s + '</button>'; }).join('') +
      '<span class="spacer"></span><button class="btn sm primary" data-new>' + UI.icon('plus', 12) + ' 新增 CAPA</button></div>' +
      '<div id="capa-table"></div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.status = c.getAttribute('data-s'); st.page = 0; renderTable(root); });
    });
    root.querySelector('[data-new]').addEventListener('click', function () { openNew(root); });
    renderTable(root);
  });

  function renderTable(root) {
    var box = root.querySelector('#capa-table');
    var list = D.CAPAS.filter(function (c) { return st.status === '全部' || c.status === st.status; });
    var pages = Math.ceil(list.length / st.size);
    if (st.page >= pages) st.page = 0;
    var slice = list.slice(st.page * st.size, st.page * st.size + st.size);
    box.innerHTML = '<table class="tbl"><thead><tr><th>编号</th><th>来源</th><th>措施内容</th><th>状态</th><th>负责人</th><th>到期</th><th>操作</th></tr></thead><tbody>' +
      slice.map(function (c) {
        return '<tr data-c="' + c.id + '"><td class="mono sub">' + UI.esc(c.id) + '</td>' +
          '<td><span class="badge ' + (c.srcType === '审核不符合' ? 'red' : c.srcType === '客户投诉' ? 'blue' : 'amber') + '">' + c.srcType + '</span></td>' +
          '<td>' + UI.esc(c.content) + '</td><td>' + UI.statusBadge(c.status) + '</td>' +
          '<td>' + UI.esc(c.owner) + '</td><td class="sub num">' + UI.relTime(c.due) + '</td>' +
          '<td><button class="btn sm" data-adv="' + c.id + '">' + (c.status === '已关闭' ? '查看' : '推进') + '</button></td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>共 ' + list.length + ' 条</span><div class="btns">';
    for (var i = 0; i < pages; i++) box.innerHTML += '<span class="pg' + (i === st.page ? ' on' : '') + '" data-pg="' + i + '">' + (i + 1) + '</span>';
    box.innerHTML += '</div></div>';
    box.querySelectorAll('[data-c]').forEach(function (tr) {
      tr.addEventListener('click', function (e) { if (!e.target.closest('button')) openCapa(tr.getAttribute('data-c'), root); });
    });
    box.querySelectorAll('[data-adv]').forEach(function (b) {
      b.addEventListener('click', function () { openCapa(b.getAttribute('data-adv'), root); });
    });
    box.querySelectorAll('[data-pg]').forEach(function (p) {
      p.addEventListener('click', function () { st.page = Number(p.getAttribute('data-pg')); renderTable(root); });
    });
  }

  function openCapa(id, root) {
    var c = D.CAPAS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var body = '<div class="kv"><div class="kk">编号 / 来源</div><div class="kv-v mono">' + UI.esc(c.id) + ' · ' + UI.esc(c.srcType) + '（' + UI.esc(c.src) + '）</div>' +
      '<div class="kk">措施内容</div><div class="kv-v">' + UI.esc(c.content) + '</div>' +
      '<div class="kk">负责人 / 到期</div><div class="kv-v num">' + UI.esc(c.owner) + ' · ' + UI.relTime(c.due) + '</div></div>';
    body += '<div class="sec-title">六步状态流转（点击推进）</div>';
    body += '<div class="capa-flow">' + D.CAPA_STEPS.map(function (s, i) {
      var cls = i < stIdx(c.status) ? ' done' : (i === stIdx(c.status) ? ' on' : '');
      return '<div class="capa-step' + cls + '" data-step="' + i + '">' + s + '</div>';
    }).join('') + '</div>';
    body += '<div class="sec-title">原因分析</div><div class="issue-row" style="cursor:default"><span style="color:var(--gold)">' + UI.icon('info', 14) + '</span><div>' + (c.why || '待分析') + '</div></div>';
    if (c.verify) body += '<div class="sec-title">验证结论</div><div class="issue-row" style="cursor:default"><span class="badge green">通过</span><div>' + UI.esc(c.verify) + '</div></div>';
    UI.drawer(c.id + ' · CAPA 详情', body,
      (c.status !== '已关闭' ? '<button class="btn primary" data-f="adv">推进至下一步</button>' : '') + '<button class="btn" data-f="c">关闭</button>', 600);
    var d = document.querySelector('.drawer');
    d.querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
    var adv = d.querySelector('[data-f="adv"]');
    if (adv) adv.addEventListener('click', function () { advance(c, root); UI.closeDrawer(); openCapa(c.id, root); });
    d.querySelectorAll('[data-step]').forEach(function (s) {
      s.addEventListener('click', function () {
        var i = Number(s.getAttribute('data-step'));
        if (i === stIdx(c.status) + 1) { advance(c, root); UI.closeDrawer(); openCapa(c.id, root); }
        else if (i <= stIdx(c.status)) UI.toast('该步骤已完成');
        else UI.toast('请按顺序推进', 'warn');
      });
    });
  }

  function advance(c, root) {
    var i = stIdx(c.status);
    if (i < D.CAPA_STEPS.length - 1) {
      c.status = D.CAPA_STEPS[i + 1];
      if (c.status === '已关闭') {
        c.verify = '验证通过，效果维持';
        /* 联动：审核不符合项 / 投诉闭环 */
        var ncr = D.NCRS.filter(function (n) { return n.capaId === c.id; })[0];
        if (ncr) ncr.status = '已关闭';
        var comp = D.COMPLAINTS.filter(function (x) { return x.capaId === c.id; })[0];
        if (comp) comp.status = '已关闭';
        window.QMS_LOG('CAPA', 'CAPA 闭环', c.id);
        UI.toast(c.id + ' 已闭环，关联不符合项/投诉联动关闭');
      } else {
        window.QMS_LOG('CAPA', '推进 CAPA 状态', c.id);
      }
      if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
    }
  }

  function openNew(root) {
    UI.modal('新增 CAPA', '<div class="form-row"><label class="label">来源类型</label><select class="select" id="ca-src"><option>审核不符合</option><option>客户投诉</option><option>供应商整改</option><option>内部发现</option></select></div>' +
      '<div class="form-row"><label class="label">措施内容</label><textarea class="input" id="ca-content">填写纠正/预防措施内容</textarea></div>' +
      '<div class="form-row c2"><div><label class="label">负责人</label><select class="select" id="ca-owner">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="label">来源单号</label><input class="input" id="ca-ref" value="NC-5201"></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">保存</button>');
    var m = document.querySelector('.modal');
    m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-f="ok"]').addEventListener('click', function () {
      var id = 'CA-' + (1400 + D.CAPAS.length);
      D.CAPAS.push({ id: id, src: m.querySelector('#ca-ref').value, srcType: m.querySelector('#ca-src').value, content: m.querySelector('#ca-content').value, step: 0, status: '待分析', owner: m.querySelector('#ca-owner').value, due: Date.now() + 10 * 86400e3, why: '', verify: '' });
      window.QMS_LOG('CAPA', '新增 CAPA', id);
      UI.closeModal(); UI.toast(id + ' 已新增');
      if (window.QMS_REFRESH_BADGES) window.QMS_REFRESH_BADGES();
      renderTable(root);
    });
  }
})();
