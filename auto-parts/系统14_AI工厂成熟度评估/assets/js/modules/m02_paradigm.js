/* 成均AI · AI 工厂成熟度评估 — M02 范式对标 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__MAT__;

  var st = { sel: 'P-1' };

  function page(id, render) {
    window.MAT_MODS = window.MAT_MODS || {};
    window.MAT_MODS[id] = { render: render };
  }

  page('m02', function (root) {
    var html = '<div class="page-head"><div><div class="page-title">范式对标<span class="tag">PARADIGM</span></div>' +
      '<div class="page-desc">三种 AI 工厂范式 · 特征 / 适用 / 成本对比（点击切换详览）</div></div>' +
      '<div class="page-actions"><button class="btn" data-go="m05">' + UI.icon('send', 13) + ' 查看路径建议</button></div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
      D.PARADIGMS.map(function (p) {
        return '<div class="paradigm-card' + (st.sel === p.id ? ' on' : '') + '" data-p="' + p.id + '" style="cursor:pointer">' +
          '<div class="pc-tag"><span class="badge ' + (st.sel === p.id ? 'green' : 'gray') + '">' + UI.esc(p.tag) + '</span></div>' +
          '<div style="font-size:14px;font-weight:600;margin-bottom:4px">' + UI.esc(p.name) + '</div>' +
          '<div class="sub" style="margin-bottom:10px">' + UI.esc(p.focus) + '</div>' +
          '<div class="pc-dim"><span>适用对象</span><b>' + UI.esc(p.fit) + '</b></div>' +
          '<div class="pc-dim"><span>建设成本</span><b>' + UI.esc(p.cost) + '</b></div>' +
          '<div class="pc-dim"><span>特征要点</span><b>' + p.features.length + ' 项</b></div></div>';
      }).join('') + '</div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 六维能力对标（三范式）</div>' +
      '<div id="paradigm-dims"></div></div>';

    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('info', 14) + ' 范式详览：<span id="pd-name"></span></div>' +
      '<div id="pd-detail"></div></div>';

    root.innerHTML = html;
    renderDims(root);
    renderDetail(root);

    root.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = '#/' + el.getAttribute('data-go'); });
    });
    root.querySelectorAll('[data-p]').forEach(function (c) {
      c.addEventListener('click', function () {
        st.sel = c.getAttribute('data-p');
        window.MAT_MODS.m02.render(document.getElementById('content'));
      });
    });
  });

  function renderDims(root) {
    var box = root.querySelector('#paradigm-dims');
    if (!box) return;
    var colors = { 'P-1': '#34d399', 'P-2': '#60a5fa', 'P-3': '#f5b03c' };
    box.innerHTML = D.DIMS.map(function (d) {
      return '<div class="dim-bar"><span class="dk">' + UI.esc(d.name) + '</span>' +
        D.PARADIGMS.map(function (p) {
          return '<span class="db" style="flex:1" title="' + UI.esc(p.name) + '"><i style="width:' + p.dims[d.key] + '%;background:' + colors[p.id] + '"></i></span>';
        }).join('') +
        '<span class="dv">' + D.PARADIGMS.map(function (p) { return p.dims[d.key]; }).join(' / ') + '</span></div>';
    }).join('');
    box.innerHTML += '<div class="radar-legend">' + D.PARADIGMS.map(function (p) {
      return '<span class="lg"><i style="width:12px;height:4px;border-radius:2px;background:' + colors[p.id] + '"></i>' + UI.esc(p.name) + '</span>';
    }).join('') + '</div>';
  }

  function renderDetail(root) {
    var p = D.PARADIGMS.filter(function (x) { return x.id === st.sel; })[0];
    if (!p) return;
    root.querySelector('#pd-name').textContent = p.name + '（' + p.tag + '）';
    var box = root.querySelector('#pd-detail');
    var fit = D.FACTORIES.filter(function (f) { return f.type === p.name; });
    var html = '<div class="kv" style="margin-bottom:12px"><div class="kk">核心理念</div><div class="kv-v">' + UI.esc(p.focus) + '</div>' +
      '<div class="kk">适用对象</div><div class="kv-v">' + UI.esc(p.fit) + '</div>' +
      '<div class="kk">建设成本</div><div class="kv-v">' + UI.esc(p.cost) + '</div></div>';
    html += '<div class="sec-title">特征要点</div><div class="grid" style="grid-template-columns:repeat(2,1fr)">';
    p.features.forEach(function (f, i) {
      html += '<div class="chk-item" style="border:1px solid var(--line)"><span>' + UI.icon('okc', 12) + ' ' + UI.esc(f) + '</span></div>';
    });
    html += '</div>';
    html += '<div class="sec-title">采用该范式的工厂（' + fit.length + '）</div>';
    html += fit.map(function (f) {
      return '<div class="issue-row" style="cursor:pointer" data-fid="' + f.id + '"><span class="level-mini ' + f.level.toLowerCase() + '">' + f.level + '</span>' +
        '<span style="flex:1">' + UI.esc(f.name) + '</span><span class="sub">' + f.score + ' 分</span></div>';
    }).join('');
    box.innerHTML = html;
    box.querySelectorAll('[data-fid]').forEach(function (el) {
      el.addEventListener('click', function () {
        D._openFactory = el.getAttribute('data-fid');
        location.hash = '#/m04';
      });
    });
  }
})();
