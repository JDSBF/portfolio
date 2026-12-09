/* 成均AI · 质量体系全景平台 — M02 质量荣誉与认证 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__QMS__;
  var E = window.QMS_ENGINE;
  var st = { tab: 'honor', honorLevel: '全部', certSort: 'expiry' };

  function page(id, render) {
    window.QMS_MODS = window.QMS_MODS || {};
    window.QMS_MODS[id] = { render: render };
  }

  function badge(level) {
    return level === '国家级' ? 'green' : level === '省级' ? 'blue' : 'gray';
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">质量荣誉与认证<span class="tag">HONOR &amp; CERT</span></div>' +
      '<div class="page-desc">国家级荣誉档案 / 证书有效期倒计时 / 复审计划</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>荣誉 ' + D.HONORS.length + ' 项 · 证书 ' + D.CERTS.length + ' 张</span></div></div>';

    html += '<div class="tabs">' +
      '<div class="tab' + (st.tab === 'honor' ? ' on' : '') + '" data-tab="honor">荣誉档案</div>' +
      '<div class="tab' + (st.tab === 'cert' ? ' on' : '') + '" data-tab="cert">认证证书</div>' +
      '<div class="tab' + (st.tab === 'plan' ? ' on' : '') + '" data-tab="plan">复审计划</div></div>';
    html += '<div id="m02-body" style="margin-top:12px"></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-tab]').forEach(function (t) {
      t.addEventListener('click', function () {
        st.tab = t.getAttribute('data-tab');
        window.QMS_MODS.m02.render(document.getElementById('content'));
      });
    });
    renderBody(root);
  });

  function renderBody(root) {
    var box = root.querySelector('#m02-body');
    if (st.tab === 'honor') renderHonor(box);
    else if (st.tab === 'cert') renderCert(box, root);
    else renderPlan(box);
  }

  function renderHonor(box) {
    var list = D.HONORS.filter(function (h) { return st.honorLevel === '全部' || h.level === st.honorLevel; });
    box.innerHTML = '<div class="toolbar">' +
      ['全部', '国家级', '省级'].map(function (l) { return '<button class="filter-chip ' + (st.honorLevel === l ? 'on' : '') + '" data-l="' + l + '">' + l + '</button>'; }).join('') +
      '<span class="spacer"></span>' +
      '<button class="btn sm" data-sort="year">按年份排序</button>' +
      '<button class="btn sm" data-csv>导出荣誉档案</button></div>' +
      '<table class="tbl"><thead><tr><th>编号</th><th>荣誉名称</th><th>等级</th><th>类别</th><th>年份</th><th>授予机构</th></tr></thead><tbody>' +
      list.map(function (h) {
        return '<tr data-h="' + h.id + '"><td class="mono sub">' + UI.esc(h.id) + '</td><td>' + UI.esc(h.name) + '</td><td><span class="badge ' + badge(h.level) + '">' + h.level + '</span></td><td>' + UI.esc(h.cat) + '</td><td class="num">' + h.year + '</td><td class="sub">' + UI.esc(h.org) + '</td></tr>';
      }).join('') + '</tbody></table>';

    box.querySelectorAll('[data-l]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.honorLevel = c.getAttribute('data-l');
        window.QMS_MODS.m02.render(document.getElementById('content'));
      });
    });
    box.querySelectorAll('[data-h]').forEach(function (tr) {
      tr.addEventListener('click', function () { openHonor(tr.getAttribute('data-h')); });
    });
    box.querySelector('[data-csv]').addEventListener('click', function () {
      UI.exportCSV('荣誉档案.csv', ['编号', '荣誉名称', '等级', '类别', '年份', '授予机构'],
        D.HONORS.map(function (h) { return [h.id, h.name, h.level, h.cat, h.year, h.org]; }));
      UI.toast('荣誉档案已导出');
    });
    box.querySelector('[data-sort]').addEventListener('click', function () {
      D.HONORS.sort(function (a, b) { return Number(b.year) - Number(a.year); });
      renderHonor(box);
      UI.toast('已按年份降序排列');
    });
  }

  function renderCert(box, root) {
    var list = D.CERTS.slice();
    if (st.certSort === 'expiry') list.sort(function (a, b) { return a.valid - b.valid; });
    else list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    box.innerHTML = '<div class="toolbar">' +
      '<button class="filter-chip ' + (st.certSort === 'expiry' ? 'on' : '') + '" data-s="expiry">按到期时间</button>' +
      '<button class="filter-chip ' + (st.certSort === 'name' ? 'on' : '') + '" data-s="name">按证书名</button>' +
      '<span class="spacer"></span><span class="badge blue"><i class="dot"></i>倒计时实时跳动</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">' +
      list.map(function (c) {
        var dl = E.daysLeft(c.valid);
        var cls = dl < 90 ? 'count-err' : dl < 180 ? 'count-warn' : 'count-ok';
        return '<div class="cert-card" data-cert="' + c.id + '">' +
          '<div class="cert-ribbon">' + (dl < 90 ? '临近换证' : '有效') + '</div>' +
          '<div style="display:flex;align-items:center"><div class="cert-seal">' + UI.icon('shield', 18) + '</div>' +
          '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(c.name) + '</div>' +
          '<div class="cert-no">' + UI.esc(c.no) + '</div></div></div>' +
          '<div style="display:flex;justify-content:space-between;margin-top:11px"><span class="sub" style="font-size:10.5px;color:var(--text3)">剩余</span>' +
          '<span class="count-chip ' + cls + '" data-cd="' + c.id + '">' + dl + ' 天</span></div></div>';
      }).join('') + '</div>';

    box.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.certSort = c.getAttribute('data-s');
        renderBody(root);
      });
    });
    box.querySelectorAll('[data-cert]').forEach(function (el) {
      el.addEventListener('click', function () { openCert(el.getAttribute('data-cert')); });
    });
    E.on('sec', function () {
      D.CERTS.forEach(function (c) {
        var el = box.querySelector('[data-cd="' + c.id + '"]');
        if (el) el.textContent = E.daysLeft(c.valid) + ' 天';
      });
    });
  }

  function renderPlan(box) {
    box.innerHTML = '<div class="toolbar"><span class="spacer"></span><button class="btn sm primary" data-add>' + UI.icon('plus', 12) + ' 新增复审计划</button></div>' +
      '<table class="tbl"><thead><tr><th>计划编号</th><th>关联证书</th><th>类型</th><th>计划日期</th><th>负责人</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      D.REVIEW_PLANS.map(function (r) {
        var t = E.countdownHMS(r.plan);
        return '<tr><td class="mono sub">' + UI.esc(r.id) + '</td><td>' + UI.esc(r.cert) + '</td><td>' + UI.esc(r.type) + '</td>' +
          '<td class="num">' + t.d + ' 天后</td><td>' + UI.esc(r.owner) + '</td><td>' + UI.statusBadge(r.status) + '</td>' +
          '<td><button class="btn sm" data-do="' + r.id + '">标记完成</button></td></tr>';
      }).join('') + '</tbody></table>';

    box.querySelector('[data-add]').addEventListener('click', function () {
      UI.modal('新增复审计划', '<div class="form-row"><label class="label">关联证书</label><select class="select" id="rp-cert">' +
        D.CERTS.map(function (c) { return '<option value="' + c.id + '">' + UI.esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-row c2"><div><label class="label">审核类型</label><select class="select" id="rp-type"><option>监督审核</option><option>换证审核</option></select></div>' +
        '<div><label class="label">负责人</label><select class="select" id="rp-owner">' + D.PEOPLE.map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></div></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">保存</button>');
      var m = document.querySelector('.modal');
      m.querySelector('[data-f="c"]').addEventListener('click', UI.closeModal);
      m.querySelector('[data-f="ok"]').addEventListener('click', function () {
        var cert = D.CERTS.filter(function (c) { return c.id === m.querySelector('#rp-cert').value; })[0];
        D.REVIEW_PLANS.push({ id: 'RP-00' + (D.REVIEW_PLANS.length + 1), certId: cert.id, cert: cert.name, type: m.querySelector('#rp-type').value, plan: Date.now() + 60 * 86400e3, owner: m.querySelector('#rp-owner').value, status: '已排期' });
        window.QMS_LOG('认证', '新增复审计划', 'RP-00' + D.REVIEW_PLANS.length);
        UI.closeModal();
        UI.toast('复审计划已新增');
        renderPlan(box);
      });
    });
    box.querySelectorAll('[data-do]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = D.REVIEW_PLANS.filter(function (x) { return x.id === b.getAttribute('data-do'); })[0];
        if (r) { r.status = '已完成'; window.QMS_LOG('认证', '完成复审计划', r.id); UI.toast(r.id + ' 复审已完成'); renderPlan(box); }
      });
    });
  }

  function openHonor(id) {
    var h = D.HONORS.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    UI.drawer(h.name, '<div class="kv"><div class="kk">编号</div><div class="kv-v mono">' + UI.esc(h.id) + '</div>' +
      '<div class="kk">等级</div><div class="kv-v">' + UI.esc(h.level) + '</div>' +
      '<div class="kk">类别</div><div class="kv-v">' + UI.esc(h.cat) + '</div>' +
      '<div class="kk">年份</div><div class="kv-v num">' + h.year + '</div>' +
      '<div class="kk">授予机构</div><div class="kv-v">' + UI.esc(h.org) + '</div>' +
      '<div class="kk">档案编号</div><div class="kv-v mono">' + UI.esc(h.evid) + '</div>' +
      '<div class="kk">评述</div><div class="kv-v">' + UI.esc(h.desc) + '</div></div>',
      '<button class="btn" data-f="c">关闭</button>', 540);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }

  function openCert(id) {
    var c = D.CERTS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    UI.drawer(c.name, '<div class="kv"><div class="kk">编号</div><div class="kv-v mono">' + UI.esc(c.no) + '</div>' +
      '<div class="kk">类型</div><div class="kv-v">' + UI.esc(c.type) + '</div>' +
      '<div class="kk">发证机构</div><div class="kv-v">' + UI.esc(c.body) + '</div>' +
      '<div class="kk">剩余有效期</div><div class="kv-v"><span class="count-chip count-warn">' + E.daysLeft(c.valid) + ' 天</span></div>' +
      '<div class="kk">下次监督审核</div><div class="kv-v num">' + E.daysLeft(c.auditNext) + ' 天后</div></div>',
      '<button class="btn" data-f="c">关闭</button>', 520);
    document.querySelector('.drawer').querySelector('[data-f="c"]').addEventListener('click', UI.closeDrawer);
  }
})();
