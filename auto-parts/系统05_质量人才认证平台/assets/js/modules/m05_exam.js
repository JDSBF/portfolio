/* 成均AI · 质量人才认证平台 — M05 考核中心 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__CERT__;
  var E = window.CERT_ENGINE;

  var st = { running: false, answers: {}, submitted: false, score: 0, qs: [] };

  function page(id, render) {
    window.CERT_MODS = window.CERT_MODS || {};
    window.CERT_MODS[id] = { render: render };
  }

  page('m05', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">考核中心<span class="tag">EXAM</span></div>' +
      '<div class="page-desc">在线答题 · 单选题点击判分 · 提交答卷计分 · 成绩记录 · 考核计时</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">题库总量</div><div class="v">' + D.QUESTIONS.length + ' <small>题</small></div><div class="d">单选 · 即时判分</div></div>' +
      '<div class="kpi"><div class="k">本次得分</div><div class="v" id="k-score">' + (st.submitted ? st.score : '—') + '</div><div class="d">满分 100</div></div>' +
      '<div class="kpi"><div class="k">考核用时</div><div class="v" id="k-timer" class="num">—</div><div class="d">倒计时 5:00</div></div>' +
      '<div class="kpi"><div class="k">历史通过率</div><div class="v">74%</div><div class="d">近 7 天</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('check', 14) + ' 在线答题' +
      (st.running ? '<span class="badge amber" style="margin-left:auto"><i class="dot"></i>考核进行中</span>' : '') + '</div><div id="exam-box">' + examHtml() + '</div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('history', 14) + ' 最近成绩记录</div><div id="score-list"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderScores(root);
    bindExam(root);

    if (st.running && !st.submitted) {
      E.on('sec', function () {
        var k = root.querySelector('#k-timer');
        if (k) k.textContent = fmtTimer(E.live.examTimer);
        if (E.live.examTimer <= 0 && st.running && !st.submitted) { st.submitted = true; submitExam(); window.CERT_MODS.m05.render(document.getElementById('content')); }
      });
    }
  });

  function fmtTimer(s) {
    return String(Math.floor(s / 60)).padStart(1, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function examHtml() {
    if (!st.running) {
      return '<div class="empty"><div class="big">◎</div>点击「开始考核」进入在线答题（随机抽取 5 题，满分 100 分）</div>' +
        '<div style="text-align:center"><button class="btn primary" data-start="1">' + UI.icon('send', 14) + ' 开始考核</button></div>';
    }
    return st.qs.map(function (q, qi) {
      var sel = st.answers[q.id];
      return '<div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--line)">' +
        '<div style="font-size:12.5px;font-weight:500;margin-bottom:6px"><span class="mono num" style="color:var(--text3);margin-right:6px">' + (qi + 1) + '/' + st.qs.length + '</span>' + UI.esc(q.stem) + ' <span class="badge violet">' + q.pts + '分</span></div>' +
        q.opts.map(function (o, i) {
          var cls = '';
          if (st.submitted) {
            if (i === q.ans) cls = ' right';
            else if (i === sel) cls = ' wrong';
            else cls = ' dim';
          } else if (sel === i) cls = ' right';
          return '<div class="quiz-opt' + cls + '" data-q="' + q.id + '" data-i="' + i + '"><span class="qi">' + 'ABCD'[i] + '</span><span style="flex:1">' + UI.esc(o) + '</span></div>';
        }).join('') + '</div>';
    }).join('') + (st.submitted
      ? '<div style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:9px;background:' + (st.score >= 80 ? 'rgba(52,211,153,.1)' : 'rgba(248,113,113,.1)') + '"><b style="font-size:15px">本次得分 ' + st.score + ' 分</b><span class="badge ' + (st.score >= 80 ? 'green' : 'red') + '">' + (st.score >= 80 ? '通过' : '未通过') + '</span><span style="flex:1"></span><button class="btn sm" data-retake="1">重考</button></div>'
      : '<div style="text-align:right"><button class="btn primary" data-submit="1">' + UI.icon('check', 14) + ' 提交答卷</button></div>');
  }

  function bindExam(root) {
    var b = root.querySelector('[data-start]');
    if (b) b.addEventListener('click', startExam);
    var s = root.querySelector('[data-submit]');
    if (s) s.addEventListener('click', submitExam);
    var r = root.querySelector('[data-retake]');
    if (r) r.addEventListener('click', startExam);
    root.querySelectorAll('[data-q]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (st.submitted) return;
        var qid = el.getAttribute('data-q');
        st.answers[qid] = parseInt(el.getAttribute('data-i'), 10);
        window.CERT_MODS.m05.render(document.getElementById('content'));
      });
    });
  }

  function startExam() {
    st.running = true; st.submitted = false; st.answers = {}; st.score = 0;
    st.qs = D.QUESTIONS.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    E.live.examTimer = 300; E.live.examRunning = true;
    window.CERT_LOG('考核中心', '开始在线考核', 'EX-' + (80 + Math.floor(Math.random() * 20)));
    window.CERT_MODS.m05.render(document.getElementById('content'));
  }

  function submitExam() {
    var total = 0;
    st.qs.forEach(function (q) { if (st.answers[q.id] === q.ans) total += q.pts; });
    st.score = total; st.submitted = true;
    E.live.examRunning = false;
    if (st.score >= 80) E.live.passedToday++;
    var stu = D.STUDENTS[0];
    D.RECORDS.unshift({ id: 'RC-' + (6900 + D.RECORDS.length), student: stu.name, course: '在线综合考核', type: '考核', score: st.score, credit: 0, time: Date.now() });
    D.NOTIFS.unshift({ t: '考核', msg: '学员 ' + stu.name + ' 完成在线考核，得分 ' + st.score, time: Date.now() });
    window.CERT_LOG('考核中心', '提交答卷', '得分 ' + st.score);
    UI.toast('答卷已提交，得分 ' + st.score + (st.score >= 80 ? ' · 通过' : ' · 未通过'));
    window.CERT_MODS.m05.render(document.getElementById('content'));
    window.CERT_REFRESH_BADGES();
  }

  function renderScores(root) {
    var box = root.querySelector('#score-list');
    var recs = D.RECORDS.filter(function (r) { return r.type === '考核'; }).slice(0, 8);
    box.innerHTML = recs.map(function (r) {
      return '<div class="issue-row" style="cursor:default"><div style="flex:1;min-width:0"><div style="font-size:12.5px">' + UI.esc(r.student) + '</div><div class="sub">' + UI.esc(r.course) + ' · ' + UI.relTime(r.time) + '</div></div>' +
        '<span class="badge ' + (r.score >= 80 ? 'green' : 'red') + '">' + r.score + ' 分</span></div>';
    }).join('');
  }
})();
