/* 成均AI · 数字件档案平台 — M07 工艺数据管控 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__DPA__;
  var E = window.DPA_ENGINE;

  var st = { line: '全部', sel: null };

  function page(id, render) {
    window.DPA_MODS = window.DPA_MODS || {};
    window.DPA_MODS[id] = { render: render };
  }

  function params() {
    if (st.line === '全部') return D.PROCESS_PARAMS;
    return D.PROCESS_PARAMS.filter(function (p) { return p.line === st.line; });
  }

  page('m07', function (root) {
    var lines = ['全部'].concat(D.PROCESS_PARAMS.map(function (p) { return p.line; }).filter(function (v, i, s) { return s.indexOf(v) === i; }));
    var html = '<div class="page-head"><div><div class="page-title">工艺数据管控<span class="tag">PROCESS CONTROL</span></div>' +
      '<div class="page-desc">工艺参数监控 · 异常自动识别 · 处置闭环</div></div>' +
      '<div class="page-actions"><span class="badge green"><i class="dot"></i>参数秒级刷新</span></div></div>';

    html += '<div class="toolbar">' + lines.map(function (l) {
      return '<button class="filter-chip ' + (st.line === l ? 'on' : '') + '" data-line="' + UI.esc(l) + '">' + (l === '全部' ? '全部产线' : l) + '</button>';
    }).join('') + '</div>';

    html += '<div class="proc-grid" id="proc-grid"></div>';
    html += '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('warn', 14) + ' 异常自动识别 <span class="more" id="anom-clear">清空</span></div>' +
      '<div id="anom-list" style="max-height:260px;overflow-y:auto"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 参数详情（点击参数卡）</div><div id="param-detail"></div></div>';
    html += '</div>';

    root.innerHTML = html;

    renderGrid(root);
    renderAnoms(root);

    root.querySelectorAll('[data-line]').forEach(function (el) {
      el.addEventListener('click', function () { st.line = el.getAttribute('data-line'); renderGrid(root); });
    });
    root.querySelector('#anom-clear').addEventListener('click', function () {
      D.PROC_ANOMALIES.length = 0;
      renderAnoms(root);
      UI.toast('异常记录已清空');
    });

    E.on('param', function () { updateVals(root); });
    E.on('anomaly', function () { renderAnoms(root); });
  });

  function renderGrid(root) {
    var box = root.querySelector('#proc-grid');
    box.innerHTML = params().map(function (p) {
      var stt = E.paramState(p);
      var v = E.live.params[p.key];
      var range = p.ucl - p.lcl || 1;
      var pct = ((v - p.lcl) / range) * 100;
      var loPct = ((p.cl - p.sigma * 3 - p.lcl) / range) * 100;
      return '<div class="proc-cell ' + (stt === 'err' ? 'err' : stt === 'warn' ? 'warn' : '') + '" data-p="' + p.key + '">' +
        '<div class="pc-k">' + UI.esc(p.name) + ' · ' + UI.esc(p.line) + '</div>' +
        '<div class="pc-v" data-v="' + p.key + '">' + v + ' <small>' + UI.esc(p.unit) + '</small></div>' +
        '<div class="pc-l">' + p.lcl + ' ~ ' + p.ucl + ' · CPK ' + p.cpk + '</div>' +
        '<div class="pc-bar"><span class="lo" style="left:12%"></span><span class="hi" style="left:88%"></span>' +
        '<i data-b="' + p.key + '" style="width:' + Math.max(2, Math.min(100, pct)) + '%"></i></div></div>';
    }).join('');
    box.querySelectorAll('[data-p]').forEach(function (el) {
      el.addEventListener('click', function () { openParam(el.getAttribute('data-p'), root); });
    });
  }

  function updateVals(root) {
    params().forEach(function (p) {
      var vEl = root.querySelector('[data-v="' + p.key + '"]');
      var bEl = root.querySelector('[data-b="' + p.key + '"]');
      if (vEl) vEl.innerHTML = E.live.params[p.key] + ' <small>' + UI.esc(p.unit) + '</small>';
      if (bEl) {
        var range = p.ucl - p.lcl || 1;
        var pct = ((E.live.params[p.key] - p.lcl) / range) * 100;
        bEl.style.width = Math.max(2, Math.min(100, pct)) + '%';
      }
    });
  }

  function renderAnoms(root) {
    var box = root.querySelector('#anom-list');
    if (!box) return;
    if (!D.PROC_ANOMALIES.length) { box.innerHTML = UI.empty('当前无异常参数'); return; }
    box.innerHTML = D.PROC_ANOMALIES.slice(0, 12).map(function (x) {
      return '<div class="issue-row" data-a="' + x.key + '" style="cursor:pointer">' +
        '<span class="badge ' + (x.state === 'err' ? 'red' : 'amber') + '" style="flex:none">' + (x.state === 'err' ? '越界' : '预警') + '</span>' +
        '<div style="flex:1;min-width:0"><div style="font-size:12px">' + UI.esc(x.name) + '</div>' +
        '<div class="mono" style="font-size:9.5px;color:var(--text3)">' + UI.esc(x.key) + ' · ' + UI.relTime(x.at) + '</div></div>' +
        '<button class="btn sm" data-handle="' + x.key + '">处置</button></div>';
    }).join('');
    box.querySelectorAll('[data-a]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-handle]')) return;
        var p = D.PROCESS_PARAMS.filter(function (x) { return x.key === el.getAttribute('data-a'); })[0];
        if (p) openParam(p.key, root);
      });
    });
    box.querySelectorAll('[data-handle]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var key = el.getAttribute('data-handle');
        D.PROC_ANOMALIES = D.PROC_ANOMALIES.filter(function (x) { return x.key !== key; });
        window.DPA_LOG('工艺', '处置参数异常', key);
        UI.toast('参数 ' + key + ' 异常已处置，生成处置单');
        renderAnoms(root);
      });
    });
  }

  function openParam(key, root) {
    var p = D.PROCESS_PARAMS.filter(function (x) { return x.key === key; })[0];
    if (!p) return;
    var box = root.querySelector('#param-detail');
    var stt = E.paramState(p);
    var pts = p.pts.slice(-40);
    var w = 320, h = 130, pad = 14;
    var range = p.ucl - p.lcl || 1;
    var min = p.lcl - range * 0.3, max = p.ucl + range * 0.3;
    function px(i) { return pad + (w - pad * 2) * i / (pts.length - 1 || 1); }
    function py(v) { return h - pad - (h - pad * 2) * (v - min) / (max - min); }
    var g = '<line x1="' + pad + '" y1="' + py(p.ucl) + '" x2="' + (w - pad) + '" y2="' + py(p.ucl) + '" stroke="#f87171" stroke-dasharray="4 3" opacity=".6"/>' +
      '<line x1="' + pad + '" y1="' + py(p.lcl) + '" x2="' + (w - pad) + '" y2="' + py(p.lcl) + '" stroke="#f87171" stroke-dasharray="4 3" opacity=".6"/>' +
      '<polyline points="' + pts.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '" fill="none" stroke="#cbd5e1" stroke-width="1.6"/>';
    box.innerHTML = '<div class="kv" style="margin-bottom:8px"><div class="kk">参数</div><div class="kv-v">' + UI.esc(p.name) + '（' + UI.esc(p.key) + '）</div>' +
      '<div class="kk">当前值</div><div class="kv-v mono">' + E.live.params[p.key] + ' ' + UI.esc(p.unit) + ' <span class="badge ' + (stt === 'err' ? 'red' : stt === 'warn' ? 'amber' : 'green') + '">' + (stt === 'err' ? '越界' : stt === 'warn' ? '预警' : '正常') + '</span></div>' +
      '<div class="kk">CPK</div><div class="kv-v mono">' + p.cpk + '</div></div>' +
      '<svg width="' + w + '" height="' + h + '" style="background:#070b10;border:1px solid var(--line2);border-radius:8px">' + g + '</svg>';
  }
})();
