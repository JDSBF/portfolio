/* 成均AI · 质量人才认证平台 — M04 学习与练习 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;

  var st = { course: 0, chapter: 0, answered: {}, kpOpen: {}, done: {} };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  var KP = ['过程能力指数 CPK 的含义与判定', '控制限与规格限的区别', '8D 各阶段的核心动作', '防错与防误的区别', 'MSA 重复性与再现性'];

  page('m04', function (root) {
    var c = D.COURSES[st.course];
    var html = '<div class="page-head"><div><div class="page-title">学习与练习<span class="tag">LEARNING</span></div>' +
      '<div class="page-desc">课程内容 · 章节切换 · 知识点卡 · 随堂练习即时判分 · 进度与学分</div></div>' +
      '<div class="page-actions"><select class="select" id="learn-course" style="width:220px">' +
      D.COURSES.map(function (x, i) { return '<option value="' + i + '"' + (i === st.course ? ' selected' : '') + '>' + x.name + '</option>'; }).join('') + '</select></div></div>';

    html += '<div class="grid" style="grid-template-columns:220px 1fr">';
    /* 章节列表 */
    html += '<div class="card" style="padding:10px"><div class="card-title" style="margin-bottom:8px">章节</div><div id="chapter-list">' +
      Array.apply(null, { length: c.chapters }).map(function (_, i) {
        return '<div class="nav-item' + (st.chapter === i ? ' active' : '') + '" data-ch="' + i + '" style="padding:8px 10px"><span class="mono num" style="font-size:10px;color:var(--text3)">' + String(i + 1).padStart(2, '0') + '</span><span>第 ' + (i + 1) + ' 章</span>' +
        (st.done[c.id + '-' + i] ? '<span style="margin-left:auto;color:var(--green)">' + UI.icon('check', 14) + '</span>' : '') + '</div>';
      }).join('') + '</div></div>';

    /* 内容区 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 第 ' + (st.chapter + 1) + ' 章 · ' + UI.esc(c.name) + '</div>' +
      '<div style="font-size:12.5px;color:var(--text2);line-height:1.8">本章围绕「' + UI.esc(c.name) + '」的核心知识展开，讲解基本概念、判定标准与现场应用要点。请先学习下方知识点卡片，再完成随堂练习。</div>' +
      '<div class="sec-title">知识点卡片</div><div id="kp-list" style="display:grid;gap:8px">' +
      KP.map(function (k, i) {
        var open = st.kpOpen[st.chapter + '-' + i];
        return '<div class="kp-card" data-kp="' + i + '"><div class="kp-q">' + UI.icon('info', 14) + ' ' + UI.esc(k) + '<span style="margin-left:auto;color:var(--text3)">' + UI.icon(open ? 'down' : 'chev', 14) + '</span></div>' +
        (open ? '<div class="kp-a">' + UI.esc(k) + ' 的现场要点：以数据为基准、以控制计划为依托，将判定标准落实到每一次测量与每个工位的防错动作，形成可追溯的记录闭环。</div>' : '') + '</div>';
      }).join('') + '</div></div>';

    /* 随堂练习 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('check', 14) + ' 随堂练习（即时判分）</div><div id="quiz-box">' + quizHtml(c) + '</div></div></div>';
    html += '</div>';

    root.innerHTML = html;

    root.querySelector('#learn-course').addEventListener('change', function () {
      st.course = parseInt(this.value, 10); st.chapter = 0; st.answered = {}; st.kpOpen = {};
      window.CERT_MODS.m04.render(document.getElementById('content'));
    });
    root.querySelectorAll('[data-ch]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.chapter = parseInt(el.getAttribute('data-ch'), 10);
        window.CERT_MODS.m04.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-kp]').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = el.getAttribute('data-kp');
        var key = st.chapter + '-' + i;
        st.kpOpen[key] = !st.kpOpen[key];
        window.CERT_MODS.m04.render(document.getElementById('content'));
      });
    });
    bindQuiz(root, c);
  });

  function quizHtml(c) {
    var qs = D.QUESTIONS.filter(function (q) { return q.course === st.course; });
    if (!qs.length) qs = D.QUESTIONS.slice(0, 3);
    return qs.map(function (q) {
      var sel = st.answered[q.id];
      return '<div style="margin-bottom:12px"><div style="font-size:12.5px;font-weight:500;margin-bottom:6px"><span class="badge violet" style="margin-right:6px">' + q.topic + '</span>' + UI.esc(q.stem) + '</div>' +
        q.opts.map(function (o, i) {
          var cls = '';
          if (sel !== undefined) {
            if (i === q.ans) cls = ' right';
            else if (i === sel) cls = ' wrong';
            else cls = ' dim';
          }
          return '<div class="quiz-opt' + cls + '" data-q="' + q.id + '" data-i="' + i + '"><span class="qi">' + 'ABCD'[i] + '</span><span style="flex:1">' + UI.esc(o) + '</span>' + (cls === ' right' ? '<span style="color:var(--green)">' + UI.icon('check', 14) + '</span>' : (cls === ' wrong' ? '<span style="color:var(--red)">' + UI.icon('x', 14) + '</span>' : '')) + '</div>';
        }).join('') + '</div>';
    }).join('');
  }

  function bindQuiz(root, c) {
    root.querySelectorAll('[data-q]').forEach(function (el) {
      el.addEventListener('click', function () {
        var qid = el.getAttribute('data-q');
        if (st.answered[qid] !== undefined) return;
        var i = parseInt(el.getAttribute('data-i'), 10);
        var q = D.QUESTIONS.filter(function (x) { return x.id === qid; })[0];
        st.answered[qid] = i;
        if (i === q.ans) {
          UI.toast('回答正确 +' + q.pts + ' 分');
          var key = c.id + '-' + st.chapter;
          if (!st.done[key]) {
            st.done[key] = 1;
            c.progress = Math.min(100, c.progress + 8);
            var st0 = D.STUDENTS[0];
            st0.credit = Math.min(100, st0.credit + 1);
            D.ACTIVITIES.unshift({ who: D.PEOPLE[0], act: '完成「' + c.name + '」第 ' + (st.chapter + 1) + ' 章练习', time: Date.now() });
            window.CERT_LOG('学习与练习', '完成章节练习', c.id + '/ch' + (st.chapter + 1));
          }
        } else {
          UI.toast('答案有误，参考知识点卡后重试', 'warn');
        }
        window.CERT_MODS.m04.render(document.getElementById('content'));
      });
    });
  }
})();
