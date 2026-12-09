/* 成均AI · 质量人才认证平台 — M06 认证档案 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;
  var E = window.CERT_ENGINE;

  var st = { sid: 0, fs: '全部', page: 1, per: 10 };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m06', function (root) {
    var s = D.STUDENTS[st.sid];
    var d = E.expireDays(s.expire);
    var cls = d < 15 ? 'cd-err' : d < 45 ? 'cd-warn' : 'cd-ok';
    var html = '<div class="page-head"><div><div class="page-title">认证档案<span class="tag">ARCHIVE</span></div>' +
      '<div class="page-desc">学员档案 · 认证状态 · 有效期倒计时 · 续证提醒 · 学习考核记录分页</div></div>' +
      '<div class="page-actions"><select class="select" id="arc-sel" style="width:200px">' +
      D.STUDENTS.map(function (x, i) { return '<option value="' + i + '"' + (i === st.sid ? ' selected' : '') + '>' + x.name + ' · ' + x.id + '</option>'; }).join('') + '</select></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.4fr">';
    /* 档案卡 + 证书 */
    html += '<div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 学员档案</div>' +
      '<div class="kv">' +
      '<div class="kk">姓名</div><div class="kv-v">' + UI.esc(s.name) + '</div>' +
      '<div class="kk">工号</div><div class="kv-v mono">' + UI.esc(s.id) + '</div>' +
      '<div class="kk">部门</div><div class="kv-v">' + UI.esc(s.dept) + '</div>' +
      '<div class="kk">认证等级</div><div class="kv-v">' + UI.esc(s.level) + '</div>' +
      '<div class="kk">证书编号</div><div class="kv-v mono">' + UI.esc(s.certNo) + '</div>' +
      '<div class="kk">学分</div><div class="kv-v num">' + s.credit + '</div>' +
      '<div class="kk">状态</div><div class="kv-v">' + UI.statusBadge(s.status) + '</div>' +
      '<div class="kk">有效期</div><div class="kv-v"><span class="countdown ' + cls + '">' + d + ' 天</span> <span class="sub">剩余</span></div></div>' +
      '<div style="margin-top:12px;display:flex;gap:8px">' +
      '<button class="btn primary" data-renew="1" style="flex:1">' + UI.icon('refresh', 14) + ' 续证</button>' +
      '<button class="btn" data-export="1">' + UI.icon('copy', 14) + ' 导出档案</button></div></div>';

    /* 证书 */
    html += '<div class="card" style="padding:18px"><div class="certificate">' +
      '<div class="seal">成均<br>认证</div>' +
      '<div class="ct">欧陆行业联合会 · 质量工程师认证</div>' +
      '<div class="cn">' + UI.esc(s.name) + '</div>' +
      '<div class="cn2">获授「' + UI.esc(D.CERTS.filter(function (c) { return c.id === s.level; })[0].name) + '」资格</div>' +
      '<div style="font-size:10px;color:var(--text3);margin-top:12px;font-family:var(--mono)">证书编号 ' + UI.esc(s.certNo) + '</div></div></div>';
    html += '</div>';

    /* 学习考核记录分页 */
    var recs = D.RECORDS.filter(function (r) { return st.fs === '全部' || r.type === st.fs; });
    var pages = Math.max(1, Math.ceil(recs.length / st.per));
    st.page = Math.min(st.page, pages);
    var pageRecs = recs.slice((st.page - 1) * st.per, st.page * st.per);
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('history', 14) + ' 学习与考核记录（' + recs.length + ' 条）' +
      '<div class="toolbar" style="margin:0 0 0 10px;flex:1;justify-content:flex-end">' +
      ['全部', '学习', '考核', '认证'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '" style="height:24px;font-size:10.5px">' + f + '</button>';
      }).join('') + '</div></div>' +
      '<table class="tbl"><thead><tr><th>记录号</th><th>学员</th><th>课程</th><th>类型</th><th>得分</th><th>学分</th><th>时间</th></tr></thead><tbody>' +
      pageRecs.map(function (r) {
        return '<tr><td class="mono" style="color:#d8b4fe">' + UI.esc(r.id) + '</td><td>' + UI.esc(r.student) + '</td><td>' + UI.esc(r.course) + '</td><td><span class="badge ' + (r.type === '考核' ? 'blue' : r.type === '认证' ? 'violet' : 'gray') + '">' + r.type + '</span></td>' +
        '<td class="num">' + (r.score || '—') + '</td><td class="num">' + (r.credit || '—') + '</td><td class="sub">' + UI.relTime(r.time) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="pager"><span>第 ' + st.page + ' / ' + pages + ' 页</span><div class="btns">' +
      '<button class="pg" data-pg="prev">' + UI.icon('chevL', 13) + '</button>' +
      Array.apply(null, { length: pages }).map(function (_, i) {
        return '<button class="pg' + (st.page === i + 1 ? ' on' : '') + '" data-pg="' + (i + 1) + '">' + (i + 1) + '</button>';
      }).join('') +
      '<button class="pg" data-pg="next">' + UI.icon('chev', 13) + '</button></div></div></div>';

    root.innerHTML = html;

    root.querySelector('#arc-sel').addEventListener('change', function () {
      st.sid = parseInt(this.value, 10); st.page = 1;
      window.CERT_MODS.m06.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); st.page = 1; window.CERT_MODS.m06.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-pg');
        if (v === 'prev') st.page = Math.max(1, st.page - 1);
        else if (v === 'next') st.page = Math.min(pages, st.page + 1);
        else st.page = parseInt(v, 10);
        window.CERT_MODS.m06.render(document.getElementById('content'));
      });
    });
    root.querySelector('[data-renew]').addEventListener('click', renew);
    root.querySelector('[data-export]').addEventListener('click', function () {
      UI.exportCSV('认证档案_' + s.id + '.csv', ['姓名', '工号', '等级', '证书编号', '学分', '状态'], [[s.name, s.id, s.level, s.certNo, s.credit, s.status]]);
      window.CERT_LOG('认证档案', '导出学员档案', s.id);
      UI.toast('档案已导出');
    });

    E.on('sec', function () {
      var k = root.querySelector('.countdown');
      if (k) {
        var dd = E.expireDays(s.expire);
        k.textContent = dd + ' 天';
        k.className = 'countdown ' + (dd < 15 ? 'cd-err' : dd < 45 ? 'cd-warn' : 'cd-ok');
      }
    });
  });

  function renew() {
    var s = D.STUDENTS[st.sid];
    var md = UI.modal('续证 · ' + s.name,
      '<div class="form-row"><div class="label">当前认证</div><div class="input" style="line-height:30px;background:var(--panel)">' + s.level + ' · ' + s.certNo + '</div></div>' +
      '<div class="form-row"><div class="label">续证年限</div><select class="select" id="rn-years"><option>2 年</option><option>3 年</option><option selected>4 年</option></select></div>' +
      '<div class="form-row"><div class="label">学分核验</div><div class="input num" style="line-height:30px;background:var(--panel)">当前 ' + s.credit + ' 学分（需 ≥ 40）</div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 提交续证</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var yrs = document.getElementById('rn-years').value === '2 年' ? 730 : document.getElementById('rn-years').value === '3 年' ? 1095 : 1460;
      s.expire = Date.now() + yrs * 86400e3;
      s.status = '在册';
      D.NOTIFS.unshift({ t: '续证', msg: '学员 ' + s.name + ' 续证申请已提交审查', time: Date.now() });
      window.CERT_LOG('认证档案', '提交续证', s.id);
      UI.closeModal();
      UI.toast('续证已提交，有效期顺延');
      window.CERT_MODS.m06.render(document.getElementById('content'));
      window.CERT_REFRESH_BADGES();
    });
  }
})();
