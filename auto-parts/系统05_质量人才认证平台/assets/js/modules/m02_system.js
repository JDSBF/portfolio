/* 成均AI · 质量人才认证平台 — M02 认证体系 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">认证体系<span class="tag">CERTIFICATION</span></div>' +
      '<div class="page-desc">FQE / FDE / AI-FDE 三级认证框架 · 大纲 · 申请入口 · 体系健康</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    D.CERTS.forEach(function (c) {
      html += '<div class="cert-level-card" data-cert="' + c.id + '">' +
        '<div class="ribbon">LEVEL ' + c.level + '</div>' +
        '<div class="lv">LEVEL ' + c.level + '</div>' +
        '<div class="nm">' + UI.esc(c.name) + '</div>' +
        '<div class="en">' + UI.esc(c.en) + '</div>' +
        '<div style="font-size:11.5px;color:var(--text2);margin-top:8px;min-height:44px">' + UI.esc(c.desc) + '</div>' +
        '<div class="stats">' +
        '<div><div class="v num" style="font-size:16px;font-weight:700">' + c.holders + '</div><div class="k" style="font-size:10px;color:var(--text3)">持证人数</div></div>' +
        '<div><div class="v num" style="font-size:16px;font-weight:700">' + c.passRate + '%</div><div class="k" style="font-size:10px;color:var(--text3)">通过率</div></div>' +
        '<div><div class="v num" style="font-size:16px;font-weight:700">' + c.validDays + '</div><div class="k" style="font-size:10px;color:var(--text3)">有效期(天)</div></div>' +
        '</div>' +
        '<div style="margin-top:12px;display:flex;gap:8px">' +
        '<button class="btn sm" data-outline="' + c.id + '" style="flex:1">' + UI.icon('eye', 12) + ' 查看大纲</button>' +
        '<button class="btn sm primary" data-apply="' + c.id + '" style="flex:1">' + UI.icon('send', 12) + ' 申请认证</button></div></div>';
    });
    html += '</div>';

    /* 认证路径说明 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('link', 14) + ' 认证成长路径</div>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
      D.CERTS.map(function (c, i) {
        var seg = '<div style="display:flex;align-items:center;gap:8px">' +
          '<div style="background:var(--panel2);border:1px solid rgba(192,132,252,.35);border-radius:10px;padding:12px 18px;text-align:center">' +
          '<div style="font-size:12px;font-weight:700">' + UI.esc(c.name) + '</div>' +
          '<div style="font-size:10px;color:var(--text3);margin-top:2px">' + UI.esc(c.prereq) + '</div></div>';
        if (i < D.CERTS.length - 1) seg += '<span style="color:var(--text3)">' + UI.icon('chev', 16) + '</span>';
        return seg;
      }).join('') + '</div></div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-cert]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openCert(el.getAttribute('data-cert'));
      });
    });
    root.querySelectorAll('[data-outline]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openCert(b.getAttribute('data-outline')); });
    });
    root.querySelectorAll('[data-apply]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openApply(b.getAttribute('data-apply')); });
    });
  });

  function openCert(id) {
    var c = D.CERTS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">认证等级</div><div class="kv-v">' + UI.esc(c.name) + '（' + c.level + ' 级）</div>' +
      '<div class="kk">前置条件</div><div class="kv-v">' + UI.esc(c.prereq) + '</div>' +
      '<div class="kk">有效期</div><div class="kv-v num">' + c.validDays + ' 天</div>' +
      '<div class="kk">能力侧重</div><div class="kv-v">' + c.abilities.map(function (a) { return '<span class="badge violet" style="margin-right:5px">' + UI.esc(a) + '</span>'; }).join('') + '</div></div>';
    body += '<div class="sec-title">认证大纲模块</div>';
    body += c.outline.map(function (o, i) {
      return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:6px"><span class="mono num" style="color:var(--text3)">0' + (i + 1) + '</span><span>' + UI.esc(o) + '</span><span class="ic" style="color:var(--green)">' + UI.icon('check', 14) + '</span></div>';
    }).join('');
    body += '<div class="sec-title">通过标准</div>';
    body += '<div class="kv"><div class="kk">考核要求</div><div class="kv-v">课程学分 ≥ 40 且综合考核 ≥ 80 分</div><div class="kk">持证规模</div><div class="kv-v num">' + c.holders + ' 人 · 通过率 ' + c.passRate + '%</div></div>';
    UI.drawer(c.name + ' · 认证大纲', body, '<button class="btn primary" data-apply2="' + c.id + '">' + UI.icon('send', 14) + ' 申请认证</button><button class="btn" data-c="1">关闭</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
    document.querySelector('.drawer [data-apply2]').addEventListener('click', function () { UI.closeDrawer(); openApply(id); });
  }

  function openApply(id) {
    var c = D.CERTS.filter(function (x) { return x.id === id; })[0];
    var md = UI.modal('申请认证 · ' + c.name,
      '<div class="form-row"><div class="label">申请学员</div><select class="select" id="ap-who">' +
      D.STUDENTS.map(function (s) { return '<option value="' + s.id + '">' + s.name + ' · ' + s.id + ' · ' + s.level + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><div class="label">当前学分（申请门槛 40）</div><input class="input num" id="ap-credit" value="46"></div>' +
      '<div class="form-row"><div class="label">申请说明</div><textarea class="input" rows="2" id="ap-note" placeholder="简述工作经历与认证意向…"></textarea></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 提交申请</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var who = document.getElementById('ap-who').value;
      var st = D.STUDENTS.filter(function (s) { return s.id === who; })[0];
      D.NOTIFS.unshift({ t: '申请', msg: st.name + ' 提交了 ' + c.name + ' 认证申请，待审查', time: Date.now() });
      window.CERT_LOG('认证体系', '提交认证申请', st.id + '/' + c.id);
      UI.closeModal();
      UI.toast(c.name + ' 认证申请已提交，进入审查队列');
      window.CERT_REFRESH_BADGES();
    });
  }
})();
