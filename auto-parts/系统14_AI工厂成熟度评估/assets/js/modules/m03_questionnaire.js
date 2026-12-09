/* 成均AI · AI 工厂成熟度评估 — M03 六维自评问卷 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { answers: {}, factory: 'F-01' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m03', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">六维自评问卷<span class="tag">QUESTIONNAIRE</span></div>' +
      '<div class="page-desc">6 道单选作答 → 生成雷达 → 评级 → 行动计划（全流程联动）</div></div>' +
      '<div class="page-actions"><select class="select" id="q-factory" style="width:230px">' +
      D.FACTORIES.map(function (f) {
        return '<option value="' + f.id + '"' + (st.factory === f.id ? ' selected' : '') + '>' + UI.esc(f.id + ' ' + f.name) + '</option>';
      }).join('') + '</select></div></div>';

    html += '<div class="card" style="margin-bottom:12px"><div class="card-title">' + UI.icon('info', 14) + ' 作答进度</div>' +
      '<div class="progress" style="height:10px"><i id="q-progress" style="width:' + (answered() / D.QUESTIONS.length * 100) + '%"></i></div>' +
      '<div style="margin-top:6px;font-size:11px;color:var(--text3)">已作答 <span id="q-count">' + answered() + '</span> / ' + D.QUESTIONS.length + ' 题</div></div>';

    html += '<div id="quiz-list"></div>';
    html += '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px">' +
      '<button class="btn" id="q-clear">' + UI.icon('refresh', 13) + ' 清空重答</button>' +
      '<button class="btn primary" id="q-submit">' + UI.icon('check', 13) + ' 提交评估并生成报告</button></div>';

    root.innerHTML = html;
    renderQuiz(root);

    root.querySelector('#q-factory').addEventListener('change', function (e) { st.factory = e.target.value; });
    root.querySelector('#q-clear').addEventListener('click', function () {
      st.answers = {};
      renderQuiz(root);
      UI.toast('已清空作答');
    });
    root.querySelector('#q-submit').addEventListener('click', function () { submit(root); });
  });

  function answered() { return Object.keys(st.answers).length; }

  function renderQuiz(root) {
    var box = root.querySelector('#quiz-list');
    if (!box) return;
    box.innerHTML = D.QUESTIONS.map(function (q, qi) {
      var dim = D.DIMS.filter(function (d) { return d.key === q.dim; })[0];
      var cur = st.answers[q.dim];
      return '<div class="quiz-card"><div style="display:flex;align-items:flex-start;gap:10px">' +
        '<div class="q-num">' + (qi + 1) + '</div>' +
        '<div style="flex:1"><div class="q-title">' + UI.esc(q.title) + '</div>' +
        '<div class="q-desc">' + UI.esc(dim.name) + ' · ' + UI.esc(dim.desc) + '</div>' +
        q.options.map(function (o) {
          var on = cur === o.score;
          return '<button class="opt-chip' + (on ? ' on' : '') + '" data-dim="' + q.dim + '" data-score="' + o.score + '">' +
            UI.esc(o.label) + (on ? '<span class="ok">' + UI.icon('check', 13) + '</span>' : '') + '</button>';
        }).join('') + '</div></div></div>';
    }).join('');
    box.querySelectorAll('[data-dim]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.answers[el.getAttribute('data-dim')] = +el.getAttribute('data-score');
        renderQuiz(root);
        root.querySelector('#q-progress').style.width = (answered() / D.QUESTIONS.length * 100) + '%';
        root.querySelector('#q-count').textContent = answered();
      });
    });
  }

  function submit(root) {
    if (answered() < D.QUESTIONS.length) { UI.toast('请完成全部 ' + D.QUESTIONS.length + ' 题后提交', 'warn'); return; }
    var dims = {};
    D.DIMS.forEach(function (d) {
      var raw = st.answers[d.key];
      dims[d.key] = Math.round(raw / 3 * 100);
    });
    var keys = Object.keys(dims);
    var score = Math.round(keys.reduce(function (a, k) { return a + dims[k]; }, 0) / keys.length);
    var f = D.FACTORIES.filter(function (x) { return x.id === st.factory; })[0];
    D.CURRENT = { factory: f.id, factoryName: f.name, dims: dims, score: score, level: D.levelOf(score), time: Date.now() };
    D.HISTORY.unshift({ id: 'EV-' + (2200 + D.HISTORY.length), factory: f.id, time: Date.now(), level: D.levelOf(score), score: score, assessor: D.PEOPLE[0] });
    window.MAT_LOG('问卷', '提交六维自评问卷', f.id);
    D.NOTIFS.unshift({ t: '评估', msg: f.id + ' ' + f.name + ' 自评完成：' + D.levelOf(score) + '（' + score + ' 分）', time: Date.now() });
    UI.toast('评估完成：' + D.levelOf(score) + '（' + score + ' 分）');
    window.MAT_REFRESH_BADGES();
    D._openFactory = null;
    location.hash = '#/m04';
  }
})();
