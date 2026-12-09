/* 成均AI · 后市场 AI 交易助手 — M09 价格策略 */
(function () {
  'use strict';
  var UI = window.UI;
  var D = window.__TX__;

  var st = { type: '全部', sku: D.SKUS[0].id };
  var TYPES = ['全部'].concat(D.PRICE_RULES.map(function (r) { return r.type; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));

  function page(id, render) {
    window.TX_MODS = window.TX_MODS || {};
    window.TX_MODS[id] = { render: render };
  }

  function filtered() {
    return D.PRICE_RULES.filter(function (r) { return st.type === '全部' || r.type === st.type; });
  }

  page('m09', function (root) {
    var list = filtered();
    var sku = D.SKUS.filter(function (x) { return x.id === st.sku; })[0] || D.SKUS[0];
    var hist = D.PRICE_HISTORY[sku.id] || [];

    var html = '<div class="page-head"><div><div class="page-title">价格策略<span class="tag">PRICE STRATEGY</span></div>' +
      '<div class="page-desc">定价规则 · 促销活动 · 历史价格曲线 · 规则变更联动报价单</div></div>' +
      '<div class="page-actions"><button class="btn primary" data-add="1">' + UI.icon('plus', 14) + ' 新增规则</button></div></div>';

    html += '<div class="toolbar">' +
      TYPES.map(function (t) {
        return '<button class="filter-chip ' + (st.type === t ? 'on' : '') + '" data-t="' + t + '" style="height:26px;font-size:10.5px">' + t + '</button>';
      }).join('') + '</div>';

    html += '<div class="grid" style="grid-template-columns:1.5fr 1fr">';
    /* 定价规则列表 */
    html += '<div class="card"><div class="card-title">' + UI.icon('edit', 14) + ' 定价规则（' + list.length + ' 条）</div>' +
      '<div style="max-height:400px;overflow-y:auto">';
    list.forEach(function (r) {
      html += '<div class="issue-row" style="cursor:default">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:600">' + UI.esc(r.name) +
        ' <span class="badge gray">' + r.type + '</span></div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(r.scope) + ' · ' + UI.esc(r.desc) + '</div></div>' +
        '<span class="amt" style="flex:none">' + r.value + r.unit + '</span>' +
        '<span class="toggle ' + (r.enabled ? 'on' : '') + '" data-tg="' + r.id + '" style="margin:0 4px"></span>' +
        '<button class="btn sm" data-edit="' + r.id + '">' + UI.icon('edit', 12) + ' 编辑</button></div>';
    });
    html += '</div></div>';

    /* 促销活动 */
    html += '<div><div class="card"><div class="card-title">' + UI.icon('cal', 14) + ' 促销活动</div>' +
      '<div style="max-height:200px;overflow-y:auto">';
    D.PROMOTIONS.forEach(function (p) {
      html += '<div class="review-card ' + (p.enabled ? '' : '') + '" style="margin-bottom:8px">' +
        '<div class="rv-head"><span style="font-size:12.5px;font-weight:600">' + UI.esc(p.name) + '</span>' +
        '<span class="badge ' + (p.status === '进行中' ? 'green' : 'amber') + '" style="margin-left:auto">' + p.status + '</span></div>' +
        '<div style="font-size:11px;color:var(--text3)">' + UI.esc(p.scope) + (p.discount ? ' · 折扣 ' + p.discount + '%' : ' · 积分翻倍') + '</div>' +
        '<div style="display:flex;align-items:center;margin-top:7px"><span style="font-size:10.5px;color:var(--text3);flex:1">' + UI.relTime(p.start) + ' → ' + UI.relTime(p.end) + '</span>' +
        '<span class="toggle ' + (p.enabled ? 'on' : '') + '" data-pm="' + p.id + '"></span></div></div>';
    });
    html += '</div></div>';

    /* 历史价格曲线 */
    html += '<div class="card" style="margin-top:12px"><div class="card-title">' + UI.icon('graph', 14) + ' 历史价格曲线' +
      '<select class="select" id="hist-sku" style="width:190px;margin-left:auto;height:26px;font-size:11px">' +
      D.SKUS.map(function (s) { return '<option value="' + s.id + '" ' + (st.sku === s.id ? 'selected' : '') + '>' + s.name + '</option>'; }).join('') +
      '</select></div>' +
      '<svg id="price-svg" width="100%" height="170" viewBox="0 0 460 170"></svg>' +
      '<div style="font-size:10.5px;color:var(--text3);margin-top:4px">当前：<span class="amt">' + UI.esc(sku.name) + ' · ' + UI.fmtMoney(hist[hist.length - 1]) + '</span></div></div></div>';
    html += '</div>';

    root.innerHTML = html;
    drawCurve(root, hist);

    root.querySelectorAll('[data-t]').forEach(function (c) {
      c.addEventListener('click', function () { st.type = c.getAttribute('data-t'); window.TX_MODS.m09.render(document.getElementById('content')); });
    });
    root.querySelector('[data-add]').addEventListener('click', addRule);
    root.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { editRule(b.getAttribute('data-edit')); });
    });
    root.querySelectorAll('[data-tg]').forEach(function (t) {
      t.addEventListener('click', function () {
        var r = D.PRICE_RULES.filter(function (x) { return x.id === t.getAttribute('data-tg'); })[0];
        r.enabled = !r.enabled;
        window.TX_LOG('价格', (r.enabled ? '启用' : '停用') + '定价规则', r.id);
        UI.toast(r.name + ' 已' + (r.enabled ? '启用' : '停用'));
        window.TX_MODS.m09.render(document.getElementById('content'));
      });
    });
    root.querySelectorAll('[data-pm]').forEach(function (t) {
      t.addEventListener('click', function () {
        var p = D.PROMOTIONS.filter(function (x) { return x.id === t.getAttribute('data-pm'); })[0];
        p.enabled = !p.enabled;
        window.TX_LOG('价格', '切换促销活动', p.id);
        UI.toast(p.name + ' 已' + (p.enabled ? '启用' : '停用'));
        window.TX_MODS.m09.render(document.getElementById('content'));
      });
    });
    root.querySelector('#hist-sku').addEventListener('change', function () {
      st.sku = this.value;
      window.TX_MODS.m09.render(document.getElementById('content'));
    });
  });

  function drawCurve(root, hist) {
    var svg = root.querySelector('#price-svg');
    if (!svg) return;
    var W = 460, H = 170, pad = 20;
    var min = Math.min.apply(null, hist) * 0.9, max = Math.max.apply(null, hist) * 1.06;
    var range = max - min || 1;
    function px(i) { return pad + (W - pad * 2) * i / (hist.length - 1); }
    function py(v) { return H - 24 - (H - 44) * (v - min) / range; }
    var pts = hist.map(function (v, i) { return px(i) + ',' + py(v); });
    var g = '<polygon points="' + pad + ',' + (H - 24) + ' ' + pts.join(' ') + ' ' + (W - pad) + ',' + (H - 24) + '" fill="rgba(251,191,36,.12)"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#fbbf24" stroke-width="1.8"/>';
    hist.forEach(function (v, i) {
      g += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="3" fill="#fbbf24"><title>第 ' + (i + 1) + ' 月 · ¥' + v + '</title></circle>';
    });
    g += '<text x="' + (W - pad) + '" y="' + (H - 4) + '" font-size="9" fill="#5f7284" text-anchor="end">近 12 月</text>';
    svg.innerHTML = g;
  }

  function addRule() {
    UI.modal('新增定价规则',
      '<div class="form-row"><div class="label">规则名称</div><input class="input" id="pr-name" placeholder="如：华东区运费加成"></div>' +
      '<div class="form-row c2"><div><div class="label">类型</div><select class="select" id="pr-type"><option>成本加成</option><option>品类加成</option><option>客户折扣</option><option>数量阶梯</option><option>促销定价</option><option>区域加成</option><option>库存联动</option></select></div>' +
      '<div><div class="label">作用范围</div><input class="input" id="pr-scope" placeholder="如：华东区"></div></div>' +
      '<div class="form-row c2"><div><div class="label">数值</div><input class="input num" id="pr-value" type="number" value="5"></div>' +
      '<div><div class="label">单位</div><select class="select" id="pr-unit"><option>%</option><option>元</option></select></div></div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      var name = document.getElementById('pr-name').value.trim();
      if (!name) { UI.toast('请输入规则名称', 'warn'); return; }
      D.PRICE_RULES.push({
        id: 'PR-' + (10 + D.PRICE_RULES.length), name: name, type: document.getElementById('pr-type').value,
        scope: document.getElementById('pr-scope').value || '全部', value: parseInt(document.getElementById('pr-value').value, 10) || 0,
        unit: document.getElementById('pr-unit').value, enabled: true, desc: '新增规则，即时生效'
      });
      window.TX_LOG('价格', '新增定价规则', name);
      UI.closeModal();
      UI.toast('规则已新增并即时生效');
      window.TX_MODS.m09.render(document.getElementById('content'));
    });
  }

  function editRule(id) {
    var r = D.PRICE_RULES.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    UI.modal('编辑定价规则 · ' + r.name,
      '<div class="form-row"><div class="label">规则名称</div><input class="input" id="pr-name" value="' + UI.esc(r.name) + '"></div>' +
      '<div class="form-row c2"><div><div class="label">作用范围</div><input class="input" id="pr-scope" value="' + UI.esc(r.scope) + '"></div>' +
      '<div><div class="label">数值（' + r.unit + '）</div><input class="input num" id="pr-value" type="number" value="' + r.value + '"></div></div>' +
      '<div style="font-size:11px;color:var(--text3)">修改后关联报价单将提示重新核价</div>',
      '<button class="btn" data-f="c">取消</button><button class="btn primary" data-f="ok">' + UI.icon('check', 14) + ' 保存</button>');
    document.querySelector('.modal [data-f="c"]').addEventListener('click', UI.closeModal);
    document.querySelector('.modal [data-f="ok"]').addEventListener('click', function () {
      r.name = document.getElementById('pr-name').value || r.name;
      r.scope = document.getElementById('pr-scope').value || r.scope;
      r.value = parseInt(document.getElementById('pr-value').value, 10) || 0;
      var aff = D.QUOTES.filter(function (q) { return q.status === '待确认'; }).length;
      window.TX_LOG('价格', '编辑定价规则', r.id + ' 值 ' + r.value + r.unit);
      UI.closeModal();
      UI.toast('规则已保存 · ' + aff + ' 张待确认报价单建议重新核价');
      window.TX_MODS.m09.render(document.getElementById('content'));
    });
  }
})();
