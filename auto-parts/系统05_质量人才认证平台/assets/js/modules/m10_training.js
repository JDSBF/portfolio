/* 成均AI · 质量人才认证平台 — M10 培训计划与报名 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { fs: '全部' };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m10', function (root) {
    var list = D.TRAININGS.filter(function (t) { return st.fs === '全部' || t.status === st.fs; });
    var html = '<div class="page-head"><div><div class="page-title">培训计划与报名<span class="tag">TRAINING</span></div>' +
      '<div class="page-desc">' + D.TRAININGS.length + ' 期培训班 · 排期 · 报名 · 名额余量</div></div></div>';

    html += '<div class="toolbar">' +
      ['全部', '报名中', '已结业'].map(function (f) {
        return '<button class="filter-chip ' + (st.fs === f ? 'on' : '') + '" data-fs="' + f + '">' + f + '</button>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    list.forEach(function (t) {
      var left = t.quota - t.enrolled;
      var full = left <= 0 || t.status !== '报名中';
      var daysTo = Math.ceil((t.start - Date.now()) / 86400e3);
      html += '<div class="cert-level-card" data-tr="' + t.id + '">' +
        '<div class="lv">' + UI.esc(t.cert) + ' · ' + UI.esc(t.id) + '</div>' +
        '<div class="nm" style="font-size:15px">' + UI.esc(t.name) + '</div>' +
        '<div style="font-size:11.5px;color:var(--text2);margin-top:6px">讲师 ' + UI.esc(t.trainer) + ' · ' + UI.esc(t.loc) + '</div>' +
        '<div class="kv" style="margin-top:10px"><div class="kk">开班</div><div class="kv-v num">' + UI.fmtDT(t.start).slice(5) + (t.status === '报名中' ? '（' + daysTo + ' 天后）' : '') + '</div>' +
        '<div class="kk">周期</div><div class="kv-v num">' + t.days + ' 天</div>' +
        '<div class="kk">名额</div><div class="kv-v num">' + t.enrolled + ' / ' + t.quota + '（余 ' + left + '）</div></div>' +
        '<div style="margin-top:10px"><div class="progress"><i style="width:' + (t.enrolled / t.quota * 100) + '%"></i></div></div>' +
        '<div style="margin-top:12px;display:flex;gap:8px">' +
        '<button class="btn sm primary" data-join="' + t.id + '" style="flex:1"' + (full ? ' disabled' : '') + '>' + UI.icon('plus', 12) + (t.status === '报名中' ? ' 报名' : ' 已结业') + '</button>' +
        '<button class="btn sm" data-detail="' + t.id + '">详情</button></div></div>';
    });
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-fs]').forEach(function (c) {
      c.addEventListener('click', function () { st.fs = c.getAttribute('data-fs'); window.CERT_MODS.m10.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-join]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = D.TRAININGS.filter(function (x) { return x.id === b.getAttribute('data-join'); })[0];
        if (t.enrolled < t.quota) {
          t.enrolled++;
          D.NOTIFS.unshift({ t: '报名', msg: '学员 ' + D.PEOPLE[1] + ' 报名了「' + t.name + '」', time: Date.now() });
          window.CERT_LOG('培训计划', '培训班报名', t.id);
          UI.toast('报名成功「' + t.name + '」，剩余 ' + (t.quota - t.enrolled) + ' 个名额');
          window.CERT_MODS.m10.render(document.getElementById('content'));
          window.CERT_REFRESH_BADGES();
        }
      });
    });
    root.querySelectorAll('[data-detail]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openDetail(b.getAttribute('data-detail')); });
    });
    root.querySelectorAll('[data-tr]').forEach(function (el) {
      el.addEventListener('click', function (e) { if (!e.target.closest('button')) openDetail(el.getAttribute('data-tr')); });
    });
  });

  function openDetail(id) {
    var t = D.TRAININGS.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">班级编号</div><div class="kv-v mono">' + UI.esc(t.id) + '</div>' +
      '<div class="kk">认证目标</div><div class="kv-v">' + UI.esc(t.cert) + '</div>' +
      '<div class="kk">讲师</div><div class="kv-v">' + UI.esc(t.trainer) + '</div>' +
      '<div class="kk">地点</div><div class="kv-v">' + UI.esc(t.loc) + '</div>' +
      '<div class="kk">开班时间</div><div class="kv-v num">' + UI.fmtDT(t.start) + '</div>' +
      '<div class="kk">周期/名额</div><div class="kv-v num">' + t.days + ' 天 · ' + t.enrolled + '/' + t.quota + '</div></div>' +
      '<div class="sec-title">课程安排</div>' +
      D.CERTS.filter(function (c) { return c.id === t.cert; })[0].outline.map(function (o) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:5px"><span class="mono num" style="color:var(--text3)">·</span><span>' + UI.esc(o) + '</span></div>';
      }).join('');
    UI.drawer(t.name, body, '<button class="btn" data-c="1">关闭</button>', 520);
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
  }
})();
