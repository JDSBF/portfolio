/* 成均AI · 大模型底座接入中心 — M09 配额管理 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__LLM__;

  var st = { sort: 'pct' };

  function page(id, render) {
    window.LLM_MODS = window.LLM_MODS || {};
    window.LLM_MODS[id] = { render: render };
  }

  page('m09', function (root) {
    var totalUsed = D.DEPARTMENTS.reduce(function (a, d) { return a + d.used; }, 0);
    var totalQuota = D.DEPARTMENTS.reduce(function (a, d) { return a + d.quota; }, 0);
    var over = D.DEPARTMENTS.filter(function (d) { return d.used / d.quota > 0.9; }).length;

    var html = '<div class="page-head"><div><div class="page-title">配额管理<span class="tag">QUOTA</span></div>' +
      '<div class="page-desc">8 个部门配额 · 使用排行 · 超支预警</div></div>' +
      '<div class="page-actions">' +
      ['pct', 'quota'].map(function (s) {
        return '<button class="filter-chip ' + (st.sort === s ? 'on' : '') + '" data-s="' + s + '">' + (s === 'pct' ? '按使用率' : '按配额') + '</button>';
      }).join('') + '</div></div>';

    html += '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      '<div class="kpi"><div class="k">部门总数</div><div class="v">' + D.DEPARTMENTS.length + '</div><div class="d">已纳入配额体系</div></div>' +
      '<div class="kpi"><div class="k">已用 / 配额</div><div class="v">' + UI.fmtNum(totalUsed) + ' <small>/ ' + UI.fmtNum(totalQuota) + '</small></div><div class="d">Token / 月</div></div>' +
      '<div class="kpi"><div class="k">整体使用率</div><div class="v">' + Math.round(totalUsed / totalQuota * 100) + '%</div><div class="d">月度口径</div></div>' +
      '<div class="kpi"><div class="k">超支预警部门</div><div class="v">' + over + '</div><div class="d">使用率 &gt; 90%</div></div></div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:12px">';
    html += '<div class="card"><div class="card-title">' + UI.icon('filter', 14) + ' 部门配额与使用</div><div id="quota-list"></div></div>';
    html += '<div class="card"><div class="card-title">' + UI.icon('graph', 14) + ' 使用排行</div><div id="rank-list"></div></div>';
    html += '</div>';

    root.innerHTML = html;
    renderQuota(root);
    renderRank(root);
    root.querySelectorAll('[data-s]').forEach(function (c) {
      c.addEventListener('click', function () { st.sort = c.getAttribute('data-s'); renderQuota(root); });
    });
  });

  function sorted() {
    return D.DEPARTMENTS.slice().sort(function (a, b) {
      if (st.sort === 'quota') return b.quota - a.quota;
      return (b.used / b.quota) - (a.used / a.quota);
    });
  }

  function renderQuota(root) {
    var box = root.querySelector('#quota-list');
    if (!box) return;
    box.innerHTML = sorted().map(function (d) {
      var pct = Math.round(d.used / d.quota * 100);
      var over = pct > 90;
      return '<div class="quota-bar" style="cursor:pointer" data-dept="' + d.id + '">' +
        '<span class="qk">' + UI.esc(d.name) + ' <span class="mono" style="color:var(--text3)">' + UI.esc(d.id) + '</span></span>' +
        '<span class="qb"><i class="' + (over ? 'over' : '') + '" style="width:' + Math.min(100, pct) + '%"></i></span>' +
        '<span class="qv">' + UI.fmtNum(d.used) + ' / ' + UI.fmtNum(d.quota) + ' · ' + pct + '%' + (over ? ' ⚠' : '') + '</span></div>';
    }).join('');
    box.querySelectorAll('[data-dept]').forEach(function (el) {
      el.addEventListener('click', function () { deptDetail(el.getAttribute('data-dept'), root); });
    });
  }

  function renderRank(root) {
    var box = root.querySelector('#rank-list');
    if (!box) return;
    var arr = sorted();
    var maxPct = Math.max.apply(null, arr.map(function (d) { return d.used / d.quota; }));
    box.innerHTML = arr.map(function (d, i) {
      var pct = d.used / d.quota;
      return '<div class="rank-bar"><span class="rk' + (i < 3 ? ' top' : '') + '">' + (i + 1) + '</span>' +
        '<span style="width:96px;font-size:11px;color:var(--text2)">' + UI.esc(d.name) + '</span>' +
        '<span class="rb"><i style="width:' + Math.round(pct / maxPct * 100) + '%"></i></span>' +
        '<span class="rv">' + Math.round(pct * 100) + '%</span></div>';
    }).join('');
  }

  function deptDetail(id, root) {
    var d = D.DEPARTMENTS.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    var pct = Math.round(d.used / d.quota * 100);
    var apps = D.APPS.filter(function (a) { return a.dept === d.name; });
    var body = '<div class="kv"><div class="kk">部门</div><div class="kv-v">' + UI.esc(d.name) + '（' + UI.esc(d.id) + '）</div>' +
      '<div class="kk">负责人</div><div class="kv-v">' + UI.esc(d.head) + '</div>' +
      '<div class="kk">月度配额</div><div class="kv-v num">' + UI.fmtNum(d.quota) + ' Token</div>' +
      '<div class="kk">已用</div><div class="kv-v num">' + UI.fmtNum(d.used) + '（' + pct + '%）</div>' +
      '<div class="kk">接入应用</div><div class="kv-v">' + apps.map(function (a) { return a.id; }).join('、') + '</div></div>';
    body += '<div class="sec-title">配额使用进度</div><div class="progress" style="height:10px"><i style="width:' + pct + '%"></i></div>';
    var foot = '<button class="btn primary" data-a="adj">' + UI.icon('edit', 13) + ' 调整配额</button><button class="btn" data-a="c">关闭</button>';
    var dw = UI.drawer(d.name + ' · 配额详情', body, foot, 480);
    dw.querySelector('[data-a="c"]').addEventListener('click', UI.closeDrawer);
    dw.querySelector('[data-a="adj"]').addEventListener('click', function () {
      UI.closeDrawer();
      adjust(d, root);
    });
  }

  function adjust(d, root) {
    var body = '<div class="form-row"><label class="label">' + UI.esc(d.name) + ' 月度配额（Token）</label><input class="input" id="q-val" type="number" value="' + d.quota + '"></div>' +
      '<div class="form-row"><label class="label">当前已用</label><input class="input" id="q-used" type="number" value="' + d.used + '"></div>';
    var m = UI.modal('调整部门配额', body, '<button class="btn" data-a="c">取消</button><button class="btn primary" data-a="s">保存</button>', 440);
    m.querySelector('[data-a="c"]').addEventListener('click', UI.closeModal);
    m.querySelector('[data-a="s"]').addEventListener('click', function () {
      d.quota = +m.querySelector('#q-val').value || d.quota;
      d.used = +m.querySelector('#q-used').value || d.used;
      window.LLM_LOG('配额管理', '调整部门配额', d.id);
      D.NOTIFS.unshift({ t: '配额', msg: d.id + ' ' + d.name + ' 配额已调整', time: Date.now() });
      UI.toast(d.name + ' 配额已更新');
      UI.closeModal();
      renderQuota(root);
      renderRank(root);
    });
  }
})();
