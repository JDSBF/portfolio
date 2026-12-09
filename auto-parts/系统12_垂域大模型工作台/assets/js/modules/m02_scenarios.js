/* 成均AI · 垂域大模型工作台 — M02 场景矩阵 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__VLW__;
  var E = window.VLW_ENGINE;

  var st = { sel: 'SC-01' };

  function page(id, render) {
    window.VLW_MODS = window.VLW_MODS || {};
    window.VLW_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var max = 0;
    D.SCENARIOS.forEach(function (s) { if (s.today > max) max = s.today; });
    var html = '<div class="page-head"><div><div class="page-title">场景矩阵<span class="tag">SCENARIO MATRIX</span></div>' +
      '<div class="page-desc">研发 / 营销 / 制造 / 售后 / 数据 / 合规 六场景 · 调用统计</div></div>' +
      '<div class="page-actions"><button class="btn sm" id="btn-rank">' + UI.icon('graph', 13) + ' 按调用量排序</button></div></div>';

    html += '<div class="scene-grid" id="scene-grid"></div>';
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 场景调用量对比（今日）</div>' +
      '<div id="scene-rank"></div></div>';

    root.innerHTML = html;

    renderScenes(root);
    renderRank(root);

    root.querySelector('#btn-rank').addEventListener('click', function () {
      var sorted = D.SCENARIOS.slice().sort(function (a, b) { return b.today - a.today; });
      UI.modal('场景调用量排序',
        sorted.map(function (s, i) {
          return '<div class="metric-row"><div class="mk">' + (i + 1) + '. ' + UI.esc(s.name) + '</div>' +
            '<div class="mbar"><i style="width:' + (s.today / sorted[0].today * 100) + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div>' +
            '<div class="mv">' + UI.fmtNum(s.today) + '</div></div>';
        }).join(''),
        '<button class="btn primary" data-f="c">关闭</button>', 460);
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    });

    E.on('scene', function () { renderScenes(root); renderRank(root); });
  });

  function renderScenes(root) {
    var box = root.querySelector('#scene-grid');
    var max = 0; D.SCENARIOS.forEach(function (s) { if (s.today > max) max = s.today; });
    box.innerHTML = D.SCENARIOS.map(function (s) {
      return '<div class="scene-card ' + (st.sel === s.id ? 'on' : '') + '" data-sc="' + s.id + '">' +
        '<div class="sc-ic">' + UI.icon(s.icon, 17) + '</div>' +
        '<div class="sc-name">' + UI.esc(s.name) + ' <span class="mono" style="color:var(--text3);font-size:10px">' + UI.esc(s.id) + '</span></div>' +
        '<div class="sc-desc">' + UI.esc(s.desc) + '</div>' +
        '<div class="sc-bar"><i style="width:' + (s.today / max * 100) + '%"></i></div>' +
        '<div class="sc-stats"><span>今日 <b>' + UI.fmtNum(s.today) + '</b></span><span>累计 <b>' + UI.fmtNum(s.calls) + '</b></span><span>命中 <b>' + s.hit + '%</b></span></div></div>';
    }).join('');
    box.querySelectorAll('[data-sc]').forEach(function (el) {
      el.addEventListener('click', function () {
        st.sel = el.getAttribute('data-sc');
        var s = D.SCENARIOS.filter(function (x) { return x.id === st.sel; })[0];
        UI.modal('场景 · ' + s.name,
          '<div class="kv"><div class="kk">场景</div><div class="kv-v">' + UI.esc(s.name) + '（' + UI.esc(s.id) + '）</div>' +
          '<div class="kk">说明</div><div class="kv-v">' + UI.esc(s.desc) + '</div>' +
          '<div class="kk">今日调用</div><div class="kv-v">' + UI.fmtNum(s.today) + ' 次</div>' +
          '<div class="kk">累计调用</div><div class="kv-v">' + UI.fmtNum(s.calls) + ' 次</div>' +
          '<div class="kk">命中率</div><div class="kv-v">' + s.hit + '%</div></div>',
          '<button class="btn" data-f="c">关闭</button><button class="btn primary" data-go="m03">去提示词工作区</button>', 460);
        document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
        document.querySelector('.modal [data-go]').addEventListener('click', function () { UI.closeModal(); location.hash = '#/m03'; });
        renderScenes(root);
      });
    });
  }

  function renderRank(root) {
    var box = root.querySelector('#scene-rank');
    var sorted = D.SCENARIOS.slice().sort(function (a, b) { return b.today - a.today; });
    box.innerHTML = sorted.map(function (s, i) {
      return '<div class="metric-row" data-sc="' + s.id + '" style="cursor:pointer"><div class="mk" style="width:150px">' + (i + 1) + '. ' + UI.esc(s.name) + '</div>' +
        '<div class="mbar"><i style="width:' + (s.today / sorted[0].today * 100) + '%;background:linear-gradient(90deg,#be185d,#f9a8d4)"></i></div>' +
        '<div class="mv">' + UI.fmtNum(s.today) + '</div></div>';
    }).join('');
    box.querySelectorAll('[data-sc]').forEach(function (el) {
      el.addEventListener('click', function () { st.sel = el.getAttribute('data-sc'); renderScenes(root); });
    });
  }
})();
