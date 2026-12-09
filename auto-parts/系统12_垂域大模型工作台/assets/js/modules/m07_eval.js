/* 成均AI · 垂域大模型工作台 — M07 评测与校准 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { run: null };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m07', function (root) {
    var avg = (D.EVAL_SETS.reduce(function (s, e) { return s + e.acc; }, 0) / D.EVAL_SETS.length).toFixed(1);
    var html = '<div class="page-head"><div><div class="page-title">评测与校准<span class="tag">EVALUATION</span></div>' +
      '<div class="page-desc">评测集 · 准确率 · 回归 · 模型校准</div></div>' +
      '<div class="page-actions"><button class="btn sm primary" id="btn-all">' + UI.icon('refresh', 13) + ' 全量回归</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi"><div class="k">评测集数量</div><div class="v">' + D.EVAL_SETS.length + '</div><div class="d">垂域评测资产</div></div>' +
      '<div class="kpi"><div class="k">平均准确率</div><div class="v">' + avg + '<em>%</em></div><div class="d">全场景加权</div></div>' +
      '<div class="kpi"><div class="k">回归中</div><div class="v">' + D.EVAL_SETS.filter(function (e) { return e.regress === '回归中'; }).length + '</div><div class="d">实时刷新</div></div></div>';

    html += '<div id="eval-list" style="margin-top:12px"></div>';

    root.innerHTML = html;

    renderList(root);

    root.querySelector('#btn-all').addEventListener('click', function () {
      D.EVAL_SETS.forEach(function (e) { e.regress = '回归中'; });
      window.VLW_LOG('评测', '发起全量回归', D.EVAL_SETS.length + ' 套');
      UI.toast('全量回归已发起');
      renderList(root);
      window.VLW_REFRESH_BADGES();
    });
  });

  function renderList(root) {
    var box = root.querySelector('#eval-list');
    box.innerHTML = D.EVAL_SETS.map(function (e) {
      return '<div class="eval-row" data-ev="' + e.id + '">' +
        '<div class="er-score" style="color:' + (e.acc >= 93 ? 'var(--green)' : e.acc >= 91 ? 'var(--amber)' : 'var(--red)') + '">' + e.acc + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600">' + UI.esc(e.name) + ' <span class="mono" style="color:var(--text3);font-size:10px">' + UI.esc(e.id) + '</span></div>' +
        '<div style="font-size:10.5px;color:var(--text3)">' + e.size + ' 条评测样本 · ' + UI.relTime(e.updated) + ' 更新</div></div>' +
        '<span class="badge ' + (e.regress === '通过' ? 'green' : 'amber') + '">' + e.regress + '</span>' +
        '<button class="btn sm" data-run="' + e.id + '">' + UI.icon('refresh', 12) + ' 回归</button></div>';
    }).join('');
    box.querySelectorAll('[data-ev]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-run]')) return;
        var ev = D.EVAL_SETS.filter(function (x) { return x.id === el.getAttribute('data-ev'); })[0];
        if (!ev) return;
        UI.modal('评测集 · ' + ev.name,
          '<div class="kv"><div class="kk">样本数</div><div class="kv-v">' + ev.size + ' 条</div>' +
          '<div class="kk">准确率</div><div class="kv-v">' + ev.acc + '%</div>' +
          '<div class="kk">回归状态</div><div class="kv-v">' + ev.regress + '</div>' +
          '<div class="kk">更新</div><div class="kv-v">' + UI.relTime(ev.updated) + '</div></div>' +
          '<div class="sec-title">评测维度</div><div class="metric-row"><div class="mk">准确性</div><div class="mbar"><i style="width:' + ev.acc + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">' + ev.acc + '%</div></div>' +
          '<div class="metric-row"><div class="mk">引用覆盖</div><div class="mbar"><i style="width:88%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div><div class="mv">88%</div></div>',
          '<button class="btn primary" data-f="c">关闭</button>', 480);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      });
    });
    box.querySelectorAll('[data-run]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var ev = D.EVAL_SETS.filter(function (x) { return x.id === el.getAttribute('data-run'); })[0];
        if (!ev) return;
        ev.regress = '回归中';
        window.VLW_LOG('评测', '发起回归', ev.id);
        UI.toast(ev.id + ' 回归中');
        renderList(root);
        window.VLW_REFRESH_BADGES();
        setTimeout(function () {
          ev.regress = '通过'; ev.updated = Date.now();
          if (document.getElementById('eval-list')) { renderList(root); window.VLW_REFRESH_BADGES(); }
        }, 4000);
      });
    });
  }
})();
