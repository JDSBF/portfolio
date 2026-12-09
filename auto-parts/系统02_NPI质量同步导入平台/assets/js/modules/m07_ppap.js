/* 成均AI · NPI 质量同步导入平台 — M07 供应商 PPAP 协同 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__NPI__;

  var st = { sel: null };

  function page(id, render) {
    window.NPI_MODS = window.NPI_MODS || {};
    window.NPI_MODS[id] = { render: render };
  }
  function curProj() {
    return D.PROJECTS.filter(function (p) { return p.id === window.NPI_CTX(); })[0] || D.PROJECTS[0];
  }

  page('m07', function (root) {
    var p = curProj();
    var sups = D.SUPPLIERS.filter(function (s) { return s.proj === p.id; });
    var sel = st.sel && D.SUPPLIERS.filter(function (s) { return s.id === st.sel; })[0];

    var html = '<div class="page-head"><div><div class="page-title">供应商 PPAP 协同<span class="tag">PPAP ROOM</span></div>' +
      '<div class="page-desc">18 要素逐项确认 · PSW 批准 · SQE 驻厂 · 全部确认后方可支撑 G4 供应商就绪证据</div></div>' +
      '<div class="page-actions"><span class="badge blue"><i class="dot"></i>当前项目供应商 ' + sups.length + ' 家</span></div></div>';

    html += '<div class="grid" style="grid-template-columns:1fr 1.6fr">';
    /* 供应商列表 */
    html += '<div class="card"><div class="card-title">' + UI.icon('link', 14) + ' 供应商清单（点击查看 18 要素）</div><div style="max-height:520px;overflow-y:auto">';
    sups.forEach(function (s) {
      var conf = s.m.filter(function (x) { return x === 's3' || x === 's4'; }).length;
      var stCls = s.status === 'PPAP 已批准' ? 'green' : s.status === 'PPAP 待批准' ? 'amber' : 'blue';
      html += '<div class="kb-card' + (sel && sel.id === s.id ? '" style="border-color:rgba(129,140,248,.6)' : '') + '" data-sup="' + s.id + '">' +
        '<div style="display:flex;align-items:center;gap:9px"><span class="mono" style="color:#a5b4fc;font-size:11px">' + UI.esc(s.id) + '</span>' +
        '<div style="flex:1"><div class="t" style="font-size:12.5px">' + UI.esc(s.name) + '</div>' +
        '<div class="s" style="font-size:10.5px">' + UI.esc(s.items) + ' · SQE ' + UI.esc(s.sqe) + '</div></div>' +
        '<span class="badge ' + (s.risk === '高' ? 'red' : 'amber') + '">' + s.risk + '</span></div>' +
        '<div class="f"><span>' + conf + ' / 18 要素确认</span><span class="badge ' + stCls + '">' + s.status + '</span></div></div>';
    });
    html += '</div></div>';

    /* 18 要素矩阵 */
    html += '<div class="card"><div class="card-title">' + UI.icon('boxes', 14) + ' PPAP 18 要素矩阵' +
      (sel ? '<span class="badge violet" style="margin-left:8px">' + UI.esc(sel.name) + '</span>' : '') +
      '<span class="more" style="color:var(--text3)">点击格子切换状态</span></div>';
    if (!sel) {
      html += UI.empty('从左侧选择供应商查看 18 要素矩阵');
    } else {
      var cols = 6;
      html += '<div class="mx-grid" style="grid-template-columns:1fr repeat(' + cols + ',1fr)">';
      html += '<div class="mx-row-label" style="height:30px"></div>';
      ['要素 1-3', '要素 4-6', '要素 7-9', '要素 10-12', '要素 13-15', '要素 16-18'].forEach(function (g) {
        html += '<div class="mx-head">' + g + '</div>';
      });
      D.PPAP_ELEMENTS.forEach(function (el, i) {
        if (i % cols === 0) {
          html += '<div class="mx-row-label">' + (i + 1) + '-' + Math.min(i + 3, 18) + ' 要素组</div>';
        }
        var v = sel.m[i];
        var label = { s1: '待提交', s2: '待确认', s3: '已确认', s4: '豁免' }[v];
        var txt = { s1: '○', s2: '◐', s3: '●', s4: '⊘' }[v];
        html += '<div class="mx-cell ' + v + '" data-cell="' + i + '" title="' + UI.esc(el) + ' · ' + label + '（点击切换）">' + txt + '</div>';
      });
      html += '</div>' +
        '<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;font-size:10.5px;color:var(--text3)">' +
        '<span>要素：' + D.PPAP_ELEMENTS.map(function (e, i) { return (i + 1) + '.' + e; }).join('　') + '</span></div>' +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center">' +
        '<button class="btn primary" data-psw="1" ' + (sel.m.every(function (x) { return x === 's3' || x === 's4'; }) ? '' : 'disabled') + '>' + UI.icon('check', 14) + ' 批准 PSW（全部要素确认后可用）</button>' +
        (sel.psw ? '<span class="badge green">PSW 已批准</span>' : '<span class="badge gray">PSW 待批准</span>') +
        '<button class="btn" data-sqe="1" style="margin-left:auto">' + UI.icon('history', 14) + ' SQE 驻厂记录</button></div>';
    }
    html += '</div></div>';

    root.innerHTML = html;
    root.querySelectorAll('[data-sup]').forEach(function (card) {
      card.addEventListener('click', function () {
        st.sel = card.getAttribute('data-sup');
        window.NPI_MODS.m07.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-cell]').forEach(function (cell) {
      cell.addEventListener('click', function () {
        if (!sel) return;
        var i = parseInt(cell.getAttribute('data-cell'), 10);
        var order = ['s1', 's2', 's3', 's4'];
        var next = order[(order.indexOf(sel.m[i]) + 1) % order.length];
        sel.m[i] = next;
        window.NPI_LOG('PPAP', 'PPAP 要素确认', sel.id + ' 要素' + (i + 1) + ' → ' + { s1: '待提交', s2: '待确认', s3: '已确认', s4: '豁免' }[next]);
        window.NPI_MODS.m07.render(document.getElementById('content'));
      });
    });
    var psw = root.querySelector('[data-psw]');
    if (psw) psw.addEventListener('click', function () {
      var md = UI.modal('批准 PSW · ' + sel.name,
        '<div class="form-row"><div class="label">批准意见</div><textarea class="input" rows="2" id="psw-note" placeholder="批准意见（写入审计日志）"></textarea></div>',
        '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 批准</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
      document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
        sel.psw = true;
        sel.status = 'PPAP 已批准';
        window.NPI_LOG('PPAP', 'PSW 批准', sel.id);
        UI.closeModal();
        UI.toast(sel.name + ' PSW 已批准，PPAP 完成');
        window.NPI_MODS.m07.render(document.getElementById('content'));
      });
    });
    var sqe = root.querySelector('[data-sqe]');
    if (sqe) sqe.addEventListener('click', function () {
      UI.modal('SQE 驻厂记录 · ' + sel.name,
        '<div class="tl-item"><span class="tld" style="border-color:#a5b4fc;background:rgba(165,180,252,.2)"></span><div><div style="font-size:12.5px">2026-12-05 · 过程审核</div><div style="font-size:11px;color:var(--text3)">发现 2 项：控制计划与现场作业不一致；量具校准记录过期。已开整改要求。</div></div></div>' +
        '<div class="tl-item"><span class="tld" style="border-color:#a5b4fc;background:rgba(165,180,252,.2)"></span><div><div style="font-size:12.5px">2026-11-28 · 样件确认</div><div style="font-size:11px;color:var(--text3)">样件尺寸全合格，外观批准。</div></div></div>',
        '<button class="btn" data-f="c">关闭</button>');
      document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    });
  });
})();
