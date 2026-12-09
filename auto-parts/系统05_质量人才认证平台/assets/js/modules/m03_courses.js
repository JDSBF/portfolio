/* 成均AI · 质量人才认证平台 — M03 课程中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { cat: '全部', level: '全部' };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var list = D.COURSES.filter(function (c) {
      return (st.cat === '全部' || c.cat === st.cat) && (st.level === '全部' || c.level === st.level);
    });
    var html = '<div class="page-head"><div><div class="page-title">课程中心<span class="tag">COURSE</span></div>' +
      '<div class="page-desc">' + D.COURSES.length + ' 门课程 · 必修/选修 · 学分 · 学习进度 · 选课</div></div></div>';

    html += '<div class="toolbar">' +
      ['全部', '必修', '选修'].map(function (c) {
        return '<button class="filter-chip ' + (st.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + c + '</button>';
      }).join('') +
      '<span style="width:1px;height:20px;background:var(--line);margin:0 4px"></span>' +
      ['全部', 'FQE', 'FDE', 'AI-FDE'].map(function (l) {
        return '<button class="filter-chip ' + (st.level === l ? 'on' : '') + '" data-level="' + l + '">' + l + '</button>';
      }).join('') +
      '<span class="spacer"></span>' +
      '<span class="badge violet"><i class="dot"></i>共 ' + list.length + ' 门</span></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">';
    list.forEach(function (c) {
      html += '<div class="course-card" data-course="' + c.id + '">' +
        '<div class="cc-top"><div class="cc-ic">' + UI.icon('boxes', 17) + '</div>' +
        '<div style="flex:1;min-width:0"><div class="cc-cat">' + UI.esc(c.cat) + ' · ' + UI.esc(c.level) + '</div>' +
        '<div class="cc-t">' + UI.esc(c.name) + '</div></div>' +
        '<div class="cc-cred"><b class="num">' + c.credit + '</b><div style="font-size:9px;color:var(--text3)">学分</div></div></div>' +
        '<div style="font-size:11px;color:var(--text3);margin-top:8px">' + c.chapters + ' 章 · ' + c.hours + ' 学时 · ' + c.enrolled + ' 人已选</div>' +
        '<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text3);margin-bottom:4px"><span>学习进度</span><span class="num">' + c.progress + '%</span></div>' +
        '<div class="progress"><i style="width:' + c.progress + '%"></i></div></div>' +
        '<div style="margin-top:10px;display:flex;gap:8px">' +
        '<button class="btn sm primary" data-open="' + c.id + '" style="flex:1">' + UI.icon('eye', 12) + ' 进入学习</button>' +
        '<button class="btn sm" data-enroll="' + c.id + '">选课</button></div></div>';
    });
    html += '</div>';

    root.innerHTML = html;

    root.querySelectorAll('[data-cat]').forEach(function (c) {
      c.addEventListener('click', function () { st.cat = c.getAttribute('data-cat'); window.CERT_MODS.m03.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-level]').forEach(function (c) {
      c.addEventListener('click', function () { st.level = c.getAttribute('data-level'); window.CERT_MODS.m03.render(document.getElementById('content')); });
    });
    root.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openCourse(b.getAttribute('data-open')); });
    });
    root.querySelectorAll('[data-enroll]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var c = D.COURSES.filter(function (x) { return x.id === b.getAttribute('data-enroll'); })[0];
        c.enrolled++;
        window.CERT_LOG('课程中心', '选课', c.id);
        UI.toast('已选课「' + c.name + '」，当前 ' + c.enrolled + ' 人');
        window.CERT_MODS.m03.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-course]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openCourse(el.getAttribute('data-course'));
      });
    });
  });

  function openCourse(id) {
    var c = D.COURSES.filter(function (x) { return x.id === id; })[0];
    var body = '<div class="kv">' +
      '<div class="kk">课程名称</div><div class="kv-v">' + UI.esc(c.name) + '</div>' +
      '<div class="kk">类别/等级</div><div class="kv-v">' + UI.esc(c.cat) + ' · ' + UI.esc(c.level) + '</div>' +
      '<div class="kk">学分/学时</div><div class="kv-v num">' + c.credit + ' 学分 · ' + c.hours + ' 学时</div>' +
      '<div class="kk">章节</div><div class="kv-v num">' + c.chapters + ' 章</div>' +
      '<div class="kk">已选人数</div><div class="kv-v num">' + c.enrolled + ' 人</div></div>' +
      '<div class="sec-title">课程简介</div><div style="font-size:12.5px;color:var(--text2);line-height:1.7">' + UI.esc(c.desc) + '</div>' +
      '<div class="sec-title">章节大纲</div>' +
      Array.apply(null, { length: c.chapters }).map(function (_, i) {
        return '<div class="chk-item" style="border:1px solid var(--line);margin-bottom:5px"><span class="mono num" style="color:var(--text3)">' + String(i + 1).padStart(2, '0') + '</span><span>第 ' + (i + 1) + ' 章 · ' + UI.esc(c.name) + '要点</span><span class="ic" style="color:var(--green)">' + UI.icon('check', 14) + '</span></div>';
      }).join('');
    UI.drawer(c.name, body, '<button class="btn" data-c="1">关闭</button><button class="btn primary" data-go="1">' + UI.icon('edit', 14) + ' 开始学习</button>');
    document.querySelector('.drawer [data-c]').addEventListener('click', UI.closeDrawer);
    document.querySelector('.drawer [data-go]').addEventListener('click', function () { UI.closeDrawer(); location.hash = '#/m04'; });
  }
})();
